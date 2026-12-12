<script setup lang="ts">
/* Erklärung zum Mitmachen für «Rechnung mit Lücke».
   Schritt 1: Das Kind tippt Figur 4 Stück für Stück an (Start, dann jeder Schritt). Die Rechnung 4 + 3 + 3 + 3 entsteht.
   Schritt 2: Die gleichen Summanden werden kurz geschrieben: «4 + ☐ ⋅ 3». Das Kind trägt ein, wie oft.
   Schritt 3 («Jetzt du!»): andere Folge, andere Lücke («4 + 3 ⋅ ☐»). Zwei Versuche: erster Fehler = Tipp, zweiter = Lösung.
   «Weiter» geht erst, wenn der Schritt gelöst ist. */
import { computed, nextTick, ref } from 'vue'
import type { ErklaerungsHoelzchenRechnungMitmach } from '../../api'
import { hoelzchenAnzahl, hoelzchenMasse, hoelzchenPlaetze, hoelzchenZuwachs, type HoelzchenForm } from '../../api/hoelzchen'
import HoelzchenFigur from './HoelzchenFigur.vue'

const props = defineProps<{ daten: ErklaerungsHoelzchenRechnungMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const N = 4
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)
const form = computed<HoelzchenForm>(() => (schritt.value === 2 ? props.daten.frage.form : props.daten.form))
const z = computed(() => hoelzchenZuwachs(form.value))
const H = (m: number) => hoelzchenAnzahl(form.value, m)
const start = computed(() => H(1))
const ziel = computed(() => H(N))

/* ---------- Schritt 1: Figuren der Reihe nach antippen ---------- */
const naechste = ref(1)
const meldung = ref('')
const FIGS = computed(() => (schritt.value === 2 ? [1, 2, 3] : [1, 2, 3, 4]))
/** Nur die neuen Hölzchen einer Figur (bei Figur 1 alle) */
function neueIdx(fig: number): number[] {
  const l: number[] = []
  hoelzchenPlaetze(form.value, fig).forEach((p, i) => { if (p.fig === fig) l.push(i) })
  return l
}
function tippen(fig: number) {
  if (schritt.value !== 0 || naechste.value > N) return
  if (fig !== naechste.value) {
    meldung.value = fig < naechste.value ? 'Diese Figur hast du schon angetippt.' : `Tippe zuerst ${naechste.value === 1 ? 'Figur 1, den Start' : `Figur ${naechste.value}`}.`
    return
  }
  meldung.value = ''
  naechste.value += 1
}
const schritt1Fertig = computed(() => naechste.value > N)
const summanden = computed(() => [start.value, z.value, z.value, z.value].slice(0, Math.max(0, naechste.value - 1)))

/* ---------- Schritt 2 und 3: Lücke füllen ---------- */
const eingabe = ref(['', ''])
const stand = ref([
  { fehler: 0, fertig: 'offen' as 'offen' | 'richtig' | 'loesung', meldung: '' },
  { fehler: 0, fertig: 'offen' as 'offen' | 'richtig' | 'loesung', meldung: '' },
])
/** Gesuchte Zahl: Schritt 2 = wie oft (3), Schritt 3 = wie viele pro Schritt */
const gesucht = computed(() => (schritt.value === 1 ? N - 1 : z.value))
function nurZiffern(e: Event, k: number) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/\D/g, '').slice(0, 2)
  eingabe.value[k] = el.value
}
function pruefen() {
  const k = schritt.value - 1
  const s = stand.value[k]
  if (s.fertig !== 'offen' || eingabe.value[k] === '') return
  const v = Number(eingabe.value[k])
  if (v === gesucht.value) {
    s.fertig = 'richtig'
    s.meldung = ''
    return
  }
  s.fehler += 1
  if (s.fehler >= 2) {
    eingabe.value[k] = String(gesucht.value)
    s.fertig = 'loesung'
    s.meldung = ''
    return
  }
  s.meldung = v === ziel.value
    ? 'Das ist das Ergebnis. Gesucht ist die Zahl in der Lücke.'
    : v === N
      ? `Das ist die Nummer der Figur. Von Figur 1 bis Figur ${N} sind es ${N - 1} Schritte.`
      : `Setze deine Zahl ein und rechne nach: Kommt ${ziel.value} heraus?`
}

const geloest = computed(() => (schritt.value === 0 ? schritt1Fertig.value : stand.value[schritt.value - 1].fertig !== 'offen'))
const geschafft = computed(() => !!props.ohneSperre || geloest.value)
const aktuell = computed(() => (schritt.value > 0 ? stand.value[schritt.value - 1] : null))
const fehlerText = computed(() => (schritt.value === 0 ? meldung.value : aktuell.value?.fertig === 'offen' ? aktuell.value.meldung : ''))

const titel = computed(() => (['Eine Figur, eine Rechnung', 'Kürzer aufschreiben', 'Jetzt du!'])[schritt.value])
const satz = computed(() => {
  if (schritt.value === 0) return schritt1Fertig.value ? `Figur 4 hat ${ziel.value} Hölzchen.\nDie Rechnung zeigt den Start und die Schritte.` : 'Die Folge wächst in Schritten. Tippe Figur 1 an, dann jede weitere Figur der Reihe nach.'
  if (schritt.value === 1) return geloest.value ? `Das ${z.value} kommt ${N - 1} Mal dazu: ${N - 1} ⋅ ${z.value}.` : `Das ${z.value} kommt mehrmals dazu. Wie oft? Trage es in die Lücke ein.`
  return geloest.value ? 'So passt die Rechnung zur Figur.' : `Eine andere Folge. Figur 4 hat ${ziel.value} Hölzchen. Wie viele Hölzchen kommen bei jedem Schritt dazu?`
})
const aufforderung = computed(() => (schritt.value === 0 ? 'Tippe alle vier Figuren an.' : 'Trage die Zahl ein und tippe auf «Prüfen».'))
const rechnungLang = computed(() => [start.value, ...Array(N - 1).fill(z.value)].join(' + ') + ` = ${ziel.value}`)

const figB = computed(() => {
  const mobil = typeof window !== 'undefined' && window.innerWidth < 760
  const boxB = Math.min(640, (typeof window !== 'undefined' ? window.innerWidth : 700) - 72)
  const m = FIGS.value.map((n) => hoelzchenMasse(form.value, n))
  const b = m.map((v) => v.b * 64 + 36)
  const h = m.map((v) => v.h * 64 + 36)
  const sk = Math.min(...b.map((v, i) => Math.min(((boxB - 12 * FIGS.value.length) / FIGS.value.length) / v, (mobil ? 90 : 130) / h[i])))
  return b.map((v) => Math.round(v * sk))
})

const weiterVersteckt = ref(false)
function zurueck() { if (schritt.value > 0) schritt.value -= 1 }
function weiter() {
  if (!geschafft.value) return
  if (letzte.value) { emit('fertig'); return }
  weiterVersteckt.value = true
  schritt.value += 1
  nextTick(() => { weiterVersteckt.value = false })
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
          <p v-if="fehlerText" :key="fehlerText + (aktuell?.fehler ?? 0)" class="er__meldung er__meldung--fehler">{{ fehlerText }}</p>
        </div>
      </div>

      <div class="er__buehne">
        <div class="reihe">
          <div v-for="(fig, k) in FIGS" :key="fig" class="spalte">
            <button v-if="schritt === 0" type="button" class="figknopf" :class="{ 'figknopf--offen': fig === naechste }" :disabled="naechste > fig" :aria-label="`Figur ${fig} antippen`" @click="tippen(fig)">
              <HoelzchenFigur :form="form" :figur="fig" :breite="figB[k]" :getippt="naechste > fig ? neueIdx(fig) : undefined" />
            </button>
            <div v-else class="figknopf"><HoelzchenFigur :form="form" :figur="fig" :breite="figB[k]" /></div>
            <span class="figurname">Figur {{ fig }}</span>
            <span class="spr"><span v-if="schritt === 0 && fig > 1 && naechste > fig" class="pop">+{{ z }}</span></span>
          </div>
        </div>

        <div v-if="schritt === 0" class="rechnung" aria-live="polite">
          <span v-if="summanden.length === 0" class="rechnung__leer">?</span>
          <template v-else>
            <span v-for="(s, k) in summanden" :key="k" class="rechnung__teil pop">{{ k > 0 ? '+ ' : '' }}{{ s }}</span>
            <span v-if="schritt1Fertig" class="rechnung__teil pop">= {{ ziel }}</span>
          </template>
        </div>
        <template v-else>
          <div v-if="schritt === 1" class="rechnung rechnung--lang"><span class="rechnung__teil">{{ rechnungLang }}</span></div>
          <div class="rechnung">
            <template v-if="schritt === 1">
              <span class="rechnung__teil">{{ start }} +</span>
              <input class="eingabe" :class="{ 'eingabe--falsch': aktuell!.fehler > 0 && aktuell!.fertig === 'offen', 'eingabe--ok': geloest }" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" :value="eingabe[0]" :disabled="aktuell!.fertig !== 'offen'" aria-label="Wie oft kommt der Sprung dazu?" @input="nurZiffern($event, 0)" @keydown.enter.prevent="pruefen" />
              <span class="rechnung__teil">⋅ {{ z }} = {{ ziel }}</span>
            </template>
            <template v-else>
              <span class="rechnung__teil">{{ start }} + {{ N - 1 }} ⋅</span>
              <input class="eingabe" :class="{ 'eingabe--falsch': aktuell!.fehler > 0 && aktuell!.fertig === 'offen', 'eingabe--ok': geloest }" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" :value="eingabe[1]" :disabled="aktuell!.fertig !== 'offen'" aria-label="Wie viele Hölzchen kommen pro Schritt dazu?" @input="nurZiffern($event, 1)" @keydown.enter.prevent="pruefen" />
              <span class="rechnung__teil">= {{ ziel }}</span>
            </template>
          </div>
          <button v-if="aktuell!.fertig === 'offen'" type="button" class="pruefen" :disabled="eingabe[schritt - 1] === ''" @click="pruefen">Prüfen</button>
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
</style>
