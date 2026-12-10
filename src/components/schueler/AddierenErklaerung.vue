<script setup lang="ts">
/* Erklärung zum Mitmachen: Brüche mit gleichem Nenner addieren oder subtrahieren.
   Karte 1: Plus: gefärbte Teile antippen, sie rutschen in einen Streifen. Minus: Teile antippen, sie werden weggenommen. Der Zähler erscheint.
   Karte 2: Alle Teile zählen. Der Nenner bleibt gleich.
   Karte 3: Mini-Frage mit anderen Zahlen (zwei Versuche). «Weiter» geht erst, wenn die Karte gelöst ist. */
import { computed, nextTick, ref } from 'vue'
import type { ErklaerungsRechnenMitmach } from '../../api'

const props = defineProps<{ daten: ErklaerungsRechnenMitmach; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()

const ANZAHL = 3
const schritt = ref(0)
const op = computed(() => props.daten.op)
const minus = computed(() => op.value === 'minus')
const mal = computed(() => op.value === 'mal')
const geteilt = computed(() => op.value === 'geteilt')
const D = computed(() => props.daten)
const rest = computed(() => (minus.value ? D.value.a - D.value.b : mal.value ? D.value.a * D.value.b : geteilt.value ? D.value.a / D.value.b : D.value.a + D.value.b))
const zeichen = computed(() => (minus.value ? '−' : mal.value ? '⋅' : geteilt.value ? ':' : '+'))
/* Rechnung mit den Zählern in der Mini-Frage und im Hinweis */
const zeilen = computed(() => (mal.value ? D.value.b : 1))

const X0 = 30
const LAENGE = 460
function zellen(n: number) {
  return Array.from({ length: n }, (_, i) => ({ i, x0: X0 + (LAENGE * i) / n, x1: X0 + (LAENGE * (i + 1)) / n }))
}
const zellenD = computed(() => zellen(D.value.n))

/* ---------- Karte 1 ---------- */
const beiA = ref<number[]>([]) /* angetippte Teile des ersten Bruchs (Plus), weggenommene Teile (Minus), verteilte Teile (Geteilt) */
const beiB = ref<number[]>([])
const reihen = ref<string[]>([]) /* Malnehmen: angetippte Teile als «Reihe-Nummer» */
const bewegt = computed(() => (mal.value ? reihen.value.length : beiA.value.length + beiB.value.length))
const ziel1 = computed(() => (minus.value ? D.value.b : mal.value ? D.value.a * D.value.b : geteilt.value ? D.value.a : D.value.a + D.value.b))
const fertig1 = computed(() => bewegt.value >= ziel1.value)
/* ---------- Karte 2 ---------- */
const gezaehlt = ref<number[]>([])
const fertig2 = computed(() => gezaehlt.value.length >= D.value.n)
/* ---------- Karte 3 ---------- */
const eingabeZ = ref('')
const eingabeN = ref('')
const versuche = ref(0)
const ergebnis = ref<'offen' | 'richtig' | 'loesung'>('offen')
const rueckmeldung = ref('')
const zeigeLoesung = computed(() => ergebnis.value !== 'offen')
const meldung = ref('')
const falsch = ref<string | null>(null)

const geschafft = computed(() => !!props.ohneSperre || [fertig1.value, fertig2.value, zeigeLoesung.value][schritt.value])
const aufforderung = computed(() => [
  minus.value ? 'Tippe zuerst die Teile an, die wegfallen.' : 'Tippe zuerst alle gefärbten Teile an.',
  'Tippe zuerst alle Teile an.',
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

/* Karte 1: Teil antippen. Plus: nur gefärbte Teile. Minus: nur gefärbte Teile, höchstens b. */
function reiheTippen(r: number, i: number) {
  if (schritt.value !== 0) return
  meldung.value = ''
  if (i >= D.value.a) {
    wackeln(`r${r}-${i}`)
    meldung.value = 'Dieses Teil ist nicht gefärbt.'
    return
  }
  const key = `${r}-${i}`
  if (reihen.value.includes(key) || fertig1.value) return
  reihen.value = [...reihen.value, key]
  if (fertig1.value) feiern(22)
}
function teilTippen(streifen: 'a' | 'b', i: number) {
  if (schritt.value !== 0) return
  meldung.value = ''
  const liste = streifen === 'a' ? beiA : beiB
  const gefaerbt = i < (streifen === 'a' ? D.value.a : D.value.b)
  if (!gefaerbt) {
    wackeln(`${streifen}${i}`)
    meldung.value = 'Dieses Teil ist nicht gefärbt.'
    return
  }
  if (liste.value.includes(i)) return
  if (fertig1.value) return
  liste.value = [...liste.value, i]
  if (fertig1.value) feiern(22)
}
function zaehlTippen(i: number) {
  if (schritt.value !== 1 || gezaehlt.value.includes(i)) return
  gezaehlt.value = [...gezaehlt.value, i]
  if (fertig2.value) feiern(22)
}
function taste(e: KeyboardEvent, aktion: () => void) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    aktion()
  }
}

const ziffern = (t: string) => t.replace(/[^0-9]/g, '').slice(0, 2)
const fq = computed(() => props.daten.frage)
const loesungZ = computed(() => (minus.value ? fq.value.a - fq.value.b : mal.value ? fq.value.a * fq.value.b : geteilt.value ? fq.value.a / fq.value.b : fq.value.a + fq.value.b))
const loesungN = computed(() => fq.value.n)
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
  const rechnung = `${fq.value.a} ${zeichen.value} ${fq.value.b}`
  const verb = mal.value ? 'Multipliziere' : geteilt.value ? 'Teile' : minus.value ? 'Subtrahiere' : 'Addiere'
  if (a === loesungN.value && b === loesungZ.value) rueckmeldung.value = 'Fast! Der Zähler steht oben, der Nenner unten.'
  else if (b === loesungN.value) rueckmeldung.value = `Der Nenner stimmt. ${verb} den Zähler: ${rechnung}.`
  else if (a === loesungZ.value) rueckmeldung.value = `Der Zähler stimmt. Der Nenner bleibt ${fq.value.n}.`
  else rueckmeldung.value = `${verb} den Zähler: ${rechnung}. Der Nenner bleibt ${fq.value.n}.`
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

/* Farbe eines Teils im Ergebnis-Streifen (Plus: erst Teile des ersten, dann des zweiten Bruchs) */
function ergebnisFarbe(i: number): 'a' | 'b' | null {
  if (minus.value || geteilt.value) return i < rest.value ? 'a' : null
  if (mal.value) return i < rest.value ? (Math.floor(i / D.value.a) % 2 === 0 ? 'a' : 'b') : null
  if (i < D.value.a) return 'a'
  if (i < D.value.a + D.value.b) return 'b'
  return null
}
/* Karte 1, Ergebnis-Streifen: Ein Teil ist gefüllt, sobald so viele Teile angetippt wurden. */
function inErgebnis(i: number): 'a' | 'b' | null {
  if (schritt.value >= 1) return ergebnisFarbe(i)
  if (mal.value) return i < bewegt.value ? (Math.floor(i / D.value.a) % 2 === 0 ? 'a' : 'b') : null
  return i < bewegt.value ? (i < beiA.value.length ? 'a' : 'b') : null
}
function zahlIn(i: number): number | null {
  if (schritt.value !== 1) return null
  const p = gezaehlt.value.indexOf(i)
  return p >= 0 ? p + 1 : null
}
/* Zahlen für die Bruch-Gleichung */
const zaehlerRechts = computed(() => (schritt.value === 0 ? (fertig1.value ? rest.value : null) : schritt.value === 1 ? rest.value : null))
const nennerRechts = computed(() => (schritt.value === 1 && fertig2.value ? D.value.n : null))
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
          <template v-if="schritt === 0">{{ minus ? 'Wie viele Teile bleiben gefärbt?' : geteilt ? 'Wie viele Teile bekommt jede Gruppe?' : 'Wie viele Teile sind gefärbt?' }}</template>
          <template v-else-if="schritt === 1">Wie gross sind die Teile?</template>
          <template v-else>Jetzt du!</template>
        </div>

        <template v-if="schritt === 0">
          <p v-if="!fertig1" class="er__satz">
            <template v-if="mal">Du hast {{ daten.b }}-mal {{ daten.a }}/{{ daten.n }}. Tippe alle gefärbten Teile an. Sie rutschen in den untersten Streifen.</template>
            <template v-else-if="geteilt">Verteile die {{ daten.a }} gefärbten Teile auf {{ daten.b }} gleiche Gruppen. Tippe jedes Teil an.</template>
            <template v-else-if="!minus">Tippe die gefärbten Teile an. Sie rutschen in den dritten Streifen.</template>
            <template v-else>Von {{ daten.a }}/{{ daten.n }} nimmst du {{ daten.b }}/{{ daten.n }} weg. Tippe {{ daten.b }} {{ daten.b === 1 ? 'gefärbtes Teil' : 'gefärbte Teile' }} an.</template>
          </p>
          <p v-else class="er__satz er__satz--rein">
            <template v-if="mal"><b class="z">{{ daten.b }} ⋅ {{ daten.a }} = {{ rest }} Teile</b> sind gefärbt. Das ist der neue <b class="z">Zähler</b>.</template>
            <template v-else-if="geteilt"><b class="z">{{ daten.a }} : {{ daten.b }} = {{ rest }} {{ rest === 1 ? 'Teil' : 'Teile' }}</b> pro Gruppe. Das ist der neue <b class="z">Zähler</b>.</template>
            <template v-else-if="!minus"><b class="z">{{ daten.a }} + {{ daten.b }} = {{ rest }} Teile</b> sind gefärbt. Das ist der neue <b class="z">Zähler</b>.</template>
            <template v-else><b class="z">{{ daten.a }} − {{ daten.b }} = {{ rest }} {{ rest === 1 ? 'Teil bleibt' : 'Teile bleiben' }}</b> gefärbt. Das ist der neue <b class="z">Zähler</b>.</template>
          </p>
        </template>
        <template v-else-if="schritt === 1">
          <p v-if="!fertig2" class="er__satz">Tippe alle Teile an und zähle mit.</p>
          <p v-else class="er__satz er__satz--rein">Es sind <b class="n">{{ daten.n }} Teile</b>. Die Teile sind gleich gross geblieben. Der <b class="n">Nenner</b> bleibt {{ daten.n }}.</p>
        </template>
        <template v-else>
          <p v-if="ergebnis === 'offen'" class="er__satz">Rechne <template v-if="mal">{{ fq.b }} ⋅ {{ fq.a }}/{{ fq.n }}</template><template v-else-if="geteilt">{{ fq.a }}/{{ fq.n }} : {{ fq.b }}</template><template v-else>{{ fq.a }}/{{ fq.n }} {{ zeichen }} {{ fq.b }}/{{ fq.n }}</template>. Schreibe das Ergebnis.</p>
          <p v-else-if="ergebnis === 'richtig'" class="er__satz er__satz--rein er__satz--ok"><b>Richtig!</b> Oben {{ fq.a }} {{ zeichen }} {{ fq.b }} = {{ loesungZ }}, unten bleibt {{ loesungN }}.</p>
          <p v-else class="er__satz er__satz--rein er__satz--loesung">Oben {{ fq.a }} {{ zeichen }} {{ fq.b }} = {{ loesungZ }}, unten bleibt {{ loesungN }}. Richtig ist <b>{{ loesungZ }}/{{ loesungN }}</b>.</p>
        </template>

        <div class="er__melde" aria-live="polite">
          <p v-if="meldung" :key="meldung" class="er__meldung">{{ meldung }}</p>
          <p v-else-if="schritt === 2 && rueckmeldung && ergebnis === 'offen'" :key="rueckmeldung + versuche" class="er__meldung er__meldung--fehler">{{ rueckmeldung }}</p>
        </div>
      </div>

      <div class="er__buehne">
        <div v-if="schritt < 2" class="streifenfeld">
          <div class="zeilen">
            <!-- Plus: erster Bruch, zweiter Bruch. Minus: der Bruch, von dem weggenommen wird -->
            <template v-if="schritt === 0 && mal">
              <svg v-for="r in zeilen" :key="`r${r}`" class="streifen" viewBox="0 0 520 54" role="group" :aria-label="`Streifen ${r} mit ${daten.a} gefärbten von ${daten.n} Teilen`">
                <g v-for="c in zellenD" :key="`m${r}${c.i}`" class="teil" :class="{ 'teil--tippbar': c.i < daten.a && !reihen.includes(`${r - 1}-${c.i}`) && !fertig1, 'teil--falsch': falsch === `r${r - 1}-${c.i}` }" :role="c.i < daten.a ? 'button' : undefined" :tabindex="c.i < daten.a && !reihen.includes(`${r - 1}-${c.i}`) && !fertig1 ? 0 : undefined" :aria-label="c.i < daten.a ? `Teil ${c.i + 1} antippen` : undefined" @click="reiheTippen(r - 1, c.i)" @keydown="taste($event, () => reiheTippen(r - 1, c.i))">
                  <rect :x="c.x0" y="6" :width="c.x1 - c.x0" height="42" class="teil__form" :class="{ 'teil__form--a': c.i < daten.a && !reihen.includes(`${r - 1}-${c.i}`), 'teil__form--weg': reihen.includes(`${r - 1}-${c.i}`) }" />
                </g>
              </svg>
            </template>
            <svg v-if="schritt === 0 && !mal" class="streifen" viewBox="0 0 520 54" role="group" :aria-label="`Streifen mit ${daten.a} gefärbten von ${daten.n} Teilen`">
              <g v-for="c in zellenD" :key="`a${c.i}`" class="teil" :class="{ 'teil--tippbar': c.i < daten.a && !beiA.includes(c.i) && !fertig1, 'teil--falsch': falsch === `a${c.i}` }" :role="c.i < daten.a ? 'button' : undefined" :tabindex="c.i < daten.a && !beiA.includes(c.i) && !fertig1 ? 0 : undefined" :aria-label="c.i < daten.a ? `Teil ${c.i + 1} antippen` : undefined" @click="teilTippen('a', c.i)" @keydown="taste($event, () => teilTippen('a', c.i))">
                <rect :x="c.x0" y="6" :width="c.x1 - c.x0" height="42" class="teil__form" :class="[geteilt && beiA.includes(c.i) ? `teil__form--g${beiA.indexOf(c.i) % daten.b}` : { 'teil__form--a': c.i < daten.a && !beiA.includes(c.i), 'teil__form--weg': !geteilt && beiA.includes(c.i) }]" />
                <text v-if="geteilt && beiA.includes(c.i)" class="zahl" :x="(c.x0 + c.x1) / 2" y="38" text-anchor="middle">{{ (beiA.indexOf(c.i) % daten.b) + 1 }}</text>
                <path v-if="minus && beiA.includes(c.i)" :d="`M${c.x0 + 6} 12 L${c.x1 - 6} 42 M${c.x1 - 6} 12 L${c.x0 + 6} 42`" class="kreuz" />
              </g>
            </svg>
            <svg v-if="schritt === 0 && !minus && !mal && !geteilt" class="streifen" viewBox="0 0 520 54" role="group" :aria-label="`Streifen mit ${daten.b} gefärbten von ${daten.n} Teilen`">
              <g v-for="c in zellenD" :key="`b${c.i}`" class="teil" :class="{ 'teil--tippbar': c.i < daten.b && !beiB.includes(c.i) && !fertig1, 'teil--falsch': falsch === `b${c.i}` }" :role="c.i < daten.b ? 'button' : undefined" :tabindex="c.i < daten.b && !beiB.includes(c.i) && !fertig1 ? 0 : undefined" :aria-label="c.i < daten.b ? `Teil ${c.i + 1} antippen` : undefined" @click="teilTippen('b', c.i)" @keydown="taste($event, () => teilTippen('b', c.i))">
                <rect :x="c.x0" y="6" :width="c.x1 - c.x0" height="42" class="teil__form" :class="{ 'teil__form--b': c.i < daten.b && !beiB.includes(c.i), 'teil__form--weg': beiB.includes(c.i) }" />
              </g>
            </svg>
            <!-- Ergebnis-Streifen (Plus Karte 1, und Karte 2 für beide) -->
            <svg v-if="(schritt === 0 && (mal || (!minus && !geteilt))) || schritt === 1" class="streifen" viewBox="0 0 520 54" role="group" :aria-label="`Ergebnis-Streifen mit ${daten.n} Teilen`">
              <g v-for="c in zellenD" :key="`e${c.i}`" class="teil" :class="{ 'teil--tippbar': schritt === 1 && !gezaehlt.includes(c.i) }" :role="schritt === 1 ? 'button' : undefined" :tabindex="schritt === 1 && !gezaehlt.includes(c.i) ? 0 : undefined" :aria-label="schritt === 1 ? `Teil ${c.i + 1} antippen` : undefined" @click="zaehlTippen(c.i)" @keydown="taste($event, () => zaehlTippen(c.i))">
                <rect :x="c.x0" y="6" :width="c.x1 - c.x0" height="42" class="teil__form" :class="{ 'teil__form--a': inErgebnis(c.i) === 'a', 'teil__form--b': inErgebnis(c.i) === 'b', 'teil__form--zaehl': schritt === 1 && gezaehlt.includes(c.i) }" />
                <text v-if="zahlIn(c.i) !== null" :key="`z${c.i}`" class="zahl" :x="(c.x0 + c.x1) / 2" y="38" text-anchor="middle">{{ zahlIn(c.i) }}</text>
              </g>
            </svg>
          </div>
          <div class="funken" aria-hidden="true">
            <span v-for="f in funken" :key="f.id" class="funke" :style="{ '--x': `${f.x}px`, '--y': `${f.y}px`, '--r': `${f.r}deg`, '--g': `${f.g}px`, background: FUNKEN_FARBEN[f.c] }" />
          </div>
        </div>

        <div class="gleichung">
          <template v-if="schritt <= 1">
            <template v-if="mal">
              <span class="op__zeichen" aria-hidden="true">{{ daten.b }} ⋅</span>
              <span class="bf" aria-hidden="true"><span class="bf__o">{{ daten.a }}</span><span class="bf__s" /><span class="bf__u">{{ daten.n }}</span></span>
            </template>
            <template v-else-if="geteilt">
              <span class="bf" aria-hidden="true"><span class="bf__o">{{ daten.a }}</span><span class="bf__s" /><span class="bf__u">{{ daten.n }}</span></span>
              <span class="op__zeichen" aria-hidden="true">: {{ daten.b }}</span>
            </template>
            <template v-else>
              <span class="bf" aria-hidden="true"><span class="bf__o">{{ daten.a }}</span><span class="bf__s" /><span class="bf__u">{{ daten.n }}</span></span>
              <span class="op__zeichen" aria-hidden="true">{{ zeichen }}</span>
              <span class="bf" aria-hidden="true"><span class="bf__o">{{ daten.b }}</span><span class="bf__s" /><span class="bf__u">{{ daten.n }}</span></span>
            </template>
            <span class="op__zeichen" aria-hidden="true">=</span>
            <span class="bf" aria-hidden="true">
              <span class="bf__o" :class="{ 'bf__o--leer': zaehlerRechts === null }"><span v-if="zaehlerRechts !== null" :key="`o${zaehlerRechts}`" class="bf__zahl bf__zahl--z">{{ zaehlerRechts }}</span><template v-else>?</template></span>
              <span class="bf__s" />
              <span class="bf__u" :class="{ 'bf__u--leer': nennerRechts === null }"><span v-if="nennerRechts !== null" :key="`u${nennerRechts}`" class="bf__zahl bf__zahl--n">{{ nennerRechts }}</span><template v-else>?</template></span>
            </span>
          </template>
          <template v-else>
            <template v-if="mal">
              <span class="op__zeichen" aria-hidden="true">{{ fq.b }} ⋅</span>
              <span class="bf" aria-hidden="true"><span class="bf__o">{{ fq.a }}</span><span class="bf__s" /><span class="bf__u">{{ fq.n }}</span></span>
            </template>
            <template v-else-if="geteilt">
              <span class="bf" aria-hidden="true"><span class="bf__o">{{ fq.a }}</span><span class="bf__s" /><span class="bf__u">{{ fq.n }}</span></span>
              <span class="op__zeichen" aria-hidden="true">: {{ fq.b }}</span>
            </template>
            <template v-else>
              <span class="bf" aria-hidden="true"><span class="bf__o">{{ fq.a }}</span><span class="bf__s" /><span class="bf__u">{{ fq.n }}</span></span>
              <span class="op__zeichen" aria-hidden="true">{{ zeichen }}</span>
              <span class="bf" aria-hidden="true"><span class="bf__o">{{ fq.b }}</span><span class="bf__s" /><span class="bf__u">{{ fq.n }}</span></span>
            </template>
            <span class="op__zeichen" aria-hidden="true">=</span>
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
