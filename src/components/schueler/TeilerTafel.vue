<script setup lang="ts">
/* Stellentafel mit Plättchen. «los»: Erst dann wandern Plättchen in eine andere Spalte oder alle zusammen in eine Reihe. */
import { computed } from 'vue'
import { SPALTEN } from '../../api/teilerSpiel'

const props = defineProps<{ /** Plättchen pro Spalte, zuletzt die Einer. Bei −1 steht ein Fragezeichen */ stellen: number[]; wandern?: { von: number; zu: number; k: number }; sammeln?: boolean; los?: boolean; /** Eigene Spaltennamen (Dezimalzahlen). Der Punkt steht dann nach der ersten Spalte */ namen?: string[]; /** Diese Spalte leuchtet */ hell?: number }>()
const name = (s: number) => props.namen?.[s] ?? SPALTEN[SPALTEN.length - props.stellen.length + s]
const B = 480
const breite = computed(() => (B - 20) / props.stellen.length)
const mitte = (s: number) => 10 + (s + 0.5) * breite.value
/** Zwei Spalten zu fünf Plättchen, damit man die Fünf sieht */
const platz = (s: number, i: number) => ({ x: mitte(s) + (Math.floor(i / 5) - 0.5) * 30, y: 62 + (i % 5) * 26 })
const steine = computed(() => {
  const w = props.wandern
  let nr = 0
  return props.stellen.flatMap((n, s) => Array.from({ length: Math.max(0, n) }, (_, i) => {
    const geht = !!w && w.von === s && i >= n - w.k, j = nr++
    const ort = props.los && props.sammeln ? { x: j, y: 226 } : props.los && geht ? platz(w!.zu, props.stellen[w!.zu] + i - (n - w!.k)) : platz(s, i)
    return { key: `${s}-${i}`, geht, ...ort }
  })).map((p, _, l) => (props.los && props.sammeln ? { ...p, x: B / 2 + (p.x + Math.floor(p.x / 5) * 0.4 - (l.length - 1 + Math.floor((l.length - 1) / 5) * 0.4) / 2) * 22 } : p))
})
</script>

<template>
  <svg :viewBox="`0 0 ${B} ${sammeln ? 246 : 200}`" class="tt" role="img" :aria-label="`Stellentafel: ${stellen.map((n, i) => `${name(i)} ${n < 0 ? 'unbekannt' : n}`).join(', ')}`">
    <g v-for="(n, s) in stellen" :key="s">
      <rect :x="10 + s * breite" y="4" :width="breite" height="190" class="tt-feld" :class="{ 'tt-feld--hell': hell === s }" /><path :d="`M${10 + s * breite} 40h${breite}`" class="tt-linie" />
      <text :x="mitte(s)" y="29" class="tt-name">{{ name(s) }}</text>
      <text v-if="n < 0" :x="mitte(s)" y="136" class="tt-frage">?</text>
    </g>
    <circle v-if="namen" :cx="10 + breite" cy="180" r="6" class="tt-punkt" />
    <circle v-for="p in steine" :key="p.key" r="10.5" class="tt-stein" :class="{ 'tt-stein--geht': p.geht }" :style="{ transform: `translate(${p.x}px, ${p.y}px)` }" />
  </svg>
</template>

<style scoped>
.tt { display: block; width: min(100%, 480px); }
.tt-feld { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-chip-rand); stroke-width: 2; }
.tt-feld--hell { stroke: var(--aufg-bild-gelb); stroke-width: 5; }
.tt-punkt { fill: var(--aufg-frage-text); }
.tt-linie { stroke: var(--aufg-chip-rand); stroke-width: 2; }
.tt-name { fill: var(--aufg-frage-text); font-size: 19px; font-weight: 700; text-anchor: middle; }
.tt-frage { fill: var(--aufg-bild-rosa); font-size: 52px; font-weight: 700; text-anchor: middle; }
.tt-stein { fill: var(--aufg-bild-blau); transition: transform 0.9s ease-in-out; }
.tt-stein--geht { fill: var(--aufg-bild-orange); }
@media (prefers-reduced-motion: reduce) { .tt-stein { transition: none; } }
</style>
