<script setup lang="ts">
/* Erklärung zum Mitmachen für «Flächen aus Teilen» (Lernziel tv-6-4).
   Karte 1: Eine Figur aus Quadrat und Rechteck zerlegen, Teilflächen und Gesamtfläche als Term eintippen.
   Karte 2: Ein Loch ausschneiden, die Fläche des Lochs abziehen.
   Karte 3 («Jetzt du!»): Ein Dreieck ist ein halbes Rechteck, erst mit Zahlen, dann mit n.
   Zwei Versuche je Frage: erster Fehler = Tipp mit den Zahlen der Aufgabe, zweiter = Lösung. «Weiter» geht erst, wenn alles gelöst ist und sich nichts mehr bewegt. */
import { computed, nextTick, ref, watch } from 'vue'
import type { ErklaerungsFlaechenTermMitmach } from '../../api'
import { bereinigeTermFeld, termStimmt } from '../../api/termEingabe'

const props = defineProps<{ daten: ErklaerungsFlaechenTermMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const v3 = computed(() => props.daten.v % 3)
const S1 = computed(() => [3, 4, 2][v3.value]) /* Karte 1: Quadrat n² und Rechteck n mal S1 */
const S2 = computed(() => [3, 4, 2][v3.value]) /* Karte 2: Rechteck n mal n+S2 */
const T2 = computed(() => [2, 2, 3][v3.value]) /* Karte 2: Loch mit Seite T2 */
const H3 = computed(() => [4, 6, 2][v3.value]) /* Karte 3: Dreieck mit Grundseite 2n und Höhe H3 */
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)
interface Stand { fehler: number; q: number; fertig: 'offen' | 'richtig' | 'loesung'; meldung: string }
const neu = (): Stand => ({ fehler: 0, q: 0, fertig: 'offen', meldung: '' })
const stands = ref<Stand[]>([neu(), neu(), neu()])
const stand = computed(() => stands.value[schritt.value])
const laeuft = ref(false)
const warte = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
const eingabe = ref('')
const falschWackeln = ref(false)
const feld = ref<HTMLInputElement | null>(null)

interface Frage { art: 'zahl' | 'term'; soll: string; etikett: string }
const fragen = computed<Frage[]>(() => {
  if (schritt.value === 0) return [
    { art: 'term', soll: `${S1.value}n`, etikett: 'Rechteck:' },
    { art: 'term', soll: `n²+${S1.value}n`, etikett: 'Ganze Figur:' },
  ]
  if (schritt.value === 1) return [
    { art: 'term', soll: `n²+${S2.value}n`, etikett: 'Rechteck:' },
    { art: 'term', soll: `n²+${S2.value}n−${T2.value * T2.value}`, etikett: 'Übrig:' },
  ]
  return [
    { art: 'zahl', soll: String(6 * H3.value), etikett: 'Rechteck:' },
    { art: 'term', soll: `${H3.value}n`, etikett: 'Dreieck:' },
  ]
})
const frage = computed(() => fragen.value[stand.value.q])
const letzteFrage = computed(() => stand.value.q === fragen.value.length - 1)
const eingabeFrei = computed(() => stand.value.fertig === 'offen' && !laeuft.value)

watch(schritt, () => {
  laeuft.value = false
  eingabe.value = ''
  falschWackeln.value = false
  nextTick(() => feld.value?.focus())
}, { immediate: true })

async function ende(art: 'richtig' | 'loesung') {
  stand.value.fertig = art
  stand.value.meldung = ''
  laeuft.value = true
  await warte(art === 'richtig' ? 1000 : 1100)
  laeuft.value = false
}
async function naechsteFrage() {
  const s = stand.value
  s.q += 1
  s.fehler = 0
  s.meldung = ''
  eingabe.value = ''
  laeuft.value = true
  await warte(900)
  laeuft.value = false
  nextTick(() => feld.value?.focus())
}
function wackeln() {
  falschWackeln.value = false
  nextTick(() => { falschWackeln.value = true; setTimeout(() => { falschWackeln.value = false }, 500) })
}
function setzeHoch2() {
  eingabe.value = bereinigeTermFeld(eingabe.value + '²').slice(0, 10)
  nextTick(() => feld.value?.focus())
}
function tipp(): string {
  const q = stand.value.q
  if (schritt.value === 0) return q === 0 ? `Das Rechteck hat die Seiten n und ${S1.value}. Länge mal Breite.` : `Zähle die Flächen zusammen: das Quadrat n² und das Rechteck ${S1.value}n.`
  if (schritt.value === 1) return q === 0 ? `Das ganze Rechteck hat die Seiten n und n+${S2.value}. Multipliziere aus.` : `Das Loch hat die Fläche ${T2.value} mal ${T2.value}. Ziehe es ab.`
  return q === 0 ? `Das Rechteck hat die Seiten 6 und ${H3.value}. Rechne 6 mal ${H3.value}.` : `Das Rechteck hat die Fläche 2n mal ${H3.value}. Das Dreieck ist die Hälfte davon.`
}
async function pruefe() {
  const s = stand.value
  const t = eingabe.value.trim()
  if (laeuft.value || s.fertig !== 'offen' || !t) return
  const ok = frage.value.art === 'term' ? termStimmt(t, frage.value.soll) : t === frage.value.soll
  if (ok) return letzteFrage.value ? ende('richtig') : naechsteFrage()
  s.fehler += 1
  wackeln()
  if (s.fehler >= 2) return letzteFrage.value ? ende('loesung') : naechsteFrage()
  s.meldung = tipp()
}

const geloest = computed(() => stand.value.fertig !== 'offen' && !laeuft.value)
const geschafft = computed(() => !!props.ohneSperre || geloest.value)
const titel = computed(() => (['Figur zerlegen', 'Loch abziehen', 'Jetzt du!'])[schritt.value])
const satz = computed(() => {
  const s = stand.value
  if (schritt.value === 0) {
    if (s.fertig !== 'offen') return `Quadrat n² und Rechteck ${S1.value}n.\nZusammen: n²+${S1.value}n.`
    return s.q === 0 ? 'Die Figur besteht aus einem Quadrat\nund einem Rechteck. Wie gross ist das Rechteck?' : 'Wie gross ist die ganze Figur?'
  }
  if (schritt.value === 1) {
    if (s.fertig !== 'offen') return `Das Loch hat ${T2.value} mal ${T2.value} = ${T2.value * T2.value}.\nEs wird abgezogen: n²+${S2.value}n−${T2.value * T2.value}.`
    return s.q === 0 ? `Das ganze Rechteck hat die Seiten\nn und n+${S2.value}. Wie gross ist es?` : `Jetzt wird ein Quadrat mit der Seite ${T2.value}\nausgeschnitten. Wie gross ist der Rest?`
  }
  if (s.fertig !== 'offen') return `Das Dreieck ist halb so gross wie das Rechteck.\n${6 * H3.value} : 2 = ${3 * H3.value}, mit n: ${H3.value}n.`
  return s.q === 0 ? `Das Dreieck hat die Grundseite 2n und die Höhe ${H3.value}.\nBei n = 3 hat das Rechteck die Seiten 6 und ${H3.value}.` : 'Das Dreieck ist halb so gross wie\ndas Rechteck 2n mal ' + H3.value + '. Wie gross ist es?'
})
const aufforderung = 'Tippe die Antwort ein und tippe auf «Prüfen».'
const fehlerText = computed(() => (stand.value.fertig === 'offen' ? stand.value.meldung : ''))

/* Bild: Karte 1 */
const BW1 = computed(() => S1.value * 18)
const X1 = computed(() => (330 - 92 - BW1.value) / 2)
const rechteckFertig = computed(() => stand.value.q > 0 || stand.value.fertig !== 'offen')
const gesamtFertig = computed(() => stand.value.fertig !== 'offen')
/* Bild: Karte 2 */
const LOCH = computed(() => T2.value * 18)
const lochDa = computed(() => stand.value.q > 0 || stand.value.fertig !== 'offen')
const lochWeg = computed(() => stand.value.fertig !== 'offen')

const sperreRuft = ref(false)
const weiterVersteckt = ref(false)
function zurueck() {
  if (schritt.value > 0) schritt.value -= 1
}
function weiter() {
  if (!geschafft.value) {
    sperreRuft.value = false
    nextTick(() => { sperreRuft.value = true; setTimeout(() => { sperreRuft.value = false }, 900) })
    return
  }
  if (letzte.value) {
    emit('fertig')
    return
  }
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
          <p v-if="fehlerText" :key="fehlerText + stand.fehler" class="er__meldung er__meldung--fehler">{{ fehlerText }}</p>
        </div>
      </div>

      <div class="er__buehne">
        <div class="feld">
          <div class="rz">
            <svg v-if="schritt === 0" class="rz__svg rz__svg--b" viewBox="0 0 330 150" role="img" aria-label="Figur aus einem Quadrat und einem Rechteck">
              <rect :x="X1" y="30" width="92" height="92" class="bt bt--gross" />
              <rect :x="X1 + 92" y="30" :width="BW1" height="92" class="bt bt--rechteck" :class="{ 'bt--an': rechteckFertig }" />
              <text :x="X1 + 46" y="82" text-anchor="middle" class="bt__t">n²</text>
              <text :x="X1 + 92 + BW1 / 2" y="82" text-anchor="middle" class="bt__t">{{ rechteckFertig ? `${S1}n` : '?' }}</text>
              <text :x="X1 + 46" y="142" text-anchor="middle" class="fk__tt">n</text>
              <text :x="X1 + 92 + BW1 / 2" y="142" text-anchor="middle" class="fk__tt">{{ S1 }}</text>
              <text :x="X1 - 8" y="80" text-anchor="end" class="fk__tt">n</text>
              <text v-if="gesamtFertig" :x="165" y="18" text-anchor="middle" class="fk__tt">n²+{{ S1 }}n</text>
            </svg>
            <svg v-else-if="schritt === 1" class="rz__svg rz__svg--b" viewBox="0 0 330 150" role="img" aria-label="Rechteck mit einem ausgeschnittenen Quadrat">
              <rect x="110" y="10" width="110" height="122" class="bt bt--gross" />
              <rect :x="220 - LOCH" y="10" :width="LOCH" :height="LOCH" class="loch" :class="{ 'loch--da': lochDa, 'loch--weg': lochWeg }" />
              <text x="165" y="148" text-anchor="middle" class="fk__tt">n</text>
              <text x="103" y="76" text-anchor="end" class="fk__tt">n+{{ S2 }}</text>
              <text :x="220 - LOCH / 2" :y="10 + LOCH / 2 + 6" text-anchor="middle" class="fk__tt" :class="{ 'zahl--aus': !lochDa }">{{ T2 }}</text>
              <text x="165" y="76" text-anchor="middle" class="bt__t">{{ stand.q === 0 ? 'n²+' + S2 + 'n' : '' }}</text>
            </svg>
            <svg v-else class="rz__svg rz__svg--b" viewBox="0 0 330 150" role="img" :aria-label="`Dreieck mit der Grundseite 2n und der Höhe ${H3}`">
              <rect x="60" y="24" width="210" height="96" class="rechteck--strich" />
              <polygon points="60,120 270,120 165,24" class="dreieck" :class="{ 'dreieck--an': stand.q > 0 || stand.fertig !== 'offen' }" />
              <line x1="165" y1="24" x2="165" y2="120" class="hoehe" />
              <text x="165" y="142" text-anchor="middle" class="fk__tt">2n</text>
              <text x="156" y="80" text-anchor="end" class="fk__tt">{{ H3 }}</text>
            </svg>
          </div>

          <form v-if="eingabeFrei" class="eingaberei" @submit.prevent="pruefe">
            <label class="etikett2" :for="`fl-eingabe-${schritt}`">{{ frage.etikett }}</label>
            <input
              :id="`fl-eingabe-${schritt}`" :key="schritt + '-' + stand.q" ref="feld" v-model="eingabe" class="eingabe" :class="[{ 'eingabe--falsch': falschWackeln }, { 'eingabe--term': frage.art === 'term' }]" type="text"
              :inputmode="frage.art === 'term' ? 'text' : 'numeric'" :maxlength="frage.art === 'term' ? 10 : 3" autocomplete="off" autocapitalize="off" spellcheck="false" :disabled="laeuft"
              @input="frage.art === 'term' && (eingabe = bereinigeTermFeld(eingabe))"
            />
            <button v-if="frage.art === 'term'" type="button" class="hoch2" aria-label="Hoch 2 schreiben" :disabled="laeuft" @click="setzeHoch2">n²</button>
            <button type="submit" class="pruefen pruefen--klein" :disabled="!eingabe.trim() || laeuft">Prüfen</button>
          </form>
          <div v-else class="eingaberei eingaberei--leer" />
        </div>
      </div>
    </div>

    <div class="er__fuss">
      <button v-if="schritt > 0" type="button" class="zurueck" @click="zurueck">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
        Zurück
      </button>
      <span v-if="!geschafft" class="er__sperre" :class="{ 'er__sperre--ruft': sperreRuft }">{{ aufforderung }}</span>
      <button type="button" class="weiter" :class="{ 'weiter--frei': geschafft }" :aria-disabled="!geschafft" @click="weiter">
        <svg v-if="geschafft" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
        {{ letzte ? 'Verstanden' : 'Weiter' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.rz__svg--b { height: 190px; width: 330px; }
@media (max-width: 760px) { .rz__svg--b { height: 150px; width: 100%; } }
.hoch2 { height: 56px; min-width: 60px; padding: 0 12px; box-sizing: border-box; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); color: var(--aufg-frage-text); font: inherit; font-size: 24px; font-weight: 800; cursor: pointer; }
.hoch2:disabled { opacity: 0.5; cursor: not-allowed; }
@media (max-width: 760px) { .hoch2 { height: 50px; min-width: 52px; font-size: 20px; } }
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
.er__melde { display: flex; align-items: flex-start; justify-content: center; }
.er__meldung { margin: 0; font-size: 20px; font-weight: 600; animation: satz-rein 0.3s ease-out; }
.er__meldung--fehler { padding: 8px 14px; border-radius: 10px; border: 2px solid var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); color: var(--aufg-frage-text); }

.er__buehne { display: flex; flex-direction: column; align-items: center; justify-content: flex-start; min-height: 440px; }
.feld { width: min(640px, 100%); box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: 8px; }


.eingaberei { display: flex; align-items: center; justify-content: center; gap: 12px; min-height: 60px; flex-wrap: wrap; margin-top: 34px; }
.etikett2 { font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.eingabe { width: 88px; height: 56px; box-sizing: border-box; text-align: center; font: inherit; font-size: 30px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 14px; outline: none; padding: 0; }
.eingabe--term { width: 150px; }
.eingabe:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.eingabe--falsch { border-color: var(--aufg-falsch); animation: wackeln 0.45s ease-in-out; }
.pruefen--klein { min-width: 120px; }
.eingaberei { display: flex; align-items: center; justify-content: center; gap: 12px; min-height: 60px; flex-wrap: wrap; margin-top: 12px; }
.aktion { min-height: 60px; display: flex; align-items: center; justify-content: center; }

.pruefen { height: 56px; min-width: 220px; padding: 0 26px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.pruefen:disabled { opacity: 0.45; cursor: not-allowed; }

.zurueck { display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 16px; margin-right: auto; border: 0; border-radius: 12px; background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 600; cursor: pointer; opacity: 0.8; }
.zurueck:hover { opacity: 1; background: var(--aufg-zweit-flaeche); }
.er__fuss { display: flex; align-items: center; justify-content: flex-end; gap: 14px; }
.er__sperre { font-size: 18px; font-weight: 600; color: var(--aufg-frage-text); opacity: 0.75; text-align: right; }
.er__sperre--ruft { opacity: 1; color: var(--aufg-gold-1); animation: ruft 0.45s ease-in-out 2; }
.weiter { display: inline-flex; align-items: center; gap: 10px; height: 58px; padding: 0 26px; border: 2px solid var(--aufg-gold-rand); border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: not-allowed; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); opacity: 0.7; }
.weiter--frei { border-color: transparent; cursor: pointer; opacity: 1; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-kante); animation: bereit 0.9s ease-out; }



.rz { width: min(600px, 100%); min-height: 250px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; }
.rz__zeile { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px; }
.rz__zeile--falsch { animation: wackeln 0.45s ease-in-out; }
.seg { min-width: 54px; height: 60px; padding: 0 14px; box-sizing: border-box; display: grid; place-items: center; border-radius: 14px; border: 3px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); font: inherit; font-size: 30px; font-weight: 800; color: var(--aufg-frage-text); animation: bereit 0.5s ease-out; transition: background 0.4s, border-color 0.4s; }
.seg--klick { cursor: pointer; background: var(--aufg-antwort-a-1); color: var(--aufg-knopf-text); }
.seg--klick:hover:not(:disabled) { transform: translateY(-2px); }
.seg--klick:disabled { cursor: default; }
.seg--aktiv { background: var(--aufg-antwort-b-1); color: var(--aufg-knopf-text); }
.seg--erg { background: transparent; border-color: transparent; color: var(--aufg-richtig); }
.rz__wert { font-size: 24px; font-weight: 800; color: var(--aufg-gold-text); }

.rz__formel { font-size: 28px; font-weight: 800; color: var(--aufg-gold-text); min-height: 36px; }
.rz__svg { width: min(330px, 100%); height: 150px; display: block; }
.fk__f { fill: var(--aufg-antwort-a-1); fill-opacity: 0.4; stroke: var(--aufg-gold-rand); stroke-width: 3; transition: fill-opacity 0.5s; }
.fk__f--an { fill-opacity: 0.85; }
.fk__teil { stroke: var(--aufg-gold-rand); stroke-width: 3; stroke-dasharray: 60; stroke-dashoffset: 60; transition: stroke-dashoffset 0.8s ease-out; }
.fk__teil--an { stroke-dashoffset: 0; }
.qd { fill: var(--aufg-antwort-a-1); stroke: var(--aufg-gold-rand); stroke-width: 1; transition: fill 0.5s, r 0.5s, opacity 0.5s; }
.qd--neu { fill: var(--aufg-antwort-b-1); }
.qd--aus { opacity: 0; }
.qd--zeile { fill: var(--aufg-richtig); }
.fk__sp { fill: var(--aufg-antwort-b-1); fill-opacity: 0.0; transition: fill-opacity 0.5s; }
.fk__sp--an { fill-opacity: 0.7; }
.fl__rahmen { fill: var(--aufg-antwort-a-1); fill-opacity: 0.35; stroke: var(--aufg-gold-rand); stroke-width: 3; transition: fill-opacity 0.6s; }
.fl__rahmen--an { fill-opacity: 0.8; }
.fl__seite { stroke: var(--aufg-gold-rand); stroke-width: 6; stroke-linecap: round; transition: stroke 0.4s; }
.fl__seite--an { stroke: var(--aufg-antwort-b-1); stroke-width: 9; }
.fl__t { font-size: 26px; font-weight: 800; fill: var(--aufg-frage-text); font-family: inherit; }
.seg--richtig { background: var(--aufg-richtig); border-color: transparent; color: var(--aufg-knopf-text); }
.fig { transition: opacity 0.6s; }
.fig--aus { opacity: 0.0; }
.fk__tt { font-size: 13px; font-weight: 700; fill: var(--aufg-frage-text); font-family: inherit; }
.tab { display: flex; flex-direction: column; gap: 6px; }
.tab__z { display: flex; gap: 6px; align-items: center; }
.tab__k { width: 78px; text-align: right; padding-right: 8px; font-size: 20px; font-weight: 700; color: var(--aufg-gold-text); }
.tab__c { width: 56px; height: 46px; display: grid; place-items: center; border-radius: 10px; border: 2px solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); font-size: 24px; font-weight: 800; color: var(--aufg-frage-text); }
.tab__z:nth-child(3) .tab__c { transition: background 0.6s, opacity 0.6s; opacity: 0.55; }
.tab--fertig .tab__z:nth-child(3) .tab__c { opacity: 1; background: var(--aufg-antwort-b-1); color: var(--aufg-knopf-text); }
@media (max-width: 760px) { .tab__k { width: 62px; font-size: 17px; } .tab__c { width: 46px; height: 42px; font-size: 21px; } }
.bt { stroke: var(--aufg-gold-rand); stroke-width: 3; fill-opacity: 0.35; transition: fill-opacity 0.6s; }
.bt--gross { fill: var(--aufg-antwort-a-1); fill-opacity: 0.8; }
.bt--rechteck { fill: var(--aufg-antwort-b-1); }
.bt--klein { fill: var(--aufg-richtig); }
.bt--an { fill-opacity: 0.9; }
.bt__t { font-size: 22px; font-weight: 800; fill: var(--aufg-frage-text); font-family: inherit; }
.kach { display: flex; flex-direction: column; align-items: center; gap: 12px; }
.kach__kopf { font-size: 30px; font-weight: 800; color: var(--aufg-gold-text); }
.kach__reihe { display: flex; align-items: center; justify-content: center; gap: 6px; }
.kach__plus { font-size: 24px; font-weight: 800; color: var(--aufg-frage-text); }
.kachel { min-width: 56px; height: 56px; padding: 0 10px; box-sizing: border-box; display: grid; place-items: center; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); font-size: 24px; font-weight: 800; color: var(--aufg-knopf-text); animation: bereit 0.5s ease-out; }
.kachel--gross { background: var(--aufg-antwort-a-1); }
.kachel--rechteck { background: var(--aufg-antwort-b-1); }
.kachel--klein { background: var(--aufg-richtig); }
@media (max-width: 760px) { .kachel { min-width: 44px; height: 48px; font-size: 20px; padding: 0 6px; } .kach__kopf { font-size: 24px; } .kach__plus { font-size: 20px; } .kach__reihe { gap: 4px; } }
.loch { fill: var(--aufg-hinter, #1b2437); fill-opacity: 0; stroke: var(--aufg-gold-rand); stroke-width: 3; stroke-dasharray: 6 4; transition: fill-opacity 0.6s, stroke-opacity 0.6s; stroke-opacity: 0; }
.loch--da { fill-opacity: 0.85; stroke-opacity: 1; }
.loch--weg { fill-opacity: 1; }
.zahl--aus { opacity: 0; }
.rechteck--strich { fill: none; stroke: var(--aufg-gold-rand); stroke-width: 3; stroke-dasharray: 8 5; }
.dreieck { fill: var(--aufg-antwort-b-1); fill-opacity: 0.45; stroke: var(--aufg-gold-rand); stroke-width: 3; transition: fill-opacity 0.6s; }
.dreieck--an { fill-opacity: 0.95; }
.hoehe { stroke: var(--aufg-gold-rand); stroke-width: 2; stroke-dasharray: 6 4; }
@keyframes karte-rein { from { opacity: 0; transform: translateX(18px); } }
@keyframes satz-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes nr-pop { 0% { transform: scale(0.3); } 60% { transform: scale(1.25); } }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes ruft { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes bereit { 0% { transform: scale(0.92); } 55% { transform: scale(1.07); } }
@media (prefers-reduced-motion: reduce) { .er__karte, .nr, .er__meldung, .seg { animation: none; } }

@media (max-width: 760px) {
  .rz { min-height: 220px; }
  .rz__svg { height: 100px; }
  .rz { gap: 8px; }
  .rz__zeile--wahl { flex-wrap: nowrap; gap: 6px; }
  .rz__zeile--wahl .seg { font-size: 17px; height: 46px; padding: 0 8px; min-width: 0; white-space: nowrap; flex: none; }
  .er h3 { font-size: 24px; }
  .er__titel { font-size: 22px; }
  .er__satz { font-size: 20px; min-height: 78px; }
  .er__buehne { min-height: 410px; }
  .seg { min-width: 42px; height: 50px; padding: 0 9px; font-size: 24px; }
  .rz__wert { font-size: 20px; }
  .eingabe { width: 76px; height: 50px; font-size: 26px; }
  .etikett2 { font-size: 18px; }
  .eingabe { width: 76px; height: 50px; font-size: 26px; }
  .etikett2 { font-size: 18px; }
  .pruefen { min-width: 200px; font-size: 20px; }
  .pruefen--klein { min-width: 110px; }
  .weiter { flex: 1; justify-content: center; height: 56px; font-size: 20px; }
  .zurueck { height: 56px; }
  .er__fuss { flex-wrap: wrap; justify-content: stretch; }
  .er__sperre { width: 100%; text-align: center; font-size: 16px; }
}
</style>
