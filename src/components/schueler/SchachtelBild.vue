<script setup lang="ts">
/* Schachteln, die mit «n» beschriftet sind, und Zettel mit Angaben wie «Heute: n = 4». Die Stifte sind nicht gezeichnet. */
import { computed } from 'vue'

const props = defineProps<{
  anzahl: number
  zettel: { text: string; grau?: boolean }[]
}>()
const K = computed(() => Math.max(1, Math.min(props.anzahl, 6)))
const B = 130
const breite = computed(() => K.value * B)
const cx = (i: number) => i * B + B / 2
</script>

<template>
  <div class="sb">
    <ul v-if="zettel.length" class="sb__zettel" aria-label="Zettel">
      <li v-for="(z, i) in zettel" :key="i" class="sb__z" :class="{ 'sb__z--grau': z.grau }">{{ z.text }}</li>
    </ul>
    <svg class="sb__svg" :viewBox="`0 0 ${breite} 130`" role="img" :aria-label="`${K} Schachtel${K > 1 ? 'n' : ''} mit je n Stiften`">
      <g v-for="i in K" :key="i">
        <rect :x="cx(i - 1) - 46" y="30" width="92" height="22" rx="6" class="sb__deckel" />
        <rect :x="cx(i - 1) - 40" y="52" width="80" height="62" rx="8" class="sb__box" />
        <text :x="cx(i - 1)" y="95" text-anchor="middle" class="sb__n">n</text>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.sb { display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%; }
.sb__zettel { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
.sb__z { padding: 8px 16px; border-radius: 10px; background: var(--aufg-gold-hinter); border: 2px solid var(--aufg-gold-rand); color: var(--aufg-gold-text); font-weight: 800; font-size: 1.25rem; }
.sb__z--grau { opacity: 0.6; text-decoration: line-through; text-decoration-thickness: 2px; }
.sb__svg { display: block; width: 100%; max-width: 560px; max-height: 150px; height: auto; }
.sb__deckel { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-gold-rand); stroke-width: 3; }
.sb__box { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-gold-rand); stroke-width: 3; }
.sb__n { fill: var(--aufg-gold-text); font-size: 40px; font-weight: 800; font-style: italic; }
@media (max-width: 520px) { .sb__z { font-size: 1rem; padding: 6px 12px; } }
</style>
