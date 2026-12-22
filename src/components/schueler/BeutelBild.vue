<script setup lang="ts">
/* Beutel (türkis, je n Kugeln) und einzelne Kugeln (grau, höchstens 5 nebeneinander). Bildbaustein für Zahlentricks. */
import { computed } from 'vue'
const props = defineProps<{ a: number; b: number }>()
const reihen = computed(() => Math.max(1, Math.ceil(props.b / 5)))
const kx = computed(() => props.a * 34 + (props.a ? 6 : 0))
const breite = computed(() => Math.max(1, kx.value + Math.min(5, props.b) * 16))
const hoch = computed(() => Math.max(props.a ? 38 : 0, reihen.value * 16))
</script>

<template>
  <svg class="bb" :viewBox="`0 0 ${breite} ${hoch}`" :style="{ '--b': breite }" aria-hidden="true">
    <g v-for="k in a" :key="`a${k}`" :transform="`translate(${(k - 1) * 34 + 1} ${(hoch - 38) / 2})`">
      <path class="bb__sack" d="M10 9C2 16 1 22 1 27C1 34 6 37 16 37S31 34 31 27C31 22 30 16 22 9L25 2C20 4 12 4 7 2Z" /><path class="bb__band" d="M9 9H23" /><text x="16" y="25">n</text>
    </g>
    <circle v-for="k in b" :key="`b${k}`" class="bb__kugel" :cx="kx + ((k - 1) % 5) * 16 + 8" :cy="(hoch - reihen * 16) / 2 + Math.floor((k - 1) / 5) * 16 + 8" r="6.3" />
  </svg>
</template>

<style scoped>
.bb { display: block; width: min(100%, calc(var(--b) * var(--bb-mass, 1px))); overflow: visible; }
.bb__sack { fill: var(--st-jedes); stroke: var(--aufg-gold-rand); stroke-width: 1.5; stroke-linejoin: round; }
.bb__band { fill: none; stroke: var(--aufg-gold-1); stroke-width: 2.5; stroke-linecap: round; }
.bb text { font-size: 17px; font-weight: 800; text-anchor: middle; dominant-baseline: central; fill: var(--farbe-kopf); }
.bb__kugel { fill: var(--st-einmal); stroke: var(--aufg-text-leise); stroke-width: 1.5; }
</style>
