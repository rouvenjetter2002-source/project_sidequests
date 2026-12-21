<script setup lang="ts">
/* Plättchen-Quadrate nebeneinander (für Lernplakate). Zusatz: so viele Zusatzreihen (orange) rechts am letzten Quadrat. Kein v-html. */
import { computed } from 'vue'

const props = defineProps<{ seiten: number[]; zusatz?: number; alt: string }>()
const SP = 14
const LUECKE = 28
const R = SP * 0.38
const figuren = computed(() => {
  let x = 0
  return props.seiten.map((s, idx) => {
    const spalten = s + (idx === props.seiten.length - 1 ? (props.zusatz ?? 0) : 0)
    const f = { x, s, spalten, punkte: [] as { cx: number; cy: number; neu: boolean }[] }
    for (let i = 0; i < s; i++) for (let j = 0; j < spalten; j++) f.punkte.push({ cx: x + j * SP + SP / 2, cy: i * SP + SP / 2, neu: j >= s })
    x += spalten * SP + LUECKE
    return f
  })
})
const breite = computed(() => figuren.value.reduce((m, f) => Math.max(m, f.x + f.spalten * SP), 0))
const hoehe = computed(() => Math.max(...props.seiten) * SP)
</script>

<template>
  <svg class="qr" role="img" :aria-label="alt" :viewBox="`-2 -2 ${breite + 4} ${hoehe + 4}`" :width="breite + 4" :height="hoehe + 4">
    <g v-for="f in figuren" :key="f.x">
      <circle v-for="(p, i) in f.punkte" :key="i" :cx="p.cx" :cy="p.cy" :r="R" class="qr__punkt" :class="{ 'qr__punkt--neu': p.neu }" />
    </g>
  </svg>
</template>

<style scoped>
.qr { max-width: 100%; height: auto; }
.qr__punkt { fill: var(--aufg-chip-akzent); stroke: var(--aufg-chip-rand); stroke-width: 1; }
.qr__punkt--neu { fill: var(--aufg-gold-2); }
/* Druck: auch in Schwarzweiss erkennbar (Quadrat gefüllt, Zusatzreihen als helle Ringe) */
@media print {
  .qr__punkt { fill: #176f60; stroke: #176f60; }
  .qr__punkt--neu { fill: #fff; stroke: #111; stroke-width: 2.5; }
}
</style>
