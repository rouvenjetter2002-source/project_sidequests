<script setup lang="ts">
/* Eine Zahl in einer Zeichnung, auch ein Bruch mit Bruchstrich: −{3|4}. «y» ist die Mitte */
import { computed } from 'vue'

const props = defineProps<{ text: string; x: number; y: number; gross?: number }>()
const g = computed(() => props.gross ?? 24)
const bruch = computed(() => { const m = /^(−?)\{(\d+)\|(\d+)\}$/.exec(props.text); return m ? { minus: m[1], z: m[2], n: m[3] } : null })
</script>

<template>
  <g class="nz" :transform="`translate(${x} ${y})`" :style="{ fontSize: `${bruch ? g * 0.85 : g}px` }">
    <template v-if="bruch">
      <text :x="-g * 0.62" :y="g * 0.3">{{ bruch.minus }}</text><text :x="g * 0.15" :y="-g * 0.18">{{ bruch.z }}</text><text :x="g * 0.15" :y="g * 0.78">{{ bruch.n }}</text>
      <path :d="`M${-g * 0.25} 0H${g * 0.55}`" class="nz-strich" />
    </template>
    <text v-else :y="g * 0.35">{{ text }}</text>
  </g>
</template>

<style scoped>
.nz { fill: var(--aufg-frage-text); font-weight: 700; text-anchor: middle; }
.nz-strich { fill: none; stroke: currentColor; color: var(--aufg-frage-text); stroke-width: 2.5; stroke-linecap: round; }
</style>
