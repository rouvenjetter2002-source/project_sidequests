<script setup lang="ts">
/* Wäscheleine mit Haken in gleichen Abständen. An jedem Haken hängt ein Kärtchen oder nichts. */
import { computed } from 'vue'
import { mz } from '../../api/negativSpiel'

const props = defineProps<{ von: number; bis: number; schritt: number; da: number[]; /** Zahl des Hakens: Zahl auf dem Kärtchen */ haengt?: Record<number, number>; lebt?: boolean; ueber?: string | null; marken?: Record<number, string>; faellt?: boolean }>()
const emit = defineEmits<{ haken: [wert: number]; greif: [e: PointerEvent, karte: number]; karte: [karte: number] }>()
const haken = computed(() => Array.from({ length: Math.round((props.bis - props.von) / props.schritt) + 1 }, (_, i) => props.von + i * props.schritt))
</script>

<template>
  <ol class="nw" :style="{ '--n': haken.length }">
    <li v-for="(h, i) in haken" :key="h" class="nw-haken" :class="{ 'nw-haken--ueber': ueber === String(h) }" :data-ziel="da.includes(h) ? undefined : h">
      <span class="nw-klammer" aria-hidden="true" />
      <span v-if="da.includes(h)" class="nw-karte nw-karte--fest">{{ mz(h) }}</span>
      <button v-else-if="haengt?.[h] !== undefined && lebt" type="button" class="nw-karte" :class="marken?.[h]" :aria-label="`${mz(haengt[h])} hängt an Haken ${i + 1}, wegnehmen`" @pointerdown="emit('greif', $event, haengt[h])" @click="emit('karte', haengt[h])">{{ mz(haengt[h]) }}</button>
      <span v-else-if="haengt?.[h] !== undefined" class="nw-karte" :class="[marken?.[h], { 'nw-karte--faellt': faellt }]">{{ mz(haengt[h]) }}</span>
      <button v-else type="button" class="nw-leer" :disabled="!lebt" :aria-label="`Leerer Haken ${i + 1} von ${haken.length}`" @click="emit('haken', h)" />
    </li>
  </ol>
</template>

<style scoped>
.nw { position: relative; display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); width: min(100%, 620px); margin: 0; padding: 0; list-style: none; }
.nw::before { content: ''; position: absolute; left: 0; right: 0; top: 9px; height: 4px; border-radius: 2px; background: var(--aufg-antwort-b-1); }
.nw-haken { position: relative; display: flex; flex-direction: column; align-items: center; min-width: 0; min-height: 92px; padding: 0 1px; border-radius: var(--radius-klein); }
.nw-haken--ueber { background: var(--aufg-gold-hinter); }
.nw-klammer { position: relative; z-index: 1; width: 8px; height: 26px; border-radius: 3px; background: var(--aufg-frage-text); }
.nw-karte, .nw-leer { box-sizing: border-box; display: flex; align-items: center; justify-content: center; width: 100%; max-width: 58px; height: 58px; margin-top: -4px; padding: 0; font: inherit; font-size: clamp(15px, 4.4vw, 22px); font-weight: var(--gewicht-fett); color: var(--aufg-frage-text); border-radius: var(--radius-klein); }
.nw-karte { background: var(--aufg-antwort-a-kante); border: var(--linie-mittel) solid var(--aufg-antwort-a-1); touch-action: none; user-select: none; -webkit-user-select: none; }
.nw-karte--fest { background: var(--aufg-zweit-flaeche); border-color: var(--aufg-text-klein); }
.nw-leer { background: transparent; border: var(--linie-mittel) dashed var(--aufg-chip-rand); }
.nw-karte--faellt { animation: nw-fall 0.8s ease-in both; }
@keyframes nw-fall { from { transform: translateY(-40px); opacity: 0; } to { transform: none; opacity: 1; } }
.nw-karte.ns-richtig { border-color: var(--aufg-richtig); }
.nw-karte.ns-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.nw-karte.ns-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
@media (prefers-reduced-motion: reduce) { .nw-karte--faellt { animation: none; } }
</style>
