<script setup lang="ts">
/* Plättchen als Haufen oder in gleich langen Reihen. Ändert sich die Anzahl Reihen, wandern die Plättchen an ihren neuen Platz.
   Was übrig bleibt, liegt orange unten. «erste»: Nur das erste Plättchen jeder Reihe liegt schon da, der Rest wartet rechts als Haufen. */
import { computed } from 'vue'
import { plaettchenPlaetze } from '../../api/teilerSpiel'

const props = defineProps<{ n: number; reihen: number; erste?: boolean }>()
const B = 360, H = 176
const plaetze = computed(() => {
  if (!props.erste) return plaettchenPlaetze(props.n, props.reihen)
  const haufen = plaettchenPlaetze(props.n - props.reihen, 0)
  return [...Array.from({ length: props.reihen }, (_, y) => ({ x: 0, y: y + Math.floor(y / 5) * 0.35, rest: false })), ...haufen.map((p) => ({ ...p, x: p.x + 2.5 }))]
})
/** Alles passt immer ins gleiche Feld, darum springt nichts */
const mass = computed(() => {
  const w = Math.max(...plaetze.value.map((p) => p.x)) + 1, h = Math.max(...plaetze.value.map((p) => p.y)) + 1, m = Math.min(26, B / w, H / h)
  return { m, x: (B - w * m) / 2, y: (H - h * m) / 2 }
})
const alt = computed(() => (props.reihen ? `${props.n} Plättchen in ${props.reihen} ${props.reihen === 1 ? 'Reihe' : 'Reihen'}` : `${props.n} Plättchen`))
</script>

<template>
  <svg :viewBox="`0 0 ${B} ${H}`" class="tpl" role="img" :aria-label="alt">
    <circle
      v-for="(p, i) in plaetze" :key="i" r="0.42" class="tpl-stein" :class="{ 'tpl-stein--rest': p.rest, 'tpl-stein--wartet': erste && i >= reihen }"
      :style="{ transform: `translate(${mass.x + (p.x + 0.5) * mass.m}px, ${mass.y + (p.y + 0.5) * mass.m}px) scale(${mass.m})` }"
    />
  </svg>
</template>

<style scoped>
.tpl { display: block; width: min(100%, 460px); }
.tpl-stein { fill: var(--aufg-bild-blau); transition: transform 0.7s ease-in-out, fill 0.7s, opacity 0.7s; }
.tpl-stein--rest { fill: var(--aufg-bild-orange); }
.tpl-stein--wartet { opacity: 0.45; }
@media (prefers-reduced-motion: reduce) { .tpl-stein { transition: none; } }
</style>
