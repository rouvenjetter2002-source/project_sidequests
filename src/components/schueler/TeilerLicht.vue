<script setup lang="ts">
/* Lampen auf einer Zeitleiste: Eine Lampe leuchtet bei jedem Vielfachen. Dunkle Lampen haben ein Fragezeichen. */
import { computed } from 'vue'

const props = defineProps<{ zahlen: number[]; /** So viele Lampen leuchten */ an: number; /** Dort endet die Aufgabe, vor der letzten Lampe */ grenze?: number; /** Die Leiste geht weiter */ weiter?: boolean }>()
const B = 480
const x = (i: number) => 60 + i * ((B - 120) / Math.max(1, props.zahlen.length - (props.weiter ? 0 : 1)))
const xg = computed(() => (x(props.zahlen.length - 2) + x(props.zahlen.length - 1)) / 2)
</script>

<template>
  <svg :viewBox="`0 -10 ${B} 160`" class="tl" role="img" :aria-label="`Lampen bei ${zahlen.slice(0, an).join(', ')}`">
    <path :d="`M10 92H${B - 10}`" class="tl-linie" />
    <g v-for="(z, i) in zahlen" :key="z" :class="{ 'tl-an': i < an }">
      <circle :cx="x(i)" cy="44" r="34" class="tl-schein" /><circle :cx="x(i)" cy="44" r="19" class="tl-lampe" />
      <path :d="`M${x(i)} 82V102`" class="tl-linie" /><text :x="x(i)" y="134" class="tl-zahl">{{ i < an ? z : '?' }}</text>
    </g>
    <text v-if="weiter" :x="x(zahlen.length)" y="134" class="tl-zahl">…</text>
    <g v-if="grenze"><path :d="`M${xg} 22V108`" class="tl-grenze" /><text :x="xg" y="12" class="tl-zahl tl-zahl--grenze">bis {{ grenze }}</text></g>
  </svg>
</template>

<style scoped>
.tl { display: block; width: min(100%, 520px); }
.tl-linie { stroke: var(--aufg-frage-text); stroke-width: 3; stroke-linecap: round; }
.tl-schein { fill: var(--aufg-bild-gelb); opacity: 0; transition: opacity 0.6s; }
.tl-lampe { fill: var(--aufg-karte); stroke: var(--aufg-frage-text); stroke-width: 3; transition: fill 0.6s; }
.tl-an .tl-schein { opacity: 0.28; }
.tl-an .tl-lampe { fill: var(--aufg-bild-gelb); }
.tl-zahl { fill: var(--aufg-frage-text); font-size: 26px; font-weight: 700; text-anchor: middle; }
.tl-grenze { stroke: var(--aufg-bild-rosa); stroke-width: 4; stroke-dasharray: 7 6; }
.tl-zahl--grenze { fill: var(--aufg-bild-rosa); font-size: 20px; }
@media (prefers-reduced-motion: reduce) { .tl-schein, .tl-lampe { transition: none; } }
</style>
