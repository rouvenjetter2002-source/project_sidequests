<script setup lang="ts">
/* Stellentafel mit Ziffern ab den Einern. Der Punkt steht nach den Einern. */
import { computed } from 'vue'
import { STELLEN } from '../../api/dezimalSpiel'

const props = defineProps<{ /** Leere Texte bleiben leer */ ziffern: string[]; /** Diese Spalte leuchtet */ hell?: number; /** Diese Ziffern sind farbig */ neu?: number[] }>()
const breite = computed(() => 460 / props.ziffern.length)
</script>

<template>
  <svg viewBox="0 0 480 118" class="dt" role="img" :aria-label="`Stellentafel: ${ziffern.map((z, i) => `${STELLEN[i]} ${z === '?' ? 'gesucht' : z || 'leer'}`).join(', ')}`">
    <g v-for="(z, i) in ziffern" :key="i">
      <rect :x="10 + i * breite" y="4" :width="breite" height="108" class="dt-feld" /><path :d="`M${10 + i * breite} 38h${breite}`" class="dt-linie" />
      <text :x="10 + (i + 0.5) * breite" y="28" class="dt-name" :class="{ 'dt-name--eng': ziffern.length > 3 }">{{ STELLEN[i] }}</text>
      <text :x="10 + (i + 0.5) * breite" y="92" class="dt-ziffer" :class="{ 'dt-ziffer--neu': neu?.includes(i) }">{{ z }}</text>
    </g>
    <rect v-if="hell !== undefined" :x="10 + hell * breite" y="4" :width="breite" height="108" class="dt-hell" />
    <circle :cx="10 + breite" cy="90" r="6" class="dt-punkt" />
  </svg>
</template>

<style scoped>
.dt { display: block; width: min(100%, 480px); }
.dt-feld { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-chip-rand); stroke-width: 2; }
.dt-linie { stroke: var(--aufg-chip-rand); stroke-width: 2; }
.dt-hell { fill: none; stroke: var(--aufg-bild-gelb); stroke-width: 5; }
.dt-name { fill: var(--aufg-frage-text); font-size: 19px; font-weight: 700; text-anchor: middle; }
.dt-name--eng { font-size: 17px; }
.dt-ziffer { fill: var(--aufg-frage-text); font-size: 46px; font-weight: 700; text-anchor: middle; }
.dt-ziffer--neu { fill: var(--aufg-bild-orange); }
.dt-punkt { fill: var(--aufg-frage-text); }
</style>
