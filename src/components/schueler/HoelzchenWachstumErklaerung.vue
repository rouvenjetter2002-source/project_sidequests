<script setup lang="ts">
/* Erklärung zum Mitmachen für «Gleichmässig oder immer schneller?» (Lernziel 1.5).
   Karte 1: Das Kind tippt Figur 2, 3, 4 an. Die Sprünge (+4, +6, +8) erscheinen und werden grösser.
   Karte 2: Zwei Folgen im Vergleich. Das Kind tippt die Folge mit lauter gleichen Sprüngen an.
   Karte 3 («Jetzt du!»): Sprung von Figur 3 zu 4 eintippen, dann «gleich» oder «immer mehr» wählen. */
import { computed, ref } from 'vue'
import type { ErklaerungsHoelzchenWachstumMitmach } from '../../api'
import { hoelzchenAnzahl, hoelzchenMasse, hoelzchenPlaetze, figurWort, type HoelzchenForm } from '../../api/hoelzchen'
import HoelzchenFigur from './HoelzchenFigur.vue'

const props = defineProps<{ daten: ErklaerungsHoelzchenWachstumMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)
const sprung = (f: HoelzchenForm, k: number) => hoelzchenAnzahl(f, k) - hoelzchenAnzahl(f, k - 1)
const FIGS = [1, 2, 3, 4]

function neueIdx(f: HoelzchenForm, fig: number): number[] {
  const l: number[] = []
  hoelzchenPlaetze(f, fig).forEach((p, i) => { if (p.fig === fig) l.push(i) })
  return l
}
function breiteFuer(f: HoelzchenForm, figs: number[], proReihe: number, hoch: number): number[] {
  const mobil = typeof window !== 'undefined' && window.innerWidth < 760
  const boxB = Math.min(640, (typeof window !== 'undefined' ? window.innerWidth : 700) - 72)
  const m = figs.map((n) => hoelzchenMasse(f, n))
  const b = m.map((v) => v.b * 64 + 36)
  const h = m.map((v) => v.h * 64 + 36)
  const sk = Math.min(...b.map((v, i) => Math.min(((boxB - 12 * proReihe) / proReihe) / v, (mobil ? hoch * 0.75 : hoch) / h[i])))
  return b.map((v) => Math.round(v * sk))
}

/* ---------- Karte 1: Figuren antippen ---------- */
const naechste = ref(2)
const meldung1 = ref('')
function tippen(fig: number) {
  if (schritt.value !== 0 || naechste.value > 4) return
  if (fig !== naechste.value) {
    meldung1.value = fig < naechste.value ? 'Diese Figur hast du schon angetippt.' : `Tippe zuerst Figur ${naechste.value}.`
    return
  }
  meldung1.value = ''
  naechste.value += 1
}
const fertig1 = computed(() => naechste.value > 4)
const breite1 = computed(() => breiteFuer(props.daten.form, FIGS, 4, 130))

/* ---------- Karte 2: gleichmässige Folge antippen ---------- */
const gleichZuerst = props.daten.gleich.length % 2 === 0
const optionen = computed(() => {
  const l = [
    { form: props.daten.gleich, gleich: true },
    { form: props.daten.form, gleich: false },
  ]
  return gleichZuerst ? l : l.reverse()
})
const sprueng = (f: HoelzchenForm) => [2, 3, 4].map((k) => sprung(f, k))
const gewaehlt2 = ref<number | null>(null)
const fehler2 = ref(0)
const geloest2 = ref(false)
const meldung2 = ref('')
function waehle2(i: number) {
  if (geloest2.value) return
  gewaehlt2.value = i
  if (optionen.value[i].gleich) { geloest2.value = true; meldung2.value = ''; return }
  fehler2.value += 1
  meldung2.value = `Hier sind die Sprünge ${sprueng(optionen.value[i].form).map((v) => `+${v}`).join(', ')}. Sie sind nicht gleich.`
}
/** «mit» verlangt den Dativ: Dreiecken, Quadraten … */
const mitWort = (f: HoelzchenForm) => { const w = figurWort(f); return w.endsWith('e') ? `${w}n` : w }
const breite2 = (f: HoelzchenForm) => (typeof window !== 'undefined' && window.innerWidth < 760 ? breiteFuer(f, [1, 2, 3], 3, 64) : breiteFuer(f, [1, 2, 3], 7, 60))

/* ---------- Karte 3: Jetzt du ---------- */
const eingabe = ref('')
const st = ref({ fehler: 0, fertig: 'offen' as 'offen' | 'richtig' | 'loesung', meldung: '' })
const wahl = ref({ fehler: 0, fertig: 'offen' as 'offen' | 'richtig' | 'loesung', meldung: '', gewaehlt: null as null | boolean })
const letzterSprung = computed(() => sprung(props.daten.frage.form, 4))
const alleSpruenge = computed(() => sprueng(props.daten.frage.form).map((v) => `+${v}`).join(', '))
const schnell3 = computed(() => new Set(sprueng(props.daten.frage.form)).size > 1)
const breite3 = computed(() => breiteFuer(props.daten.frage.form, FIGS, 4, 110))
function nurZiffern(e: Event) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/\D/g, '').slice(0, 2)
  eingabe.value = el.value
}
function pruefen() {
  if (st.value.fertig !== 'offen' || eingabe.value === '') return
  const v = Number(eingabe.value)
  if (v === letzterSprung.value) { st.value.fertig = 'richtig'; st.value.meldung = ''; return }
  st.value.fehler += 1
  if (st.value.fehler >= 2) { eingabe.value = String(letzterSprung.value); st.value.fertig = 'loesung'; st.value.meldung = ''; return }
  const f = props.daten.frage.form
  st.value.meldung = v === hoelzchenAnzahl(f, 4)
    ? 'Das sind alle Hölzchen von Figur 4. Gesucht sind nur die neuen.'
    : v === hoelzchenAnzahl(f, 3)
      ? 'Das sind alle Hölzchen von Figur 3. Gesucht sind die neuen von Figur 4.'
      : `Zähle die Hölzchen von Figur 3 und Figur 4. Wie viele sind es mehr?`
}
function waehle3(gleich: boolean) {
  const w = wahl.value
  if (w.fertig !== 'offen') return
  w.gewaehlt = gleich
  if (gleich === !schnell3.value) { w.fertig = 'richtig'; w.meldung = ''; return }
  w.fehler += 1
  if (w.fehler >= 2) { w.gewaehlt = !schnell3.value; w.fertig = 'loesung'; w.meldung = ''; return }
  w.meldung = `Die Sprünge sind ${alleSpruenge.value}. ${schnell3.value ? 'Sie sind nicht gleich.' : 'Sie sind alle gleich.'}`
}

const teilFertig = computed(() => st.value.fertig !== 'offen')
const geloest = computed(() => (schritt.value === 0 ? fertig1.value : schritt.value === 1 ? geloest2.value : wahl.value.fertig !== 'offen'))
const geschafft = computed(() => !!props.ohneSperre || geloest.value)
const fehlerText = computed(() => (schritt.value === 0 ? meldung1.value : schritt.value === 1 ? (geloest2.value ? '' : meldung2.value) : !teilFertig.value ? st.value.meldung : wahl.value.fertig === 'offen' ? wahl.value.meldung : ''))
const fehlerKey = computed(() => `${schritt.value}-${fehlerText.value}-${fehler2.value}-${st.value.fehler}-${wahl.value.fehler}`)

const titel = computed(() => (['Wie viel kommt dazu?', 'Gleich oder immer mehr?', 'Jetzt du!'])[schritt.value])
const satz = computed(() => {
  if (schritt.value === 0) return fertig1.value ? 'Es kommt jedes Mal mehr dazu.\nDie Sprünge werden grösser.' : 'Bei jeder Figur kommen neue Hölzchen dazu. Tippe Figur 2, dann Figur 3, dann Figur 4.'
  if (schritt.value === 1) return geloest2.value ? 'Bei dieser Folge sind alle Sprünge gleich.\nSie wächst gleichmässig.' : 'Eine Folge wächst gleichmässig, die andere immer schneller. Tippe die gleichmässige Folge an.'
  if (!teilFertig.value) return 'Wie viele Hölzchen kommen von Figur 3 zu Figur 4 dazu?'
  if (wahl.value.fertig === 'offen') return 'Vergleiche mit den Sprüngen davor. Wie wächst die Folge?'
  return schnell3.value ? `Die Sprünge sind ${alleSpruenge.value}.\nDie Folge wächst immer schneller.` : `Alle Sprünge sind +${letzterSprung.value}.\nDie Folge wächst gleichmässig.`
})
const aufforderung = computed(() => (schritt.value === 0 ? 'Tippe alle drei Figuren an.' : schritt.value === 1 ? 'Tippe die gleichmässige Folge an.' : teilFertig.value ? 'Wähle, wie die Folge wächst.' : 'Trage die Zahl ein und tippe auf «Prüfen».'))

const weiterVersteckt = ref(false)
function zurueck() { if (schritt.value > 0) schritt.value -= 1 }
function weiter() {
  if (!geschafft.value) return
  if (letzte.value) { emit('fertig'); return }
  schritt.value += 1
}
</script>

<template>
  <div class="er">
    <div class="er__kopf">
      <h3>Erklärung</h3>
      <ol class="punkte" :aria-label="`Schritt ${schritt + 1} von ${ANZAHL}`">
        <li v-for="i in ANZAHL" :key="i" class="punkt" :class="{ 'punkt--jetzt': i - 1 === schritt, 'punkt--da': i - 1 < schritt }" />
      </ol>
    </div>

    <div :key="schritt" class="er__karte" :class="{ 'er__karte--weg': weiterVersteckt }" aria-live="polite">
      <div class="er__text">
        <div class="er__titel"><span class="nr">{{ schritt + 1 }}</span>{{ titel }}</div>
        <p :key="satz" class="er__satz" :class="{ 'er__satz--ok': geloest }">{{ satz }}</p>
        <div class="er__melde" aria-live="polite">
          <p v-if="fehlerText" :key="fehlerKey" class="er__meldung er__meldung--fehler">{{ fehlerText }}</p>
        </div>
      </div>

      <div class="er__buehne">
        <!-- Karte 1 -->
        <div v-if="schritt === 0" class="reihe">
          <div v-for="(fig, k) in FIGS" :key="fig" class="spalte">
            <button v-if="fig > 1" type="button" class="figknopf" :class="{ 'figknopf--offen': fig === naechste }" :disabled="naechste > fig" :aria-label="`Figur ${fig} antippen`" @click="tippen(fig)">
              <HoelzchenFigur :form="daten.form" :figur="fig" :breite="breite1[k]" :getippt="naechste > fig ? neueIdx(daten.form, fig) : undefined" />
            </button>
            <div v-else class="figknopf"><HoelzchenFigur :form="daten.form" :figur="fig" :breite="breite1[k]" /></div>
            <span class="figurname">Figur {{ fig }}</span>
            <span class="spr"><span v-if="fig > 1 && naechste > fig" class="pop">+{{ sprung(daten.form, fig) }}</span></span>
          </div>
        </div>

        <!-- Karte 2 -->
        <div v-else-if="schritt === 1" class="optionen">
          <button v-for="(o, i) in optionen" :key="i" type="button" class="option" :class="{ 'option--ok': geloest2 && o.gleich, 'option--falsch': gewaehlt2 === i && !o.gleich }" :disabled="geloest2" @click="waehle2(i)">
            <span class="option__figuren">
              <HoelzchenFigur v-for="(fig, k) in [1, 2, 3]" :key="fig" :form="o.form" :figur="fig" :breite="breite2(o.form)[k]" />
            </span>
            <span class="option__name">Folge mit {{ mitWort(o.form) }}</span>
            <span v-if="geloest2 || gewaehlt2 === i" class="chips"><span v-for="(v, j) in sprueng(o.form)" :key="j" class="chip">+{{ v }}</span></span>
            <span v-else class="chips chips--leer"><span class="chip">&nbsp;</span></span>
          </button>
        </div>

        <!-- Karte 3 -->
        <template v-else>
          <div class="reihe">
            <div v-for="(fig, k) in FIGS" :key="fig" class="spalte">
              <div class="figknopf"><HoelzchenFigur :form="daten.frage.form" :figur="fig" :breite="breite3[k]" /></div>
              <span class="figurname">Figur {{ fig }}</span>
            </div>
          </div>
          <div class="rechnung">
            <template v-if="!teilFertig">
              <span class="rechnung__teil">+</span>
              <input class="eingabe" :class="{ 'eingabe--falsch': st.fehler > 0 }" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" :value="eingabe" aria-label="Wie viele Hölzchen kommen von Figur 3 zu Figur 4 dazu?" @input="nurZiffern" @keydown.enter.prevent="pruefen" />
              <button type="button" class="pruefen" :disabled="eingabe === ''" @click="pruefen">Prüfen</button>
            </template>
            <template v-else-if="wahl.fertig === 'offen'">
              <button type="button" class="wahlknopf" :class="{ 'wahlknopf--falsch': wahl.gewaehlt === true }" @click="waehle3(true)">Jedes Mal gleich viel</button>
              <button type="button" class="wahlknopf" :class="{ 'wahlknopf--falsch': wahl.gewaehlt === false }" @click="waehle3(false)">Jedes Mal mehr</button>
            </template>
            <span v-else class="rechnung__teil pop">{{ alleSpruenge }}</span>
          </div>
        </template>
      </div>
    </div>

    <div class="er__fuss">
      <button v-if="schritt > 0" type="button" class="zurueck" @click="zurueck">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
        Zurück
      </button>
      <span v-if="!geschafft" class="er__sperre">{{ aufforderung }}</span>
      <button type="button" class="weiter" :class="{ 'weiter--frei': geschafft }" :disabled="!geschafft" @click="weiter">
        <svg v-if="geschafft" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
        {{ letzte ? 'Verstanden' : 'Weiter' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.er { display: flex; flex-direction: column; gap: 10px; width: 100%; }
.er__kopf { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.er h3 { margin: 0; font-size: 30px; color: var(--aufg-gold-text); }
.punkte { list-style: none; margin: 0; padding: 0; display: flex; gap: 8px; }
.punkt { width: 12px; height: 12px; border-radius: 50%; background: var(--aufg-gold-hinter); border: 1.5px solid var(--aufg-gold-rand); transition: background 0.2s, transform 0.2s; }
.punkt--da { background: var(--aufg-gold-rand); }
.punkt--jetzt { background: var(--aufg-gold-1); transform: scale(1.25); }

.er__karte { display: flex; flex-direction: column; gap: 8px; padding: 4px 0; animation: karte-rein 0.35s ease-out; }
.er__karte--weg { opacity: 0; }
.er__text { width: 100%; min-width: 0; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 8px; color: var(--aufg-frage-text); }
.er__titel { display: flex; align-items: center; justify-content: center; gap: 12px; font-size: 26px; font-weight: 700; color: var(--aufg-gold-text); }
.nr { flex: none; width: 30px; height: 30px; display: grid; place-items: center; border-radius: 50%; background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); color: var(--aufg-knopf-text); font-size: 17px; font-weight: 800; animation: nr-pop 0.4s ease-out; }
.er__satz { margin: 0; min-height: 68px; font-size: 24px; font-weight: 600; line-height: 1.3; text-wrap: balance; max-width: 760px; white-space: pre-line; overflow-wrap: anywhere; }
.er__satz--ok { color: var(--aufg-richtig); }
.er__melde { min-height: 0; display: flex; align-items: flex-start; justify-content: center; }
.er__meldung { margin: 0; font-size: 20px; font-weight: 600; animation: satz-rein 0.3s ease-out; }
.er__meldung--fehler { padding: 8px 14px; border-radius: 10px; border: 2px solid var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); color: var(--aufg-frage-text); }

.er__buehne { display: flex; flex-direction: column; align-items: center; justify-content: center; }
.strahlfeld { width: min(680px, 100%); height: 100%; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; }
.strahlbox { position: relative; width: min(540px, 100%); aspect-ratio: 520 / 360; }
.strahl { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.strahl__figur { position: absolute; top: 0; height: 47%; translate: -50% 0; display: flex; align-items: flex-end; justify-content: center; }
.fig-rein { animation: fig-rein 0.4s ease-out both; }
.hopser { fill: var(--aufg-antwort-a-1); stroke: #fff; stroke-width: 3; filter: drop-shadow(0 3px 3px rgba(0, 0, 0, 0.5)); }
.hopser__ring { fill: var(--aufg-faerbe-hover); }
.landung { fill: none; stroke: var(--aufg-antwort-a-1); stroke-width: 5; transform-box: fill-box; transform-origin: center; animation: landung 0.7s ease-out both; }
.ende--zahl { transform-origin: 0 0; animation: zahl-pop 0.3s ease-out; }
.achse { stroke: var(--aufg-frage-text); stroke-width: 5; stroke-linecap: round; }
.strich { stroke: var(--aufg-frage-text); stroke-width: 4; stroke-linecap: round; }
.bogen { stroke: var(--aufg-antwort-a-1); stroke-width: 5; stroke-linecap: round; stroke-dasharray: 1 1; }
.pfeil { fill: var(--aufg-antwort-a-1); }
.pille { transform-box: fill-box; transform-origin: center; animation: pille-pop 0.45s cubic-bezier(0.2, 1.5, 0.4, 1) both; }
.pille__form { fill: var(--aufg-antwort-a-1); stroke: var(--aufg-antwort-a-kante); stroke-width: 2; }
.pille__zahl { fill: var(--aufg-knopf-text); font-size: 26px; font-weight: 800; }
.ende { fill: var(--aufg-frage-text); font-size: 30px; font-weight: 800; }
.ende--frage { fill: var(--aufg-gold-text); opacity: 0.6; }
.s__figur { fill: var(--aufg-text-klein); font-size: 17px; font-weight: 700; }

.eingabe { width: 96px; height: 78px; box-sizing: border-box; text-align: center; font: inherit; font-size: 48px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 14px; outline: none; padding: 0; }
.eingabe--strahl { position: absolute; translate: -50% -50%; width: 92px; height: 42px; font-size: 30px; border-radius: 10px; }
.eingabe:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.eingabe--falsch { border-color: var(--aufg-falsch); animation: wackeln 0.45s ease-in-out; }
.pruefen { flex: none; height: 56px; min-width: 120px; padding: 0 26px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.sprung { font-size: 28px; font-weight: 800; }
.pruefen:disabled { opacity: 0.45; cursor: not-allowed; }
.pruefen:active:not(:disabled) { transform: translateY(2px); box-shadow: 0 2px 0 var(--aufg-antwort-a-kante); }

.zurueck { display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 16px; margin-right: auto; border: 0; border-radius: 12px; background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 600; cursor: pointer; opacity: 0.8; }
.zurueck:hover { opacity: 1; background: var(--aufg-zweit-flaeche); }
.er__fuss { display: flex; align-items: center; justify-content: flex-end; gap: 14px; }
.er__sperre { font-size: 18px; font-weight: 600; color: var(--aufg-frage-text); opacity: 0.75; text-align: right; }
.weiter { display: inline-flex; align-items: center; gap: 10px; height: 58px; padding: 0 26px; border: 2px solid var(--aufg-gold-rand); border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: not-allowed; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); opacity: 0.7; }
.weiter--frei { border-color: transparent; cursor: pointer; opacity: 1; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-kante); animation: bereit 0.9s ease-out; }

@keyframes karte-rein { from { opacity: 0; transform: translateX(18px); } }
@keyframes satz-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes nr-pop { 0% { transform: scale(0.3); } 60% { transform: scale(1.25); } }
@keyframes fig-rein { from { opacity: 0; transform: translateY(10px); } }
@keyframes pille-pop { from { opacity: 0; transform: scale(0.3); } }
@keyframes zahl-pop { 0% { transform: scale(0.5); } 60% { transform: scale(1.3); } }
@keyframes landung { from { opacity: 1; transform: scale(0.4); } to { opacity: 0; transform: scale(2.6); } }
@keyframes band-rein { from { opacity: 0; transform: scale(0.6); } to { opacity: 1; transform: scale(1); } }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes bereit { 0% { transform: scale(0.92); } 55% { transform: scale(1.07); } }

@media (prefers-reduced-motion: reduce) {
  .er__karte, .nr, .er__meldung, .pille, .fig-rein, .ende--zahl, .landung { animation: none; }
}

@media (max-width: 760px) {
  .er h3 { font-size: 24px; }
  .er__titel { font-size: 22px; }
  .er__satz { font-size: 20px; min-height: 78px; }
  .eingabe { width: 84px; height: 66px; font-size: 40px; }
  .eingabe--strahl { width: 58px; height: 36px; font-size: 24px; }
  .weiter { flex: 1; justify-content: center; height: 56px; font-size: 20px; }
  .zurueck { height: 56px; }
  .er__fuss { flex-wrap: wrap; justify-content: stretch; }
  .er__sperre { width: 100%; text-align: center; font-size: 16px; }
}
.reihe { display: flex; align-items: flex-end; justify-content: center; gap: 22px; }
.spalte { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 8px; }
.zaehler-platz { height: 54px; display: grid; place-items: center; }
.zaehler { min-width: 54px; height: 54px; padding: 0 8px; box-sizing: border-box; display: grid; place-items: center; border-radius: 50%; font-size: 30px; font-weight: 800; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 3px 0 var(--aufg-gold-kante); animation: zahl-pop 0.35s ease-out; }
.zaehler--voll { animation: zahl-pop 0.5s ease-out; }
.figurname { font-size: 17px; font-weight: 700; color: var(--aufg-text-klein); }
.regel { margin-top: 18px; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px 14px; font-size: 26px; font-weight: 700; color: var(--aufg-frage-text); text-align: center; }
.luecke { width: 96px; height: 78px; box-sizing: border-box; display: grid; place-items: center; border: 3px dashed var(--aufg-gold-rand); border-radius: 14px; font-size: 48px; font-weight: 800; color: var(--aufg-gold-text); animation: zahl-pop 0.4s ease-out; }
.luecke--voll { border-style: solid; border-color: var(--aufg-richtig-ring); color: var(--aufg-frage-text); }
.eingabe--ok { border-color: var(--aufg-richtig-ring); }

.pruefen { margin-top: 16px; }
@keyframes zahl-pop { 0% { transform: scale(0.4); } 60% { transform: scale(1.25); } }
@media (max-width: 760px) {
  .regel { font-size: 20px; }
  .reihe { gap: 8px; }
}

.er__buehne { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 350px; gap: 0; }
.reihe { display: flex; align-items: flex-end; justify-content: center; gap: 22px; }
.spalte { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 4px; }
.spr { height: 34px; display: grid; place-items: center; font-size: 26px; font-weight: 800; color: var(--aufg-gold-text); }
.figknopf { display: grid; place-items: end center; padding: 4px; margin: 0; border: 0; background: transparent; border-radius: 14px; cursor: pointer; font: inherit; }
.figknopf:disabled, div.figknopf { cursor: default; }
.figknopf--offen { animation: laden 1.4s ease-in-out infinite; }
@keyframes laden { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
.figurname { font-size: 17px; font-weight: 700; color: var(--aufg-text-klein); }
.rechnung { margin-top: 14px; min-height: 52px; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 4px 10px; font-size: 34px; font-weight: 800; color: var(--aufg-frage-text); text-align: center; }
.rechnung--lang { margin-top: 10px; min-height: 0; font-size: 26px; opacity: 0.8; }
.rechnung__teil { white-space: pre; }
.rechnung__leer { width: 64px; height: 48px; display: grid; place-items: center; border: 3px dashed var(--aufg-gold-rand); border-radius: 12px; color: var(--aufg-gold-text); }
.pop { animation: zahl-pop 0.4s ease-out; }
.eingabe { width: 76px; height: 58px; font-size: 38px; }
.pruefen { margin-top: 12px; }
@media (max-width: 760px) {
  .er__buehne { height: 300px; }
  .rechnung { font-size: 26px; gap: 4px 6px; }
  .rechnung--lang { font-size: 20px; }
  .eingabe { width: 60px; height: 48px; font-size: 30px; }
}

.optionen { display: flex; gap: 16px; justify-content: center; align-items: stretch; width: 100%; }
.option { flex: 1 1 0; max-width: 300px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 10px; padding: 14px 10px; border: 3px solid var(--aufg-gold-rand); border-radius: 16px; background: var(--aufg-zweit-flaeche); color: var(--aufg-frage-text); font: inherit; cursor: pointer; }
.option:hover:not(:disabled) { border-color: var(--aufg-antwort-e-1); }
.option:disabled { cursor: default; }
.option--ok { border-color: var(--aufg-richtig-ring); background: rgba(47, 224, 107, 0.16); }
.option--falsch { border-color: var(--aufg-falsch-ring); animation: wackeln 0.45s ease-in-out; }
.option__figuren { display: flex; align-items: flex-end; justify-content: center; gap: 10px; min-height: 70px; }
.option__name { font-size: 18px; font-weight: 700; }
.chips { display: flex; gap: 8px; min-height: 36px; }
.chips--leer { visibility: hidden; }
.chip { padding: 4px 10px; border-radius: 10px; background: var(--aufg-gold-hinter); color: var(--aufg-gold-text); font-size: 22px; font-weight: 800; animation: zahl-pop 0.3s ease-out; }
.wahlknopf { height: 56px; padding: 0 20px; border: 3px solid var(--aufg-gold-rand); border-radius: 14px; background: var(--aufg-zweit-flaeche); color: var(--aufg-frage-text); font: inherit; font-size: 20px; font-weight: 700; cursor: pointer; }
.wahlknopf:hover { border-color: var(--aufg-antwort-e-1); }
.wahlknopf--falsch { border-color: var(--aufg-falsch-ring); animation: wackeln 0.45s ease-in-out; }
@media (max-width: 760px) {
  .optionen { gap: 10px; flex-direction: column; }
  .option { padding: 8px 6px; max-width: none; flex: 1 1 0; justify-content: center; }
  .option__figuren { min-height: 56px; }
  .option { gap: 6px; flex: 0 0 auto; }
  .option__name { font-size: 15px; }
  .chip { font-size: 17px; padding: 3px 6px; }
  .chips { gap: 4px; }
  .wahlknopf { font-size: 17px; padding: 0 10px; height: 64px; }
}
</style>
