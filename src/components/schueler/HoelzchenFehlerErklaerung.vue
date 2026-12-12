<script setup lang="ts">
/* Erklärung zum Mitmachen für «Fehler in der Tabelle finden».
   Schritt 1: Das Kind tippt zwischen den Zellen auf die Sprünge. Überall kommen gleich viele dazu.
   Schritt 2: Eine Zahl passt nicht (rote Sprünge). Das Kind tippt sie an und verbessert sie.
   Schritt 3 («Jetzt du!»): andere Folge, ohne Hilfe. In Schritt 2 und 3: pro Teil zwei Versuche, erster Fehler = Tipp, zweiter = Lösung.
   «Weiter» geht erst, wenn der Schritt gelöst ist. */
import { computed, nextTick, ref } from 'vue'
import type { ErklaerungsHoelzchenFehlerMitmach } from '../../api'
import { hoelzchenAnzahl, hoelzchenZuwachs, type HoelzchenForm } from '../../api/hoelzchen'

const props = defineProps<{ daten: ErklaerungsHoelzchenFehlerMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)
const form = computed<HoelzchenForm>(() => (schritt.value === 2 ? props.daten.frage.form : props.daten.form))
const z = computed(() => hoelzchenZuwachs(form.value))
const H = (m: number) => hoelzchenAnzahl(form.value, m)
const SP = [1, 2, 3, 4, 5]
/** Nummer der falschen Spalte (0 beginnend) pro Schritt */
const fehlerIdx = computed(() => (schritt.value === 1 ? 3 : 2))
const richtig = computed(() => SP.map(H))
const angezeigt = computed(() => (schritt.value === 0 ? richtig.value : richtig.value.map((w, i) => (i === fehlerIdx.value ? (schritt.value === 1 ? w - 1 : w + 1) : w))))

/* ---------- Schritt 1: Sprünge antippen ---------- */
const sprungOffen = ref<boolean[]>([false, false, false, false])
const schritt1Fertig = computed(() => sprungOffen.value.every(Boolean))
function sprungZeigen(k: number) {
  sprungOffen.value = sprungOffen.value.map((x, i) => (i === k ? true : x))
}

/* ---------- Schritt 2 und 3: Fehler finden und verbessern ---------- */
type Stand = { teil: 'tippen' | 'eingeben' | 'fertig'; fehler: number; meldung: string; stimmt: number[]; ein: string; ergebnis: '' | 'richtig' | 'falsch'; geloest: boolean }
const leer = (): Stand => ({ teil: 'tippen', fehler: 0, meldung: '', stimmt: [], ein: '', ergebnis: '', geloest: false })
const staende = ref<Stand[]>([leer(), leer()])
const st = computed(() => (schritt.value > 0 ? staende.value[schritt.value - 1] : null))
function tippen(i: number) {
  const s = st.value
  if (!s || s.teil !== 'tippen') return
  if (i === fehlerIdx.value) {
    s.teil = 'eingeben'
    s.fehler = 0
    s.meldung = ''
    return
  }
  s.stimmt = [...s.stimmt, i]
  s.fehler += 1
  if (s.fehler >= 2) {
    s.meldung = ''
    s.teil = 'eingeben'
    s.fehler = 0
    return
  }
  const dav = i > 0 ? angezeigt.value[i - 1] : null
  s.meldung = i === 0 ? 'Figur 1 stimmt. Prüfe die nächsten Zahlen.' : i - 1 === fehlerIdx.value ? `Figur ${i + 1} stimmt. Prüfe die Zahl davor.` : `Figur ${i + 1}: ${dav} + ${z.value} = ${angezeigt.value[i]}. Das passt.`
}
function nurZiffern(e: Event) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/\D/g, '').slice(0, 2)
  if (st.value) st.value.ein = el.value
}
function pruefen() {
  const s = st.value
  if (!s || s.teil !== 'eingeben' || s.ein === '') return
  const v = Number(s.ein)
  const soll = richtig.value[fehlerIdx.value]
  if (v === soll) {
    s.teil = 'fertig'
    s.geloest = true
    s.ergebnis = 'richtig'
    s.meldung = ''
    return
  }
  s.fehler += 1
  if (s.fehler >= 2) {
    s.ein = String(soll)
    s.teil = 'fertig'
    s.geloest = true
    s.ergebnis = 'richtig'
    s.meldung = ''
    return
  }
  s.ergebnis = 'falsch'
  s.meldung = v === angezeigt.value[fehlerIdx.value] ? 'Das ist die falsche Zahl aus der Tabelle. Gesucht ist die richtige.' : 'Rechne von der Zahl davor weiter. Wie viele kommen dazu?'
}
const marke = (i: number): string => {
  const s = st.value
  if (!s) return ''
  if (i === fehlerIdx.value) return s.teil === 'fertig' ? 'richtig' : s.teil === 'eingeben' ? (s.ergebnis === 'falsch' ? 'falsch' : 'gewaehlt') : ''
  return s.stimmt.includes(i) ? 'stimmt' : ''
}

const geloest = computed(() => (schritt.value === 0 ? schritt1Fertig.value : !!st.value?.geloest))
const geschafft = computed(() => !!props.ohneSperre || geloest.value)
const fehlerText = computed(() => (st.value && st.value.teil !== 'fertig' ? st.value.meldung : ''))
const fehlerKey = computed(() => `${schritt.value}-${st.value?.fehler ?? 0}-${st.value?.teil ?? ''}`)

const titel = computed(() => (['Jeder Schritt gleich gross', 'Welche Zahl passt nicht?', 'Jetzt du!'])[schritt.value])
const satz = computed(() => {
  if (schritt.value === 0) return schritt1Fertig.value ? `Bei jeder neuen Figur kommen ${z.value} Hölzchen dazu.\nDas ist bei allen Figuren gleich.` : 'Von Figur zu Figur kommen Hölzchen dazu. Tippe zwischen zwei Zahlen: Wie viele kommen dazu?'
  const s = st.value!
  if (schritt.value === 1) {
    if (s.teil === 'tippen') return `Die roten Sprünge sind nicht ${z.value}. Eine Zahl ist falsch. Tippe auf die falsche Zahl.`
    if (s.teil === 'eingeben') return `Das ist die falsche Zahl. Wie viele Hölzchen hat Figur ${fehlerIdx.value + 1} wirklich?`
    return `Figur ${fehlerIdx.value + 1}: ${richtig.value[fehlerIdx.value - 1]} + ${z.value} = ${richtig.value[fehlerIdx.value]}. Jetzt passen alle Sprünge.`
  }
  if (s.teil === 'tippen') return 'Eine andere Folge. In der Tabelle ist eine Zahl falsch. Tippe auf die falsche Zahl.'
  if (s.teil === 'eingeben') return `Wie viele Hölzchen hat Figur ${fehlerIdx.value + 1} wirklich?`
  return 'So findest du einen Fehler: Prüfe Zahl für Zahl, ob der Sprung immer gleich ist.'
})
const aufforderung = computed(() => (schritt.value === 0 ? 'Tippe auf alle vier Sprünge.' : st.value?.teil === 'eingeben' ? 'Trage die Zahl ein und tippe auf «Prüfen».' : 'Tippe auf die falsche Zahl.'))
/** Sprung zwischen Spalte k-1 und k in der Tabelle (Schritt 2) */
const diff = (k: number) => angezeigt.value[k] - angezeigt.value[k - 1]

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
          <p v-if="fehlerText" :key="fehlerKey" class="er__meldung er__meldung--fehler">{{ fehlerText }}</p>
        </div>
      </div>

      <div class="er__buehne">
        <div class="tabelle">
          <template v-for="(f, k) in SP" :key="f">
            <div v-if="k > 0" class="luecke">
              <span class="zelle--platz" />
              <span class="sprungfeld">
                <button v-if="schritt === 0 && !sprungOffen[k - 1]" type="button" class="sprung sprung--offen" :aria-label="`Sprung von Figur ${k} zu Figur ${k + 1} zeigen`" @click="sprungZeigen(k - 1)">+?</button>
                <span v-else-if="schritt === 0" class="sprung pop">+{{ z }}</span>
                <span v-else-if="schritt === 1 && st!.teil !== 'fertig'" class="sprung" :class="{ 'sprung--falsch': diff(k) !== z }">+{{ diff(k) }}</span>
                <span v-else-if="schritt === 1" class="sprung pop">+{{ z }}</span>
                <span v-else-if="schritt === 2 && st!.teil === 'fertig'" class="sprung pop">+{{ z }}</span>
              </span>
            </div>
            <div class="spalte2">
              <div class="zelle zelle--kopf">{{ f }}</div>
              <input v-if="schritt > 0 && st!.teil === 'eingeben' && fehlerIdx === k" class="zelle zelle--feld" :class="marke(k) ? `zelle--${marke(k)}` : ''" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" :value="st!.ein" :aria-label="`Richtige Zahl für Figur ${f}`" @input="nurZiffern" @keydown.enter.prevent="pruefen" />
              <button v-else-if="schritt > 0" type="button" class="zelle zelle--knopf" :class="marke(k) ? `zelle--${marke(k)}` : ''" :disabled="st!.teil !== 'tippen'" :aria-label="`Figur ${f}: ${angezeigt[k]} Hölzchen`" @click="tippen(k)">{{ st!.teil === 'fertig' && fehlerIdx === k ? st!.ein : angezeigt[k] }}</button>
              <div v-else class="zelle">{{ angezeigt[k] }}</div>
            </div>
          </template>
        </div>

        <button v-if="schritt > 0 && st!.teil === 'eingeben'" type="button" class="pruefen" :disabled="st!.ein === ''" @click="pruefen">Prüfen</button>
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

.er__buehne { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 250px; gap: 0; }
.reihe { display: flex; align-items: flex-end; justify-content: center; gap: 22px; }
.spalte { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 8px; }
.zaehler-platz { height: 46px; display: grid; place-items: center; }
.zaehler { min-width: 46px; height: 46px; padding: 0 8px; box-sizing: border-box; display: grid; place-items: center; border-radius: 50%; font-size: 26px; font-weight: 800; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 3px 0 var(--aufg-gold-kante); animation: zahl-pop 0.25s ease-out; }
.figknopf { display: grid; place-items: end center; padding: 4px; margin: 0; border: 0; background: transparent; border-radius: 14px; cursor: pointer; font: inherit; }
.figknopf:disabled { cursor: default; }
.figknopf--offen { animation: laden 1.4s ease-in-out infinite; }

.zelle { box-sizing: border-box; width: 100%; min-width: 74px; height: 64px; display: grid; place-items: center; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); font: inherit; font-size: 32px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); text-align: center; padding: 0 4px; }
.zelle--kopf { height: 46px; font-size: 20px; background: var(--aufg-gold-hinter); border-color: transparent; color: var(--aufg-gold-text); }
.zelle--leer { border-style: dashed; }
.zelle--feld { outline: none; border-style: dashed; }
.zelle--feld:focus { border-style: solid; border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.zelle--richtig { border-style: solid; border-color: var(--aufg-richtig-ring); background: rgba(47, 224, 107, 0.16); }
.zelle--falsch { border-style: solid; border-color: var(--aufg-falsch-ring); animation: wackeln 0.45s ease-in-out; }
.zelle:disabled { opacity: 1; }
.spalte > .zelle { margin-top: 0; }
.spalte > .zelle--kopf { margin-top: 10px; }
.pop { animation: zahl-pop 0.45s ease-out; }

.tabelle { display: flex; align-items: flex-start; justify-content: center; gap: 0; width: 100%; }
.spalte2 { display: flex; flex-direction: column; gap: 6px; flex: 1 1 0; min-width: 0; max-width: 84px; }
.luecke { display: flex; flex-direction: column; gap: 6px; flex: 0 0 84px; align-items: center; }
.zelle--platz { height: 46px; }
.sprungfeld { height: 64px; display: flex; align-items: center; justify-content: center; gap: 2px; font-size: 24px; font-weight: 800; color: var(--aufg-gold-text); border-bottom: 0; }
.sprung { padding: 4px 10px; border-radius: 999px; background: var(--aufg-gold-hinter); border: 2px solid var(--aufg-gold-rand); font-size: 22px; font-weight: 800; color: var(--aufg-gold-text); }

.eingabe { box-sizing: border-box; text-align: center; font: inherit; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 12px; outline: none; padding: 0; }
.eingabe--klein { width: 54px; height: 50px; font-size: 26px; }
.eingabe:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.eingabe--falsch { border-color: var(--aufg-falsch); animation: wackeln 0.45s ease-in-out; }
.eingabe--ok { border-color: var(--aufg-richtig-ring); }
.pruefen { flex: none; margin-top: 20px; height: 56px; min-width: 120px; padding: 0 26px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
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
@keyframes zahl-pop { 0% { transform: scale(0.4); } 60% { transform: scale(1.25); } }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes bereit { 0% { transform: scale(0.92); } 55% { transform: scale(1.07); } }
@keyframes laden { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
@media (prefers-reduced-motion: reduce) { .er__karte, .nr, .er__meldung, .pop, .zaehler, .figknopf--offen, .weiter--frei { animation: none; } }

@media (max-width: 760px) {
  .er h3 { font-size: 24px; }
  .er__titel { font-size: 22px; }
  .er__satz { font-size: 20px; min-height: 78px; }
  .reihe { gap: 8px; }
  .zelle { min-width: 0; height: 54px; font-size: 24px; padding: 0; }
  .zelle--kopf { height: 40px; font-size: 15px; }
  .luecke { flex: 0 0 0; width: 0; position: relative; overflow: visible; }
  .luecke .sprungfeld { position: absolute; top: 0; left: 50%; translate: -50% 0; height: 40px; z-index: 1; }
  .spalte2 .zelle--kopf { width: 34px; align-self: center; }
  .spalte2 { max-width: none; padding: 0 3px; }
  .plus { display: none; }
  .sprungfeld { height: 54px; font-size: 16px; }
  .zelle--platz { height: 40px; }
  .sprung { padding: 2px 4px; font-size: 14px; }
  .eingabe--klein { width: 38px; height: 40px; font-size: 20px; border-radius: 8px; }
  .weiter { flex: 1; justify-content: center; height: 56px; font-size: 20px; }
  .zurueck { height: 56px; }
  .er__fuss { flex-wrap: wrap; justify-content: stretch; }
  .er__sperre { width: 100%; text-align: center; font-size: 16px; }
  .er__buehne { height: 230px; }
}

.zelle--knopf { cursor: pointer; }
.zelle--knopf:disabled { cursor: default; opacity: 1; }
.zelle--knopf:not(:disabled):hover { border-color: var(--aufg-antwort-e-1); }
.zelle--stimmt { border-color: var(--aufg-richtig-ring); background: rgba(47, 224, 107, 0.16); }
.zelle--gewaehlt { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.zelle--richtig { border-style: solid; border-color: var(--aufg-richtig-ring); background: rgba(47, 224, 107, 0.16); }
.sprung--offen { cursor: pointer; border-style: dashed; font: inherit; font-size: 22px; font-weight: 800; animation: laden 1.4s ease-in-out infinite; }
.sprung--falsch { border-color: var(--aufg-falsch-ring); background: var(--aufg-falsch-hinter); color: var(--aufg-frage-text); }
</style>
