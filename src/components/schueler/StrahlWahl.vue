<script setup lang="ts">
/* Ein Zahlenstrahl von 0 bis 1 mit n Abschnitten. Die Striche kann man antippen, dort erscheint der Punkt mit Fähnchen. */
import { computed } from 'vue'

const props = defineProps<{
  n: number
  /** Der angetippte Strich (0 bis n) oder noch keiner */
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
const luecke = computed(() => laenge / props.n)
const striche = computed(() => Array.from({ length: props.n + 1 }, (_, i) => i))
function waehle(i: number) {
  if (!props.gesperrt) emit('waehle', i)
}
</script>

<template>
  <svg class="sw" viewBox="0 0 400 160" role="group" aria-label="Zahlenstrahl von 0 bis 1. Tippe auf einen Strich.">
    <line :x1="x0" :y1="y" :x2="x0 + laenge" :y2="y" class="achse" />
    <g v-for="i in striche" :key="i">
      <line :x1="x(i)" :y1="y - (i === 0 || i === n ? 16 : 11)" :x2="x(i)" :y2="y + (i === 0 || i === n ? 16 : 11)" class="strich" />
    </g>
    <text :x="x(0)" y="140" text-anchor="middle" class="ende">0</text>
    <text :x="x(n)" y="140" text-anchor="middle" class="ende">1</text>
    <g v-if="mitte && n % 2 === 0">
      <text :x="x(n / 2)" y="128" text-anchor="middle" class="bruchzahl">1</text>
      <line :x1="x(n / 2) - 11" y1="133" :x2="x(n / 2) + 11" y2="133" class="bruchstrich" />
      <text :x="x(n / 2)" y="154" text-anchor="middle" class="bruchzahl">2</text>
    </g>

    <g v-if="loesung !== null && loesung !== wahl" class="marke marke--loesung">
      <line :x1="x(loesung)" :y1="y" :x2="x(loesung)" y2="38" class="stange" />
      <path :d="`M${x(loesung)} 38 L${x(loesung) + 30} 49 L${x(loesung)} 60 Z`" class="fahne" />
      <circle :cx="x(loesung)" :cy="y" r="10" class="kugel" />
    </g>
    <g v-if="wahl !== null" class="marke" :class="{ 'marke--richtig': gruen }">
      <line :x1="x(wahl)" :y1="y" :x2="x(wahl)" y2="38" class="stange" />
      <path :d="`M${x(wahl)} 38 L${x(wahl) + 30} 49 L${x(wahl)} 60 Z`" class="fahne" />
      <circle :cx="x(wahl)" :cy="y" r="10" class="kugel" />
    </g>

    <g
      v-for="i in striche"
      :key="`t${i}`"
      class="tipp"
      :class="{ 'tipp--gesperrt': gesperrt }"
      role="button"
      :tabindex="gesperrt ? -1 : 0"
      :aria-label="i === 0 ? 'Strich bei 0' : i === n ? 'Strich bei 1' : `Strich nach ${i} ${i === 1 ? 'Abschnitt' : 'Abschnitten'}`"
      :aria-pressed="wahl === i"
      @click="waehle(i)"
      @keydown.enter.prevent="waehle(i)"
      @keydown.space.prevent="waehle(i)"
    >
      <rect :x="x(i) - Math.max(luecke / 2, 15)" y="30" :width="Math.max(luecke, 30)" height="100" class="flaeche" />
      <circle :cx="x(i)" :cy="y" r="6" class="punkt-hover" />
    </g>
  </svg>
</template>

<style scoped>
.sw { width: 100%; height: auto; display: block; touch-action: manipulation; user-select: none; }
.achse { stroke: var(--aufg-knopf-text); stroke-width: 4; stroke-linecap: round; }
.strich { stroke: var(--aufg-knopf-text); stroke-width: 3; stroke-linecap: round; }
.ende { fill: var(--aufg-knopf-text); font-size: 28px; font-weight: 800; font-family: inherit; }
.bruchzahl { fill: var(--aufg-knopf-text); font-size: 22px; font-weight: 800; font-family: inherit; }
.bruchstrich { stroke: var(--aufg-knopf-text); stroke-width: 3; stroke-linecap: round; }
.stange { stroke: var(--aufg-knopf-text); stroke-width: 3; stroke-linecap: round; }
.fahne { fill: var(--aufg-weg-rot); stroke: var(--aufg-knopf-text); stroke-width: 2; stroke-linejoin: round; }
.kugel { fill: var(--aufg-weg-rot); stroke: var(--aufg-frage-text); stroke-width: 3.5; }
.marke--richtig .fahne, .marke--richtig .kugel, .marke--loesung .fahne, .marke--loesung .kugel { fill: var(--aufg-weg-gruen); }
.flaeche { fill: transparent; }
.tipp { cursor: pointer; outline: none; }
.tipp--gesperrt { cursor: default; pointer-events: none; }
.punkt-hover { fill: var(--aufg-weg-rot); opacity: 0; transition: opacity 0.12s ease; }
.tipp:hover .punkt-hover, .tipp:focus-visible .punkt-hover { opacity: 0.55; }
.tipp:focus-visible .flaeche { stroke: var(--aufg-gold-1); stroke-width: 3; rx: 8; }
</style>
