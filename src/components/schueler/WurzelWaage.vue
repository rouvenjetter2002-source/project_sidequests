<script setup lang="ts">
/* Balkenwaage mit einer Karte auf jeder Seite. Sie bewegt sich erst, wenn die Antwort feststeht. */
import { computed } from 'vue'
import { wurzelUhr } from './wurzelUhr'

const props = defineProps<{ a: string; b: string; /** Schwerere Seite: −1 links, 1 rechts, 0 gleich */ seite: number; fertig: boolean }>()
const { lauf, weich } = wurzelUhr(() => props.fertig)
/** Kippt weich, bei gleich viel wippt sie kurz und bleibt gerade */
const winkel = computed(() => (props.seite ? props.seite * 11 * weich.value : 4 * Math.sin(lauf.value * Math.PI * 3) * (1 - lauf.value)))
const ende = (s: number) => { const w = (winkel.value * Math.PI) / 180; return { x: 220 + s * 130 * Math.cos(w), y: 40 + s * 130 * Math.sin(w) } }
const schalen = computed(() => [{ ...ende(-1), text: props.a }, { ...ende(1), text: props.b }])
</script>

<template>
  <svg viewBox="0 0 440 200" class="wwa" role="img" :aria-label="`Waage: links ${a}, rechts ${b}`">
    <path d="M220 40V186M160 188H280" class="wwa-fuss" />
    <path :d="`M${schalen[0].x} ${schalen[0].y}L${schalen[1].x} ${schalen[1].y}`" class="wwa-balken" /><circle cx="220" cy="40" r="9" class="wwa-achse" />
    <g v-for="(s, i) in schalen" :key="i" :transform="`translate(${s.x} ${s.y})`">
      <path d="M0 0L-62 88M0 0L62 88" class="wwa-seil" /><path d="M-72 88H72a72 22 0 0 1 -144 0Z" class="wwa-schale" />
      <rect x="-54" y="40" width="108" height="46" rx="6" :class="i ? 'wwa-b' : 'wwa-a'" /><text y="72" class="wwa-text">{{ s.text }}</text>
    </g>
  </svg>
</template>

<style scoped>
.wwa { display: block; width: min(100%, 440px); }
.wwa-fuss, .wwa-balken { fill: none; stroke: var(--aufg-frage-text); stroke-width: 6; stroke-linecap: round; }
.wwa-achse { fill: var(--aufg-bild-gelb); }
.wwa-seil { fill: none; stroke: var(--aufg-frage-text); stroke-width: 2; opacity: 0.6; }
.wwa-schale { fill: var(--aufg-bild-gelb); }
.wwa-a { fill: var(--aufg-antwort-a-2); }
.wwa-b { fill: var(--aufg-antwort-c-2); }
.wwa-text { fill: var(--aufg-frage-text); font-size: 27px; font-weight: 700; text-anchor: middle; }
</style>
