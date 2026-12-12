<script setup lang="ts">
/* Erklärung zum Mitmachen für «Figur legen».
   Karte 1: Das Kind lässt aus Figur 1 die Figur 2 entstehen (die neuen Hölzchen leuchten).
   Karte 2: Das Kind legt die neuen Hölzchen für Figur 3 selbst. Die früheren Figuren liegen schon da.
   Karte 3 («Jetzt du!»): andere Folge. Zwei Versuche: erster Fehler = kurzer Tipp, zweiter Fehler = die Lösung wird gezeigt.
   «Weiter» geht erst, wenn die Karte gelöst ist. */
import { computed, nextTick, ref } from 'vue'
import type { ErklaerungsHoelzchenMitmach } from '../../api'
import { hoelzchenAnzahl, hoelzchenMasse, hoelzchenPlaetze, hoelzchenZuwachs, einNeuesWort, type HoelzchenForm } from '../../api/hoelzchen'
import HoelzchenRaster from './HoelzchenRaster.vue'
import HoelzchenFigur from './HoelzchenFigur.vue'

const props = defineProps<{ daten: ErklaerungsHoelzchenMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const schritt = ref(0)
const letzte = computed(() => schritt.value === ANZAHL - 1)

/** Die beiden Karten zum Legen: Form und Nummer der Figur, die das Kind legt.
 *  Karte 2: Die früheren Figuren liegen schon da (vor). Karte 3: Das Kind legt die ganze Figur selbst. Das Feld hat immer auch Plätze für die nächste Figur. */
const legeKarten = computed<{ form: HoelzchenForm; n: number; vor: boolean; zeige: number[] }[]>(() => [
  { form: props.daten.form, n: 3, vor: true, zeige: [1, 2] },
  { form: props.daten.frage.form, n: props.daten.frage.n, vor: false, zeige: Array.from({ length: props.daten.frage.n - 1 }, (_, i) => i + 1) },
])

/* Karte 1: erst Figur 1, nach dem Tippen Figur 2 mit den neuen Hölzchen */
const figur2Da = ref(false)
/** Während Figur 2 entsteht: Wie viele neue Hölzchen liegen schon? */
const neuLegen = ref(0)
const legtGerade = ref(false)
const figur2Breite = computed(() => {
  const mobil = typeof window !== 'undefined' && window.innerWidth < 760
  const b = hoelzchenMasse(props.daten.form, 2)
  return Math.round(Math.min((mobil ? 300 : 420) / (b.b * 64 + 36), (mobil ? 130 : 170) / (b.h * 64 + 36)) * (b.b * 64 + 36))
})
async function figur2Legen() {
  if (legtGerade.value || figur2Da.value) return
  legtGerade.value = true
  const n = hoelzchenZuwachs(props.daten.form)
  for (let k = 1; k <= n; k++) {
    await new Promise((r) => setTimeout(r, k === 1 ? 250 : 550))
    neuLegen.value = k
  }
  await new Promise((r) => setTimeout(r, 600))
  figur2Da.value = true
  legtGerade.value = false
}

/* Karten 2 und 3: Zustand pro Karte */
type Stand = { gelegt: boolean[]; fehler: number; fertig: 'offen' | 'richtig' | 'loesung'; meldung: string }
const vorbelegt = (k: { form: HoelzchenForm; n: number; vor: boolean }) => hoelzchenPlaetze(k.form, k.n + 1).map((p) => k.vor && p.fig < k.n)
const staende = ref<Stand[]>(legeKarten.value.map((k) => ({ gelegt: vorbelegt(k), fehler: 0, fertig: 'offen', meldung: '' })))
const legeNr = computed(() => schritt.value - 1)
const lege = computed(() => (legeNr.value >= 0 ? legeKarten.value[legeNr.value] : null))
const stand = computed(() => (legeNr.value >= 0 ? staende.value[legeNr.value] : null))
const geloest = computed(() => (schritt.value === 0 ? figur2Da.value : stand.value?.fertig !== 'offen'))
const geschafft = computed(() => !!props.ohneSperre || geloest.value)

/** Breite des Feldes: so gross wie die Figur, höchstens so breit wie die Karte (wie in der Aufgabe: ein Hölzchen etwa gleich lang) */
const feldBreite = computed(() => (lege.value ? Math.max(320, Math.min(560, hoelzchenMasse(lege.value.form, lege.value.n + 1).b * 64 * 1.5 + 40)) : 400))
const neuGelegt = computed(() => {
  const k = lege.value
  const s = stand.value
  if (!k || !s) return 0
  return hoelzchenPlaetze(k.form, k.n + 1).filter((p, i) => s.gelegt[i] && !(k.vor && p.fig < k.n)).length
})

function setzen(i: number, wert: boolean) {
  const k = lege.value
  const s = stand.value
  if (!k || !s || s.fertig !== 'offen') return
  if (k.vor && hoelzchenPlaetze(k.form, k.n + 1)[i].fig < k.n) return
  s.gelegt[i] = wert
}

const funken = ref<{ id: number; x: number; y: number; r: number; c: number; g: number }[]>([])
let funkenNr = 0
function feiern(menge = 18) {
  funken.value = Array.from({ length: menge }, (_, i) => {
    const w = (Math.PI * 2 * i) / menge + Math.random() * 0.4
    const weite = 70 + Math.random() * 90
    return { id: ++funkenNr, x: Math.round(Math.cos(w) * weite), y: Math.round(Math.sin(w) * weite - 20), r: Math.round(Math.random() * 360), c: i % 4, g: 6 + Math.round(Math.random() * 6) }
  })
}
const FUNKEN_FARBEN = ['var(--aufg-antwort-b-1)', 'var(--aufg-antwort-a-1)', 'var(--aufg-antwort-e-1)', 'var(--aufg-antwort-d-1)']

function pruefen() {
  const k = lege.value
  const s = stand.value
  if (!k || !s || s.fertig !== 'offen' || neuGelegt.value === 0) return
  const plaetze = hoelzchenPlaetze(k.form, k.n + 1)
  const fehlt = plaetze.filter((p, i) => p.fig <= k.n && !s.gelegt[i]).length
  const zuViel = plaetze.filter((p, i) => p.fig > k.n && s.gelegt[i]).length
  if (fehlt === 0 && zuViel === 0) {
    s.fertig = 'richtig'
    s.meldung = ''
    feiern()
    return
  }
  s.fehler += 1
  if (s.fehler >= 2) {
    s.gelegt = plaetze.map((p) => p.fig <= k.n)
    s.fertig = 'loesung'
    s.meldung = ''
    return
  }
  const z = hoelzchenZuwachs(k.form)
  const regel = schritt.value === 1
    ? `Von Figur 1 zu Figur 2 kommen ${z} Hölzchen dazu. Es kommen immer gleich viele dazu.`
    : `Vergleiche Figur ${k.n - 2} und Figur ${k.n - 1}: Wie viele Hölzchen kommen dazu?`
  s.meldung = fehlt > 0 && zuViel === 0 ? `Es fehlen noch Hölzchen. ${regel}` : zuViel > 0 && fehlt === 0 ? `Das sind zu viele Hölzchen. ${regel}` : `Die Hölzchen bilden noch nicht Figur ${k.n}. ${regel}`
}

const zuwachsDaten = computed(() => hoelzchenZuwachs(props.daten.form))

const titel = computed(() => (schritt.value === 0 ? 'Aus Figur 1 wird Figur 2' : schritt.value === 1 ? 'Lege Figur 3' : 'Jetzt du!'))
const satz = computed(() => {
  const f = props.daten.form
  if (schritt.value === 0) {
    return figur2Da.value
      ? `Für ${einNeuesWort(f)} kommen ${zuwachsDaten.value} Hölzchen dazu. Figur 2 hat ${hoelzchenAnzahl(f, 2)} Hölzchen.`
      : `Figur 1 hat ${hoelzchenAnzahl(f, 1)} Hölzchen. Wie wird daraus Figur 2?`
  }
  const k = lege.value!
  const s = stand.value!
  const z = hoelzchenZuwachs(k.form)
  if (s.fertig === 'offen') {
    return schritt.value === 1
      ? `Die Hölzchen von Figur ${k.n - 1} liegen schon da. Lege die neuen Hölzchen für Figur ${k.n}.`
      : `Eine andere Folge. Lege Figur ${k.n}.`
  }
  const fertig = `Figur ${k.n} hat ${hoelzchenAnzahl(k.form, k.n)} Hölzchen. Es kommen wieder ${z} dazu.`
  return schritt.value === 2 ? `${fertig}\nBei jeder neuen Figur kommen gleich viele Hölzchen dazu.` : fertig
})

function zurueck() {
  if (schritt.value === 0) return
  funken.value = []
  schritt.value -= 1
}
const weiterVersteckt = ref(false)
function weiter() {
  if (!geschafft.value) return
  if (letzte.value) {
    emit('fertig')
    return
  }
  weiterVersteckt.value = true
  funken.value = []
  schritt.value += 1
  nextTick(() => { weiterVersteckt.value = false })
}
const aufforderung = computed(() => (schritt.value === 0 ? 'Tippe auf «Figur 2 zeigen».' : 'Lege die Hölzchen und tippe auf «Prüfen».'))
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
        <p class="er__satz" :class="{ 'er__satz--ok': schritt > 0 && stand?.fertig === 'richtig' }">{{ satz }}</p>
        <div class="er__melde" aria-live="polite">
          <p v-if="stand && stand.meldung && stand.fertig === 'offen'" :key="stand.meldung + stand.fehler" class="er__meldung er__meldung--fehler">{{ stand.meldung }}</p>
        </div>
      </div>

      <div class="er__buehne">
        <div v-if="schritt === 0" class="anzeige">
          <div class="anzeige__bild">
            <HoelzchenFigur :form="daten.form" :figur="2" :neu-fig="2" :neu-sichtbar="neuLegen" :animiert="true" :breite="figur2Breite" />
            <span class="anzeige__name">{{ neuLegen > 0 ? 'Figur 2' : 'Figur 1' }}</span>
          </div>
          <button v-if="!legtGerade && !figur2Da" type="button" class="pruefen" @click="figur2Legen">Figur 2 zeigen</button>
        </div>
        <div v-else-if="lege && stand" class="feld">
          <ul class="folge" aria-label="Die Figurenfolge">
            <li v-for="f in lege.zeige" :key="f" class="folge__figur">
              <HoelzchenRaster :form="lege.form" :figur="f" :skala="0.5" />
              <span class="folge__name">Figur {{ f }}</span>
            </li>
          </ul>
          <div class="feld__bild" :style="{ width: `${feldBreite}px` }">
            <HoelzchenRaster :form="lege.form" :m="lege.n + 1" :gelegt="stand.gelegt" :gesperrt="stand.fertig !== 'offen'" @setzen="setzen" />
          </div>
          <button v-if="stand.fertig === 'offen'" type="button" class="pruefen" :disabled="neuGelegt === 0" @click="pruefen">Prüfen</button>
          <div class="funken" aria-hidden="true">
            <span v-for="f in funken" :key="f.id" class="funke" :style="{ '--x': `${f.x}px`, '--y': `${f.y}px`, '--r': `${f.r}deg`, '--g': `${f.g}px`, background: FUNKEN_FARBEN[f.c] }" />
          </div>
        </div>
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

.er__karte { display: flex; flex-direction: column; gap: 6px; min-height: 480px; padding: 6px 0; animation: karte-rein 0.35s ease-out; }
.er__karte--weg { opacity: 0; }
.er__text { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 8px; color: var(--aufg-frage-text); min-height: 130px; }
.er__titel { display: flex; align-items: center; justify-content: center; gap: 12px; font-size: 26px; font-weight: 700; color: var(--aufg-gold-text); }
.nr { flex: none; width: 36px; height: 36px; display: grid; place-items: center; border-radius: 50%; background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); color: var(--aufg-knopf-text); font-size: 20px; font-weight: 800; animation: nr-pop 0.4s ease-out; }
.er__satz { margin: 0; font-size: 25px; font-weight: 600; line-height: 1.3; text-wrap: balance; max-width: 760px; white-space: pre-line; }
.er__satz--ok { color: var(--aufg-richtig); }
.er__melde { min-height: 46px; display: flex; align-items: flex-start; justify-content: center; }
.er__meldung { margin: 0; font-size: 20px; font-weight: 600; animation: satz-rein 0.3s ease-out; }
.er__meldung--fehler { padding: 8px 14px; border-radius: 10px; border: 2px solid var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); color: var(--aufg-frage-text); }

.er__buehne { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; flex: 1; }
.anzeige, .feld { position: relative; width: min(640px, 100%); display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 12px 14px; border-radius: 16px; box-sizing: border-box; }
.anzeige__bild { min-height: 120px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 8px; max-width: 100%; }
.anzeige__name { font-size: 17px; font-weight: 700; color: var(--aufg-text-klein); }
.feld__bild { max-width: 100%; padding: 6px 10px; box-sizing: border-box; }
.folge { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: center; gap: 8px 22px; list-style: none; margin: 0; padding: 0; }
.folge__figur { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.folge__name { font-size: 15px; font-weight: 700; color: var(--aufg-text-klein); }
.pruefen { height: 56px; padding: 0 26px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.pruefen:disabled { opacity: 0.5; cursor: not-allowed; }
.pruefen:active:not(:disabled) { transform: translateY(2px); box-shadow: 0 2px 0 var(--aufg-antwort-a-kante); }

.funken { position: absolute; left: 50%; top: 50%; width: 0; height: 0; pointer-events: none; }
.funke { position: absolute; left: 0; top: 0; width: var(--g); height: var(--g); border-radius: 30%; opacity: 0; animation: funke 0.9s cubic-bezier(0.15, 0.7, 0.3, 1) both; }

.zurueck { display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 16px; margin-right: auto; border: 0; border-radius: 12px; background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 600; cursor: pointer; opacity: 0.8; }
.zurueck:hover { opacity: 1; background: var(--aufg-zweit-flaeche); }
.er__fuss { display: flex; align-items: center; justify-content: flex-end; gap: 14px; }
.er__sperre { font-size: 18px; font-weight: 600; color: var(--aufg-frage-text); opacity: 0.75; text-align: right; }
.weiter { display: inline-flex; align-items: center; gap: 10px; height: 58px; padding: 0 26px; border: 2px solid var(--aufg-gold-rand); border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: not-allowed; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); opacity: 0.7; }
.weiter--frei { border-color: transparent; cursor: pointer; opacity: 1; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-kante); animation: bereit 0.9s ease-out; }

@keyframes karte-rein { from { opacity: 0; transform: translateX(18px); } }
@keyframes satz-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes nr-pop { 0% { transform: scale(0.3); } 60% { transform: scale(1.25); } }
@keyframes funke { 0% { opacity: 1; transform: translate(0, 0) rotate(0) scale(1); } 100% { opacity: 0; transform: translate(var(--x), calc(var(--y) + 50px)) rotate(var(--r)) scale(0.4); } }
@keyframes bereit { 0% { transform: scale(0.92); } 55% { transform: scale(1.07); } }

@media (prefers-reduced-motion: reduce) {
  .er__karte, .nr, .er__meldung { animation: none; }
  .funke { display: none; }
}

@media (max-width: 760px) {
  .er h3 { font-size: 24px; }
  .er__titel { font-size: 22px; }
  .er__satz { font-size: 21px; }
  .er__karte { min-height: 0; }
  .er__text { min-height: 0; }
  .er__melde { min-height: 40px; }
  .weiter { flex: 1; justify-content: center; height: 56px; font-size: 20px; }
  .zurueck { height: 56px; }
  .er__fuss { flex-wrap: wrap; justify-content: stretch; }
  .er__sperre { width: 100%; text-align: center; font-size: 16px; }
}
</style>
