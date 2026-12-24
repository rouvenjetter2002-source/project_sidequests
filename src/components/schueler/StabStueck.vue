<script setup lang="ts">
/* Ein Stab der Länge a (türkis) oder b (orange) */
defineProps<{ sorte: 'a' | 'b'; weg?: boolean }>()
</script>

<template>
  <span class="ss" :class="[`ss--${sorte}`, { 'ss--weg': weg }]">{{ sorte }}</span>
</template>

<style scoped>
.ss { --f: var(--aufg-antwort-a-1); box-sizing: border-box; display: grid; place-items: center; width: 100%; height: var(--stab-hoehe, 44px); border: 2px solid color-mix(in srgb, var(--f) 70%, var(--aufg-karte)); border-radius: 7px; background: var(--f); color: var(--stab-text); font-size: var(--stab-schrift, 22px); line-height: 1; font-weight: 800; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.ss--b { --f: var(--aufg-antwort-b-1); }
@media print { .ss--a:not(.ss--weg) { --stab-text: var(--farbe-text); } }
.ss--weg { border: 2px dashed var(--aufg-falsch); background: none; color: var(--aufg-falsch); }
</style>
