<script setup lang="ts">
/* Erklärung zum Mitmachen: Bruch mit Zähler 1 geteilt durch eine Zahl, 1/n : k = 1/(n ⋅ k).
   Karte 1: Jedes Teil wird in k kleinere Stücke geschnitten: Der neue Nenner erscheint.
   Karte 2: Das gefärbte Teil wird in k Stücke geteilt, ein Stück bleibt: Der Zähler bleibt 1.
   Karte 3: Mini-Frage mit anderen Zahlen (zwei Versuche). */
import { computed, nextTick, ref } from 'vue'
import type { ErklaerungsRechnenMitmach } from '../../api'

const props = defineProps<{ daten: ErklaerungsRechnenMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const schritt = ref(0)
const D = computed(() => props.daten)
const fq = computed(() => props.daten.frage)
/* a = 1 (gefärbtes Teil), b = k (durch wie viele geteilt) */
const K = computed(() => D.value.b)
const N = computed(() => D.value.n * D.value.b)

const X0 = 30
const LAENGE = 460
const gross = computed(() => Array.from({ length: D.value.n }, (_, i) => ({ i, x0: X0 + (LAENGE * i) / D.value.n, x1: X0 + (LAENGE * (i + 1)) / D.value.n })))
const fein = computed(() => Array.from({ length: N.value }, (_, i) => ({ i, x0: X0 + (LAENGE * i) / N.value, x1: X0 + (LAENGE * (i + 1)) / N.value, g: Math.floor(i / K.value) })))
const innen = computed(() => fein.value.filter((c) => c.i % K.value !== 0))

/* ---------- Karte 1 ---------- */
const geschnitten = ref<number[]>([])
const fertig1 = computed(() => geschnitten.value.length >= D.value.n)
/* ---------- Karte 2 ---------- */
const stueck = ref<number | null>(null)
const fertig2 = computed(() => stueck.value !== null)
/* ---------- Karte 3 ---------- */
const eingabeZ = ref('')
const eingabeN = ref('')
const versuche = ref(0)
const ergebnis = ref<'offen' | 'richtig' | 'loesung'>('offen')
const rueckmeldung = ref('')
const zeigeLoesung = computed(() => ergebnis.value !== 'offen')
const meldung = ref('')

const geschafft = computed(() => !!props.ohneSperre || [fertig1.value, fertig2.value, zeigeLoesung.value][schritt.value])
const aufforderung = computed(() => [
  'Tippe zuerst alle Teile an.',
  'Tippe zuerst ein Stück an.',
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

function grossTippen(g: number) {
  if (schritt.value !== 0) return
  meldung.value = ''
  if (geschnitten.value.includes(g)) return
  geschnitten.value = [...geschnitten.value, g]
  if (fertig1.value) feiern(20)
}
function feinTippen(i: number, g: number) {
  if (schritt.value !== 1 || fertig2.value) return
  meldung.value = ''
  if (g !== 0) {
    meldung.value = 'Dieses Stück gehört nicht zum gefärbten Teil.'
    return
  }
  stueck.value = i
  feiern(20)
}
function taste(e: KeyboardEvent, aktion: () => void) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    aktion()
  }
}

const ziffern = (t: string) => t.replace(/[^0-9]/g, '').slice(0, 2)
const loesungN = computed(() => fq.value.n * fq.value.b)
function pruefen() {
  if (ergebnis.value !== 'offen') return
  if (eingabeZ.value === '' || eingabeN.value === '') {
    rueckmeldung.value = 'Schreibe oben und unten eine Zahl.'
    return
  }
  const a = Number(eingabeZ.value)
  const b = Number(eingabeN.value)
  if (a === 1 && b === loesungN.value) {
    ergebnis.value = 'richtig'
    rueckmeldung.value = ''
    feiern(26)
    return
  }
  versuche.value += 1
  if (versuche.value >= 2) {
    ergebnis.value = 'loesung'
    rueckmeldung.value = ''
    eingabeZ.value = '1'
    eingabeN.value = String(loesungN.value)
    return
  }
  const q = fq.value
  if (a === loesungN.value && b === 1) rueckmeldung.value = 'Fast! Der Zähler steht oben, der Nenner unten.'
  else if (a === 1) rueckmeldung.value = `Der Zähler stimmt. Multipliziere den Nenner: ${q.n} ⋅ ${q.b}.`
  else if (b === loesungN.value) rueckmeldung.value = 'Der Nenner stimmt. Der Zähler bleibt 1.'
  else rueckmeldung.value = `Der Zähler bleibt 1. Multipliziere den Nenner: ${q.n} ⋅ ${q.b}.`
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
/* Sind die feinen Linien eines grossen Teils sichtbar? */
const linieAn = (g: number) => (schritt.value === 0 ? geschnitten.value.includes(g) : true)
const rechtsUnten = computed(() => (schritt.value === 0 ? (fertig1.value ? N.value : null) : schritt.value === 1 ? N.value : null))
const rechtsOben = computed(() => (schritt.value === 1 && fertig2.value ? 1 : null))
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
          <p v-if="!fertig1" class="er__satz">Du teilst {{ daten.a }}/{{ daten.n }} durch {{ K }}. Schneide dazu jedes Teil in {{ K }} gleiche Stücke. Tippe jedes Teil an.</p>
          <p v-else class="er__satz er__satz--rein">Jetzt sind es {{ daten.n }} ⋅ {{ K }} = <b class="n">{{ N }} Teile</b>. Das ist der neue <b class="n">Nenner</b>.</p>
        </template>
        <template v-else-if="schritt === 1">
          <p v-if="!fertig2" class="er__satz">Das gefärbte Teil ist jetzt in {{ K }} Stücke geteilt. Tippe ein Stück an: Es bleibt gefärbt.</p>
          <p v-else class="er__satz er__satz--rein">Nur <b class="z">1 Stück</b> bleibt gefärbt. Das ist der <b class="z">Zähler</b>: {{ daten.a }}/{{ daten.n }} : {{ K }} = 1/{{ N }}.</p>
        </template>
        <template v-else>
          <p v-if="ergebnis === 'offen'" class="er__satz">Rechne {{ fq.a }}/{{ fq.n }} : {{ fq.b }}. Schreibe das Ergebnis.</p>
          <p v-else-if="ergebnis === 'richtig'" class="er__satz er__satz--rein er__satz--ok"><b>Richtig!</b> Der Zähler bleibt 1, unten {{ fq.n }} ⋅ {{ fq.b }} = {{ loesungN }}.</p>
          <p v-else class="er__satz er__satz--rein er__satz--loesung">Der Zähler bleibt 1, unten {{ fq.n }} ⋅ {{ fq.b }} = {{ loesungN }}. Richtig ist <b>1/{{ loesungN }}</b>.</p>
        </template>

        <div class="er__melde" aria-live="polite">
          <p v-if="meldung" :key="meldung" class="er__meldung">{{ meldung }}</p>
          <p v-else-if="schritt === 2 && rueckmeldung && ergebnis === 'offen'" :key="rueckmeldung + versuche" class="er__meldung er__meldung--fehler">{{ rueckmeldung }}</p>
        </div>
      </div>

      <div class="er__buehne">
        <div v-if="schritt < 2" class="streifenfeld">
          <svg class="streifen" viewBox="0 0 520 90" role="group" :aria-label="`Streifen in ${D.n} Teile geteilt`">
            <g v-for="c in gross" :key="c.i" class="gr" :class="{ 'gr--tippbar': schritt === 0 && !geschnitten.includes(c.i) }" :role="schritt === 0 ? 'button' : undefined" :tabindex="schritt === 0 && !geschnitten.includes(c.i) ? 0 : undefined" :aria-label="schritt === 0 ? `Teil ${c.i + 1} antippen` : undefined" @click="grossTippen(c.i)" @keydown="taste($event, () => grossTippen(c.i))">
              <rect :x="c.x0" y="14" :width="c.x1 - c.x0" height="62" class="gr__form" :class="{ 'gr__form--gefaerbt': c.i === 0, 'gr__form--neu': schritt === 0 && geschnitten.includes(c.i) }" />
            </g>
            <g v-if="schritt === 1">
              <g v-for="c in fein.filter((f) => f.g === 0)" :key="`f${c.i}`" class="fein" :class="{ 'fein--tippbar': !fertig2, 'fein--da': stueck === c.i }" role="button" :tabindex="!fertig2 ? 0 : undefined" :aria-label="`Stück ${c.i + 1} antippen`" @click="feinTippen(c.i, c.g)" @keydown="taste($event, () => feinTippen(c.i, c.g))">
                <rect :x="c.x0 + 1" y="15" :width="c.x1 - c.x0 - 2" height="60" class="fein__form" />
              </g>
            </g>
            <line v-for="c in innen" :key="`l${c.i}`" :x1="c.x0" y1="14" :x2="c.x0" y2="76" class="innen" :class="{ 'innen--an': linieAn(c.g) }" />
          </svg>
          <div class="funken" aria-hidden="true">
            <span v-for="f in funken" :key="f.id" class="funke" :style="{ '--x': `${f.x}px`, '--y': `${f.y}px`, '--r': `${f.r}deg`, '--g': `${f.g}px`, background: FUNKEN_FARBEN[f.c] }" />
          </div>
        </div>

        <div class="gleichung">
          <template v-if="schritt < 2">
            <span class="bf" aria-hidden="true"><span class="bf__o">{{ daten.a }}</span><span class="bf__s" /><span class="bf__u">{{ daten.n }}</span></span>
            <span class="op__zeichen" aria-hidden="true">: {{ K }} =</span>
            <span class="bf" aria-hidden="true">
              <span class="bf__o" :class="{ 'bf__o--leer': rechtsOben === null }"><span v-if="rechtsOben !== null" :key="`o${rechtsOben}`" class="bf__zahl bf__zahl--z">{{ rechtsOben }}</span><template v-else>?</template></span>
              <span class="bf__s" />
              <span class="bf__u" :class="{ 'bf__u--leer': rechtsUnten === null }"><span v-if="rechtsUnten !== null" :key="`u${rechtsUnten}`" class="bf__zahl bf__zahl--n">{{ rechtsUnten }}</span><template v-else>?</template></span>
            </span>
          </template>
          <template v-else>
            <span class="bf" aria-hidden="true"><span class="bf__o">{{ fq.a }}</span><span class="bf__s" /><span class="bf__u">{{ fq.n }}</span></span>
            <span class="op__zeichen" aria-hidden="true">: {{ fq.b }} =</span>
            <span class="eingabe-bruch">
              <input v-model="eingabeZ" class="eingabe" inputmode="numeric" autocomplete="off" maxlength="2" aria-label="Zähler" :disabled="zeigeLoesung" :class="{ 'eingabe--ok': ergebnis === 'richtig', 'eingabe--loesung': ergebnis === 'loesung' }" @input="eingabeZ = ziffern(eingabeZ)" @keydown.enter.prevent="pruefen" />
              <span class="bf__s" />
              <input v-model="eingabeN" class="eingabe" inputmode="numeric" autocomplete="off" maxlength="2" aria-label="Nenner" :disabled="zeigeLoesung" :class="{ 'eingabe--ok': ergebnis === 'richtig', 'eingabe--loesung': ergebnis === 'loesung' }" @input="eingabeN = ziffern(eingabeN)" @keydown.enter.prevent="pruefen" />
            </span>
          </template>
        </div>
        <button v-if="schritt === 2 && !zeigeLoesung" type="button" class="pruefen" @click="pruefen">Prüfen</button>
        <div v-if="schritt === 2" class="funkenfeld funken" aria-hidden="true">
          <span v-for="f in funken" :key="f.id" class="funke" :style="{ '--x': `${f.x}px`, '--y': `${f.y}px`, '--r': `${f.r}deg`, '--g': `${f.g}px`, background: FUNKEN_FARBEN[f.c] }" />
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

.er__buehne { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; flex: 1; }

/* Gleichung mit den zwei Brüchen */
.gleichung { display: flex; align-items: center; justify-content: center; gap: 18px; }
.bf, .eingabe-bruch { flex: none; width: 84px; display: grid; justify-items: center; row-gap: 4px; font-size: 44px; font-weight: 800; line-height: 1.05; color: var(--aufg-frage-text); }
.bf__s { width: 100%; height: 5px; border-radius: 3px; background: var(--aufg-frage-text); }
.bf__o--leer, .bf__u--leer { color: var(--aufg-gold-text); opacity: 0.5; }
.bf__zahl { display: block; animation: zahl-gross 0.55s cubic-bezier(0.2, 1.4, 0.4, 1); }
.bf__zahl--z { color: var(--aufg-antwort-b-1); }
.bf__zahl--n { color: var(--aufg-antwort-a-1); }
.eingabe { width: 84px; height: 64px; box-sizing: border-box; text-align: center; font: inherit; font-size: 40px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 12px; outline: none; }
.eingabe:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.eingabe--ok { border-color: var(--aufg-richtig-rand); background: var(--aufg-richtig-hinter); }
.eingabe--loesung { border-color: var(--aufg-antwort-e-1); animation: zahl-gross 0.6s cubic-bezier(0.2, 1.4, 0.4, 1); }
.eingabe:disabled { opacity: 1; }
.pruefen { height: 56px; padding: 0 26px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.pruefen:active { transform: translateY(2px); box-shadow: 0 2px 0 var(--aufg-antwort-a-kante); }


.streifenfeld { position: relative; width: min(600px, 94%); }
.streifen { width: 100%; height: auto; overflow: visible; }
.gr__form { fill: rgba(255, 255, 255, 0.94); stroke: var(--aufg-knopf-text); stroke-width: 5; stroke-linejoin: round; transition: fill 0.25s; }
.gr__form--gefaerbt { fill: var(--aufg-bild-orange); }
.gr__form--neu { stroke: var(--aufg-antwort-a-1); }
.gr--tippbar { cursor: pointer; outline: none; }
.gr--tippbar:hover .gr__form, .gr--tippbar:focus-visible .gr__form { filter: brightness(1.12) drop-shadow(0 0 5px var(--aufg-antwort-a-1)); }
.innen { stroke: var(--aufg-knopf-text); stroke-width: 2; opacity: 0; transition: opacity 0.4s; pointer-events: none; }
.innen--an { opacity: 1; }
.fein { outline: none; }
.fein__form { fill: transparent; }
.fein--tippbar { cursor: pointer; }
.fein--tippbar:hover .fein__form, .fein--tippbar:focus-visible .fein__form { fill: var(--aufg-faerbe-hover); }

.fein--da .fein__form { fill: var(--aufg-bild-orange); animation: stueck-pop 0.4s ease-out; }
.op__zeichen { font-size: 40px; font-weight: 800; line-height: 1; }
.funkenfeld { top: 40%; }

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
  .er__karte, .nr, .er__satz--rein, .er__meldung,   .funke { display: none; }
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
    .op__zeichen { font-size: 30px; }
  .weiter { flex: 1; justify-content: center; height: 56px; font-size: 20px; }
  .zurueck { height: 56px; }
  .er__fuss { flex-wrap: wrap; justify-content: stretch; }
  .er__sperre { width: 100%; text-align: center; font-size: 16px; }
}
</style>
