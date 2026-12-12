<script setup lang="ts">
/* Erklärung zum Mitmachen: gemischte Zahl und unechter Bruch.
   «unecht»: g z/n wird zu Z/n. «gemischt»: Z/n wird zu g z/n. Beide Wege am selben Bild: g volle Streifen und ein Streifen mit z gefärbten Teilen.
   Karte 1: Volle Streifen antippen. Karte 2: Gefärbte Teile des letzten Streifens antippen. Karte 3: Mini-Frage (zwei Versuche). */
import { computed, nextTick, ref } from 'vue'
import type { ErklaerungsUmwandelnMitmach } from '../../api'

const props = defineProps<{ daten: ErklaerungsUmwandelnMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const schritt = ref(0)
const D = computed(() => props.daten)
const fq = computed(() => props.daten.frage)
const unecht = computed(() => D.value.art === 'unecht')
const GT = computed(() => D.value.g * D.value.n) /* Teile der vollen Streifen */
const ZZ = computed(() => GT.value + D.value.z) /* Zähler des unechten Bruchs */

const X0 = 30
const LAENGE = 460
const zellen = computed(() => Array.from({ length: D.value.n }, (_, i) => ({ i, x0: X0 + (LAENGE * i) / D.value.n, x1: X0 + (LAENGE * (i + 1)) / D.value.n })))
const reihen = computed(() => Array.from({ length: D.value.g + 1 }, (_, r) => r))

/* ---------- Karte 1: volle Streifen ---------- */
const voll = ref<number[]>([])
const fertig1 = computed(() => voll.value.length >= D.value.g)
/* ---------- Karte 2: Teile des letzten Streifens ---------- */
const rest = ref<number[]>([])
const fertig2 = computed(() => rest.value.length >= D.value.z)
/* ---------- Karte 3 ---------- */
const eingabeA = ref('')
const eingabeB = ref('')
const versuche = ref(0)
const ergebnis = ref<'offen' | 'richtig' | 'loesung'>('offen')
const rueckmeldung = ref('')
const zeigeLoesung = computed(() => ergebnis.value !== 'offen')
const meldung = ref('')
const falsch = ref<string | null>(null)

const geschafft = computed(() => !!props.ohneSperre || [fertig1.value, fertig2.value, zeigeLoesung.value][schritt.value])
const aufforderung = computed(() => [
  'Tippe zuerst alle vollen Streifen an.',
  'Tippe zuerst alle gefärbten Teile an.',
  'Schreibe zuerst die Zahlen und tippe auf «Prüfen».',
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

function tippen(r: number, i: number) {
  meldung.value = ''
  const letzter = r === D.value.g
  if (schritt.value === 0) {
    if (letzter) {
      wackeln(`${r}-${i}`)
      meldung.value = 'Dieser Streifen ist nicht voll.'
      return
    }
    if (voll.value.includes(r)) return
    voll.value = [...voll.value, r]
    if (fertig1.value) feiern(20)
  } else if (schritt.value === 1) {
    if (!letzter || i >= D.value.z) {
      wackeln(`${r}-${i}`)
      meldung.value = letzter ? 'Dieses Teil ist nicht gefärbt.' : 'Die vollen Streifen sind schon gezählt.'
      return
    }
    if (rest.value.includes(i)) return
    rest.value = [...rest.value, i]
    if (fertig2.value) feiern(20)
  }
}
function taste(e: KeyboardEvent, aktion: () => void) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    aktion()
  }
}
const kannTippen = (r: number, i: number) => {
  if (schritt.value === 0) return r < D.value.g && !voll.value.includes(r)
  if (schritt.value === 1) return r === D.value.g && i < D.value.z && !rest.value.includes(i)
  return false
}
const gefaerbt = (r: number, i: number) => r < D.value.g || i < D.value.z
const zahlIn = (r: number, i: number): number | null => {
  if (schritt.value === 0 && i === D.value.n - 1 && voll.value.includes(r)) return (voll.value.indexOf(r) + 1) * D.value.n
  if (schritt.value === 1 && r === D.value.g) { const p = rest.value.indexOf(i); return p >= 0 ? GT.value + p + 1 : null }
  return null
}

const ziffern = (t: string) => t.replace(/[^0-9]/g, '').slice(0, 2)
/* Lösung der Mini-Frage: unecht → Zähler und Nenner; gemischt → Ganze und Zähler */
const loesungA = computed(() => (unecht.value ? fq.value.g * fq.value.n + fq.value.z : fq.value.g))
const loesungB = computed(() => (unecht.value ? fq.value.n : fq.value.z))
function pruefen() {
  if (ergebnis.value !== 'offen') return
  if (eingabeA.value === '' || eingabeB.value === '') {
    rueckmeldung.value = 'Schreibe beide Zahlen.'
    return
  }
  const a = Number(eingabeA.value)
  const b = Number(eingabeB.value)
  if (a === loesungA.value && b === loesungB.value) {
    ergebnis.value = 'richtig'
    rueckmeldung.value = ''
    feiern(26)
    return
  }
  versuche.value += 1
  if (versuche.value >= 2) {
    ergebnis.value = 'loesung'
    rueckmeldung.value = ''
    eingabeA.value = String(loesungA.value)
    eingabeB.value = String(loesungB.value)
    return
  }
  const q = fq.value
  if (unecht.value) {
    if (b !== loesungB.value) rueckmeldung.value = `Der Nenner bleibt ${q.n}.`
    else rueckmeldung.value = `Der Nenner stimmt. Rechne ${q.g} ⋅ ${q.n} + ${q.z}.`
  } else {
    const Z = q.g * q.n + q.z
    if (a !== loesungA.value) rueckmeldung.value = `Wie oft passt ${q.n} in ${Z}? Rechne ${Z} : ${q.n}.`
    else rueckmeldung.value = `Die Ganzen stimmen. Der Rest ist der Zähler: ${Z} − ${q.g} ⋅ ${q.n}.`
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
          <template v-if="schritt === 0">{{ unecht ? 'Wie viele Teile haben die Ganzen?' : 'Wie viele Ganze sind es?' }}</template>
          <template v-else-if="schritt === 1">{{ unecht ? 'Wie viele Teile sind es im Ganzen?' : 'Was bleibt übrig?' }}</template>
          <template v-else>Jetzt du!</template>
        </div>

        <template v-if="schritt === 0">
          <p v-if="!fertig1" class="er__satz">
            <template v-if="unecht">Jedes Ganze hat {{ daten.n }} Teile. Tippe jeden vollen Streifen an.</template>
            <template v-else>{{ ZZ }}/{{ daten.n }} sind {{ ZZ }} Teile. Je {{ daten.n }} Teile sind ein Ganzes. Tippe jeden vollen Streifen an.</template>
          </p>
          <p v-else class="er__satz er__satz--rein">
            <template v-if="unecht"><b class="z">{{ daten.g }} ⋅ {{ daten.n }} = {{ GT }} Teile</b> {{ daten.g === 1 ? 'hat das Ganze' : `haben die ${daten.g} Ganzen` }}.</template>
            <template v-else><b class="z">{{ daten.g }} {{ daten.g === 1 ? 'Ganzes' : 'Ganze' }}</b>: {{ daten.g }} ⋅ {{ daten.n }} = {{ GT }} Teile.</template>
          </p>
        </template>
        <template v-else-if="schritt === 1">
          <p v-if="!fertig2" class="er__satz">Tippe die {{ daten.z === 1 ? 'gefärbten Teil' : 'gefärbten Teile' }} im letzten Streifen an.</p>
          <p v-else class="er__satz er__satz--rein">
            <template v-if="unecht"><b class="z">{{ GT }} + {{ daten.z }} = {{ ZZ }} Teile</b>. Das ist der neue <b class="z">Zähler</b>. Der <b class="n">Nenner</b> bleibt {{ daten.n }}.</template>
            <template v-else>Es {{ daten.z === 1 ? 'bleibt' : 'bleiben' }} <b class="z">{{ ZZ }} − {{ GT }} = {{ daten.z }} {{ daten.z === 1 ? 'Teil' : 'Teile' }}</b>. Das ist der <b class="z">Zähler</b> des Rests. Der <b class="n">Nenner</b> bleibt {{ daten.n }}.</template>
          </p>
        </template>
        <template v-else>
          <p v-if="ergebnis === 'offen'" class="er__satz">
            <template v-if="unecht">Schreibe {{ fq.g }} {{ fq.z }}/{{ fq.n }} als unechten Bruch.</template>
            <template v-else>Schreibe {{ fq.g * fq.n + fq.z }}/{{ fq.n }} als gemischte Zahl.</template>
          </p>
          <p v-else-if="ergebnis === 'richtig'" class="er__satz er__satz--rein er__satz--ok">
            <b>Richtig!</b>
            <template v-if="unecht"> {{ fq.g }} ⋅ {{ fq.n }} + {{ fq.z }} = {{ loesungA }}, unten bleibt {{ fq.n }}.</template>
            <template v-else> {{ fq.g * fq.n + fq.z }} : {{ fq.n }} = {{ fq.g }} Rest {{ fq.z }}.</template>
          </p>
          <p v-else class="er__satz er__satz--rein er__satz--loesung">
            <template v-if="unecht">{{ fq.g }} ⋅ {{ fq.n }} + {{ fq.z }} = {{ loesungA }}. Richtig ist <b>{{ loesungA }}/{{ fq.n }}</b>.</template>
            <template v-else>{{ fq.g * fq.n + fq.z }} : {{ fq.n }} = {{ fq.g }} Rest {{ fq.z }}. Richtig ist <b>{{ fq.g }} {{ fq.z }}/{{ fq.n }}</b>.</template>
          </p>
        </template>

        <div class="er__melde" aria-live="polite">
          <p v-if="meldung" :key="meldung" class="er__meldung">{{ meldung }}</p>
          <p v-else-if="schritt === 2 && rueckmeldung && ergebnis === 'offen'" :key="rueckmeldung + versuche" class="er__meldung er__meldung--fehler">{{ rueckmeldung }}</p>
        </div>
      </div>

      <div class="er__buehne">
        <div v-if="schritt < 2" class="streifenfeld">
          <div class="zeilen">
            <svg v-for="r in reihen" :key="r" class="streifen" viewBox="0 0 520 54" role="group" :aria-label="r < daten.g ? `Voller Streifen ${r + 1}` : `Streifen mit ${daten.z} gefärbten Teilen`">
              <g v-for="c in zellen" :key="`${r}-${c.i}`" class="teil" :class="{ 'teil--tippbar': kannTippen(r, c.i), 'teil--falsch': falsch === `${r}-${c.i}` }" :role="kannTippen(r, c.i) ? 'button' : undefined" :tabindex="kannTippen(r, c.i) ? 0 : undefined" :aria-label="kannTippen(r, c.i) ? 'Antippen' : undefined" @click="tippen(r, c.i)" @keydown="taste($event, () => tippen(r, c.i))">
                <rect :x="c.x0" y="6" :width="c.x1 - c.x0" height="42" class="teil__form" :class="{ 'teil__form--a': gefaerbt(r, c.i) && (r === daten.g || !voll.includes(r)), 'teil__form--b': r < daten.g && voll.includes(r) }" />
                <text v-if="zahlIn(r, c.i) !== null" :key="`z${r}-${c.i}-${schritt}`" class="zahl" :x="(c.x0 + c.x1) / 2" y="38" text-anchor="middle">{{ zahlIn(r, c.i) }}</text>
              </g>
            </svg>
          </div>
          <div class="funken" aria-hidden="true">
            <span v-for="f in funken" :key="f.id" class="funke" :style="{ '--x': `${f.x}px`, '--y': `${f.y}px`, '--r': `${f.r}deg`, '--g': `${f.g}px`, background: FUNKEN_FARBEN[f.c] }" />
          </div>
        </div>

        <div class="gleichung">
          <template v-if="schritt < 2">
            <template v-if="unecht">
              <span class="gz" aria-hidden="true"><span class="gz__ganz">{{ daten.g }}</span><span class="bf"><span class="bf__o">{{ daten.z }}</span><span class="bf__s" /><span class="bf__u">{{ daten.n }}</span></span></span>
              <span class="op__zeichen" aria-hidden="true">=</span>
              <span class="bf" aria-hidden="true">
                <span class="bf__o" :class="{ 'bf__o--leer': !(schritt === 1 && fertig2) }"><span v-if="schritt === 1 && fertig2" :key="ZZ" class="bf__zahl bf__zahl--z">{{ ZZ }}</span><template v-else>?</template></span>
                <span class="bf__s" />
                <span class="bf__u" :class="{ 'bf__u--leer': !(schritt === 1 && fertig2) }"><span v-if="schritt === 1 && fertig2" :key="daten.n" class="bf__zahl bf__zahl--n">{{ daten.n }}</span><template v-else>?</template></span>
              </span>
            </template>
            <template v-else>
              <span class="bf" aria-hidden="true"><span class="bf__o">{{ ZZ }}</span><span class="bf__s" /><span class="bf__u">{{ daten.n }}</span></span>
              <span class="op__zeichen" aria-hidden="true">=</span>
              <span class="gz" aria-hidden="true">
                <span class="gz__ganz" :class="{ 'gz__ganz--leer': !fertig1 }">{{ fertig1 ? daten.g : '?' }}</span>
                <span class="bf">
                  <span class="bf__o" :class="{ 'bf__o--leer': !(schritt === 1 && fertig2) }">{{ schritt === 1 && fertig2 ? daten.z : '?' }}</span><span class="bf__s" />
                  <span class="bf__u" :class="{ 'bf__u--leer': !(schritt === 1 && fertig2) }">{{ schritt === 1 && fertig2 ? daten.n : '?' }}</span>
                </span>
              </span>
            </template>
          </template>
          <template v-else>
            <template v-if="unecht">
              <span class="gz" aria-hidden="true"><span class="gz__ganz">{{ fq.g }}</span><span class="bf"><span class="bf__o">{{ fq.z }}</span><span class="bf__s" /><span class="bf__u">{{ fq.n }}</span></span></span>
              <span class="op__zeichen" aria-hidden="true">=</span>
              <span class="eingabe-bruch">
                <input v-model="eingabeA" class="eingabe" inputmode="numeric" autocomplete="off" maxlength="2" aria-label="Zähler" :disabled="zeigeLoesung" :class="{ 'eingabe--ok': ergebnis === 'richtig', 'eingabe--loesung': ergebnis === 'loesung' }" @input="eingabeA = ziffern(eingabeA)" @keydown.enter.prevent="pruefen" />
                <span class="bf__s" />
                <input v-model="eingabeB" class="eingabe" inputmode="numeric" autocomplete="off" maxlength="2" aria-label="Nenner" :disabled="zeigeLoesung" :class="{ 'eingabe--ok': ergebnis === 'richtig', 'eingabe--loesung': ergebnis === 'loesung' }" @input="eingabeB = ziffern(eingabeB)" @keydown.enter.prevent="pruefen" />
              </span>
            </template>
            <template v-else>
              <span class="bf" aria-hidden="true"><span class="bf__o">{{ fq.g * fq.n + fq.z }}</span><span class="bf__s" /><span class="bf__u">{{ fq.n }}</span></span>
              <span class="op__zeichen" aria-hidden="true">=</span>
              <input v-model="eingabeA" class="eingabe" inputmode="numeric" autocomplete="off" maxlength="2" aria-label="Ganze" :disabled="zeigeLoesung" :class="{ 'eingabe--ok': ergebnis === 'richtig', 'eingabe--loesung': ergebnis === 'loesung' }" @input="eingabeA = ziffern(eingabeA)" @keydown.enter.prevent="pruefen" />
              <span class="eingabe-bruch">
                <input v-model="eingabeB" class="eingabe" inputmode="numeric" autocomplete="off" maxlength="2" aria-label="Zähler" :disabled="zeigeLoesung" :class="{ 'eingabe--ok': ergebnis === 'richtig', 'eingabe--loesung': ergebnis === 'loesung' }" @input="eingabeB = ziffern(eingabeB)" @keydown.enter.prevent="pruefen" />
                <span class="bf__s" />
                <span class="bf__u">{{ fq.n }}</span>
              </span>
            </template>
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
.streifenfeld { position: relative; width: min(600px, 94%); }
.streifen { width: 100%; height: auto; overflow: visible; }
.streifen--klein { width: min(600px, 100%); }
.zeilen { display: grid; gap: 4px; justify-items: center; }
.innen--an { opacity: 1; }
.fein { outline: none; }
.fein__form { fill: transparent; }
.fein--tippbar { cursor: pointer; }
.fein--tippbar:hover .fein__form, .fein--tippbar:focus-visible .fein__form { fill: var(--aufg-faerbe-hover); }
.fein--zaehl .fein__form { fill: var(--aufg-antwort-b-1); animation: stueck-pop 0.4s ease-out; }
.fein--falsch { animation: wackeln 0.45s ease-in-out; }
.fein--falsch .fein__form { fill: var(--aufg-falsch-hinter); }
.zahl { font-size: 26px; font-weight: 800; fill: var(--aufg-knopf-text); pointer-events: none; transform-box: fill-box; transform-origin: center; animation: zahl-pop 0.4s ease-out; }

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


.teil { outline: none; }
.teil__form { fill: rgba(255, 255, 255, 0.94); stroke: var(--aufg-knopf-text); stroke-width: 4; stroke-linejoin: round; transition: fill 0.25s, opacity 0.25s; }
.teil__form--a { fill: var(--aufg-bild-orange); }
.teil__form--b { fill: var(--aufg-antwort-b-1); }
.teil__form--g0 { fill: var(--aufg-antwort-a-1); }
.teil__form--g1 { fill: var(--aufg-antwort-b-1); }
.teil__form--g2 { fill: var(--aufg-antwort-e-1); }
.teil__form--weg { fill: rgba(255, 255, 255, 0.94); stroke-dasharray: 8 6; opacity: 0.8; }
.teil__form--zaehl { stroke: var(--aufg-antwort-a-1); }
.kreuz { stroke: var(--aufg-falsch-rand); stroke-width: 5; stroke-linecap: round; pointer-events: none; animation: stueck-pop 0.3s ease-out; }
.teil--tippbar { cursor: pointer; }
.teil--tippbar:hover .teil__form, .teil--tippbar:focus-visible .teil__form { filter: brightness(1.12) drop-shadow(0 0 5px var(--aufg-antwort-a-1)); }
.teil--falsch { animation: wackeln 0.45s ease-in-out; }
.teil--falsch .teil__form { fill: var(--aufg-falsch-hinter); }
.gz { display: inline-flex; align-items: center; gap: 8px; font-size: 44px; font-weight: 800; }
.gz__ganz--leer { color: var(--aufg-gold-text); opacity: 0.5; }
.gz .bf { width: 64px; }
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
  .gz { font-size: 34px; }
  .gz .bf { width: 52px; }
  .weiter { flex: 1; justify-content: center; height: 56px; font-size: 20px; }
  .zurueck { height: 56px; }
  .er__fuss { flex-wrap: wrap; justify-content: stretch; }
  .er__sperre { width: 100%; text-align: center; font-size: 16px; }
}
</style>
