<script setup lang="ts">
/* Strahl mit dem Ziel (oben) und dem Ergebnis des Versuchs (unten). «los»: Der Punkt rückt von «von» zu «nach», oder ein Pfeil zeigt zum Ziel. */
import { computed } from 'vue'

const props = defineProps<{ ziel: number; von: number; nach?: number; x: number; x2?: number; los?: boolean }>()
const lage = computed(() => {
  const l = [props.ziel, props.von, props.nach ?? props.von], min = Math.min(...l), max = Math.max(...l)
  return (n: number) => 80 + ((n - min) / (max - min)) * 320
})
const da = computed(() => (props.los && props.nach !== undefined ? props.nach : props.von))
const px = computed(() => lage.value(da.value)), zx = computed(() => lage.value(props.ziel))
const mitX = computed(() => (props.los && props.x2 !== undefined ? props.x2 : props.x))
const richtung = computed(() => Math.sign(zx.value - px.value))
</script>

<template>
  <svg viewBox="0 0 480 176" class="ga" role="img" :aria-label="`Ziel ${ziel}. Mit ${mitX} gibt es ${da}.`">
    <path d="M20 88H456M446 80L458 88L446 96" class="ga-linie" />
    <g :transform="`translate(${zx} 0)`"><path d="M0 44V88" class="ga-mast" /><rect x="-58" y="8" width="116" height="36" rx="8" class="ga-flagge" /><text y="33">Ziel: {{ ziel }}</text></g>
    <path v-if="nach === undefined" :d="`M${px + richtung * 18} 88H${zx - richtung * 14}M${zx - richtung * 28} 78L${zx - richtung * 14} 88L${zx - richtung * 28} 98`" class="ga-pfeil" :class="{ 'ga-an': los }" />
    <g class="ga-punkt" :style="{ transform: `translate(${px}px, 0)` }"><circle cy="88" r="12" /><text y="128" class="ga-wert">{{ da }}</text><text y="156" class="ga-klein">mit x = {{ mitX }}</text></g>
  </svg>
</template>

<style scoped>
.ga { display: block; width: min(100%, 540px); overflow: visible; }
text { fill: var(--aufg-frage-text); font-size: 21px; font-weight: 700; text-anchor: middle; }
.ga-linie { fill: none; stroke: var(--aufg-chip-rand); stroke-width: 4; stroke-linecap: round; }
.ga-mast { stroke: var(--aufg-bild-gelb); stroke-width: 4; }
.ga-flagge { fill: var(--aufg-bild-schoko-kante); stroke: var(--aufg-bild-gelb); stroke-width: 3; }
.ga-punkt { transition: transform 0.9s ease-in-out; }
.ga-punkt circle { fill: var(--aufg-bild-orange); stroke: var(--farbe-auf-signal); stroke-width: 2; }
.ga-wert { font-size: 25px; }
.ga-klein { font-size: 19px; }
.ga-pfeil { fill: none; stroke: var(--aufg-bild-orange); stroke-width: 6; stroke-linecap: round; opacity: 0; transition: opacity 0.5s; }
.ga-an { opacity: 1; }
@media (prefers-reduced-motion: reduce) { .ga-punkt, .ga-pfeil { transition: none; } }
</style>
