<script setup lang="ts">
/* Einfache eigene Zeichnungen der Waren am Marktstand (Lektion «Terme im Alltag»). Nur Formen und Design-Tokens. */
import type { WareArt } from '../../api/lernenL1'
defineProps<{ bild: WareArt }>()
</script>

<template>
  <svg class="wb" viewBox="0 0 48 48" aria-hidden="true">
    <g v-if="bild === 'heft'"><rect class="a r" x="10" y="5" width="29" height="38" rx="4" /><path class="t" d="M14 5h3v38h-3a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4z" /><rect class="h" x="21" y="12" width="13" height="10" rx="2" /><path class="s" d="M24 16h7M24 19h4" /></g>
    <g v-else-if="bild === 'stift'"><path class="o r" d="M31 6l11 11-24 24-11-11z" /><path class="t" d="M38.500 13.500 42 17 18 41l-3.500-3.500z" /><path class="h" d="M7 30l11 11-13 2.500z" /><path class="t" d="M6.200 36.500l5.300 5.500-6.500 1.500z" /><path class="d r" d="M31 6l2-2a3 3 0 0 1 4.200 0l6.800 6.800a3 3 0 0 1 0 4.200l-2 2z" /></g>
    <g v-else-if="bild === 'getraenk'"><path class="s s--hell" d="M26 13l4-9h6" /><path class="d r" d="M13 15h22l-2.6 25a4 4 0 0 1-4 3.500h-8.800a4 4 0 0 1-4-3.500z" /><path class="t" d="M14.200 26h19.600l-1.400 14a4 4 0 0 1-4 3.500h-8.800a4 4 0 0 1-4-3.500z" /><rect class="h r" x="10.500" y="11" width="27" height="5" rx="2.500" /></g>
    <g v-else-if="bild === 'sandwich'"><path class="g r" d="M6 28 22 9.500a3 3 0 0 1 4 0L42 28z" /><path class="b" d="M6 28q3 5 6 1.500 3 4.500 6 0 3 4.500 6 0 3 4.500 6 0 3 4.500 6 0 3 3.500 6-1.500z" /><path class="d" d="M7 32.500h34V36H7z" /><rect class="g r" x="5.500" y="35" width="37" height="6" rx="3" /></g>
    <g v-else-if="bild === 'poster'"><rect class="c r" x="9" y="4" width="30" height="40" rx="3" /><circle class="g" cx="30" cy="14" r="4.500" /><path class="t" d="M9 34l9-12 7 8 5-6 9 11v6a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3z" /></g>
    <g v-else-if="bild === 'ticket'"><path class="g r" d="M7 13h34a3 3 0 0 1 3 3v4a4 4 0 0 0 0 8v4a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-4a4 4 0 0 0 0-8v-4a3 3 0 0 1 3-3z" /><path class="s s--loch" d="M32 15v18" /><path class="s" d="M11 21h14M11 27h9" /></g>
    <g v-else-if="bild === 'pizza'"><path class="g r" d="M7 14q17-9 34 0L25.500 42a1.700 1.700 0 0 1-3 0z" /><path class="o" d="M5.500 14.500Q24 4 42.500 14.500l-2 4Q24 10 7.500 18.500z" /><circle class="d" cx="19" cy="22" r="3.200" /><circle class="d" cx="29" cy="22" r="3.200" /><circle class="d" cx="24" cy="31" r="3.200" /></g>
    <g v-else-if="bild === 'kerze'"><path class="g" d="M24 3c5 5.500 5 11 0 11s-5-5.500 0-11z" /><path class="h" d="M24 8c2 2.500 2 5 0 5s-2-2.500 0-5z" /><path class="s s--hell" d="M24 13v5" /><rect class="c r" x="16" y="18" width="16" height="25" rx="3" /><path class="t" d="M16 26l16-5v6l-16 5zM16 37l16-5v6l-13 4.500h-1a3 3 0 0 1-2-2z" /></g>
    <g v-else><path class="o r" d="M13 27h22l-2.500 14a3 3 0 0 1-3 2.500h-11a3 3 0 0 1-3-2.500z" /><path class="s" d="M19 30l1.500 10M24 30v10M29 30l-1.500 10" /><path class="d r" d="M10 27a6 6 0 0 1 3.500-10.500 10.500 10.500 0 0 1 21 0A6 6 0 0 1 38 27z" /><circle class="g" cx="24" cy="7" r="3" /></g>
  </svg>
</template>

<style scoped>
.wb { display: block; width: 100%; height: 100%; }
.r { stroke: var(--aufg-gold-rand); stroke-width: 1.2; }
.s { fill: none; stroke: var(--aufg-karte); stroke-width: 1.8; stroke-linecap: round; opacity: 0.75; }
.s--hell { stroke: var(--aufg-text-leise); opacity: 1; }
.s--loch { stroke-dasharray: 0.1 3.6; }
.a { fill: var(--aufg-antwort-a-1); } .b { fill: var(--aufg-richtig); } .c { fill: var(--aufg-antwort-c-1); } .d { fill: var(--aufg-antwort-d-1); } .g { fill: var(--aufg-gold-1); } .o { fill: var(--aufg-antwort-b-1); }
.h { fill: var(--farbe-text); opacity: 0.85; }
.t { fill: var(--aufg-karte); opacity: 0.28; }
</style>
