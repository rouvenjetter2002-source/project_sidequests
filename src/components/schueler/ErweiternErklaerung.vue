<script setup lang="ts">
/* Erklärung zum Mitmachen: Erweitern und Kürzen mit einem Streifen.
   Karte 1: Teile antippen: Das Bild wird feiner (erweitern) oder gröber (kürzen). Der neue Nenner erscheint.
   Karte 2: Gefärbte Teile antippen und zählen. Der neue Zähler erscheint.
   Karte 3: Mini-Frage mit anderen Zahlen (zwei Versuche). «Weiter» geht erst, wenn die Karte gelöst ist. */
import { computed, nextTick, ref } from 'vue'
import type { ErklaerungsErweiternMitmach } from '../../api'

const props = defineProps<{ daten: ErklaerungsErweiternMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const schritt = ref(0)
const kuerzen = computed(() => props.daten.art === 'kuerzen')

/* Zahlen der aktuellen Karte */
const z = computed(() => (schritt.value === 2 ? props.daten.frage : props.daten))
const N = computed(() => z.value.n * z.value.f)
const K = computed(() => z.value.k * z.value.f)
const D = computed(() => props.daten)
const DN = computed(() => D.value.n * D.value.f)
const DK = computed(() => D.value.k * D.value.f)

const X0 = 30
const LAENGE = 460
const gruppen = computed(() => Array.from({ length: z.value.n }, (_, g) => ({ g, x0: X0 + (LAENGE * g) / z.value.n, x1: X0 + (LAENGE * (g + 1)) / z.value.n, gefaerbt: g < z.value.k })))
const feine = computed(() => Array.from({ length: N.value }, (_, i) => ({ i, x0: X0 + (LAENGE * i) / N.value, x1: X0 + (LAENGE * (i + 1)) / N.value, gefaerbt: i < K.value, g: Math.floor(i / z.value.f) })))
const innenLinien = computed(() => feine.value.filter((c) => c.i % z.value.f !== 0))

/* ---------- Karte 1 ---------- */
const bearbeitet = ref<number[]>([])
const alleGruppen = computed(() => bearbeitet.value.length >= D.value.n)
/* ---------- Karte 2 ---------- */
const gezaehlt = ref<number[]>([])
const ziel2 = computed(() => (kuerzen.value ? D.value.k : DK.value))
const alleGezaehlt = computed(() => gezaehlt.value.length >= ziel2.value)
/* ---------- Karte 3 ---------- */
const eingabeZ = ref('')
const eingabeN = ref('')
const versuche = ref(0)
const ergebnis = ref<'offen' | 'richtig' | 'loesung'>('offen')
const hilfe = ref(false)
const rueckmeldung = ref('')
const zeigeLoesung = computed(() => ergebnis.value !== 'offen')
const meldung = ref('')
const falsch = ref<string | null>(null)

const geschafft = computed(() => !!props.ohneSperre || [alleGruppen.value, alleGezaehlt.value, zeigeLoesung.value][schritt.value])
const aufforderung = computed(() => [
  'Tippe zuerst alle Teile an.',
  'Tippe zuerst alle gefärbten Teile an.',
  'Schreibe zuerst den Bruch und tippe auf «Prüfen».',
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
function wackeln(schluessel: string) {
  falsch.value = schluessel
  window.setTimeout(() => { if (falsch.value === schluessel) falsch.value = null }, 500)
}

function gruppeTippen(g: number) {
  if (schritt.value === 0) {
    meldung.value = ''
    if (bearbeitet.value.includes(g)) return
    bearbeitet.value = [...bearbeitet.value, g]
    if (alleGruppen.value) feiern()
  } else if (schritt.value === 1 && kuerzen.value) {
    zaehlen(`g${g}`, g, g < D.value.k)
  }
}
function feinTippen(i: number) {
  if (schritt.value === 1 && !kuerzen.value) zaehlen(`f${i}`, i, i < DK.value)
}
function zaehlen(schluessel: string, nr: number, gefaerbt: boolean) {
  meldung.value = ''
  if (!gefaerbt) {
    wackeln(schluessel)
    meldung.value = 'Dieses Teil ist nicht gefärbt.'
    return
  }
  if (gezaehlt.value.includes(nr)) return
  gezaehlt.value = [...gezaehlt.value, nr]
  if (alleGezaehlt.value) {
    meldung.value = ''
    feiern(22)
  }
}
function taste(e: KeyboardEvent, aktion: () => void) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    aktion()
  }
}

const ziffern = (t: string) => t.replace(/[^0-9]/g, '').slice(0, 2)
/* Richtige Zahlen der Mini-Frage */
const loesungZ = computed(() => (kuerzen.value ? props.daten.frage.k : props.daten.frage.k * props.daten.frage.f))
const loesungN = computed(() => (kuerzen.value ? props.daten.frage.n : props.daten.frage.n * props.daten.frage.f))
const op = computed(() => (kuerzen.value ? ':' : '⋅'))
function pruefen() {
  if (ergebnis.value !== 'offen') return
  if (eingabeZ.value === '' || eingabeN.value === '') {
    rueckmeldung.value = 'Schreibe oben und unten eine Zahl.'
    return
  }
  const a = Number(eingabeZ.value)
  const b = Number(eingabeN.value)
  if (a === loesungZ.value && b === loesungN.value) {
    ergebnis.value = 'richtig'
    rueckmeldung.value = ''
    hilfe.value = true
    feiern(26)
    return
  }
  versuche.value += 1
  hilfe.value = true
  if (versuche.value >= 2) {
    ergebnis.value = 'loesung'
    rueckmeldung.value = ''
    eingabeZ.value = String(loesungZ.value)
    eingabeN.value = String(loesungN.value)
    return
  }
  const f = props.daten.frage.f
  if (a === loesungN.value && b === loesungZ.value) rueckmeldung.value = 'Fast! Der Zähler steht oben, der Nenner unten.'
  else if (b === loesungN.value) rueckmeldung.value = `Der Nenner stimmt. Rechne oben auch ${op.value} ${f}.`
  else if (a === loesungZ.value) rueckmeldung.value = `Der Zähler stimmt. Rechne unten auch ${op.value} ${f}.`
  else rueckmeldung.value = `Rechne oben und unten ${op.value} ${f}.`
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

/* Sind die feinen Linien innerhalb einer Gruppe zu sehen? */
function innen(g: number): boolean {
  if (schritt.value === 0) return kuerzen.value ? !bearbeitet.value.includes(g) : bearbeitet.value.includes(g)
  if (schritt.value === 1) return !kuerzen.value
  return kuerzen.value ? !hilfe.value : hilfe.value
}
/* Zahl in einem Teil (Karte 2) */
function zahlIn(art: 'g' | 'f', nr: number): number | null {
  if (schritt.value !== 1) return null
  if ((art === 'g') !== kuerzen.value) return null
  const p = gezaehlt.value.indexOf(nr)
  return p >= 0 ? p + 1 : null
}
const fqz = computed(() => props.daten.frage)
/* Der Bruch links und die Ergebnisfelder rechts */
const links = computed(() => (kuerzen.value ? { o: DK.value, u: DN.value } : { o: D.value.k, u: D.value.n }))
const rechtsOben = computed(() => (schritt.value === 1 && alleGezaehlt.value ? (kuerzen.value ? D.value.k : DK.value) : null))
const rechtsUnten = computed(() => (schritt.value === 0 ? (alleGruppen.value ? (kuerzen.value ? D.value.n : DN.value) : null) : schritt.value === 1 ? (kuerzen.value ? D.value.n : DN.value) : null))
const linksFrage = computed(() => (kuerzen.value ? { o: fqz.value.k * fqz.value.f, u: fqz.value.n * fqz.value.f } : { o: fqz.value.k, u: fqz.value.n }))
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
        <div class="er__titel"><span class="nr">{{ schritt + 1 }}</span>
          <template v-if="schritt === 0">Wie viele Teile gibt es danach?</template>
          <template v-else-if="schritt === 1">Wie viele Teile sind gefärbt?</template>
          <template v-else>Jetzt du!</template>
        </div>

        <template v-if="schritt === 0">
          <p v-if="!alleGruppen" class="er__satz">
            <template v-if="!kuerzen">Teile jedes Teil in {{ daten.f }} gleiche Stücke. Tippe jedes Teil an.</template>
            <template v-else>Fasse immer {{ daten.f }} Stücke zu einem grossen Teil zusammen. Tippe jede Gruppe an.</template>
          </p>
          <p v-else class="er__satz er__satz--rein">
            <template v-if="!kuerzen">Jetzt sind es {{ daten.n }} ⋅ {{ daten.f }} = <b class="n">{{ DN }} Teile</b>. Das ist der neue <b class="n">Nenner</b>.</template>
            <template v-else>Jetzt sind es {{ DN }} : {{ daten.f }} = <b class="n">{{ daten.n }} Teile</b>. Das ist der neue <b class="n">Nenner</b>.</template>
          </p>
        </template>
        <template v-else-if="schritt === 1">
          <p v-if="!alleGezaehlt" class="er__satz">Tippe die gefärbten Teile an und zähle mit.</p>
          <p v-else class="er__satz er__satz--rein">
            <template v-if="!kuerzen"><b class="z">{{ daten.k }} ⋅ {{ daten.f }} = {{ DK }} {{ DK === 1 ? 'Teil ist' : 'Teile sind' }}</b> gefärbt. Das ist der neue <b class="z">Zähler</b>. Es ist gleich viel gefärbt: {{ daten.k }}/{{ daten.n }} = {{ DK }}/{{ DN }}.</template>
            <template v-else><b class="z">{{ DK }} : {{ daten.f }} = {{ daten.k }} {{ daten.k === 1 ? 'Teil ist' : 'Teile sind' }}</b> gefärbt. Das ist der neue <b class="z">Zähler</b>. Es ist gleich viel gefärbt: {{ DK }}/{{ DN }} = {{ daten.k }}/{{ daten.n }}.</template>
          </p>
        </template>
        <template v-else>
          <p v-if="ergebnis === 'offen'" class="er__satz">{{ kuerzen ? 'Kürze' : 'Erweitere' }} {{ linksFrage.o }}/{{ linksFrage.u }} mit {{ fqz.f }}. Schreibe den neuen Bruch.</p>
          <p v-else-if="ergebnis === 'richtig'" class="er__satz er__satz--rein er__satz--ok"><b>Richtig!</b> Oben und unten {{ op }} {{ fqz.f }}: {{ loesungZ }}/{{ loesungN }}.</p>
          <p v-else class="er__satz er__satz--rein er__satz--loesung">{{ linksFrage.o }} {{ op }} {{ fqz.f }} = {{ loesungZ }} und {{ linksFrage.u }} {{ op }} {{ fqz.f }} = {{ loesungN }}. Richtig ist <b>{{ loesungZ }}/{{ loesungN }}</b>.</p>
        </template>

        <div class="er__melde" aria-live="polite">
          <p v-if="meldung" :key="meldung" class="er__meldung">{{ meldung }}</p>
          <p v-else-if="schritt === 2 && rueckmeldung && ergebnis === 'offen'" :key="rueckmeldung + versuche" class="er__meldung er__meldung--fehler">{{ rueckmeldung }}</p>
        </div>
      </div>

      <div class="er__buehne">
        <div class="streifenfeld">
          <svg class="streifen" viewBox="0 0 520 90" role="group" :aria-label="`Streifen in ${schritt === 2 ? N : DN} Teile geteilt`">
            <g v-for="g in gruppen" :key="g.g" class="gr" :class="{ 'gr--tippbar': (schritt === 0 && !bearbeitet.includes(g.g)) || (schritt === 1 && kuerzen && g.gefaerbt && !gezaehlt.includes(g.g)), 'gr--falsch': falsch === `g${g.g}` }" :role="schritt === 0 || (schritt === 1 && kuerzen) ? 'button' : undefined" :tabindex="(schritt === 0 && !bearbeitet.includes(g.g)) ? 0 : undefined" :aria-label="schritt === 0 ? `Teil ${g.g + 1} antippen` : undefined" @click="gruppeTippen(g.g)" @keydown="taste($event, () => gruppeTippen(g.g))">
              <rect :x="g.x0" y="14" :width="g.x1 - g.x0" height="62" class="gr__form" :class="{ 'gr__form--gefaerbt': g.gefaerbt, 'gr__form--neu': schritt === 0 && bearbeitet.includes(g.g) }" />
              <text v-if="zahlIn('g', g.g) !== null" :key="`gz${g.g}`" class="zahl" :x="(g.x0 + g.x1) / 2" y="58" text-anchor="middle">{{ zahlIn('g', g.g) }}</text>
            </g>
            <line v-for="c in innenLinien" :key="`l${c.i}`" :x1="c.x0" y1="14" :x2="c.x0" y2="76" class="innen" :class="{ 'innen--an': innen(c.g) }" />
            <g v-if="schritt === 1 && !kuerzen">
              <g v-for="c in feine" :key="`f${c.i}`" class="fein" :class="{ 'fein--tippbar': c.gefaerbt && !gezaehlt.includes(c.i), 'fein--falsch': falsch === `f${c.i}`, 'fein--zaehl': gezaehlt.includes(c.i) }" role="button" :tabindex="c.gefaerbt && !gezaehlt.includes(c.i) ? 0 : undefined" :aria-label="`Stück ${c.i + 1} antippen`" @click="feinTippen(c.i)" @keydown="taste($event, () => feinTippen(c.i))">
                <rect :x="c.x0 + 1" y="15" :width="c.x1 - c.x0 - 2" height="60" class="fein__form" />
                <text v-if="zahlIn('f', c.i) !== null" :key="`fz${c.i}`" class="zahl" :x="(c.x0 + c.x1) / 2" y="58" text-anchor="middle">{{ zahlIn('f', c.i) }}</text>
              </g>
            </g>
          </svg>
          <div class="funken" aria-hidden="true">
            <span v-for="f in funken" :key="f.id" class="funke" :style="{ '--x': `${f.x}px`, '--y': `${f.y}px`, '--r': `${f.r}deg`, '--g': `${f.g}px`, background: FUNKEN_FARBEN[f.c] }" />
          </div>
        </div>

        <div class="gleichung">
          <span class="bf" aria-hidden="true"><span class="bf__o">{{ schritt === 2 ? linksFrage.o : links.o }}</span><span class="bf__s" /><span class="bf__u">{{ schritt === 2 ? linksFrage.u : links.u }}</span></span>
          <span class="op" aria-hidden="true"><span class="op__pfeil">{{ op }} {{ z.f }}</span><span class="op__gleich">=</span></span>
          <template v-if="schritt <= 1">
            <span class="bf" aria-hidden="true">
              <span class="bf__o" :class="{ 'bf__o--leer': rechtsOben === null }"><span v-if="rechtsOben !== null" :key="`o${rechtsOben}`" class="bf__zahl bf__zahl--z">{{ rechtsOben }}</span><template v-else>?</template></span>
              <span class="bf__s" />
              <span class="bf__u" :class="{ 'bf__u--leer': rechtsUnten === null }"><span v-if="rechtsUnten !== null" :key="`u${rechtsUnten}`" class="bf__zahl bf__zahl--n">{{ rechtsUnten }}</span><template v-else>?</template></span>
            </span>
          </template>
          <span v-else class="eingabe-bruch">
            <input v-model="eingabeZ" class="eingabe" inputmode="numeric" autocomplete="off" maxlength="2" aria-label="Zähler" :disabled="zeigeLoesung" :class="{ 'eingabe--ok': ergebnis === 'richtig', 'eingabe--loesung': ergebnis === 'loesung' }" @input="eingabeZ = ziffern(eingabeZ)" @keydown.enter.prevent="pruefen" />
            <span class="bf__s" />
            <input v-model="eingabeN" class="eingabe" inputmode="numeric" autocomplete="off" maxlength="2" aria-label="Nenner" :disabled="zeigeLoesung" :class="{ 'eingabe--ok': ergebnis === 'richtig', 'eingabe--loesung': ergebnis === 'loesung' }" @input="eingabeN = ziffern(eingabeN)" @keydown.enter.prevent="pruefen" />
          </span>
        </div>
        <button v-if="schritt === 2 && !zeigeLoesung" type="button" class="pruefen" @click="pruefen">Prüfen</button>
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
        {{ schritt === ANZAHL - 1 ? 'Verstanden' : 'Weiter' }}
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
.er__text { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 8px; color: var(--aufg-frage-text); min-height: 190px; }
.er__titel { display: flex; align-items: center; justify-content: center; gap: 12px; font-size: 26px; font-weight: 700; color: var(--aufg-gold-text); }
.nr { flex: none; width: 36px; height: 36px; display: grid; place-items: center; border-radius: 50%; background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); color: var(--aufg-knopf-text); font-size: 20px; font-weight: 800; animation: nr-pop 0.5s ease-out; }
.er__satz { margin: 0; font-size: 25px; font-weight: 600; line-height: 1.3; text-wrap: balance; max-width: 760px; }
.er__satz--rein { animation: satz-rein 0.45s ease-out; }
.er__satz--ok { color: var(--aufg-richtig); }
.er__satz b.z { color: var(--aufg-antwort-b-1); }
.er__satz b.n { color: var(--aufg-antwort-a-1); }
.er__melde { min-height: 46px; display: flex; align-items: flex-start; justify-content: center; }
.er__meldung { margin: 0; font-size: 20px; font-weight: 600; color: var(--aufg-antwort-e-1); animation: satz-rein 0.3s ease-out; }
.er__meldung--fehler { padding: 8px 14px; border-radius: 10px; border: 2px solid var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); color: var(--aufg-frage-text); }

.er__buehne { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; flex: 1; }
.streifenfeld { position: relative; width: min(600px, 94%); }
.streifen { width: 100%; height: auto; overflow: visible; }
.gr__form { fill: rgba(255, 255, 255, 0.94); stroke: var(--aufg-knopf-text); stroke-width: 5; stroke-linejoin: round; transition: fill 0.25s; }
.gr__form--gefaerbt { fill: var(--aufg-bild-orange); }
.gr__form--neu { stroke: var(--aufg-antwort-a-1); }
.gr--tippbar { cursor: pointer; outline: none; }
.gr--tippbar:hover .gr__form, .gr--tippbar:focus-visible .gr__form { filter: brightness(1.12) drop-shadow(0 0 5px var(--aufg-antwort-a-1)); }
.gr--falsch { animation: wackeln 0.45s ease-in-out; }
.gr--falsch .gr__form { fill: var(--aufg-falsch-hinter); }
.innen { stroke: var(--aufg-knopf-text); stroke-width: 2; opacity: 0; transition: opacity 0.4s; pointer-events: none; }
.innen--an { opacity: 1; }
.fein { outline: none; }
.fein__form { fill: transparent; }
.fein--tippbar { cursor: pointer; }
.fein--tippbar:hover .fein__form, .fein--tippbar:focus-visible .fein__form { fill: var(--aufg-faerbe-hover); }
.fein--zaehl .fein__form { fill: var(--aufg-antwort-b-1); animation: stueck-pop 0.4s ease-out; }
.fein--falsch { animation: wackeln 0.45s ease-in-out; }
.fein--falsch .fein__form { fill: var(--aufg-falsch-hinter); }
.zahl { font-size: 28px; font-weight: 800; fill: var(--aufg-knopf-text); pointer-events: none; transform-box: fill-box; transform-origin: center; animation: zahl-pop 0.4s ease-out; }

/* Gleichung mit den zwei Brüchen */
.gleichung { display: flex; align-items: center; justify-content: center; gap: 18px; }
.bf, .eingabe-bruch { flex: none; width: 84px; display: grid; justify-items: center; row-gap: 4px; font-size: 44px; font-weight: 800; line-height: 1.05; color: var(--aufg-frage-text); }
.bf__s { width: 100%; height: 5px; border-radius: 3px; background: var(--aufg-frage-text); }
.bf__o--leer, .bf__u--leer { color: var(--aufg-gold-text); opacity: 0.5; }
.bf__zahl { display: block; animation: zahl-gross 0.55s cubic-bezier(0.2, 1.4, 0.4, 1); }
.bf__zahl--z { color: var(--aufg-antwort-b-1); }
.bf__zahl--n { color: var(--aufg-antwort-a-1); }
.op { display: grid; justify-items: center; row-gap: 2px; font-weight: 800; }
.op__pfeil { font-size: 22px; padding: 2px 10px; border-radius: 10px; background: var(--aufg-zweit-flaeche); color: var(--aufg-gold-text); }
.op__gleich { font-size: 40px; line-height: 1; }
.eingabe { width: 84px; height: 64px; box-sizing: border-box; text-align: center; font: inherit; font-size: 40px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 12px; outline: none; }
.eingabe:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.eingabe--ok { border-color: var(--aufg-richtig-rand); background: var(--aufg-richtig-hinter); }
.eingabe--loesung { border-color: var(--aufg-antwort-e-1); animation: zahl-gross 0.6s cubic-bezier(0.2, 1.4, 0.4, 1); }
.eingabe:disabled { opacity: 1; }
.pruefen { height: 56px; padding: 0 26px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.pruefen:active { transform: translateY(2px); box-shadow: 0 2px 0 var(--aufg-antwort-a-kante); }

.funken { position: absolute; left: 50%; top: 50%; width: 0; height: 0; pointer-events: none; }
.funke { position: absolute; left: 0; top: 0; width: var(--g); height: var(--g); border-radius: 30%; opacity: 0; animation: funke 0.9s cubic-bezier(0.15, 0.7, 0.3, 1) both; }

.zurueck { display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 16px; margin-right: auto; border: 0; border-radius: 12px; background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 600; cursor: pointer; opacity: 0.8; }
.zurueck:hover { opacity: 1; background: var(--aufg-zweit-flaeche); }
.er__fuss { display: flex; align-items: center; justify-content: flex-end; gap: 14px; }
.er__sperre { font-size: 18px; font-weight: 600; color: var(--aufg-frage-text); opacity: 0.75; text-align: right; }
.weiter { display: inline-flex; align-items: center; gap: 10px; height: 58px; padding: 0 26px; border: 2px solid var(--aufg-gold-rand); border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: not-allowed; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); opacity: 0.8; transition: background 0.25s, color 0.25s, opacity 0.25s; }
.weiter--frei { border-color: transparent; cursor: pointer; opacity: 1; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-kante); animation: bereit 0.9s ease-out; }

@keyframes karte-rein { from { opacity: 0; transform: translateX(18px); } }
@keyframes satz-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes nr-pop { 0% { transform: scale(0.3); } 60% { transform: scale(1.25); } }
@keyframes stueck-pop { 0% { opacity: 0.6; } 100% { opacity: 1; } }
@keyframes zahl-pop { 0% { opacity: 0; transform: scale(0.2); } 65% { opacity: 1; transform: scale(1.35); } 100% { transform: scale(1); } }
@keyframes zahl-gross { 0% { opacity: 0; transform: scale(0.2) rotate(-12deg); } 100% { opacity: 1; transform: scale(1) rotate(0); } }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-7px); } 40% { transform: translateX(7px); } 60% { transform: translateX(-4px); } 80% { transform: translateX(4px); } }
@keyframes funke { 0% { opacity: 1; transform: translate(0, 0) rotate(0) scale(1); } 100% { opacity: 0; transform: translate(var(--x), calc(var(--y) + 50px)) rotate(var(--r)) scale(0.4); } }
@keyframes bereit { 0% { transform: scale(0.92); } 55% { transform: scale(1.07); } }

@media (prefers-reduced-motion: reduce) {
  .er__karte, .nr, .er__satz--rein, .er__meldung, .gr--falsch, .fein--falsch, .fein--zaehl .fein__form, .zahl, .bf__zahl, .eingabe--loesung, .funke, .weiter--frei { animation: none; }
  .innen { transition: none; }
  .funke { display: none; }
}

@media (max-width: 760px) {
  .er h3 { font-size: 24px; }
  .er__titel { font-size: 22px; }
  .er__satz { font-size: 21px; }
  .er__karte { min-height: 0; }
  .er__text { min-height: 0; }
  .er__melde { min-height: 40px; }
  .gleichung { gap: 8px; }
  .bf, .eingabe-bruch { width: 64px; font-size: 34px; }
  .eingabe { width: 64px; height: 54px; font-size: 32px; }
  .op__pfeil { font-size: 18px; padding: 2px 6px; }
  .op__gleich { font-size: 32px; }
  .weiter { flex: 1; justify-content: center; height: 56px; font-size: 20px; }
  .zurueck { height: 56px; }
  .er__fuss { flex-wrap: wrap; justify-content: stretch; }
  .er__sperre { width: 100%; text-align: center; font-size: 16px; }
}
</style>
