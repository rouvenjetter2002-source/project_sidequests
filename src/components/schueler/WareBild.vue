<script setup lang="ts">
/* Einfache eigene Zeichnungen der Waren am Marktstand (Lektion «Terme im Alltag»). Nur Formen und Design-Tokens. */
import type { StandWare } from '../../api/lernenL1'
defineProps<{ bild: StandWare['bild'] }>()
</script>

<template>
  <svg class="wb" viewBox="0 0 48 48" aria-hidden="true">
    <g v-if="bild === 'heft'"><rect class="a r" x="10" y="6" width="28" height="36" rx="3" /><path class="s" d="M16 6v36M22 16h10M22 22h10" /></g>
    <g v-else-if="bild === 'getraenk'"><path class="b r" d="M13 14h22l-3 28H16z" /><path class="s" d="M11 14h26M26 14l4-10h5M15 24h18" /></g>
    <g v-else-if="bild === 'sandwich'"><path class="d r" d="M5 34L24 10l19 24z" /><path class="c r" d="M5 34h38v5H5z" /><path class="s" d="M15 29h18" /></g>
    <g v-else-if="bild === 'poster'"><rect class="e r" x="9" y="5" width="30" height="38" rx="2" /><circle class="d" cx="24" cy="19" r="6" /><path class="s" d="M15 34h18" /></g>
    <g v-else-if="bild === 'ticket'"><path class="d r" d="M4 15h40v6a4 4 0 0 0 0 7v6H4v-6a4 4 0 0 0 0-7z" /><path class="s" d="M31 17v15M11 22h13M11 28h9" /></g>
    <g v-else-if="bild === 'pizza'"><path class="d r" d="M6 12c12-7 24-7 36 0L24 43z" /><circle class="b" cx="20" cy="19" r="3" /><circle class="b" cx="29" cy="20" r="3" /><circle class="b" cx="24" cy="29" r="3" /></g>
    <g v-else-if="bild === 'kerze'"><rect class="e r" x="17" y="18" width="14" height="25" rx="2" /><path class="s" d="M24 18v-4" /><path class="d" d="M24 4c5 5 4 10 0 10s-5-5 0-10z" /></g>
    <g v-else><path class="b r" d="M9 32a15 15 0 0 1 30 0z" /><rect class="c r" x="6" y="31" width="36" height="8" rx="4" /><circle class="c r" cx="24" cy="14" r="5" /></g>
  </svg>
</template>

<style scoped>
.wb { display: block; width: 100%; height: 100%; }
.r { stroke: var(--farbe-kopf); stroke-width: 1.5; }
.s { fill: none; stroke: var(--farbe-kopf); stroke-width: 2; stroke-linecap: round; }
.a { fill: var(--aufg-antwort-a-1); } .b { fill: var(--aufg-antwort-d-1); } .c { fill: var(--aufg-richtig); } .d { fill: var(--aufg-gold-1); } .e { fill: var(--aufg-antwort-c-1); }
</style>
