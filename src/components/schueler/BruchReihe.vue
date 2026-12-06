<script setup lang="ts">
/* Eine Reihe von Kreisen mit ihrem Bruch und Wort darunter («ein Drittel»). Jeder Kreis erscheint nacheinander und färbt sich. */
import { computed } from 'vue'
import type { ErklaerungsReihe } from '../../api'
import BruchText from './BruchText.vue'

const props = defineProps<{ reihe: ErklaerungsReihe }>()
const R = 44
const punkt = (w: number) => `${(50 + R * Math.sin(w)).toFixed(2)} ${(50 - R * Math.cos(w)).toFixed(2)}`
const faelle = computed(() =>
  props.reihe.faelle.map((f, nr) => ({
    ...f,
    start: props.reihe.ruhig ? 0 : 0.2 + nr * 0.45,
    stuecke: Array.from({ length: f.n }, (_, i) => {
      const a0 = (2 * Math.PI * i) / f.n
      const a1 = (2 * Math.PI * (i + 1)) / f.n
      return { d: f.n === 1 ? `M50 ${50 - R} A${R} ${R} 0 1 1 49.99 ${50 - R} Z` : `M50 50 L${punkt(a0)} A${R} ${R} 0 0 1 ${punkt(a1)} Z`, gefaerbt: i < f.z }
    }),
  })),
)
</script>

<template>
  <div class="reihe" :class="{ 'reihe--ruhig': reihe.ruhig, 'reihe--viele': reihe.faelle.length > 3 }">
    <div v-for="(f, nr) in faelle" :key="nr" class="fall" :style="{ '--d': `${f.start}s` }">
      <svg viewBox="0 0 100 100" class="fall__kreis" aria-hidden="true">
        <path v-for="(s, i) in f.stuecke" :key="i" :d="s.d" class="stueck" :class="{ 'stueck--gefaerbt': s.gefaerbt }" />
      </svg>
      <span class="fall__bruch"><BruchText :text="`{${f.z}|${f.n}}`" /></span>
      <span v-if="f.wort" class="fall__wort">{{ f.wort }}</span>
    </div>
  </div>
</template>

<style scoped>
.reihe { display: flex; justify-content: center; align-items: flex-end; gap: 22px; flex-wrap: wrap; min-width: 0; }
.fall { display: flex; flex-direction: column; align-items: center; gap: 4px; animation: fall-rein 0.4s cubic-bezier(0.2, 1.3, 0.4, 1) var(--d) both; }
.fall__kreis { width: 110px; height: 110px; }
.reihe--viele .fall__kreis { width: 92px; height: 92px; }
.stueck { fill: rgba(255, 255, 255, 0.92); stroke: var(--aufg-knopf-text); stroke-width: 3; stroke-linejoin: round; }
.stueck--gefaerbt { fill: var(--aufg-gold-2); animation: faerben 0.3s ease-out calc(var(--d) + 0.25s) both; }
.fall__bruch { font-size: 34px; font-weight: 800; color: var(--aufg-frage-text); }
.fall__wort { font-size: 21px; font-weight: 700; color: var(--aufg-gold-text); text-align: center; max-width: 130px; line-height: 1.15; }
.reihe--ruhig .fall, .reihe--ruhig .stueck--gefaerbt { animation: none; }
@keyframes fall-rein { from { opacity: 0; transform: translateY(10px) scale(0.95); } }
@keyframes faerben { from { fill: rgba(255, 255, 255, 0.92); } }
@media (prefers-reduced-motion: reduce) { .fall, .stueck--gefaerbt { animation: none; } }
@media (max-width: 760px) {
  .reihe { gap: 12px; }
  .fall__kreis { width: 84px; height: 84px; }
  .reihe--viele .fall__kreis { width: 66px; height: 66px; }
  .fall__bruch { font-size: 28px; }
  .fall__wort { font-size: 17px; max-width: 96px; }
}
</style>
