<script setup lang="ts">
/* Einfaches Symbol für die Situationen der Erklärung (Getränk, Pizza, Stunde, Eintrittskarte) */
defineProps<{ art: 'becher' | 'pizza' | 'uhr' | 'karte'; hoch?: number }>()
</script>

<template>
  <svg :height="hoch ?? 40" viewBox="0 0 46 44" aria-hidden="true" class="sym-svg">
    <template v-if="art === 'becher'"><path d="M10 5h26l-3 34H13z" class="sym" /><path d="M10 12h26" class="strich" /></template>
    <template v-else-if="art === 'pizza'"><circle cx="23" cy="22" r="18" class="sym" /><circle cx="17" cy="16" r="3" class="punkt-deko" /><circle cx="28" cy="21" r="3" class="punkt-deko" /><circle cx="19" cy="29" r="3" class="punkt-deko" /></template>
    <template v-else-if="art === 'uhr'"><circle cx="23" cy="22" r="18" class="sym" /><path d="M23 11v11l8 5" class="strich" /></template>
    <template v-else><rect x="3" y="7" width="40" height="30" rx="5" class="sym" /><circle cx="3" cy="22" r="5" class="loch" /><circle cx="43" cy="22" r="5" class="loch" /><path d="M16 15v14M23 15v14M30 15v14" class="strich" /></template>
  </svg>
</template>

<style scoped>
.sym-svg { width: auto; flex: none; }
.sym { fill: var(--aufg-gold-1); stroke: var(--aufg-gold-kante); stroke-width: 2.5; stroke-linejoin: round; }
.loch { fill: var(--aufg-zweit-flaeche); }
.strich { stroke: var(--aufg-gold-kante); stroke-width: 2.8; stroke-linecap: round; stroke-linejoin: round; fill: none; }
.punkt-deko { fill: var(--aufg-gold-kante); }
</style>
