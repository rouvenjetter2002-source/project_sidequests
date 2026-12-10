<script setup lang="ts">
/* Erklärung zum Mitmachen: Bruch mal Bruch mit einem Rechteck.
   Karte 1: Spalten (erster Bruch) und Zeilen (zweiter Bruch) antippen: Das Gemeinsame wird violett.
   Karte 2: Violette Kästchen zählen: Das ist der Zähler.
   Karte 3: Zeilen antippen, die Kästchen zählen: Das ist der Nenner.
   Karte 4: Mini-Frage mit anderen Zahlen (zwei Versuche). «Weiter» geht erst, wenn die Karte gelöst ist. */
import { computed, nextTick, ref } from 'vue'
import type { ErklaerungsFlaecheMitmach } from '../../api'

const props = defineProps<{ daten: ErklaerungsFlaecheMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 4
const schritt = ref(0)
const D = computed(() => props.daten)
const fq = computed(() => props.daten.frage)
const S = computed(() => D.value.z1 * D.value.z2)
const G = computed(() => D.value.n1 * D.value.n2)

const FELD_B = 330
const FELD_H = 230
const kante = computed(() => Math.min(FELD_B / D.value.n1, FELD_H / D.value.n2, 56))
const x0 = computed(() => (400 - kante.value * D.value.n1) / 2)
const y0 = computed(() => (260 - kante.value * D.value.n2) / 2)
const kaestchen = computed(() => {
  const liste: { c: number; r: number; x: number; y: number }[] = []
  for (let r = 0; r < D.value.n2; r++) for (let c = 0; c < D.value.n1; c++) liste.push({ c, r, x: x0.value + c * kante.value, y: y0.value + r * kante.value })
  return liste
})

/* ---------- Karte 1 ---------- */
const spalten = ref<number[]>([])
const zeilen = ref<number[]>([])
const spaltenFertig = computed(() => spalten.value.length >= D.value.z1)
const fertig1 = computed(() => spaltenFertig.value && zeilen.value.length >= D.value.z2)
/* ---------- Karte 2 ---------- */
const violett = ref<string[]>([])
const fertig2 = computed(() => violett.value.length >= S.value)
/* ---------- Karte 3 ---------- */
const reihen = ref<number[]>([])
const fertig3 = computed(() => reihen.value.length >= D.value.n2)
/* ---------- Karte 4 ---------- */
const eingabeZ = ref('')
const eingabeN = ref('')
const versuche = ref(0)
const ergebnis = ref<'offen' | 'richtig' | 'loesung'>('offen')
const rueckmeldung = ref('')
const zeigeLoesung = computed(() => ergebnis.value !== 'offen')
const meldung = ref('')

const geschafft = computed(() => !!props.ohneSperre || [fertig1.value, fertig2.value, fertig3.value, zeigeLoesung.value][schritt.value])
const aufforderung = computed(() => [
  spaltenFertig.value ? 'Tippe zuerst die Zeilen an.' : 'Tippe zuerst die Spalten an.',
  'Tippe zuerst alle violetten Kästchen an.',
  'Tippe zuerst alle Zeilen an.',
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

const istViolett = (c: number, r: number) => spalten.value.includes(c) && zeilen.value.includes(r)
function tippen(c: number, r: number) {
  meldung.value = ''
  if (schritt.value === 0) {
    if (!spaltenFertig.value) {
      if (!spalten.value.includes(c)) spalten.value = [...spalten.value, c]
      if (spaltenFertig.value) meldung.value = ''
    } else if (!fertig1.value) {
      if (!zeilen.value.includes(r)) zeilen.value = [...zeilen.value, r]
      if (fertig1.value) feiern(20)
    }
  } else if (schritt.value === 1) {
    if (!istViolett(c, r)) {
      meldung.value = 'Dieses Kästchen ist nicht violett.'
      return
    }
    const key = `${c}-${r}`
    if (violett.value.includes(key)) return
    violett.value = [...violett.value, key]
    if (fertig2.value) feiern(22)
  } else if (schritt.value === 2) {
    if (reihen.value.includes(r)) return
    reihen.value = [...reihen.value, r]
    if (fertig3.value) feiern(22)
  }
}
function taste(e: KeyboardEvent, aktion: () => void) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    aktion()
  }
}
const nummer = (c: number, r: number) => { const p = violett.value.indexOf(`${c}-${r}`); return p >= 0 ? p + 1 : null }
const summeBis = (r: number) => { const p = reihen.value.indexOf(r); return p >= 0 ? (p + 1) * D.value.n1 : null }
const zeigtNummer = (c: number, r: number) => schritt.value === 1 ? nummer(c, r) : schritt.value === 2 && c === D.value.n1 - 1 ? summeBis(r) : null
const kannTippen = (c: number, r: number) => {
  if (schritt.value === 0) return !fertig1.value && (spaltenFertig.value ? !zeilen.value.includes(r) : !spalten.value.includes(c))
  if (schritt.value === 1) return istViolett(c, r) && !violett.value.includes(`${c}-${r}`)
  if (schritt.value === 2) return !reihen.value.includes(r)
  return false
}
function farbe(c: number, r: number): string {
  const sp = spalten.value.includes(c)
  const ze = zeilen.value.includes(r)
  if (sp && ze) return schritt.value === 1 && violett.value.includes(`${c}-${r}`) ? 'z' : 'v'
  return sp ? 's' : ze ? 'r' : ''
}

const ziffern = (t: string) => t.replace(/[^0-9]/g, '').slice(0, 2)
const loesungZ = computed(() => fq.value.z1 * fq.value.z2)
const loesungN = computed(() => fq.value.n1 * fq.value.n2)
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
    feiern(26)
    return
  }
  versuche.value += 1
  if (versuche.value >= 2) {
    ergebnis.value = 'loesung'
    rueckmeldung.value = ''
    eingabeZ.value = String(loesungZ.value)
    eingabeN.value = String(loesungN.value)
    return
  }
  const oben = `${fq.value.z1} ⋅ ${fq.value.z2}`
  const unten = `${fq.value.n1} ⋅ ${fq.value.n2}`
  if (a === loesungN.value && b === loesungZ.value) rueckmeldung.value = 'Fast! Der Zähler steht oben, der Nenner unten.'
  else if (b === loesungN.value) rueckmeldung.value = `Der Nenner stimmt. Zähler mal Zähler: ${oben}.`
  else if (a === loesungZ.value) rueckmeldung.value = `Der Zähler stimmt. Nenner mal Nenner: ${unten}.`
  else rueckmeldung.value = `Zähler mal Zähler: ${oben}. Nenner mal Nenner: ${unten}.`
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
/* Zahlen der Gleichung rechts */
const rechtsOben = computed(() => (schritt.value === 1 ? (fertig2.value ? S.value : null) : schritt.value === 2 ? S.value : null))
const rechtsUnten = computed(() => (schritt.value === 2 && fertig3.value ? G.value : null))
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
          <template v-if="schritt === 0">Welche Kästchen gehören zu beiden Brüchen?</template>
          <template v-else-if="schritt === 1">Wie viele Kästchen sind violett?</template>
          <template v-else-if="schritt === 2">Wie viele Kästchen gibt es im Ganzen?</template>
          <template v-else>Jetzt du!</template>
        </div>

        <template v-if="schritt === 0">
          <p v-if="!spaltenFertig" class="er__satz">Das Rechteck hat {{ daten.n1 }} Spalten. Tippe {{ daten.z1 }} {{ daten.z1 === 1 ? 'Spalte' : 'Spalten' }} an: {{ daten.z1 }}/{{ daten.n1 }}. Sie werden blau.</p>
          <p v-else-if="!fertig1" class="er__satz er__satz--rein">Das Rechteck hat {{ daten.n2 }} Zeilen. Tippe {{ daten.z2 }} {{ daten.z2 === 1 ? 'Zeile' : 'Zeilen' }} an: {{ daten.z2 }}/{{ daten.n2 }}. Sie werden rosa.</p>
          <p v-else class="er__satz er__satz--rein">Violett ist blau und rosa zugleich: Es gehört zu beiden Brüchen.</p>
        </template>
        <template v-else-if="schritt === 1">
          <p v-if="!fertig2" class="er__satz">Tippe die violetten Kästchen an und zähle mit.</p>
          <p v-else class="er__satz er__satz--rein"><b class="z">{{ daten.z1 }} ⋅ {{ daten.z2 }} = {{ S }} {{ S === 1 ? 'Kästchen ist' : 'Kästchen sind' }}</b> violett. Das ist der neue <b class="z">Zähler</b>.</p>
        </template>
        <template v-else-if="schritt === 2">
          <p v-if="!fertig3" class="er__satz">Tippe jede Zeile an. Jede Zeile hat {{ daten.n1 }} Kästchen.</p>
          <p v-else class="er__satz er__satz--rein"><b class="n">{{ daten.n1 }} ⋅ {{ daten.n2 }} = {{ G }} Kästchen</b> sind es im Ganzen. Das ist der neue <b class="n">Nenner</b>.</p>
        </template>
        <template v-else>
          <p v-if="ergebnis === 'offen'" class="er__satz">Rechne {{ fq.z1 }}/{{ fq.n1 }} ⋅ {{ fq.z2 }}/{{ fq.n2 }}. Schreibe das Ergebnis.</p>
          <p v-else-if="ergebnis === 'richtig'" class="er__satz er__satz--rein er__satz--ok"><b>Richtig!</b> Oben {{ fq.z1 }} ⋅ {{ fq.z2 }} = {{ loesungZ }}, unten {{ fq.n1 }} ⋅ {{ fq.n2 }} = {{ loesungN }}.</p>
          <p v-else class="er__satz er__satz--rein er__satz--loesung">Oben {{ fq.z1 }} ⋅ {{ fq.z2 }} = {{ loesungZ }}, unten {{ fq.n1 }} ⋅ {{ fq.n2 }} = {{ loesungN }}. Richtig ist <b>{{ loesungZ }}/{{ loesungN }}</b>.</p>
        </template>

        <div class="er__melde" aria-live="polite">
          <p v-if="meldung" :key="meldung" class="er__meldung">{{ meldung }}</p>
          <p v-else-if="schritt === 3 && rueckmeldung && ergebnis === 'offen'" :key="rueckmeldung + versuche" class="er__meldung er__meldung--fehler">{{ rueckmeldung }}</p>
        </div>
      </div>

      <div class="er__buehne">
        <div v-if="schritt < 3" class="streifenfeld">
          <svg class="flaeche" viewBox="0 0 400 260" role="group" :aria-label="`Rechteck mit ${daten.n1} Spalten und ${daten.n2} Zeilen`">
            <g v-for="k in kaestchen" :key="`${k.c}-${k.r}`" class="ks" :class="{ 'ks--tippbar': kannTippen(k.c, k.r) }" :role="kannTippen(k.c, k.r) ? 'button' : undefined" :tabindex="kannTippen(k.c, k.r) ? 0 : undefined" :aria-label="`Kästchen antippen`" @click="tippen(k.c, k.r)" @keydown="taste($event, () => tippen(k.c, k.r))">
              <rect :x="k.x" :y="k.y" :width="kante" :height="kante" class="ks__form" :class="`ks__form--${farbe(k.c, k.r)}`" />
              <text v-if="zeigtNummer(k.c, k.r) !== null" :key="`n${k.c}${k.r}${schritt}`" class="zahl" :x="k.x + kante / 2" :y="k.y + kante / 2 + 9" text-anchor="middle">{{ zeigtNummer(k.c, k.r) }}</text>
            </g>
          </svg>
          <div class="funken" aria-hidden="true">
            <span v-for="f in funken" :key="f.id" class="funke" :style="{ '--x': `${f.x}px`, '--y': `${f.y}px`, '--r': `${f.r}deg`, '--g': `${f.g}px`, background: FUNKEN_FARBEN[f.c] }" />
          </div>
        </div>

        <div class="gleichung">
          <template v-if="schritt < 3">
            <span class="bf" aria-hidden="true"><span class="bf__o">{{ daten.z1 }}</span><span class="bf__s" /><span class="bf__u">{{ daten.n1 }}</span></span>
            <span class="op__zeichen" aria-hidden="true">⋅</span>
            <span class="bf" aria-hidden="true"><span class="bf__o">{{ daten.z2 }}</span><span class="bf__s" /><span class="bf__u">{{ daten.n2 }}</span></span>
            <span class="op__zeichen" aria-hidden="true">=</span>
            <span class="bf" aria-hidden="true">
              <span class="bf__o" :class="{ 'bf__o--leer': rechtsOben === null }"><span v-if="rechtsOben !== null" :key="`o${rechtsOben}`" class="bf__zahl bf__zahl--z">{{ rechtsOben }}</span><template v-else>?</template></span>
              <span class="bf__s" />
              <span class="bf__u" :class="{ 'bf__u--leer': rechtsUnten === null }"><span v-if="rechtsUnten !== null" :key="`u${rechtsUnten}`" class="bf__zahl bf__zahl--n">{{ rechtsUnten }}</span><template v-else>?</template></span>
            </span>
          </template>
          <template v-else>
            <span class="bf" aria-hidden="true"><span class="bf__o">{{ fq.z1 }}</span><span class="bf__s" /><span class="bf__u">{{ fq.n1 }}</span></span>
            <span class="op__zeichen" aria-hidden="true">⋅</span>
            <span class="bf" aria-hidden="true"><span class="bf__o">{{ fq.z2 }}</span><span class="bf__s" /><span class="bf__u">{{ fq.n2 }}</span></span>
            <span class="op__zeichen" aria-hidden="true">=</span>
            <span class="eingabe-bruch">
              <input v-model="eingabeZ" class="eingabe" inputmode="numeric" autocomplete="off" maxlength="2" aria-label="Zähler" :disabled="zeigeLoesung" :class="{ 'eingabe--ok': ergebnis === 'richtig', 'eingabe--loesung': ergebnis === 'loesung' }" @input="eingabeZ = ziffern(eingabeZ)" @keydown.enter.prevent="pruefen" />
              <span class="bf__s" />
              <input v-model="eingabeN" class="eingabe" inputmode="numeric" autocomplete="off" maxlength="2" aria-label="Nenner" :disabled="zeigeLoesung" :class="{ 'eingabe--ok': ergebnis === 'richtig', 'eingabe--loesung': ergebnis === 'loesung' }" @input="eingabeN = ziffern(eingabeN)" @keydown.enter.prevent="pruefen" />
            </span>
          </template>
        </div>
        <button v-if="schritt === 3 && !zeigeLoesung" type="button" class="pruefen" @click="pruefen">Prüfen</button>
        <div v-if="schritt === 3" class="funkenfeld funken" aria-hidden="true">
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
.streifenfeld { position: relative; width: min(420px, 94%); }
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


.flaeche { width: 100%; height: auto; overflow: visible; }
.ks { outline: none; }
.ks__form { fill: rgba(255, 255, 255, 0.94); stroke: var(--aufg-knopf-text); stroke-width: 3; stroke-linejoin: round; transition: fill 0.25s; }
.ks__form--s { fill: var(--aufg-bild-blau); }
.ks__form--r { fill: var(--aufg-bild-rosa); }
.ks__form--v { fill: var(--aufg-bild-violett); }
.ks__form--z { fill: var(--aufg-bild-violett); stroke: var(--aufg-antwort-a-1); stroke-width: 4; }
.ks--tippbar { cursor: pointer; }
.ks--tippbar:hover .ks__form, .ks--tippbar:focus-visible .ks__form { filter: brightness(1.12) drop-shadow(0 0 5px var(--aufg-antwort-a-1)); }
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
