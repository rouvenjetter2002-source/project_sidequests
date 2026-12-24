<script setup lang="ts">
/* Kleiner Knopf mit der Farbe des Fachs: öffnet das Fenster zum Ändern der Farbe. Gleich bei «Sidequests» und «Lernen». */
defineProps<{ fachName: string }>()
</script>

<template>
  <button type="button" class="farb-knopf" :aria-label="`Farbe von ${fachName} ändern`" title="Farbe ändern"><span aria-hidden="true" /></button>
</template>

<style scoped>
.farb-knopf { flex: none; display: grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: var(--stein-radius); background: var(--knopf-kopf-flaeche); box-shadow: var(--knopf-kopf-schatten); cursor: pointer; }
.farb-knopf span { width: 22px; height: 22px; border-radius: 5px; background: var(--k2); }
.farb-knopf:focus-visible { outline: 3px solid var(--farbe-fokus); outline-offset: 4px; }
</style>
