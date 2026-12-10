<script setup lang="ts">
/* Erklärung zum Mitmachen: Bruch durch Bruch.
   Karte 1: Wie oft passt der Bruch hinein? Gruppen antippen und zählen (gleicher Nenner).
   Karte 2: Geteilt durch einen Bruch heisst mal den Kehrbruch: Bruch umdrehen, aus «:» wird «⋅».
   Karte 3: Mini-Frage mit anderen Zahlen (zwei Versuche). «Weiter» geht erst, wenn die Karte gelöst ist. */
import { computed, nextTick, ref } from 'vue'
import type { ErklaerungsTeilenMitmach } from '../../api'

const props = defineProps<{ daten: ErklaerungsTeilenMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const schritt = ref(0)
const D = computed(() => props.daten)
const fq = computed(() => props.daten.frage)
const K = computed(() => D.value.a / D.value.b)

const X0 = 30
const LAENGE = 460
const zellen = computed(() => Array.from({ length: D.value.n }, (_, i) => ({ i, x0: X0 + (LAENGE * i) / D.value.n, x1: X0 + (LAENGE * (i + 1)) / D.value.n, gruppe: i < D.value.a ? Math.floor(i / D.value.b) : -1 })))
/* Trennlinien zwischen den Gruppen */
const trenner = computed(() => Array.from({ length: K.value - 1 }, (_, g) => X0 + (LAENGE * (g + 1) * D.value.b) / D.value.n))

/* ---------- Karte 1 ---------- */
const gruppen = ref<number[]>([])
const fertig1 = computed(() => gruppen.value.length >= K.value)
/* ---------- Karte 2 ---------- */
const gedreht = ref(false)
const malZeichen = ref(false)
const fertig2 = computed(() => gedreht.value && malZeichen.value)
/* ---------- Karte 3 ---------- */
const eingabe = ref('')
const versuche = ref(0)
const ergebnis = ref<'offen' | 'richtig' | 'loesung'>('offen')
const rueckmeldung = ref('')
const zeigeLoesung = computed(() => ergebnis.value !== 'offen')
const meldung = ref('')
const falsch = ref<number | null>(null)

const geschafft = computed(() => !!props.ohneSperre || [fertig1.value, fertig2.value, zeigeLoesung.value][schritt.value])
const aufforderung = computed(() => [
  'Tippe zuerst alle Gruppen an.',
  gedreht.value ? 'Tippe auf das «:».' : 'Tippe auf den zweiten Bruch.',
  'Schreibe zuerst die Zahl und tippe auf «Prüfen».',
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

function gruppeTippen(i: number, g: number) {
  if (schritt.value !== 0) return
  meldung.value = ''
  if (g < 0) {
    falsch.value = i
    window.setTimeout(() => { if (falsch.value === i) falsch.value = null }, 500)
    meldung.value = 'Dieses Teil ist nicht gefärbt.'
    return
  }
  if (gruppen.value.includes(g)) return
  gruppen.value = [...gruppen.value, g]
  if (fertig1.value) feiern(22)
}
function drehen() {
  if (schritt.value !== 1 || gedreht.value) return
  gedreht.value = true
}
function malen() {
  if (schritt.value !== 1 || malZeichen.value) return
  if (!gedreht.value) {
    meldung.value = 'Drehe zuerst den zweiten Bruch um.'
    return
  }
  malZeichen.value = true
  feiern(22)
}
function taste(e: KeyboardEvent, aktion: () => void) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    aktion()
  }
}
const nummer = (g: number) => { const p = gruppen.value.indexOf(g); return p >= 0 ? p + 1 : null }

const ziffern = (t: string) => t.replace(/[^0-9]/g, '').slice(0, 2)
const loesung = computed(() => fq.value.a / fq.value.b)
function pruefen() {
  if (ergebnis.value !== 'offen') return
  if (eingabe.value === '') {
    rueckmeldung.value = 'Schreibe eine Zahl.'
    return
  }
  const a = Number(eingabe.value)
  if (a === loesung.value) {
    ergebnis.value = 'richtig'
    rueckmeldung.value = ''
    feiern(26)
    return
  }
  versuche.value += 1
  if (versuche.value >= 2) {
    ergebnis.value = 'loesung'
    rueckmeldung.value = ''
    eingabe.value = String(loesung.value)
    return
  }
  if (a === fq.value.a) rueckmeldung.value = `Das sind die gefärbten Teile. Wie oft passen ${fq.value.b} Teile hinein?`
  else rueckmeldung.value = `Wie oft passen ${fq.value.b} Teile in ${fq.value.a} Teile? Rechne ${fq.value.a} : ${fq.value.b}.`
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
          <template v-if="schritt === 0">Wie oft passt der Bruch hinein?</template>
          <template v-else-if="schritt === 1">Wie rechnet man geteilt durch einen Bruch?</template>
          <template v-else>Jetzt du!</template>
        </div>

        <template v-if="schritt === 0">
          <p v-if="!fertig1" class="er__satz">Wie oft passen {{ daten.b }}/{{ daten.n }} in {{ daten.a }}/{{ daten.n }}? Tippe jede Gruppe aus {{ daten.b }} {{ daten.b === 1 ? 'Teil' : 'Teilen' }} an.</p>
          <p v-else class="er__satz er__satz--rein">{{ daten.b }}/{{ daten.n }} passt <b class="z">{{ K }}-mal</b> in {{ daten.a }}/{{ daten.n }}.</p>
        </template>
        <template v-else-if="schritt === 1">
          <p v-if="!gedreht" class="er__satz">Geteilt durch einen Bruch heisst: mal den Kehrbruch. Tippe auf den zweiten Bruch. Er dreht sich um.</p>
          <p v-else-if="!malZeichen" class="er__satz er__satz--rein">Der Kehrbruch von {{ daten.b }}/{{ daten.n }} ist <b class="n">{{ daten.n }}/{{ daten.b }}</b>. Zähler und Nenner tauschen den Platz. Tippe auf das «:».</p>
          <p v-else class="er__satz er__satz--rein">Aus «:» wird «⋅». Jetzt rechnest du {{ daten.a }}/{{ daten.n }} ⋅ {{ daten.n }}/{{ daten.b }}.</p>
        </template>
        <template v-else>
          <p v-if="ergebnis === 'offen'" class="er__satz">Wie oft passt {{ fq.b }}/{{ fq.n }} in {{ fq.a }}/{{ fq.n }}? Schreibe die Zahl.</p>
          <p v-else-if="ergebnis === 'richtig'" class="er__satz er__satz--rein er__satz--ok"><b>Richtig!</b> {{ fq.a }} : {{ fq.b }} = {{ loesung }}.</p>
          <p v-else class="er__satz er__satz--rein er__satz--loesung">{{ fq.a }} : {{ fq.b }} = <b>{{ loesung }}</b>. {{ fq.b }}/{{ fq.n }} passt {{ loesung }}-mal hinein.</p>
        </template>

        <div class="er__melde" aria-live="polite">
          <p v-if="meldung" :key="meldung" class="er__meldung">{{ meldung }}</p>
          <p v-else-if="schritt === 2 && rueckmeldung && ergebnis === 'offen'" :key="rueckmeldung + versuche" class="er__meldung er__meldung--fehler">{{ rueckmeldung }}</p>
        </div>
      </div>

      <div class="er__buehne">
        <div v-if="schritt === 0" class="streifenfeld">
          <svg class="streifen" viewBox="0 0 520 54" role="group" :aria-label="`Streifen mit ${daten.a} gefärbten von ${daten.n} Teilen`">
            <g v-for="c in zellen" :key="c.i" class="teil" :class="{ 'teil--tippbar': c.gruppe >= 0 && !gruppen.includes(c.gruppe), 'teil--falsch': falsch === c.i }" role="button" :tabindex="c.gruppe >= 0 && !gruppen.includes(c.gruppe) ? 0 : undefined" :aria-label="c.gruppe >= 0 ? `Gruppe ${c.gruppe + 1} antippen` : 'Teil ohne Farbe'" @click="gruppeTippen(c.i, c.gruppe)" @keydown="taste($event, () => gruppeTippen(c.i, c.gruppe))">
              <rect :x="c.x0" y="6" :width="c.x1 - c.x0" height="42" class="teil__form" :class="[c.gruppe >= 0 ? (gruppen.includes(c.gruppe) ? `teil__form--g${c.gruppe % 3}` : 'teil__form--a') : '']" />
              <text v-if="c.gruppe >= 0 && c.i === c.gruppe * daten.b && nummer(c.gruppe) !== null" :key="`z${c.gruppe}`" class="zahl" :x="c.x0 + 6" y="38" text-anchor="start">{{ nummer(c.gruppe) }}</text>
            </g>
            <line v-for="(x, i) in trenner" :key="`t${i}`" :x1="x" y1="0" :x2="x" y2="54" class="trenner" />
          </svg>
          <div class="funken" aria-hidden="true">
            <span v-for="f in funken" :key="f.id" class="funke" :style="{ '--x': `${f.x}px`, '--y': `${f.y}px`, '--r': `${f.r}deg`, '--g': `${f.g}px`, background: FUNKEN_FARBEN[f.c] }" />
          </div>
        </div>

        <div class="gleichung">
          <span class="bf" aria-hidden="true"><span class="bf__o">{{ schritt === 2 ? fq.a : daten.a }}</span><span class="bf__s" /><span class="bf__u">{{ schritt === 2 ? fq.n : daten.n }}</span></span>
          <template v-if="schritt === 0">
            <span class="op__zeichen" aria-hidden="true">:</span>
            <span class="bf" aria-hidden="true"><span class="bf__o">{{ daten.b }}</span><span class="bf__s" /><span class="bf__u">{{ daten.n }}</span></span>
            <span class="op__zeichen" aria-hidden="true">=</span>
            <span class="zahlfeld" :class="{ 'zahlfeld--leer': !fertig1 }" aria-hidden="true"><span v-if="fertig1" :key="K" class="bf__zahl bf__zahl--z">{{ K }}</span><template v-else>?</template></span>
          </template>
          <template v-else-if="schritt === 1">
            <span class="op__zeichen op__zeichen--knopf" :class="{ 'op__zeichen--tippbar': gedreht && !malZeichen }" role="button" :tabindex="gedreht && !malZeichen ? 0 : undefined" :aria-label="malZeichen ? 'Malzeichen' : 'Geteilt-Zeichen antippen'" @click="malen" @keydown="taste($event, malen)">
              <span :key="malZeichen ? 'm' : 'd'" class="wechsel">{{ malZeichen ? '⋅' : ':' }}</span>
            </span>
            <span class="bf bf--knopf" :class="{ 'bf--tippbar': !gedreht, 'bf--gedreht': gedreht }" role="button" :tabindex="!gedreht ? 0 : undefined" :aria-label="gedreht ? 'Kehrbruch' : 'Zweiten Bruch antippen'" @click="drehen" @keydown="taste($event, drehen)">
              <span class="bf__o">{{ gedreht ? daten.n : daten.b }}</span><span class="bf__s" /><span class="bf__u">{{ gedreht ? daten.b : daten.n }}</span>
            </span>
          </template>
          <template v-else>
            <span class="op__zeichen" aria-hidden="true">:</span>
            <span class="bf" aria-hidden="true"><span class="bf__o">{{ fq.b }}</span><span class="bf__s" /><span class="bf__u">{{ fq.n }}</span></span>
            <span class="op__zeichen" aria-hidden="true">=</span>
            <input v-model="eingabe" class="eingabe" inputmode="numeric" autocomplete="off" maxlength="2" aria-label="Ergebnis" :disabled="zeigeLoesung" :class="{ 'eingabe--ok': ergebnis === 'richtig', 'eingabe--loesung': ergebnis === 'loesung' }" @input="eingabe = ziffern(eingabe)" @keydown.enter.prevent="pruefen" />
          </template>
        </div>
        <button v-if="schritt === 2 && !zeigeLoesung" type="button" class="pruefen" @click="pruefen">Prüfen</button>
        <div v-if="schritt !== 0" class="funkenfeld funken" aria-hidden="true">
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
.trenner { stroke: var(--aufg-knopf-text); stroke-width: 6; stroke-linecap: round; pointer-events: none; }
.zahlfeld { min-width: 70px; text-align: center; font-size: 44px; font-weight: 800; }
.zahlfeld--leer { color: var(--aufg-gold-text); opacity: 0.5; }
.op__zeichen--knopf { min-width: 48px; text-align: center; border-radius: 12px; padding: 4px 8px; outline: none; }
.op__zeichen--tippbar { cursor: pointer; background: var(--aufg-faerbe-hover); animation: glimmen 1.4s ease-in-out infinite; }
.bf--knopf { outline: none; border-radius: 12px; padding: 4px 8px; width: 84px; box-sizing: content-box; }
.bf--tippbar { cursor: pointer; background: var(--aufg-faerbe-hover); animation: glimmen 1.4s ease-in-out infinite; }
.bf--gedreht { animation: drehen 0.6s ease-out; }
.wechsel { display: inline-block; animation: zahl-gross 0.5s cubic-bezier(0.2, 1.4, 0.4, 1); }
@keyframes glimmen { 0%, 100% { box-shadow: 0 0 0 0 var(--aufg-antwort-a-1); } 50% { box-shadow: 0 0 0 6px transparent; } }
@keyframes drehen { 0% { transform: rotateX(180deg); } 100% { transform: rotateX(0); } }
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
