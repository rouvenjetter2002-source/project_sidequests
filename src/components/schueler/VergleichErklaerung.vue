<script setup lang="ts">
/* Erklärung zum Mitmachen: zwei Brüche als Streifen vergleichen.
   Karte 1: Das Kind tippt die gefärbten Teile an und zählt. Karte 2: Es wählt den grösseren Bruch und sieht die Regel.
   Karte 3: Mini-Frage mit anderen Brüchen (zwei Versuche). «Weiter» geht erst, wenn die Karte gelöst ist. */
import { computed, nextTick, ref } from 'vue'
import type { ErklaerungsMitmachVergleich, VergleichsBruch } from '../../api'

const props = defineProps<{ daten: ErklaerungsMitmachVergleich; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
/** 0 = zählen, 1 = den grösseren Bruch wählen, 2 = Mini-Frage */
const schritt = ref(0)
const nenner = computed(() => props.daten.art === 'nenner')

/* Welcher Streifen oben steht, hängt von den Zahlen ab (nicht immer der grössere unten) */
const getauscht = computed(() => (props.daten.a.n + props.daten.a.k) % 2 === 0)
const frageGetauscht = computed(() => (props.daten.frage.a.n + props.daten.frage.b.k) % 2 === 1)

type Id = 'a' | 'b'
const reihe = computed<{ id: Id; bruch: VergleichsBruch }[]>(() => {
  const d = schritt.value === 2 ? props.daten.frage : props.daten
  const l: { id: Id; bruch: VergleichsBruch }[] = [{ id: 'a', bruch: d.a }, { id: 'b', bruch: d.b }]
  return (schritt.value === 2 ? frageGetauscht.value : getauscht.value) ? l.reverse() : l
})

/** Streifen als Zellen (Breite 100 von 100, Höhe 100) */
function zellen(b: VergleichsBruch) {
  return Array.from({ length: b.n }, (_, i) => ({ x: (300 / b.n) * i, w: 300 / b.n, gefaerbt: i < b.k }))
}
const zahlGroesse = (b: VergleichsBruch) => Math.min(24, (300 / b.n) * 0.62)

/* ---------- Karte 1: gefärbte Teile zählen ---------- */
const gezaehlt = ref<Record<Id, number[]>>({ a: [], b: [] })
const alleGezaehlt = computed(() => gezaehlt.value.a.length >= props.daten.a.k && gezaehlt.value.b.length >= props.daten.b.k)
const fertigGezaehlt = (id: Id) => gezaehlt.value[id].length >= props.daten[id].k
const falschTipp = ref<string | null>(null)
const meldung = ref('')

/* ---------- Karte 2: den grösseren Bruch wählen ---------- */
const gewaehlt1 = ref<Id | null>(null)
const richtig1 = ref(false)
/* ---------- Karte 3: Mini-Frage ---------- */
const gewaehlt2 = ref<Id | null>(null)
const versuche = ref(0)
const ergebnis = ref<'offen' | 'richtig' | 'loesung'>('offen')
const tipp = ref('')

const frageGross = computed(() => props.daten.frage.gross)
/** Welcher Streifen der Mini-Frage ist richtig? */
const richtigFrage = computed<Id>(() => {
  const { a, b } = props.daten.frage
  const aGroesser = nenner.value ? a.k > b.k : a.n < b.n
  return frageGross.value === aGroesser ? 'a' : 'b'
})

const geschafft = computed(() => !!props.ohneSperre || [alleGezaehlt.value, richtig1.value, ergebnis.value !== 'offen'][schritt.value])
const aufforderung = computed(() => [
  'Tippe zuerst die gefärbten Teile an.',
  'Wähle zuerst den grösseren Bruch.',
  'Wähle zuerst einen Bruch.',
][schritt.value])

const funken = ref<{ id: number; x: number; y: number; r: number; c: number; g: number }[]>([])
let funkenNr = 0
function feiern(menge = 16) {
  funken.value = Array.from({ length: menge }, (_, i) => {
    const w = (Math.PI * 2 * i) / menge + Math.random() * 0.4
    const weite = 70 + Math.random() * 90
    return { id: ++funkenNr, x: Math.round(Math.cos(w) * weite), y: Math.round(Math.sin(w) * weite - 20), r: Math.round(Math.random() * 360), c: i % 4, g: 6 + Math.round(Math.random() * 6) }
  })
}
const FUNKEN_FARBEN = ['var(--aufg-antwort-b-1)', 'var(--aufg-antwort-a-1)', 'var(--aufg-antwort-e-1)', 'var(--aufg-antwort-d-1)']

function zelleTippen(id: Id, i: number, gefaerbt: boolean) {
  if (schritt.value !== 0) return
  meldung.value = ''
  if (!gefaerbt) {
    const schluessel = `${id}${i}`
    falschTipp.value = schluessel
    meldung.value = 'Dieses Teil ist nicht gefärbt. Suche die orangen Teile.'
    window.setTimeout(() => { if (falschTipp.value === schluessel) falschTipp.value = null }, 500)
    return
  }
  if (gezaehlt.value[id].includes(i)) return
  gezaehlt.value = { ...gezaehlt.value, [id]: [...gezaehlt.value[id], i] }
  if (fertigGezaehlt(id)) feiern(alleGezaehlt.value ? 22 : 8)
}
function zelleTaste(e: KeyboardEvent, id: Id, i: number, gefaerbt: boolean) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    zelleTippen(id, i, gefaerbt)
  }
}

const wackel = ref<Id | null>(null)
function wackeln(id: Id) {
  wackel.value = id
  window.setTimeout(() => { if (wackel.value === id) wackel.value = null }, 500)
}

function streifenWahl(id: Id) {
  if (schritt.value === 1) {
    if (richtig1.value) return
    gewaehlt1.value = id
    if (id === 'b') {
      richtig1.value = true
      meldung.value = ''
      feiern(24)
    } else {
      wackeln(id)
      meldung.value = nenner.value
        ? 'Zähle die gefärbten Teile: Dieser Streifen hat weniger.'
        : 'Dieser Streifen ist in mehr Teile geteilt. Seine Teile sind kleiner.'
    }
  } else if (schritt.value === 2) {
    if (ergebnis.value !== 'offen') return
    gewaehlt2.value = id
    if (id === richtigFrage.value) {
      ergebnis.value = 'richtig'
      tipp.value = ''
      feiern(26)
      return
    }
    versuche.value += 1
    wackeln(id)
    if (versuche.value >= 2) {
      ergebnis.value = 'loesung'
      tipp.value = ''
      gewaehlt2.value = richtigFrage.value
    } else {
      tipp.value = nenner.value
        ? `Beide haben den gleichen Nenner. Zähle die gefärbten Teile: ${frageGross.value ? 'Mehr' : 'Weniger'} gefärbte Teile heisst ${frageGross.value ? 'grösser' : 'kleiner'}.`
        : `Beide haben den gleichen Zähler. Vergleiche die Teile: ${frageGross.value ? 'Weniger Teile im Ganzen heisst grössere Teile' : 'Mehr Teile im Ganzen heisst kleinere Teile'}.`
    }
  }
}

function zurueck() {
  if (schritt.value === 0) return
  funken.value = []
  meldung.value = ''
  schritt.value -= 1
}
const weiterVersteckt = ref(false)
function weiter() {
  if (!geschafft.value) return
  if (schritt.value === ANZAHL - 1) {
    emit('fertig')
    return
  }
  weiterVersteckt.value = true
  funken.value = []
  meldung.value = ''
  schritt.value += 1
  nextTick(() => { weiterVersteckt.value = false })
}

const bruchText = (b: VergleichsBruch) => `${b.k}/${b.n}`
const gross = computed(() => props.daten.b)
const klein = computed(() => props.daten.a)
const fq = computed(() => props.daten.frage)
const richtigBruch = computed(() => fq.value[richtigFrage.value])
const andererBruch = computed(() => fq.value[richtigFrage.value === 'a' ? 'b' : 'a'])
const grund = computed(() => nenner.value
  ? `Beide haben den gleichen Nenner. ${frageGross.value ? 'Mehr' : 'Weniger'} gefärbte Teile (Zähler) heisst ${frageGross.value ? 'grösser' : 'kleiner'}.`
  : `Beide haben den gleichen Zähler. ${frageGross.value ? 'Weniger Teile im Ganzen (kleinerer Nenner) heisst grössere Teile' : 'Mehr Teile im Ganzen (grösserer Nenner) heisst kleinere Teile'}.`)

/* Zahl oben im Bruch (Karte 1: erst nach dem Zählen) */
function oben(id: Id): number | null {
  if (schritt.value === 0) return fertigGezaehlt(id) ? props.daten[id].k : null
  return (schritt.value === 2 ? props.daten.frage[id] : props.daten[id]).k
}
function zelleZahl(id: Id, i: number): number | null {
  if (schritt.value !== 0) return null
  const p = gezaehlt.value[id].indexOf(i)
  return p >= 0 ? p + 1 : null
}
function streifenKlasse(id: Id) {
  return {
    'streifen--tippbar': schritt.value === 1 ? !richtig1.value : schritt.value === 2 ? ergebnis.value === 'offen' : false,
    'streifen--wackel': wackel.value === id,
    'streifen--richtig': (schritt.value === 1 && richtig1.value && id === 'b') || (schritt.value === 2 && ergebnis.value !== 'offen' && id === richtigFrage.value),
    'streifen--blass': (schritt.value === 1 && richtig1.value && id !== 'b') || (schritt.value === 2 && ergebnis.value !== 'offen' && id !== richtigFrage.value),
    'streifen--loesung': schritt.value === 2 && ergebnis.value === 'loesung' && id === richtigFrage.value,
  }
}
</script>

<template>
  <div class="vg">
    <div class="vg__kopf">
      <h3>Erklärung</h3>
      <ol class="punkte" :aria-label="`Schritt ${schritt + 1} von ${ANZAHL}`">
        <li v-for="i in ANZAHL" :key="i" class="punkt" :class="{ 'punkt--jetzt': i - 1 === schritt, 'punkt--da': i - 1 < schritt }" />
      </ol>
    </div>

    <div :key="schritt" class="vg__karte" :class="{ 'vg__karte--weg': weiterVersteckt }" aria-live="polite">
      <div class="vg__text">
        <div class="vg__titel"><span class="nr">{{ schritt + 1 }}</span>
          <template v-if="schritt === 0">{{ nenner ? 'Wie gross sind die Teile?' : 'Wie viele Teile sind gefärbt?' }}</template>
          <template v-else-if="schritt === 1">Welcher Bruch ist grösser?</template>
          <template v-else>Jetzt du!</template>
        </div>

        <template v-if="schritt === 0">
          <p v-if="!alleGezaehlt" class="vg__satz">
            <template v-if="nenner">Beide Streifen sind in {{ daten.a.n }} gleich grosse Teile geteilt. Tippe die gefärbten Teile an und zähle.</template>
            <template v-else>Tippe bei beiden Streifen die gefärbten Teile an und zähle.</template>
          </p>
          <p v-else class="vg__satz vg__satz--rein">
            <template v-if="nenner">Alle Teile sind gleich gross. Ein Streifen hat <b class="z">{{ daten.a.k }}</b> gefärbte Teile (Zähler), der andere <b class="z">{{ daten.b.k }}</b>.</template>
            <template v-else>Beide haben <b class="z">{{ daten.a.k }}</b> gefärbte {{ daten.a.k === 1 ? 'Teil' : 'Teile' }} (Zähler). Aber der eine Streifen ist in <b class="n">{{ daten.b.n }}</b> Teile geteilt, der andere in <b class="n">{{ daten.a.n }}</b>.</template>
          </p>
        </template>
        <template v-else-if="schritt === 1">
          <p v-if="!richtig1" class="vg__satz">{{ nenner ? 'Die Teile sind gleich gross. Tippe auf den Bruch mit mehr gefärbten Teilen.' : 'Vergleiche die Teile. Tippe auf den Bruch mit den grösseren Teilen.' }}</p>
          <p v-else class="vg__satz vg__satz--rein vg__satz--ok">
            <template v-if="nenner"><b>Richtig!</b> Gleicher Nenner: Mehr gefärbte Teile (Zähler) heisst grösser. {{ bruchText(gross) }} ist grösser als {{ bruchText(klein) }}.</template>
            <template v-else><b>Richtig!</b> Gleicher Zähler: Weniger Teile im Ganzen (kleinerer Nenner) heisst grössere Teile. {{ bruchText(gross) }} ist grösser als {{ bruchText(klein) }}.</template>
          </p>
        </template>
        <template v-else>
          <p v-if="ergebnis === 'offen'" class="vg__satz">Welcher Bruch ist {{ frageGross ? 'grösser' : 'kleiner' }}? Tippe auf den Streifen.</p>
          <p v-else-if="ergebnis === 'richtig'" class="vg__satz vg__satz--rein vg__satz--ok"><b>Richtig!</b> {{ grund }} {{ bruchText(richtigBruch) }} ist {{ frageGross ? 'grösser' : 'kleiner' }} als {{ bruchText(andererBruch) }}.</p>
          <p v-else class="vg__satz vg__satz--rein vg__satz--loesung">{{ grund }} Richtig ist <b>{{ bruchText(richtigBruch) }}</b>: Er ist {{ frageGross ? 'grösser' : 'kleiner' }} als {{ bruchText(andererBruch) }}.</p>
        </template>

        <div class="vg__melde" aria-live="polite">
          <p v-if="meldung" :key="meldung" class="vg__meldung">{{ meldung }}</p>
          <p v-else-if="schritt === 2 && tipp && ergebnis === 'offen'" :key="tipp + versuche" class="vg__meldung vg__meldung--fehler">{{ tipp }}</p>
        </div>
      </div>

      <div class="vg__buehne">
        <div v-for="r in reihe" :key="`${schritt}${r.id}`" class="zeile">
          <span class="bf" aria-hidden="true">
            <span class="bf__o" :class="{ 'bf__o--leer': oben(r.id) === null }"><template v-if="oben(r.id) !== null"><span :key="oben(r.id) ?? 0" class="bf__zahl bf__zahl--z">{{ oben(r.id) }}</span></template><template v-else>?</template></span>
            <span class="bf__s" />
            <span class="bf__u">{{ r.bruch.n }}</span>
          </span>
          <svg class="streifen" :class="streifenKlasse(r.id)" viewBox="-4 -4 308 68" role="group" :aria-label="`Streifen mit ${r.bruch.n} gleich grossen Teilen, ${r.bruch.k} davon gefärbt`" @click="streifenWahl(r.id)">
            <g v-for="(z, i) in zellen(r.bruch)" :key="i" class="zelle" :class="{ 'zelle--gefaerbt': z.gefaerbt, 'zelle--zaehl': schritt === 0 && gezaehlt[r.id].includes(i), 'zelle--tippbar': schritt === 0 && z.gefaerbt && !gezaehlt[r.id].includes(i), 'zelle--falsch': falschTipp === `${r.id}${i}` }" :role="schritt === 0 ? 'button' : undefined" :tabindex="schritt === 0 && z.gefaerbt && !gezaehlt[r.id].includes(i) ? 0 : undefined" :aria-label="schritt === 0 ? `Teil ${i + 1} antippen` : undefined" @click.stop="schritt === 0 ? zelleTippen(r.id, i, z.gefaerbt) : streifenWahl(r.id)" @keydown="zelleTaste($event, r.id, i, z.gefaerbt)">
              <rect :x="z.x" y="0" :width="z.w" height="60" class="zelle__form" />
              <text v-if="zelleZahl(r.id, i) !== null" class="zelle__zahl" :x="z.x + z.w / 2" y="40" text-anchor="middle" :style="{ fontSize: `${zahlGroesse(r.bruch) + 8}px` }">{{ zelleZahl(r.id, i) }}</text>
            </g>
          </svg>
        </div>
        <div class="funken" aria-hidden="true">
          <span v-for="f in funken" :key="f.id" class="funke" :style="{ '--x': `${f.x}px`, '--y': `${f.y}px`, '--r': `${f.r}deg`, '--g': `${f.g}px`, background: FUNKEN_FARBEN[f.c] }" />
        </div>
      </div>
    </div>

    <div class="vg__fuss">
      <button v-if="schritt > 0" type="button" class="zurueck" @click="zurueck">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
        Zurück
      </button>
      <span v-if="!geschafft" class="vg__sperre">{{ aufforderung }}</span>
      <button type="button" class="weiter" :class="{ 'weiter--frei': geschafft }" :disabled="!geschafft" @click="weiter">
        <svg v-if="geschafft" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
        {{ schritt === ANZAHL - 1 ? 'Verstanden' : 'Weiter' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.vg { display: flex; flex-direction: column; gap: 10px; width: 100%; }
.vg__kopf { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.vg h3 { margin: 0; font-size: 30px; color: var(--aufg-gold-text); }
.punkte { list-style: none; margin: 0; padding: 0; display: flex; gap: 8px; }
.punkt { width: 12px; height: 12px; border-radius: 50%; background: var(--aufg-gold-hinter); border: 1.5px solid var(--aufg-gold-rand); transition: background 0.2s, transform 0.2s; }
.punkt--da { background: var(--aufg-gold-rand); }
.punkt--jetzt { background: var(--aufg-gold-1); transform: scale(1.25); }

.vg__karte { display: flex; flex-direction: column; gap: 6px; min-height: 480px; padding: 6px 0; animation: karte-rein 0.35s ease-out; }
.vg__karte--weg { opacity: 0; }
.vg__text { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 8px; color: var(--aufg-frage-text); min-height: 190px; }
.vg__titel { display: flex; align-items: center; justify-content: center; gap: 12px; font-size: 26px; font-weight: 700; color: var(--aufg-gold-text); }
.nr { flex: none; width: 36px; height: 36px; display: grid; place-items: center; border-radius: 50%; background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); color: var(--aufg-knopf-text); font-size: 20px; font-weight: 800; animation: nr-pop 0.5s ease-out; }
.vg__satz { margin: 0; font-size: 25px; font-weight: 600; line-height: 1.3; text-wrap: balance; max-width: 760px; }
.vg__satz--rein { animation: satz-rein 0.45s ease-out; }
.vg__satz--ok { color: var(--aufg-richtig); }
.vg__satz b.z { color: var(--aufg-antwort-b-1); }
.vg__satz b.n { color: var(--aufg-antwort-a-1); }
.vg__melde { min-height: 46px; display: flex; align-items: flex-start; justify-content: center; }
.vg__meldung { margin: 0; font-size: 20px; font-weight: 600; color: var(--aufg-antwort-e-1); animation: satz-rein 0.3s ease-out; }
.vg__meldung--fehler { padding: 8px 14px; border-radius: 10px; border: 2px solid var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); color: var(--aufg-frage-text); }

.vg__buehne { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 26px; flex: 1; }
.zeile { display: flex; align-items: center; justify-content: center; gap: 22px; width: 100%; }
.streifen { flex: none; width: min(520px, 62vw); height: auto; overflow: visible; transition: opacity 0.3s, transform 0.3s, filter 0.3s; }
.streifen--tippbar { cursor: pointer; }
.streifen--tippbar:hover { filter: drop-shadow(0 0 8px var(--aufg-antwort-a-1)); }
.streifen--wackel { animation: wackeln 0.45s ease-in-out; }
.streifen--blass { opacity: 0.35; }
.streifen--richtig { filter: drop-shadow(0 0 10px var(--aufg-richtig)); animation: leuchten 1.4s ease-in-out infinite; }
.zelle__form { fill: rgba(255, 255, 255, 0.94); stroke: var(--aufg-knopf-text); stroke-width: 4; stroke-linejoin: round; transition: fill 0.25s; }
.zelle--gefaerbt .zelle__form { fill: var(--aufg-bild-orange); }
.zelle--tippbar { cursor: pointer; outline: none; }
.zelle--tippbar:hover .zelle__form, .zelle--tippbar:focus-visible .zelle__form { filter: brightness(1.12) drop-shadow(0 0 5px var(--aufg-antwort-a-1)); }
.zelle--zaehl .zelle__form { fill: var(--aufg-antwort-b-1); stroke: var(--aufg-antwort-b-kante); animation: stueck-pop 0.4s ease-out; }
.zelle--falsch { animation: wackeln 0.45s ease-in-out; }
.zelle--falsch .zelle__form { fill: var(--aufg-falsch-hinter); stroke: var(--aufg-falsch); }
.zelle__zahl { font-weight: 800; fill: var(--aufg-knopf-text); pointer-events: none; transform-box: fill-box; transform-origin: center; animation: zahl-pop 0.4s ease-out; }

/* Bruch neben dem Streifen */
.bf { flex: none; width: 76px; display: grid; justify-items: center; row-gap: 4px; font-size: 44px; font-weight: 800; line-height: 1.05; color: var(--aufg-frage-text); }
.bf__s { width: 100%; height: 5px; border-radius: 3px; background: var(--aufg-frage-text); }
.bf__o--leer { color: var(--aufg-gold-text); opacity: 0.5; }
.bf__zahl { display: block; animation: zahl-gross 0.55s cubic-bezier(0.2, 1.4, 0.4, 1); }
.bf__zahl--z { color: var(--aufg-antwort-b-1); }
.bf__u { color: var(--aufg-antwort-a-1); }

.funken { position: absolute; left: 50%; top: 50%; width: 0; height: 0; pointer-events: none; }
.funke { position: absolute; left: 0; top: 0; width: var(--g); height: var(--g); border-radius: 30%; opacity: 0; animation: funke 0.9s cubic-bezier(0.15, 0.7, 0.3, 1) both; }

.zurueck { display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 16px; margin-right: auto; border: 0; border-radius: 12px; background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 600; cursor: pointer; opacity: 0.8; }
.zurueck:hover { opacity: 1; background: var(--aufg-zweit-flaeche); }
.vg__fuss { display: flex; align-items: center; justify-content: flex-end; gap: 14px; }
.vg__sperre { font-size: 18px; font-weight: 600; color: var(--aufg-frage-text); opacity: 0.75; text-align: right; }
.weiter { display: inline-flex; align-items: center; gap: 10px; height: 58px; padding: 0 26px; border: 2px solid var(--aufg-gold-rand); border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: not-allowed; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); opacity: 0.8; transition: background 0.25s, color 0.25s, opacity 0.25s; }
.weiter--frei { border-color: transparent; cursor: pointer; opacity: 1; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-kante); animation: bereit 0.9s ease-out; }

@keyframes karte-rein { from { opacity: 0; transform: translateX(18px); } }
@keyframes satz-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes nr-pop { 0% { transform: scale(0.3); } 60% { transform: scale(1.25); } }
@keyframes stueck-pop { 0% { opacity: 0.6; } 100% { opacity: 1; } }
@keyframes zahl-pop { 0% { opacity: 0; transform: scale(0.2); } 65% { opacity: 1; transform: scale(1.35); } 100% { transform: scale(1); } }
@keyframes zahl-gross { 0% { opacity: 0; transform: scale(0.2) rotate(-12deg); } 100% { opacity: 1; transform: scale(1) rotate(0); } }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-7px); } 40% { transform: translateX(7px); } 60% { transform: translateX(-4px); } 80% { transform: translateX(4px); } }
@keyframes leuchten { 0%, 100% { filter: drop-shadow(0 0 3px var(--aufg-richtig)); } 50% { filter: drop-shadow(0 0 12px var(--aufg-richtig)) brightness(1.1); } }
@keyframes funke { 0% { opacity: 1; transform: translate(0, 0) rotate(0) scale(1); } 100% { opacity: 0; transform: translate(var(--x), calc(var(--y) + 50px)) rotate(var(--r)) scale(0.4); } }
@keyframes bereit { 0% { transform: scale(0.92); } 55% { transform: scale(1.07); } }

@media (prefers-reduced-motion: reduce) {
  .vg__karte, .nr, .vg__satz--rein, .vg__meldung, .zelle--zaehl .zelle__form, .zelle--falsch, .zelle__zahl, .bf__zahl, .funke, .streifen--wackel, .streifen--richtig, .weiter--frei { animation: none; }
  .funke { display: none; }
}

@media (max-width: 760px) {
  .vg h3 { font-size: 24px; }
  .vg__titel { font-size: 22px; }
  .vg__satz { font-size: 21px; }
  .vg__karte { min-height: 0; }
  .vg__text { min-height: 0; }
  .vg__melde { min-height: 40px; }
  .zeile { gap: 12px; }
  .streifen { width: calc(100vw - 150px); max-width: 360px; }
  .bf { width: 56px; font-size: 34px; }
  .weiter { flex: 1; justify-content: center; height: 56px; font-size: 20px; }
  .zurueck { height: 56px; }
  .vg__fuss { flex-wrap: wrap; justify-content: stretch; }
  .vg__sperre { width: 100%; text-align: center; font-size: 16px; }
}
</style>
