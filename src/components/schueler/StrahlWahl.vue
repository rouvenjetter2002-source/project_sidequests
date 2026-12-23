<script setup lang="ts">
import type { AufgabeStrahl } from '../../api/types'
import { bewegungAus } from '../../composables/bewegung'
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
  skala?: AufgabeStrahl['skala']
  gesperrt: boolean
}>()
const emit = defineEmits<{ (e: 'waehle', i: number): void }>()

const x0 = 30
const laenge = 340
const y = 95
const x = (i: number) => x0 + (laenge * i) / props.n
const striche = computed(() => Array.from({ length: props.n + 1 }, (_, i) => i))

const zahlAmStrich = (i: number) => props.skala ? props.skala.start + i * props.skala.schritt : i
const wertText = computed(() => {
  const i = props.wahl
  if (i === null) return 'noch nicht gesetzt'
  if (props.skala) return `bei ${zahlAmStrich(i)}`
  if (i === 0 || i === props.n) return `bei ${i === 0 ? 0 : 1}`
  return `nach ${i} ${i === 1 ? 'Abschnitt' : 'Abschnitten'}`
})

const svgEl = ref<SVGSVGElement | null>(null)
const markeEl = ref<SVGGElement | null>(null)
const fahneEl = ref<SVGPathElement | null>(null)
const ringEl = ref<SVGCircleElement | null>(null)
const ziehen = ref(false)
/** Strich, der dem Punkt gerade am nächsten ist (für den Ring und die Rückmeldung) */
const naechster = ref(0)

/* Position in Strichen (Kommazahl).
   Beim Ziehen klebt der Punkt direkt am Finger (wie das Zeitrad am iPhone). Lässt man los, gleitet er mit dem Schwung weiter
   und kommt weich auf einem Strich zur Ruhe (keine Wipp-Bewegung). */
let pos = 0
let ziel = 0
let tempo = 0 // Striche pro Sekunde
let raf = 0
let letzteZeit = 0
let modus: 'ruhe' | 'ziehen' | 'gleiten' = 'ruhe'
/** Beim Drücken neben den Punkt: Der Abstand wird in ca. 0,1 s weich abgebaut, damit nichts springt */
let griff = 0
let griffTempo = 0
/** Tatsächliche Geschwindigkeit des Punkts (Striche pro Sekunde), damit beim Loslassen nichts ruckt */
let gemessen = 0
/** Ring und Landung */
let ringPos = 0
let fingerT = 0
let proben: { z: number; t: number }[] = []
/** Wo der Finger aufgesetzt hat: Bewegt er sich kaum, ist es ein Klick */
let startT = 0

const GRIFF_W = 24 // 1/s: Eigenfrequenz der weichen Annäherung beim Drücken (kritisch gedämpft, startet sanft)
const FEDER_NORMAL = 85 // Steifigkeit der Gleitbewegung nach dem Ziehen
const FEDER_KLICK = 170 // beim Klicken etwas flotter
let feder = FEDER_NORMAL
const DAEMPFUNG = 1.05 // knapp überkritisch: kein Überschwingen

/** Fähnchen neigt sich nur leicht mit der Bewegung. Nichts hüpft oder wackelt. */
function zeichne() {
  markeEl.value?.setAttribute('transform', `translate(${x(pos)} 0)`)
  const v = Math.max(-30, Math.min(30, modus === 'ziehen' ? gemessen : tempo))
  const fl = 30 - Math.min(9, Math.abs(v) * 0.9)
  const spitzeY = 49 + Math.max(-7, Math.min(7, -v * 0.5))
  fahneEl.value?.setAttribute('d', `M0 38 Q${fl * 0.5} ${38 + (spitzeY - 49) * 0.4 - 2} ${fl} ${spitzeY} Q${fl * 0.5} ${60 + (spitzeY - 49) * 0.4 + 2} 0 60 Z`)
}
function schritt(jetzt: number) {
  const dt = Math.min(0.034, (jetzt - letzteZeit) / 1000 || 0.016)
  letzteZeit = jetzt
  /* Der Ring folgt dem nächsten Strich weich */
  ringPos += (naechster.value - ringPos) * (1 - Math.exp(-28 * dt))
  if (Math.abs(naechster.value - ringPos) < 0.002) ringPos = naechster.value
  ringEl.value?.setAttribute('cx', String(x(ringPos)))
  if (modus === 'ziehen') {
    /* Abstand zwischen Punkt und Finger schliesst sich weich (ohne harten Start) */
    griffTempo += (-GRIFF_W * GRIFF_W * griff - 2 * GRIFF_W * griffTempo) * dt
    griff += griffTempo * dt
    if (Math.abs(griff) < 0.0005 && Math.abs(griffTempo) < 0.01) {
      griff = 0
      griffTempo = 0
    }
    const alt = pos
    pos = Math.min(props.n, Math.max(0, fingerT + griff))
    gemessen += ((pos - alt) / dt - gemessen) * Math.min(1, dt * 25)
    zeichne()
    raf = requestAnimationFrame(schritt)
    return
  }
  if (modus === 'ruhe') {
    zeichne()
    if (ringPos === naechster.value) {
      raf = 0
      return
    }
    raf = requestAnimationFrame(schritt)
    return
  }
  /* Gleiten: Feder mit Anfangsgeschwindigkeit zum Ziel (so läuft der Schwung weich in die Ruhe) */
  const c = 2 * Math.sqrt(feder) * DAEMPFUNG
  tempo += ((ziel - pos) * feder - tempo * c) * dt
  pos += tempo * dt
  if (pos < 0 || pos > props.n) {
    pos = Math.min(props.n, Math.max(0, pos))
    tempo = 0
  }
  zeichne()
  if (Math.abs(ziel - pos) < 0.0008 && Math.abs(tempo) < 0.02) {
    pos = ziel
    tempo = 0
    modus = 'ruhe'
    zeichne()
    raf = requestAnimationFrame(schritt) // läuft weiter, bis der Ring angekommen ist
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
const reduziert = bewegungAus()

function stricheBei(clientX: number): number {
  const r = svgEl.value?.getBoundingClientRect()
  if (!r || r.width === 0) return 0
  const xAnsicht = ((clientX - r.left) / r.width) * 400
  return Math.min(props.n, Math.max(0, ((xAnsicht - x0) / laenge) * props.n))
}
function strichWechsel(t: number) {
  const i = Math.round(t)
  if (i !== naechster.value) {
    naechster.value = i
    navigator.vibrate?.(6)
  }
}

function runter(e: PointerEvent) {
  if (props.gesperrt) return
  e.preventDefault()
  ;(e.currentTarget as SVGElement).setPointerCapture?.(e.pointerId)
  ziehen.value = true
  modus = 'ziehen'
  tempo = 0
  fingerT = stricheBei(e.clientX)
  startT = fingerT
  /* Drückt man auf den Punkt, sitzt er sofort unter dem Finger; sonst gleitet er in einem Augenblick hin */
  griff = pos - fingerT
  griffTempo = 0 // der Punkt steht beim Drücken still
  gemessen = 0
  proben = [{ z: performance.now(), t: fingerT }]
  naechster.value = Math.round(pos)
  emit('waehle', Math.round(fingerT))
  if (reduziert) {
    griff = 0
    pos = fingerT
    zeichne()
  }
  los()
}
function bewegt(e: PointerEvent) {
  if (modus !== 'ziehen' || props.gesperrt) return
  fingerT = stricheBei(e.clientX)
  const jetzt = performance.now()
  proben.push({ z: jetzt, t: fingerT })
  while (proben.length > 2 && jetzt - proben[0].z > 90) proben.shift()
  strichWechsel(fingerT + griff)
}
function hoch(e: PointerEvent) {
  if (modus !== 'ziehen') return
  ziehen.value = false
  ;(e.currentTarget as SVGElement).releasePointerCapture?.(e.pointerId)
  /* Klick (der Finger hat sich kaum bewegt): Der Punkt gleitet weich zum angeklickten Strich */
  if (Math.abs(fingerT - startT) < 0.25) {
    tempo = gemessen
    ziel = Math.min(props.n, Math.max(0, Math.round(fingerT)))
    feder = FEDER_KLICK
    modus = 'gleiten'
    if (reduziert) {
      pos = ziel
      zeichne()
    }
    naechster.value = ziel
    emit('waehle', ziel)
    los()
    return
  }
  feder = FEDER_NORMAL
  /* Schwung aus den letzten ca. 90 ms: Striche pro Sekunde */
  const jetzt = performance.now()
  const alt = proben[0]
  const dtProbe = Math.max(16, jetzt - alt.z)
  const schwung = jetzt - proben[proben.length - 1].z > 60 ? 0 : ((fingerT - alt.t) / dtProbe) * 1000
  tempo = Math.max(-40, Math.min(40, schwung))
  /* Wie beim iPhone: Wo käme der Schwung zur Ruhe? Dort wird dem nächsten Strich zugerastet. */
  const ausgelaufen = pos + tempo * 0.35
  ziel = Math.min(props.n, Math.max(0, Math.round(ausgelaufen)))
  modus = 'gleiten'
  if (reduziert) {
    pos = ziel
    tempo = 0
    zeichne()
  }
  naechster.value = ziel
  emit('waehle', ziel)
  los()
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
  ziel = i
  tempo = 0
  modus = 'gleiten'
  naechster.value = i
  emit('waehle', i)
  los()
}

/* Neue Aufgabe oder neu angefangen: Der Punkt steht wieder blass bei 0 */
watch(
  () => props.wahl,
  (w) => {
    /* Neu beginnen, oder die Lösung wird von aussen eingesetzt (Ansicht der Lehrperson, Live-Quiz) */
    if (w === null || (props.gesperrt && w !== ziel)) {
      pos = ziel = w ?? 0
      tempo = 0
      modus = 'ruhe'
      naechster.value = pos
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
onMounted(() => {
  if (props.gesperrt && props.wahl !== null) naechster.value = pos = ziel = props.wahl
  zeichne()
})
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
    :aria-label="skala ? `Zahlenstrahl von ${zahlAmStrich(0)} bis ${zahlAmStrich(n)}` : 'Zahlenstrahl von 0 bis 1'"
    :aria-valuemin="zahlAmStrich(0)"
    :aria-valuemax="zahlAmStrich(n)"
    :aria-valuenow="zahlAmStrich(wahl ?? 0)"
    :aria-valuetext="wertText"
    :aria-disabled="gesperrt"
    @pointerdown="runter"
    @pointermove="bewegt"
    @pointerup="hoch"
    @pointercancel="hoch"
    @keydown="taste"
  >
    <line :x1="x0" :y1="y" :x2="x0 + laenge" :y2="y" class="achse" />
    <line v-for="i in striche" :key="i" :x1="x(i)" :y1="y - (i === 0 || i === n ? 16 : 11)" :x2="x(i)" :y2="y + (i === 0 || i === n ? 16 : 11)" class="strich" />
    <template v-if="skala">
      <text v-for="i in striche" :key="i" :x="x(i)" y="140" text-anchor="middle" class="ende skalenwert">{{ zahlAmStrich(i) }}</text>
    </template>
    <template v-else>
      <text :x="x(0)" y="140" text-anchor="middle" class="ende">0</text>
      <text :x="x(n)" y="140" text-anchor="middle" class="ende">1</text>
      <g v-if="mitte && n % 2 === 0">
        <text :x="x(n / 2)" y="128" text-anchor="middle" class="bruchzahl">1</text>
        <line :x1="x(n / 2) - 11" y1="133" :x2="x(n / 2) + 11" y2="133" class="bruchstrich" />
        <text :x="x(n / 2)" y="154" text-anchor="middle" class="bruchzahl">2</text>
      </g>
    </template>

    <!-- Der richtige Strich nach einem Fehler -->
    <g v-if="loesung !== null && loesung !== wahl" :transform="`translate(${x(loesung)} 0)`" class="marke marke--loesung">
      <line x1="0" :y1="y" x2="0" y2="38" class="stange" />
      <path d="M0 38 L30 49 L0 60 Z" class="fahne" />
      <circle cx="0" :cy="y" r="10" class="kugel" />
    </g>

    <!-- Ring am nächsten Strich, solange man zieht -->
    <circle ref="ringEl" :cx="x(0)" :cy="y" r="15" class="ring" :class="{ 'ring--an': ziehen }" />

    <!-- Der Punkt mit Fähnchen: wird beim Ziehen von Hand bewegt -->
    <g ref="markeEl" class="marke" :class="{ 'marke--richtig': gruen, 'marke--blass': wahl === null, 'marke--hoch': ziehen }">
      <g class="marke__innen">
        <g>
          <line x1="0" :y1="y" x2="0" y2="38" class="stange" />
          <path ref="fahneEl" d="M0 38 L30 49 L0 60 Z" class="fahne" />
          <circle cx="0" :cy="y" r="10" class="kugel" />
        </g>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.sw { width: 100%; height: auto; display: block; touch-action: none; user-select: none; -webkit-user-select: none; cursor: grab; outline: none; -webkit-tap-highlight-color: transparent; }
.sw--ziehen { cursor: grabbing; }
.sw--gesperrt { cursor: default; pointer-events: none; }
.sw:focus-visible { outline: 3px solid var(--aufg-gold-1); outline-offset: 2px; border-radius: 8px; }
.achse { stroke: var(--aufg-frage-text); stroke-width: 4; stroke-linecap: round; }
.strich { stroke: var(--aufg-frage-text); stroke-width: 3; stroke-linecap: round; }
.ende { fill: var(--aufg-frage-text); font-size: 28px; font-weight: 800; font-family: inherit; }
.skalenwert { font-size: var(--text-abschnitt); }
.bruchzahl { fill: var(--aufg-frage-text); font-size: 22px; font-weight: 800; font-family: inherit; }
.bruchstrich { stroke: var(--aufg-frage-text); stroke-width: 3; stroke-linecap: round; }
.stange { stroke: var(--aufg-frage-text); stroke-width: 3; stroke-linecap: round; }
.fahne { fill: var(--aufg-weg-rot); stroke: var(--aufg-frage-text); stroke-width: 2; stroke-linejoin: round; }
.kugel { fill: var(--aufg-weg-rot); stroke: var(--aufg-frage-text); stroke-width: 3.5; }
.marke--richtig .fahne, .marke--richtig .kugel, .marke--loesung .fahne, .marke--loesung .kugel { fill: var(--aufg-weg-gruen); }
.marke { pointer-events: none; }
.marke__innen { transform-box: fill-box; transform-origin: 50% 100%; transition: transform 0.18s ease, opacity 0.2s ease; }
.marke--blass .marke__innen { opacity: 0.45; animation: hinweis 1.6s ease-in-out infinite; }
.ring { fill: var(--aufg-weg-rot); opacity: 0; pointer-events: none; transition: opacity 0.15s ease; }
.ring--an { opacity: 0.22; }
@keyframes hinweis { 50% { opacity: 0.8; } }
</style>
