<script setup lang="ts">
/* Eine Schranktür (Teil eines SVG, 60 breit und 80 hoch, oben links bei 0). Offen: Die Tür steht links weg, innen ist es hell. */
defineProps<{ offen: boolean }>()
</script>

<template>
  <g :class="{ 'tt-offen': offen }">
    <rect x="12" y="4" width="44" height="72" rx="4" class="tt-innen" />
    <path d="M16 28H52M16 52H52" class="tt-brett" />
    <path :d="offen ? 'M12 4L2 14V72L12 76Z' : 'M12 4H56V76H12Z'" class="tt-tuer" />
    <circle v-if="!offen" cx="48" cy="41" r="3.5" class="tt-griff" />
  </g>
</template>

<style scoped>
.tt-innen { fill: var(--aufg-bild-gelb); stroke: var(--aufg-chip-rand); stroke-width: 2; }
.tt-brett { fill: none; stroke: var(--aufg-antwort-e-kante); stroke-width: 3; }
.tt-tuer { fill: var(--aufg-antwort-a-kante); stroke: var(--aufg-antwort-a-1); stroke-width: 3; stroke-linejoin: round; }
.tt-griff { fill: var(--aufg-frage-text); }
</style>
