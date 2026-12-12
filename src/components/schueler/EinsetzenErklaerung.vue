<script setup lang="ts">
/* Erklärung zum Mitmachen für «Einsetzen» (3 Karten). Das Kind macht auf jeder Karte selbst etwas.
   Karte 1: Die Schachteln nacheinander füllen (Stifte fallen hinein), dann die Stifte zählen: 3n mit n = 4 ist 3 ⋅ 4.
   Karte 2: Erst 3 ⋅ 5 rechnen, dann Stifte dazulegen (fallen herein) und 3n+2 rechnen, dann Stifte wegnehmen (fliegen weg) und 3n−2 rechnen.
   Karte 3 («Jetzt du!»): Selbst rechnen. Zwei Versuche: erster Fehler = Tipp, zweiter = Lösung. */
import { computed, nextTick, ref, watch } from 'vue'
import type { ErklaerungsEinsetzenMitmach } from '../../api'
import SchachtelBild from './SchachtelBild.vue'

const props = defineProps<{ daten: ErklaerungsEinsetzenMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)
const e = computed(() => props.daten.eins)
const re = computed(() => props.daten.rechnen)
const f = computed(() => props.daten.frage)

/** Karte 1: wie viele Schachteln gefüllt sind; ob das Ergebnis eingegeben wurde */
const gefuellt = ref(0)
const c1Fertig = ref(false)
/** Karte 2: 0 = 3 ⋅ 5 eingeben, 1 = Stifte dazulegen, 2 = 3n+2 eingeben, 3 = Stifte wegnehmen, 4 = 3n−2 eingeben, 5 = fertig */
const stufe2 = ref(0)
const c3Fertig = ref(false)
const eingabe = ref('')
const fehler = ref(0)
const meldung = ref('')
const falschWackeln = ref(false)
const feld = ref<HTMLInputElement | null>(null)

const wertFrage = computed(() => (f.value.minus ? f.value.k * f.value.n - f.value.r : f.value.k * f.value.n + f.value.r))
const termFrage = computed(() => `${f.value.k}n${f.value.minus ? '−' : '+'}${f.value.r}`)
const fragRechnung = computed(() => `${f.value.k} ⋅ ${f.value.n} ${f.value.minus ? '−' : '+'} ${f.value.r}`)

/** Die Zahl, die das Kind gerade eingeben soll (oder null, wenn gerade keine Eingabe dran ist) */
const ziel = computed<number | null>(() => {
  if (schritt.value === 0) return gefuellt.value >= e.value.k && !c1Fertig.value ? e.value.k * e.value.n : null
  if (schritt.value === 1) {
    const { k, n, r } = re.value
    return stufe2.value === 0 ? k * n : stufe2.value === 2 ? k * n + r : stufe2.value === 4 ? k * n - r : null
  }
  return c3Fertig.value ? null : wertFrage.value
})
const tipp = computed(() => {
  const { k, n, r } = re.value
  if (schritt.value === 0) return `Zähle alle Stifte: ${Array(e.value.k).fill(e.value.n).join('+')}.`
  if (schritt.value === 1) {
    if (stufe2.value === 0) return `${k}n heisst ${k} ⋅ ${n}.`
    if (stufe2.value === 2) return `Zu ${k * n} kommen ${r} dazu: ${k * n} + ${r}.`
    return `Von ${k * n} gehen ${r} weg: ${k * n} − ${r}.`
  }
  return `Rechne zuerst ${f.value.k} ⋅ ${f.value.n}. Dann ${f.value.minus ? 'gehen' : 'kommen'} ${f.value.r} ${f.value.minus ? 'weg' : 'dazu'}.`
})

function pruefe() {
  const z = ziel.value
  if (z === null) return
  const t = eingabe.value.trim().replace(',', '.')
  if (t === '' || Number.isNaN(Number(t))) return
  if (Number(t) === z) return richtig()
  fehler.value += 1
  if (fehler.value >= 2) { eingabe.value = String(z); return richtig() }
  meldung.value = tipp.value
  falschWackeln.value = true
  setTimeout(() => { falschWackeln.value = false }, 500)
}
function richtig() {
  meldung.value = ''
  fehler.value = 0
  eingabe.value = ''
  if (schritt.value === 0) c1Fertig.value = true
  else if (schritt.value === 1) stufe2.value += 1
  else c3Fertig.value = true
}
function fuelle() {
  if (gefuellt.value < e.value.k) gefuellt.value += 1
}
function knopf2() {
  if (stufe2.value === 1 || stufe2.value === 3) stufe2.value += 1
}
watch([ziel, schritt], () => { void nextTick(() => feld.value?.focus({ preventScroll: true })) })

const geloest = computed(() => (schritt.value === 0 ? c1Fertig.value : schritt.value === 1 ? stufe2.value >= 5 : c3Fertig.value))
const geschafft = computed(() => !!props.ohneSperre || geloest.value)
const titel = computed(() => (['Zahl statt n', 'Dazu und weg', 'Jetzt du!'])[schritt.value])

const satz = computed(() => {
  const { k, n } = e.value
  if (schritt.value === 0) {
    if (gefuellt.value < k) return `Hier ist n = ${n}. In jede Schachtel kommen ${n} Stifte. Tippe auf «Schachtel füllen».`
    if (!c1Fertig.value) return `Das ist ${k}n mit n = ${n}. Wie viele Stifte sind es?`
    return `Für n setzt man ${n} ein: ${k}n heisst ${k} ⋅ ${n} = ${k * n}.`
  }
  if (schritt.value === 1) {
    const { k: k2, n: n2, r } = re.value
    switch (stufe2.value) {
      case 0: return `${k2}n+${r} mit n = ${n2}. Zuerst die Schachteln: Wie viel ist ${k2}n?`
      case 1: return `Jetzt ${r === 1 ? 'kommt' : 'kommen'} ${r} einzelne${r === 1 ? 'r' : ''} Stift${r === 1 ? '' : 'e'} dazu. Tippe auf «Stifte dazulegen».`
      case 2: return `Wie viel ist ${k2}n+${r} mit n = ${n2}?`
      case 3: return `Neue Rechnung: ${k2}n−${r}. Aus den Schachteln ${r === 1 ? 'wird' : 'werden'} ${r} Stift${r === 1 ? '' : 'e'} weggenommen. Tippe auf «Stifte wegnehmen».`
      case 4: return `Wie viel ist ${k2}n−${r} mit n = ${n2}?`
      default: return 'Zuerst rechnet man das Mal. Dann kommt das Dazu oder das Weg.'
    }
  }
  return c3Fertig.value ? `${fragRechnung.value} = ${wertFrage.value}.` : `n = ${f.value.n}. Wie viel ist ${termFrage.value}?`
})
const zeile = computed(() => {
  const { k, n } = e.value
  if (schritt.value === 0) {
    if (c1Fertig.value) return `${k}n = ${k} ⋅ ${n} = ${k * n}`
    if (gefuellt.value === 0) return `${k}n`
    return Array(gefuellt.value).fill(n).join('+')
  }
  if (schritt.value === 1) {
    const { k: k2, n: n2, r } = re.value
    switch (stufe2.value) {
      case 0: return `${k2}n+${r}`
      case 1: return `${k2} ⋅ ${n2} = ${k2 * n2}`
      case 2: return `${k2 * n2} + ${r} = ?`
      case 3: return `${k2 * n2} + ${r} = ${k2 * n2 + r}`
      case 4: return `${k2 * n2} − ${r} = ?`
      default: return `${k2 * n2} − ${r} = ${k2 * n2 - r}`
    }
  }
  return c3Fertig.value ? `${fragRechnung.value} = ${wertFrage.value}` : termFrage.value
})
const aufforderung = computed(() => {
  if (ziel.value !== null) return 'Tippe das Ergebnis ein.'
  if (schritt.value === 0) return 'Fülle die Schachteln.'
  return stufe2.value === 1 ? 'Lege die Stifte dazu.' : 'Nimm die Stifte weg.'
})
const bild = computed(() => {
  if (schritt.value === 0) return { anzahl: e.value.k, stifte: e.value.n, gefuellt: gefuellt.value, lose: 0, weg: 0, reserviere: 0 }
  if (schritt.value === 1) {
    const { k, n, r } = re.value
    return { anzahl: k, stifte: n, gefuellt: k, lose: stufe2.value === 2 || stufe2.value === 3 ? r : 0, weg: stufe2.value >= 4 ? r : 0, reserviere: r }
  }
  const { k, n, r, minus } = f.value
  return { anzahl: k, stifte: n, gefuellt: k, lose: !minus ? r : 0, weg: minus && c3Fertig.value ? r : 0, reserviere: r }
})
const schild = computed(() => `n = ${schritt.value === 0 ? e.value.n : schritt.value === 1 ? re.value.n : f.value.n}`)
const knopfText = computed(() => (stufe2.value === 1 ? 'Stifte dazulegen' : 'Stifte wegnehmen'))
const zeigeKnopf2 = computed(() => schritt.value === 1 && (stufe2.value === 1 || stufe2.value === 3))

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
          <p v-if="meldung" :key="meldung + fehler" class="er__meldung er__meldung--fehler">{{ meldung }}</p>
        </div>
      </div>

      <div class="er__buehne">
        <SchachtelBild klein flug offen :schild="schild" :anzahl="bild.anzahl" :stifte="bild.stifte" :gefuellt="bild.gefuellt" :lose="bild.lose" :weg="bild.weg" :reserviere="bild.reserviere" />
        <p :key="zeile" class="term" :class="{ 'term--leer': !zeile }">{{ zeile || '·' }}</p>
        <div v-if="schritt === 0 && gefuellt < e.k" class="nreihe" role="group" aria-label="Schachteln füllen">
          <button v-for="i in e.k" :key="i" type="button" class="chip" :class="{ 'chip--dran': i - 1 === gefuellt, 'chip--fertig': i - 1 < gefuellt }" :disabled="i - 1 !== gefuellt" @click="fuelle">Schachtel füllen</button>
        </div>
        <button v-if="zeigeKnopf2" type="button" class="pruefen aktion" @click="knopf2">{{ knopfText }}</button>
        <form v-if="ziel !== null" class="eingaberei" @submit.prevent="pruefe">
          <label class="etikett" for="einsetzen-eingabe">Ergebnis:</label>
          <input id="einsetzen-eingabe" ref="feld" v-model="eingabe" class="eingabe" :class="{ 'eingabe--falsch': falschWackeln }" type="text" inputmode="numeric" maxlength="2" autocomplete="off" />
          <button type="submit" class="pruefen" :disabled="!eingabe.trim()">Prüfen</button>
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

.er__buehne { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 330px; gap: 4px; }
.er__satz { min-height: 68px; }
@media (max-width: 760px) { .er__buehne { min-height: 0; height: auto; padding-bottom: 8px; } }
</style>

<style scoped>
.term { margin: 10px 0 0; min-height: 52px; font-size: 40px; font-weight: 800; color: var(--aufg-gold-text); font-style: italic; text-align: center; }
.term--leer { opacity: 0.3; }
.aktion { margin-top: 8px; }
.optionen { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; width: 100%; max-width: 420px; margin-top: 10px; }
.option { height: 58px; border: 3px solid var(--aufg-gold-rand); border-radius: 14px; background: var(--aufg-zweit-flaeche); color: var(--aufg-frage-text); font: inherit; font-size: 26px; font-weight: 800; font-style: italic; cursor: pointer; }
.option:hover:not(:disabled) { border-color: var(--aufg-antwort-e-1); }
.option:disabled { cursor: default; }
.option--ok { border-color: var(--aufg-richtig-ring); background: rgba(47, 224, 107, 0.16); }
.option--falsch { border-color: var(--aufg-falsch-ring); }
@media (max-width: 760px) { .term { font-size: 30px; min-height: 40px; margin-top: 4px; } .option { height: 50px; font-size: 22px; } .optionen { gap: 8px; } }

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

.nreihe { display: flex; gap: 10px; margin-top: 10px; flex-wrap: wrap; justify-content: center; }
.chip { height: 52px; padding: 0 16px; font: inherit; font-size: 20px; font-weight: 700; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); border: 3px solid var(--aufg-gold-rand); border-radius: 12px; cursor: pointer; }
.chip:disabled { cursor: default; opacity: 0.5; }
.chip--dran { opacity: 1; border-color: var(--aufg-antwort-a-1); background: var(--aufg-faerbe-hover); animation: chip-puls 1.1s ease-in-out infinite; }
.chip--fertig { opacity: 1; border-color: var(--aufg-richtig-ring); color: var(--aufg-richtig); }
.term { white-space: pre; animation: satz-rein 0.3s ease-out; }
.eingaberei { display: flex; align-items: center; justify-content: center; gap: 12px; margin-top: 10px; }
.etikett { font-size: 22px; font-weight: 700; color: var(--aufg-frage-text); }
.eingabe { width: 88px; height: 56px; box-sizing: border-box; text-align: center; font: inherit; font-size: 34px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 14px; outline: none; padding: 0; }
.eingabe:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.eingabe--falsch { border-color: var(--aufg-falsch); animation: wackeln 0.45s ease-in-out; }
.eingaberei .pruefen { margin-top: 0; }
@keyframes chip-puls { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); } }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@media (prefers-reduced-motion: reduce) { .chip--dran, .term, .eingabe--falsch { animation: none; } }
@media (max-width: 760px) { .chip { height: 46px; font-size: 17px; } .eingabe { width: 72px; height: 50px; font-size: 28px; } .etikett { font-size: 18px; } }
</style>
