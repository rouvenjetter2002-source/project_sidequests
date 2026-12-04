<script setup lang="ts">
/* Ein Zahlenstrahl von 0 bis 1 mit n Abschnitten. Das Kind zieht den Punkt wie einen Regler (wie am iPhone):
   Man kann überall auf den Strahl drücken, der Punkt folgt dem Finger weich und rastet beim Loslassen mit einer
   kleinen Federbewegung auf dem nächsten Strich ein. Mit den Pfeiltasten geht es auch. */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps<{
  n: number
  /** Der gewählte Strich (0 bis n) oder noch keiner */
  wahl: number | null
  /** Der richtige Strich, wird nach einem Fehler zusätzlich in Grün gezeigt */
  loesung: number | null
  /** Die Antwort war richtig: Der Punkt ist grün */
  gruen: boolean
  mitte: boolean
  gesperrt: boolean
}>()
const emit = defineEmits<{ (e: 'waehle', i: number): void }>()

const x0 = 30
const laenge = 340
const y = 95
const x = (i: number) => x0 + (laenge * i) / props.n
const striche = computed(() => Array.from({ length: props.n + 1 }, (_, i) => i))

const svgEl = ref<SVGSVGElement | null>(null)
const markeEl = ref<SVGGElement | null>(null)
const ziehen = ref(false)
/** Strich, der dem Punkt gerade am nächsten ist (für den Ring und die Rückmeldung) */
const naechster = ref(0)

/* Position in Strichen (Kommazahl) und Federbewegung */
let pos = 0
let ziel = 0
let tempo = 0
let raf = 0
let letzteZeit = 0
let steifigkeit = 520
let daempfung = 1

function zeichne() {
  markeEl.value?.setAttribute('transform', `translate(${x(pos)} 0)`)
}
function schritt(jetzt: number) {
  const dt = Math.min(0.032, (jetzt - letzteZeit) / 1000 || 0.016)
  letzteZeit = jetzt
  const k = steifigkeit
  const c = 2 * Math.sqrt(k) * daempfung
  tempo += ((ziel - pos) * k - tempo * c) * dt
  pos += tempo * dt
  const klemme = Math.min(props.n, Math.max(0, pos))
  if (klemme !== pos) {
    pos = klemme
    tempo = 0
  }
  zeichne()
  if (Math.abs(ziel - pos) < 0.0005 && Math.abs(tempo) < 0.01) {
    pos = ziel
    tempo = 0
    zeichne()
    raf = 0
    return
  }
  raf = requestAnimationFrame(schritt)
}
function los() {
  if (!raf) {
    letzteZeit = performance.now()
    raf = requestAnimationFrame(schritt)
  }
}
function setzeZiel(t: number, weich: 'folgen' | 'einrasten') {
  ziel = Math.min(props.n, Math.max(0, t))
  if (weich === 'folgen') {
    steifigkeit = 700
    daempfung = 1
  } else {
    steifigkeit = 260
    daempfung = 0.62
  }
  los()
}
const reduziert = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function stricheBei(clientX: number): number {
  const r = svgEl.value?.getBoundingClientRect()
  if (!r || r.width === 0) return 0
  const xAnsicht = ((clientX - r.left) / r.width) * 400
  return Math.min(props.n, Math.max(0, ((xAnsicht - x0) / laenge) * props.n))
}
function meldeNaechsten(t: number, vibrieren: boolean) {
  const i = Math.round(t)
  if (i !== naechster.value) {
    naechster.value = i
    if (vibrieren) navigator.vibrate?.(6)
  }
  emit('waehle', i)
}

function runter(e: PointerEvent) {
  if (props.gesperrt) return
  e.preventDefault()
  ;(e.currentTarget as SVGElement).setPointerCapture?.(e.pointerId)
  ziehen.value = true
  const t = stricheBei(e.clientX)
  setzeZiel(t, 'folgen')
  if (reduziert) {
    pos = ziel
    zeichne()
  }
  meldeNaechsten(t, false)
}
function bewegt(e: PointerEvent) {
  if (!ziehen.value || props.gesperrt) return
  const t = stricheBei(e.clientX)
  setzeZiel(t, 'folgen')
  if (reduziert) {
    pos = ziel
    zeichne()
  }
  meldeNaechsten(t, true)
}
function hoch(e: PointerEvent) {
  if (!ziehen.value) return
  ziehen.value = false
  ;(e.currentTarget as SVGElement).releasePointerCapture?.(e.pointerId)
  const i = Math.round(stricheBei(e.clientX))
  setzeZiel(i, 'einrasten')
  if (reduziert) {
    pos = ziel
    zeichne()
  }
  meldeNaechsten(i, false)
}
function taste(e: KeyboardEvent) {
  if (props.gesperrt) return
  const schritte: Record<string, number> = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }
  let i: number | null = null
  const aktuell = props.wahl ?? 0
  if (e.key in schritte) i = Math.min(props.n, Math.max(0, aktuell + schritte[e.key]))
  else if (e.key === 'Home') i = 0
  else if (e.key === 'End') i = props.n
  if (i === null) return
  e.preventDefault()
  setzeZiel(i, 'einrasten')
  meldeNaechsten(i, false)
}

/* Neue Aufgabe oder neu angefangen: Der Punkt steht wieder blass bei 0 */
watch(
  () => props.wahl,
  (w) => {
    if (w === null) {
      pos = ziel = 0
      tempo = 0
      naechster.value = 0
      cancelAnimationFrame(raf)
      raf = 0
      zeichne()
    }
  },
)
watch(
  () => props.n,
  () => {
    pos = ziel = 0
    tempo = 0
    naechster.value = 0
    zeichne()
  },
)
onMounted(zeichne)
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<template>
  <svg
    ref="svgEl"
    class="sw"
    :class="{ 'sw--gesperrt': gesperrt, 'sw--ziehen': ziehen }"
    viewBox="0 0 400 160"
    role="slider"
    :tabindex="gesperrt ? -1 : 0"
    aria-label="Zahlenstrahl von 0 bis 1. Ziehe den Punkt auf die richtige Stelle."
    aria-valuemin="0"
    :aria-valuemax="n"
    :aria-valuenow="wahl ?? 0"
    :aria-valuetext="wahl === null ? 'noch nicht gesetzt' : wahl === 0 ? 'bei 0' : wahl === n ? 'bei 1' : `nach ${wahl} ${wahl === 1 ? 'Abschnitt' : 'Abschnitten'}`"
    @pointerdown="runter"
    @pointermove="bewegt"
    @pointerup="hoch"
    @pointercancel="hoch"
    @keydown="taste"
  >
    <line :x1="x0" :y1="y" :x2="x0 + laenge" :y2="y" class="achse" />
    <line v-for="i in striche" :key="i" :x1="x(i)" :y1="y - (i === 0 || i === n ? 16 : 11)" :x2="x(i)" :y2="y + (i === 0 || i === n ? 16 : 11)" class="strich" />
    <text :x="x(0)" y="140" text-anchor="middle" class="ende">0</text>
    <text :x="x(n)" y="140" text-anchor="middle" class="ende">1</text>
    <g v-if="mitte && n % 2 === 0">
      <text :x="x(n / 2)" y="128" text-anchor="middle" class="bruchzahl">1</text>
      <line :x1="x(n / 2) - 11" y1="133" :x2="x(n / 2) + 11" y2="133" class="bruchstrich" />
      <text :x="x(n / 2)" y="154" text-anchor="middle" class="bruchzahl">2</text>
    </g>

    <!-- Der richtige Strich nach einem Fehler -->
    <g v-if="loesung !== null && loesung !== wahl" :transform="`translate(${x(loesung)} 0)`" class="marke marke--loesung">
      <line x1="0" :y1="y" x2="0" y2="38" class="stange" />
      <path d="M0 38 L30 49 L0 60 Z" class="fahne" />
      <circle cx="0" :cy="y" r="10" class="kugel" />
    </g>

    <!-- Ring am nächsten Strich, solange man zieht -->
    <circle v-if="ziehen" :cx="x(naechster)" :cy="y" r="15" class="ring" />

    <!-- Der Punkt mit Fähnchen: wird beim Ziehen von Hand bewegt -->
    <g ref="markeEl" class="marke" :class="{ 'marke--richtig': gruen, 'marke--blass': wahl === null, 'marke--hoch': ziehen }">
      <g class="marke__innen">
        <line x1="0" :y1="y" x2="0" y2="38" class="stange" />
        <path d="M0 38 L30 49 L0 60 Z" class="fahne" />
        <circle cx="0" :cy="y" r="10" class="kugel" />
      </g>
    </g>
  </svg>
</template>

<style scoped>
.sw { width: 100%; height: auto; display: block; touch-action: none; user-select: none; -webkit-user-select: none; cursor: grab; outline: none; -webkit-tap-highlight-color: transparent; }
.sw--ziehen { cursor: grabbing; }
.sw--gesperrt { cursor: default; pointer-events: none; }
.sw:focus-visible { outline: 3px solid var(--aufg-gold-1); outline-offset: 2px; border-radius: 8px; }
.achse { stroke: var(--aufg-knopf-text); stroke-width: 4; stroke-linecap: round; }
.strich { stroke: var(--aufg-knopf-text); stroke-width: 3; stroke-linecap: round; }
.ende { fill: var(--aufg-knopf-text); font-size: 28px; font-weight: 800; font-family: inherit; }
.bruchzahl { fill: var(--aufg-knopf-text); font-size: 22px; font-weight: 800; font-family: inherit; }
.bruchstrich { stroke: var(--aufg-knopf-text); stroke-width: 3; stroke-linecap: round; }
.stange { stroke: var(--aufg-knopf-text); stroke-width: 3; stroke-linecap: round; }
.fahne { fill: var(--aufg-weg-rot); stroke: var(--aufg-knopf-text); stroke-width: 2; stroke-linejoin: round; }
.kugel { fill: var(--aufg-weg-rot); stroke: var(--aufg-frage-text); stroke-width: 3.5; }
.marke--richtig .fahne, .marke--richtig .kugel, .marke--loesung .fahne, .marke--loesung .kugel { fill: var(--aufg-weg-gruen); }
.marke { pointer-events: none; }
.marke__innen { transform-box: fill-box; transform-origin: 50% 100%; transition: transform 0.18s ease, opacity 0.2s ease; }
.marke--hoch .marke__innen { transform: scale(1.18) translateY(-3px); filter: drop-shadow(0 4px 4px rgba(0, 0, 0, 0.3)); }
.marke--blass .marke__innen { opacity: 0.45; animation: hinweis 1.6s ease-in-out infinite; }
.ring { fill: var(--aufg-weg-rot); opacity: 0.22; pointer-events: none; }
@keyframes hinweis { 50% { opacity: 0.8; } }
@media (prefers-reduced-motion: reduce) { .marke__innen { transition: none; animation: none !important; } }
</style>
