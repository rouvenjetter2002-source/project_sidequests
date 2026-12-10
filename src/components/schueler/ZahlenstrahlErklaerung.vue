<script setup lang="ts">
/* Erklärung zum Mitmachen: Brüche am Zahlenstrahl.
   Karte 1: Abschnitte (nicht Striche) antippen und zählen: das ist der Nenner.
   Karte 2: Vom Start 0 bis zum Punkt zählen: das ist der Zähler.
   Karte 3: Mini-Frage mit einem neuen Zahlenstrahl (zwei Versuche). «Weiter» geht erst, wenn die Karte gelöst ist. */
import { computed, nextTick, ref } from 'vue'
import type { ErklaerungsStrahlMitmach } from '../../api'

const props = defineProps<{ daten: ErklaerungsStrahlMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
/** 0 = Abschnitte zählen, 1 = bis zum Punkt zählen, 2 = Mini-Frage */
const schritt = ref(0)

const strahl = computed(() => (schritt.value === 2 ? props.daten.frage : props.daten))
const X0 = 30
const LAENGE = 460
const x = (i: number) => X0 + (LAENGE * i) / strahl.value.n
const abschnitte = computed(() => Array.from({ length: strahl.value.n }, (_, i) => ({ i, x0: x(i), x1: x(i + 1) })))
const striche = computed(() => Array.from({ length: strahl.value.n + 1 }, (_, i) => i))

/* ---------- Karte 1 ---------- */
const gezaehlt = ref<number[]>([])
const alleGezaehlt = computed(() => gezaehlt.value.length >= props.daten.n)
/* ---------- Karte 2 ---------- */
const bisPunkt = ref(0)
const alleBisPunkt = computed(() => bisPunkt.value >= props.daten.z)
/* ---------- Karte 3 ---------- */
const eingabeZ = ref('')
const eingabeN = ref('')
const versuche = ref(0)
const ergebnis = ref<'offen' | 'richtig' | 'loesung'>('offen')
const hilfe = ref<'alle' | 'punkt' | null>(null)
const rueckmeldung = ref('')
const zeigeLoesung = computed(() => ergebnis.value !== 'offen')

const meldung = ref('')
const falsch = ref<number | null>(null)

const geschafft = computed(() => !!props.ohneSperre || [alleGezaehlt.value, alleBisPunkt.value, zeigeLoesung.value][schritt.value])
const aufforderung = computed(() => [
  'Tippe zuerst alle Abschnitte an.',
  'Zähle zuerst vom Start 0 bis zum Punkt.',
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

function wackeln(i: number) {
  falsch.value = i
  window.setTimeout(() => { if (falsch.value === i) falsch.value = null }, 500)
}
function abschnittTippen(i: number) {
  meldung.value = ''
  if (schritt.value === 0) {
    if (gezaehlt.value.includes(i)) return
    gezaehlt.value = [...gezaehlt.value, i]
    if (alleGezaehlt.value) feiern()
  } else if (schritt.value === 1) {
    if (i < bisPunkt.value) return
    if (i >= props.daten.z) {
      wackeln(i)
      meldung.value = 'Der Punkt liegt schon vorher. Zähle nur bis zum Punkt.'
      return
    }
    if (i > bisPunkt.value) {
      wackeln(i)
      meldung.value = 'Starte bei der 0 und zähle der Reihe nach.'
      return
    }
    bisPunkt.value += 1
    if (alleBisPunkt.value) feiern()
  }
}
function strichTippen(i: number) {
  if (schritt.value > 1) return
  wackeln(-1 - i)
  meldung.value = 'Das ist ein Strich. Tippe auf die Abschnitte dazwischen.'
}
function taste(e: KeyboardEvent, i: number) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    abschnittTippen(i)
  }
}

const ziffern = (t: string) => t.replace(/[^0-9]/g, '').slice(0, 2)
function pruefen() {
  if (ergebnis.value !== 'offen') return
  if (eingabeZ.value === '' || eingabeN.value === '') {
    rueckmeldung.value = 'Schreibe oben und unten eine Zahl.'
    return
  }
  const z = Number(eingabeZ.value)
  const n = Number(eingabeN.value)
  const { z: zz, n: nn } = props.daten.frage
  hilfe.value = null
  if (z === zz && n === nn) {
    ergebnis.value = 'richtig'
    rueckmeldung.value = ''
    feiern(26)
    return
  }
  versuche.value += 1
  if (versuche.value >= 2) {
    ergebnis.value = 'loesung'
    rueckmeldung.value = ''
    eingabeZ.value = String(zz)
    eingabeN.value = String(nn)
    hilfe.value = 'punkt'
    return
  }
  if (z === nn && n === zz) rueckmeldung.value = 'Fast! Der Zähler steht oben, der Nenner unten.'
  else if (n === nn) { rueckmeldung.value = 'Der Nenner stimmt. Zähle die Abschnitte vom Start 0 bis zum Punkt: Das ist der Zähler.'; hilfe.value = 'punkt' }
  else if (z === zz) { rueckmeldung.value = 'Der Zähler stimmt. Zähle alle Abschnitte zwischen 0 und 1, nicht die Striche: Das ist der Nenner.'; hilfe.value = 'alle' }
  else { rueckmeldung.value = 'Zähle zuerst alle Abschnitte zwischen 0 und 1, nicht die Striche. Das ist der Nenner und kommt nach unten.'; hilfe.value = 'alle' }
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

/* Zahl in einem Abschnitt */
function zahlIn(i: number): { w: number; art: 'n' | 'z' } | null {
  if (schritt.value === 0) return gezaehlt.value.includes(i) ? { w: gezaehlt.value.indexOf(i) + 1, art: 'n' } : null
  if (schritt.value === 1) return i < bisPunkt.value ? { w: i + 1, art: 'z' } : null
  if (hilfe.value === 'alle') return { w: i + 1, art: 'n' }
  if (hilfe.value === 'punkt' && i < strahl.value.z) return { w: i + 1, art: 'z' }
  return null
}
function abschnittKlasse(i: number) {
  const z = zahlIn(i)
  return {
    'ab--n': z?.art === 'n',
    'ab--z': z?.art === 'z',
    'ab--tippbar': (schritt.value === 0 && !gezaehlt.value.includes(i)) || (schritt.value === 1 && i >= bisPunkt.value),
    'ab--falsch': falsch.value === i,
  }
}
const punktX = computed(() => x(strahl.value.z))
const oben = computed(() => (schritt.value === 1 && alleBisPunkt.value ? props.daten.z : null))
const unten = computed(() => (schritt.value === 0 ? (alleGezaehlt.value ? props.daten.n : null) : schritt.value === 1 ? props.daten.n : null))
const fq = computed(() => props.daten.frage)
</script>

<template>
  <div class="zs">
    <div class="zs__kopf">
      <h3>Erklärung</h3>
      <ol class="punkte" :aria-label="`Schritt ${schritt + 1} von ${ANZAHL}`">
        <li v-for="i in ANZAHL" :key="i" class="punkt" :class="{ 'punkt--jetzt': i - 1 === schritt, 'punkt--da': i - 1 < schritt }" />
      </ol>
    </div>

    <div :key="schritt" class="zs__karte" :class="{ 'zs__karte--weg': weiterVersteckt }" aria-live="polite">
      <div class="zs__text">
        <div class="zs__titel"><span class="nr">{{ schritt + 1 }}</span>
          <template v-if="schritt === 0">Wie viele Abschnitte hat der Zahlenstrahl?</template>
          <template v-else-if="schritt === 1">Wo liegt der Punkt?</template>
          <template v-else>Jetzt du!</template>
        </div>
        <p v-if="schritt === 0 && !alleGezaehlt" class="zs__satz">Tippe jeden Abschnitt zwischen 0 und 1 an und zähle mit. Zähle die Abschnitte, nicht die Striche.</p>
        <p v-else-if="schritt === 0" class="zs__satz zs__satz--rein">Der Zahlenstrahl hat <b class="n">{{ daten.n }} Abschnitte</b>. Das ist der <b class="n">Nenner</b>: Er zählt alle Abschnitte von 0 bis 1.</p>
        <p v-else-if="schritt === 1 && !alleBisPunkt" class="zs__satz">Starte bei der 0 und tippe die Abschnitte bis zum roten Punkt an.</p>
        <p v-else-if="schritt === 1" class="zs__satz zs__satz--rein">Der Punkt liegt nach <b class="z">{{ daten.z }} {{ daten.z === 1 ? 'Abschnitt' : 'Abschnitten' }}</b>. Das ist der <b class="z">Zähler</b>: So schreibst du {{ daten.z }}/{{ daten.n }}.</p>
        <p v-else-if="ergebnis === 'offen'" class="zs__satz">Welcher Bruch ist markiert? Schreibe Zähler und Nenner.</p>
        <p v-else-if="ergebnis === 'richtig'" class="zs__satz zs__satz--rein zs__satz--ok"><b>Richtig!</b> Der Nenner {{ fq.n }} zählt alle Abschnitte, der Zähler {{ fq.z }} die Abschnitte bis zum Punkt: {{ fq.z }}/{{ fq.n }}.</p>
        <p v-else class="zs__satz zs__satz--rein zs__satz--loesung">Der Zahlenstrahl hat <b class="n">{{ fq.n }} Abschnitte</b>: Das ist der Nenner. Der Punkt liegt nach <b class="z">{{ fq.z }} {{ fq.z === 1 ? 'Abschnitt' : 'Abschnitten' }}</b>: Das ist der Zähler. Richtig ist <b>{{ fq.z }}/{{ fq.n }}</b>.</p>
        <div class="zs__melde" aria-live="polite">
          <p v-if="meldung" :key="meldung" class="zs__meldung">{{ meldung }}</p>
          <p v-else-if="schritt === 2 && rueckmeldung && ergebnis === 'offen'" :key="rueckmeldung + versuche" class="zs__meldung zs__meldung--fehler">{{ rueckmeldung }}</p>
        </div>
      </div>

      <div class="zs__buehne">
        <div class="strahlfeld">
          <svg class="strahl" viewBox="0 0 520 130" role="group" :aria-label="`Zahlenstrahl von 0 bis 1 mit ${strahl.n} gleich langen Abschnitten`">
            <line :x1="X0" y1="68" :x2="X0 + LAENGE" y2="68" class="achse" />
            <g v-for="i in striche" :key="`s${i}`" class="strich" :class="{ 'strich--wackel': falsch === -1 - i }" @click="strichTippen(i)">
              <rect :x="x(i) - 8" y="30" width="16" height="76" class="strich__treffer" />
              <line :x1="x(i)" y1="46" :x2="x(i)" y2="90" class="strich__linie" :class="{ 'strich__linie--rand': i === 0 || i === strahl.n }" />
            </g>
            <g v-for="a in abschnitte" :key="a.i" class="ab" :class="abschnittKlasse(a.i)" :role="schritt < 2 ? 'button' : undefined" :tabindex="schritt < 2 && abschnittKlasse(a.i)['ab--tippbar'] ? 0 : undefined" :aria-label="schritt < 2 ? `Abschnitt ${a.i + 1} antippen` : undefined" @click="abschnittTippen(a.i)" @keydown="taste($event, a.i)">
              <rect :x="a.x0 + 4" y="38" :width="a.x1 - a.x0 - 8" height="60" rx="6" class="ab__form" />
              <text v-if="zahlIn(a.i)" :key="`${a.i}${zahlIn(a.i)?.art}`" class="ab__zahl" :x="(a.x0 + a.x1) / 2" y="80" text-anchor="middle" :style="{ fontSize: `${Math.min(30, (a.x1 - a.x0) * 0.62)}px` }">{{ zahlIn(a.i)?.w }}</text>
            </g>
            <text :x="x(0)" y="124" text-anchor="middle" class="ende">0</text>
            <text :x="x(strahl.n)" y="124" text-anchor="middle" class="ende">1</text>
            <g v-if="schritt >= 1" class="punkt-g" :style="{ '--px': `${punktX}px` }">
              <circle :cx="punktX" cy="68" r="14" class="roter-punkt" />
            </g>
          </svg>
          <div class="funken" aria-hidden="true">
            <span v-for="f in funken" :key="f.id" class="funke" :style="{ '--x': `${f.x}px`, '--y': `${f.y}px`, '--r': `${f.r}deg`, '--g': `${f.g}px`, background: FUNKEN_FARBEN[f.c] }" />
          </div>
        </div>

        <div v-if="schritt <= 1" class="bruch">
          <div class="feld feld--oben" :class="{ 'feld--voll': oben !== null, 'feld--matt': schritt === 0 }"><span v-if="oben !== null" :key="`o${oben}`" class="feld__zahl feld__zahl--z">{{ oben }}</span><span v-else class="feld__leer">?</span></div>
          <span class="strich-b" />
          <div class="feld feld--unten" :class="{ 'feld--voll': unten !== null }"><span v-if="unten !== null" :key="`u${unten}`" class="feld__zahl feld__zahl--n">{{ unten }}</span><span v-else class="feld__leer">?</span></div>
          <span class="etikett etikett--oben" :class="{ 'etikett--aus': oben === null }">Zähler</span>
          <span class="etikett etikett--unten" :class="{ 'etikett--aus': unten === null }">Nenner</span>
        </div>
        <div v-else class="bruch bruch--eingabe">
          <input v-model="eingabeZ" class="eingabe" inputmode="numeric" autocomplete="off" maxlength="2" aria-label="Zähler" :disabled="zeigeLoesung" :class="{ 'eingabe--ok': ergebnis === 'richtig', 'eingabe--loesung': ergebnis === 'loesung' }" @input="eingabeZ = ziffern(eingabeZ)" @keydown.enter.prevent="pruefen" />
          <span class="strich-b" />
          <input v-model="eingabeN" class="eingabe" inputmode="numeric" autocomplete="off" maxlength="2" aria-label="Nenner" :disabled="zeigeLoesung" :class="{ 'eingabe--ok': ergebnis === 'richtig', 'eingabe--loesung': ergebnis === 'loesung' }" @input="eingabeN = ziffern(eingabeN)" @keydown.enter.prevent="pruefen" />
          <button v-if="!zeigeLoesung" type="button" class="pruefen" @click="pruefen">Prüfen</button>
        </div>
      </div>
    </div>

    <div class="zs__fuss">
      <button v-if="schritt > 0" type="button" class="zurueck" @click="zurueck">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
        Zurück
      </button>
      <span v-if="!geschafft" class="zs__sperre">{{ aufforderung }}</span>
      <button type="button" class="weiter" :class="{ 'weiter--frei': geschafft }" :disabled="!geschafft" @click="weiter">
        <svg v-if="geschafft" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
        {{ schritt === ANZAHL - 1 ? 'Verstanden' : 'Weiter' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.zs { display: flex; flex-direction: column; gap: 10px; width: 100%; }
.zs__kopf { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.zs h3 { margin: 0; font-size: 30px; color: var(--aufg-gold-text); }
.punkte { list-style: none; margin: 0; padding: 0; display: flex; gap: 8px; }
.punkt { width: 12px; height: 12px; border-radius: 50%; background: var(--aufg-gold-hinter); border: 1.5px solid var(--aufg-gold-rand); transition: background 0.2s, transform 0.2s; }
.punkt--da { background: var(--aufg-gold-rand); }
.punkt--jetzt { background: var(--aufg-gold-1); transform: scale(1.25); }

.zs__karte { display: flex; flex-direction: column; gap: 6px; min-height: 480px; padding: 6px 0; animation: karte-rein 0.35s ease-out; }
.zs__karte--weg { opacity: 0; }
.zs__text { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 8px; color: var(--aufg-frage-text); min-height: 190px; }
.zs__titel { display: flex; align-items: center; justify-content: center; gap: 12px; font-size: 26px; font-weight: 700; color: var(--aufg-gold-text); }
.nr { flex: none; width: 36px; height: 36px; display: grid; place-items: center; border-radius: 50%; background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); color: var(--aufg-knopf-text); font-size: 20px; font-weight: 800; animation: nr-pop 0.5s ease-out; }
.zs__satz { margin: 0; font-size: 25px; font-weight: 600; line-height: 1.3; text-wrap: balance; max-width: 760px; }
.zs__satz--rein { animation: satz-rein 0.45s ease-out; }
.zs__satz--ok { color: var(--aufg-richtig); }
.zs__satz b.z { color: var(--aufg-antwort-b-1); }
.zs__satz b.n { color: var(--aufg-antwort-a-1); }
.zs__melde { min-height: 46px; display: flex; align-items: flex-start; justify-content: center; }
.zs__meldung { margin: 0; font-size: 20px; font-weight: 600; color: var(--aufg-antwort-e-1); animation: satz-rein 0.3s ease-out; }
.zs__meldung--fehler { padding: 8px 14px; border-radius: 10px; border: 2px solid var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); color: var(--aufg-frage-text); }

.zs__buehne { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px; flex: 1; }
.strahlfeld { position: relative; width: min(600px, 92%); }
.strahl { width: 100%; height: auto; overflow: visible; }
.achse { pointer-events: none; stroke: var(--aufg-frage-text); stroke-width: 5; stroke-linecap: round; }
.strich__linie { pointer-events: none; stroke: var(--aufg-frage-text); stroke-width: 4; stroke-linecap: round; }
.strich__linie--rand { stroke-width: 6; }
.strich__treffer { fill: transparent; }
.strich--wackel { animation: wackeln 0.45s ease-in-out; }
.ende { fill: var(--aufg-frage-text); font-size: 26px; font-weight: 800; }
.ab__form { fill: rgba(255, 255, 255, 0.07); stroke: none; transition: fill 0.25s; }
.ab--tippbar { cursor: pointer; outline: none; }
.ab--tippbar .ab__form { fill: rgba(255, 255, 255, 0.14); }
.ab--tippbar:hover .ab__form, .ab--tippbar:focus-visible .ab__form { fill: var(--aufg-faerbe-hover); }
.ab--n .ab__form { fill: var(--aufg-antwort-a-1); animation: stueck-pop 0.4s ease-out; }
.ab--z .ab__form { fill: var(--aufg-antwort-b-1); animation: stueck-pop 0.4s ease-out; }
.ab--falsch { animation: wackeln 0.45s ease-in-out; }
.ab--falsch .ab__form { fill: var(--aufg-falsch-hinter); }
.ab__zahl { font-weight: 800; fill: var(--aufg-knopf-text); pointer-events: none; transform-box: fill-box; transform-origin: center; animation: zahl-pop 0.4s ease-out; }
.roter-punkt { fill: var(--aufg-falsch); stroke: var(--aufg-frage-text); stroke-width: 3; animation: punkt-rein 0.5s cubic-bezier(0.2, 1.4, 0.4, 1) both; transform-box: fill-box; transform-origin: center; pointer-events: none; }

/* Bruch */
.bruch { position: relative; display: grid; grid-template-columns: auto; align-items: center; justify-items: center; row-gap: 6px; }
.feld { grid-column: 1; min-width: 96px; height: 78px; display: grid; place-items: center; border-radius: 14px; border: 3px dashed var(--aufg-gold-rand); background: var(--aufg-faerbe-leer); color: var(--aufg-frage-text); font-size: 56px; font-weight: 800; box-sizing: border-box; }
.feld--voll { border-style: solid; border-color: transparent; background: transparent; }
.feld--matt { opacity: 0.45; }
.feld__leer { color: var(--aufg-gold-text); opacity: 0.5; }
.feld__zahl { display: block; animation: zahl-gross 0.55s cubic-bezier(0.2, 1.4, 0.4, 1); }
.feld__zahl--z { color: var(--aufg-antwort-b-1); }
.feld__zahl--n { color: var(--aufg-antwort-a-1); }
.strich-b { grid-column: 1; width: 100%; height: 6px; border-radius: 4px; background: var(--aufg-frage-text); }
.feld--oben, .etikett--oben { grid-row: 1; }
.strich-b { grid-row: 2; }
.feld--unten, .etikett--unten { grid-row: 3; }
.etikett { position: absolute; left: 100%; margin-left: 18px; height: 78px; display: flex; align-items: center; white-space: nowrap; font-size: 24px; font-weight: 700; animation: satz-rein 0.4s ease-out; }
.etikett--oben { top: 0; color: var(--aufg-antwort-b-1); }
.etikett--unten { bottom: 0; color: var(--aufg-antwort-a-1); }
.etikett--aus { visibility: hidden; }
.bruch--eingabe .eingabe { grid-column: 1; width: 96px; height: 78px; box-sizing: border-box; text-align: center; font: inherit; font-size: 48px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 14px; outline: none; }
.bruch--eingabe .eingabe:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.bruch--eingabe .eingabe--ok { border-color: var(--aufg-richtig-rand); background: var(--aufg-richtig-hinter); }
.bruch--eingabe .eingabe--loesung { border-color: var(--aufg-antwort-e-1); animation: zahl-gross 0.6s cubic-bezier(0.2, 1.4, 0.4, 1); }
.bruch--eingabe .eingabe:disabled { opacity: 1; }
.bruch--eingabe .eingabe:first-of-type { grid-row: 1; }
.bruch--eingabe .strich-b { grid-row: 2; }
.bruch--eingabe .eingabe:nth-of-type(2) { grid-row: 3; }
.pruefen { grid-column: 1; grid-row: 4; margin-top: 10px; height: 56px; padding: 0 26px; border: 0; border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: pointer; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-antwort-a-1), var(--aufg-antwort-a-2)); box-shadow: 0 4px 0 var(--aufg-antwort-a-kante); }
.pruefen:active { transform: translateY(2px); box-shadow: 0 2px 0 var(--aufg-antwort-a-kante); }

.funken { position: absolute; left: 50%; top: 50%; width: 0; height: 0; pointer-events: none; }
.funke { position: absolute; left: 0; top: 0; width: var(--g); height: var(--g); border-radius: 30%; opacity: 0; animation: funke 0.9s cubic-bezier(0.15, 0.7, 0.3, 1) both; }

.zurueck { display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 16px; margin-right: auto; border: 0; border-radius: 12px; background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 600; cursor: pointer; opacity: 0.8; }
.zurueck:hover { opacity: 1; background: var(--aufg-zweit-flaeche); }
.zs__fuss { display: flex; align-items: center; justify-content: flex-end; gap: 14px; }
.zs__sperre { font-size: 18px; font-weight: 600; color: var(--aufg-frage-text); opacity: 0.75; text-align: right; }
.weiter { display: inline-flex; align-items: center; gap: 10px; height: 58px; padding: 0 26px; border: 2px solid var(--aufg-gold-rand); border-radius: 14px; font: inherit; font-size: 22px; font-weight: 700; cursor: not-allowed; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); opacity: 0.8; transition: background 0.25s, color 0.25s, opacity 0.25s; }
.weiter--frei { border-color: transparent; cursor: pointer; opacity: 1; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-kante); animation: bereit 0.9s ease-out; }

@keyframes karte-rein { from { opacity: 0; transform: translateX(18px); } }
@keyframes satz-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes nr-pop { 0% { transform: scale(0.3); } 60% { transform: scale(1.25); } }
@keyframes stueck-pop { 0% { opacity: 0.6; } 100% { opacity: 1; } }
@keyframes zahl-pop { 0% { opacity: 0; transform: scale(0.2); } 65% { opacity: 1; transform: scale(1.35); } 100% { transform: scale(1); } }
@keyframes zahl-gross { 0% { opacity: 0; transform: scale(0.2) rotate(-12deg); } 100% { opacity: 1; transform: scale(1) rotate(0); } }
@keyframes punkt-rein { 0% { opacity: 0; transform: scale(0.2); } 100% { opacity: 1; transform: scale(1); } }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-7px); } 40% { transform: translateX(7px); } 60% { transform: translateX(-4px); } 80% { transform: translateX(4px); } }
@keyframes funke { 0% { opacity: 1; transform: translate(0, 0) rotate(0) scale(1); } 100% { opacity: 0; transform: translate(var(--x), calc(var(--y) + 50px)) rotate(var(--r)) scale(0.4); } }
@keyframes bereit { 0% { transform: scale(0.92); } 55% { transform: scale(1.07); } }

@media (prefers-reduced-motion: reduce) {
  .zs__karte, .nr, .zs__satz--rein, .zs__meldung, .ab--n .ab__form, .ab--z .ab__form, .ab--falsch, .ab__zahl, .roter-punkt, .strich--wackel, .feld__zahl, .eingabe--loesung, .etikett, .funke, .weiter--frei { animation: none; }
  .funke { display: none; }
}

@media (max-width: 760px) {
  .zs h3 { font-size: 24px; }
  .zs__titel { font-size: 22px; }
  .zs__satz { font-size: 21px; }
  .zs__karte { min-height: 0; }
  .zs__text { min-height: 0; }
  .zs__melde { min-height: 40px; }
  .feld, .bruch--eingabe .eingabe { min-width: 80px; width: 80px; height: 66px; font-size: 44px; }
  .etikett { font-size: 19px; height: 66px; margin-left: 12px; }
  .weiter { flex: 1; justify-content: center; height: 56px; font-size: 20px; }
  .zurueck { height: 56px; }
  .zs__fuss { flex-wrap: wrap; justify-content: stretch; }
  .zs__sperre { width: 100%; text-align: center; font-size: 16px; }
}
</style>
