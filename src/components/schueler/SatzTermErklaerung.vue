<script setup lang="ts">
/* Erklärung zum Mitmachen für «Satz zu Term» (3 Karten). Das Kind macht auf jeder Karte selbst etwas.
   Karte 1: Im Satz auf «3 Schachteln» und auf «2 einzelne Stifte» tippen. Der Term entsteht Stück für Stück, die Stifte fallen ins Bild.
   Karte 2: Das richtige Zeichen wählen: «dazu» = +, «weg» = −. Die Stifte fliegen herein und wieder weg.
   Karte 3 («Jetzt du!»): Zum Satz den Term selbst eintippen. Zwei Versuche: erster Fehler = Tipp, zweiter = Lösung. */
import { computed, onBeforeUnmount, ref } from 'vue'
import type { ErklaerungsSatzTermMitmach } from '../../api'
import { bereinigeTermFeld, normiereTerm, termStimmt } from '../../api/termEingabe'
import SchachtelBild from './SchachtelBild.vue'

const props = defineProps<{ daten: ErklaerungsSatzTermMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)
const b = computed(() => props.daten.beispiel)
const f = computed(() => props.daten.frage)

/** Karte 1: wie viele Satzteile angetippt wurden (0, 1, 2) */
const teil = ref(0)
/** Karte 2: 0 = «dazu» fragen, 1 = + gezeigt, 2 = «weg» fragen, 3 = fertig */
const phase = ref(0)
const zeichenFehler = ref(0)
const zeichenMeldung = ref('')
/** Karte 3 */
const fehler = ref(0)
const fertig = ref<'offen' | 'richtig' | 'loesung'>('offen')
const eingabe = ref('')
const falschWackeln = ref(false)
const meldung = ref('')

const stifte = (x: number) => (x === 1 ? '1 Stift' : `${x} Stifte`)
const einzelne = (x: number) => (x === 1 ? '1 einzelnen Stift' : `${x} einzelne Stifte`)
const schachteln = (x: number) => (x === 1 ? '1 Schachtel' : `${x} Schachteln`)

const richtigTerm = computed(() => `${f.value.k}n+${f.value.r}`)
const erklaerungFalsch = (eingetippt: string) => {
  const { k, r } = f.value
  const t = normiereTerm(eingetippt)
  if (t === `${r}n+${k}`) return `Die Zahl vor dem n zählt die Schachteln. Hier sind es ${schachteln(k)}.`
  if (t === `${k + r}n`) return 'Die einzelnen Stifte liegen nicht in Schachteln. Sie kommen nur dazu.'
  if (t === `${k}n`) return `Die ${stifte(r)} fehlen noch. Sie kommen mit + dazu.`
  return 'Die Stifte kommen dazu. Dazu gehört +.'
}

let timer: ReturnType<typeof setTimeout> | null = null
onBeforeUnmount(() => { if (timer) clearTimeout(timer) })

function tippeTeil(n: number) {
  if (teil.value === n - 1) teil.value = n
}
function waehleZeichen(z: '+' | '−') {
  if (phase.value !== 0 && phase.value !== 2) return
  const soll = phase.value === 0 ? '+' : '−'
  if (z !== soll) {
    zeichenFehler.value += 1
    if (zeichenFehler.value < 2) {
      zeichenMeldung.value = soll === '+' ? 'Die Stifte kommen dazu. Dazu gehört +.' : 'Die Stifte werden weggenommen. Weg schreibt man mit −.'
      return
    }
  }
  zeichenFehler.value = 0
  zeichenMeldung.value = ''
  if (phase.value === 0) {
    phase.value = 1
    timer = setTimeout(() => { phase.value = 2 }, 1800)
  } else {
    phase.value = 3
  }
}
function tippe(e: Event) {
  const el = e.target as HTMLInputElement
  eingabe.value = bereinigeTermFeld(el.value)
  el.value = eingabe.value
}
function pruefe() {
  if (fertig.value !== 'offen' || !eingabe.value.trim()) return
  if (termStimmt(eingabe.value, richtigTerm.value)) { fertig.value = 'richtig'; meldung.value = ''; return }
  fehler.value += 1
  falschWackeln.value = true
  setTimeout(() => { falschWackeln.value = false }, 500)
  if (fehler.value >= 2) { fertig.value = 'loesung'; eingabe.value = richtigTerm.value; meldung.value = ''; return }
  meldung.value = erklaerungFalsch(eingabe.value)
}

const geloest = computed(() => (schritt.value === 0 ? teil.value >= 2 : schritt.value === 1 ? phase.value >= 3 : fertig.value !== 'offen'))
const geschafft = computed(() => !!props.ohneSperre || geloest.value)
const fehlerText = computed(() => (schritt.value === 2 && fertig.value === 'offen' ? meldung.value : schritt.value === 1 ? zeichenMeldung.value : ''))
const titel = computed(() => (['Vom Satz zum Term', 'Dazu und weg', 'Jetzt du!'])[schritt.value])
const zeile = computed(() => {
  const { k, r } = b.value
  if (schritt.value === 0) return teil.value === 0 ? '' : teil.value === 1 ? `${k}n` : `${k}n+${r}`
  if (schritt.value === 1) return phase.value === 1 ? `${k}n+${r}` : phase.value === 3 ? `${k}n−${r}` : `${k}n  ?  ${r}`
  return fertig.value === 'offen' ? '' : richtigTerm.value
})
const satz = computed(() => {
  const { k, r } = b.value
  if (schritt.value === 0) {
    if (teil.value === 0) return 'Ein Satz sagt, was in der Zeichnung liegt. Tippe im Satz auf die Schachteln.'
    if (teil.value === 1) return `${schachteln(k)} mit je n Stiften schreibt man ${k}n. Tippe jetzt auf die einzelnen Stifte.`
    return `${einzelne(r)} kommen mit + dazu. Der Satz heisst kurz ${k}n+${r}.`
  }
  if (schritt.value === 1) {
    if (phase.value === 0) return `Zu den ${schachteln(k)} ${r === 1 ? 'kommt' : 'kommen'} ${stifte(r)} dazu. Welches Zeichen gehört dazwischen?`
    if (phase.value === 1) return `Dazu schreibt man mit +: ${k}n+${r}.`
    if (phase.value === 2) return `Jetzt ${r === 1 ? 'wird' : 'werden'} ${stifte(r)} weggenommen. Welches Zeichen gehört dazwischen?`
    return `Weg schreibt man mit −: ${k}n−${r}.`
  }
  const { k: fk, r: fr } = f.value
  return fertig.value === 'offen'
    ? `Ben hat ${schachteln(fk)} und ${einzelne(fr)}. Schreibe es als Term.`
    : `${fk}n+${fr} heisst: ${schachteln(fk)} und ${einzelne(fr)}.`
})
const aufforderung = computed(() => (schritt.value === 0 ? 'Tippe im Satz auf die farbigen Stücke.' : schritt.value === 1 ? 'Wähle das Zeichen.' : 'Tippe den Term.'))
const anzahl = computed(() => (schritt.value === 2 ? f.value.k : b.value.k))
const lose = computed(() => {
  if (schritt.value === 0) return teil.value >= 2 ? b.value.r : 0
  if (schritt.value === 1) return phase.value === 1 || phase.value === 2 ? b.value.r : 0
  return f.value.r
})
const markiert = computed(() => (schritt.value === 0 && teil.value >= 1 ? b.value.k : 0))
const zeichenFrage = computed(() => schritt.value === 1 && (phase.value === 0 || phase.value === 2))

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

    <div :key="schritt" class="er__karte" aria-live="polite">
      <div class="er__text">
        <div class="er__titel"><span class="nr">{{ schritt + 1 }}</span>{{ titel }}</div>
        <p :key="satz" class="er__satz" :class="{ 'er__satz--ok': geloest }">{{ satz }}</p>
        <div class="er__melde" aria-live="polite">
          <p v-if="fehlerText" :key="fehlerText + zeichenFehler + fehler" class="er__meldung er__meldung--fehler">{{ fehlerText }}</p>
        </div>
      </div>

      <div class="er__buehne">
        <p v-if="schritt === 0" class="satzzeile">
          {{ 'Tim hat ' }}<button type="button" class="chip" :class="{ 'chip--dran': teil === 0, 'chip--fertig': teil >= 1 }" :disabled="teil !== 0" @click="tippeTeil(1)">{{ schachteln(b.k) }}</button>{{ ' und ' }}<button type="button" class="chip" :class="{ 'chip--dran': teil === 1, 'chip--fertig': teil >= 2 }" :disabled="teil !== 1" @click="tippeTeil(2)">{{ einzelne(b.r) }}</button>.
        </p>
        <SchachtelBild klein flug :reserviere="schritt === 2 ? f.r : b.r" :anzahl="anzahl" :lose="lose" :markiert="markiert" />
        <p class="term" :class="{ 'term--leer': !zeile }">{{ zeile || ' ' }}</p>
        <div v-if="zeichenFrage" class="zeichen" role="group" aria-label="Zeichen">
          <button type="button" class="zeichen__knopf" @click="waehleZeichen('+')">+</button>
          <button type="button" class="zeichen__knopf" @click="waehleZeichen('−')">−</button>
        </div>
        <form v-if="schritt === 2" class="eingaberei" @submit.prevent="pruefe">
          <label class="etikett" for="satzterm-eingabe">Term:</label>
          <input id="satzterm-eingabe" :value="eingabe" class="eingabe" :class="{ 'eingabe--falsch': falschWackeln, 'eingabe--ok': fertig !== 'offen' }" type="text" maxlength="10" autocomplete="off" autocapitalize="off" spellcheck="false" :disabled="fertig !== 'offen'" @input="tippe" />
          <button type="submit" class="pruefen" :disabled="fertig !== 'offen' || !eingabe.trim()">Prüfen</button>
        </form>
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

.fig-rein { animation: fig-rein 0.4s ease-out both; }

.pruefen { flex: none; height: 56px; min-width: 120px; padding: 0 26px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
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
@keyframes bereit { 0% { transform: scale(0.92); } 55% { transform: scale(1.07); } }

@media (prefers-reduced-motion: reduce) {
  .er__karte, .nr, .er__meldung { animation: none; }
}

@media (max-width: 760px) {
  .er h3 { font-size: 24px; }
  .er__titel { font-size: 22px; }
  .er__satz { font-size: 20px; min-height: 78px; }
  .weiter { flex: 1; justify-content: center; height: 56px; font-size: 20px; }
  .zurueck { height: 56px; }
  .er__fuss { flex-wrap: wrap; justify-content: stretch; }
  .er__sperre { width: 100%; text-align: center; font-size: 16px; }
}

.pruefen { margin-top: 16px; }
@media (max-width: 760px) {
}

.pruefen { margin-top: 12px; }
.aktion { margin-top: 14px; }
@media (max-width: 760px) {
}

@media (max-width: 760px) {
}

.er__buehne { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 392px; gap: 4px; }
.er__satz { min-height: 68px; }
@media (max-width: 760px) { .er__buehne { min-height: 322px; height: auto; padding-bottom: 8px; } }
.eingaberei { display: flex; align-items: center; justify-content: center; gap: 12px; margin-top: 10px; }
.etikett { font-size: 24px; font-weight: 700; color: var(--aufg-gold-text); }
.eingabe { width: 170px; height: 56px; box-sizing: border-box; text-align: center; font: inherit; font-size: 32px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 14px; outline: none; padding: 0 6px; }
.eingabe:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.eingabe--falsch { border-color: var(--aufg-falsch); animation: wackeln 0.45s ease-in-out; }
.eingabe--ok { border-color: var(--aufg-richtig); }
.eingaberei .pruefen { margin-top: 0; }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-7px); } 75% { transform: translateX(7px); } }
@media (max-width: 760px) { .eingabe { width: 130px; font-size: 26px; } .etikett { font-size: 20px; } }
</style>

<style scoped>
.term { margin: 10px 0 0; min-height: 52px; font-size: 40px; font-weight: 800; color: var(--aufg-gold-text); text-align: center; }
.term--leer { opacity: 0.3; }
.aktion { margin-top: 8px; }
@media (max-width: 760px) { .term { font-size: 30px; min-height: 40px; margin-top: 4px; } }

.satzzeile { margin: 0 0 6px; font-size: 24px; font-weight: 600; text-align: center; color: var(--aufg-frage-text); line-height: 1.6; text-wrap: balance; }
.chip { font: inherit; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); border: 3px solid var(--aufg-gold-rand); border-radius: 12px; padding: 2px 12px; cursor: pointer; }
.chip:disabled { cursor: default; }
.chip--dran { border-color: var(--aufg-antwort-a-1); background: var(--aufg-faerbe-hover); animation: chip-puls 1.1s ease-in-out infinite; }
.chip--fertig { border-color: var(--aufg-richtig-ring); color: var(--aufg-richtig); }
.zeichen { display: flex; gap: 14px; margin-top: 10px; }
.zeichen__knopf { width: 84px; height: 58px; border: 3px solid var(--aufg-gold-rand); border-radius: 14px; background: var(--aufg-zweit-flaeche); color: var(--aufg-frage-text); font: inherit; font-size: 36px; font-weight: 800; cursor: pointer; }
.zeichen__knopf:hover { border-color: var(--aufg-antwort-e-1); }
.term { white-space: pre; }
@keyframes chip-puls { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); } }
@media (prefers-reduced-motion: reduce) { .chip--dran { animation: none; } }
@media (max-width: 760px) { .satzzeile { font-size: 19px; } .zeichen__knopf { width: 72px; height: 52px; } }
</style>
