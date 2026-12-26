<script setup lang="ts">
/* Plättchen in Reihen, immer mit einem kleinen Abstand nach 5. Ändert sich ein Platz, wandert das Plättchen dorthin.
   Die Grösse des Feldes ist fest («breite», «hoehe» in Plättchen), darum springt nichts. */
import { computed } from 'vue'
import type { Punkt } from './wurzelPunkte'

const props = defineProps<{ punkte: Punkt[]; breite: number; hoehe: number; name: string; /** Die Plättchen mit «griff» kann man anfassen */ greifbar?: boolean }>()
const B = 360, H = 220
const mass = computed(() => { const m = Math.min(30, B / props.breite, H / props.hoehe); return { m, x: (B - props.breite * m) / 2, y: (H - props.hoehe * m) / 2 } })
const stil = (p: Punkt) => ({ transform: `translate(${mass.value.x + (p.x + 0.5) * mass.value.m}px, ${mass.value.y + (p.y + 0.5) * mass.value.m}px) scale(${mass.value.m})`, opacity: p.weg ? 0 : 1, transitionDelay: `${p.warte ?? 0}ms` })
</script>

<template>
  <svg :viewBox="`0 0 ${B} ${H}`" class="wpu" role="img" :aria-label="name">
    <circle v-for="(p, i) in punkte" :key="i" r="0.42" :class="['wpu-stein', `wpu-${p.farbe ?? 'blau'}`, { 'wpu-greif': greifbar && p.griff }]" :style="stil(p)" />
  </svg>
</template>

<style scoped>
.wpu { display: block; width: min(100%, 440px); }
.wpu-stein { transition: transform 0.7s ease-in-out, opacity 0.5s, fill 0.5s; }
.wpu-blau { fill: var(--aufg-bild-blau); }
.wpu-orange { fill: var(--aufg-bild-orange); }
.wpu-gelb { fill: var(--aufg-bild-gelb); }
.wpu-violett { fill: var(--aufg-bild-violett); }
.wpu-greif { cursor: grab; touch-action: none; }
@media (prefers-reduced-motion: reduce) { .wpu-stein { transition: none; } }
</style>
