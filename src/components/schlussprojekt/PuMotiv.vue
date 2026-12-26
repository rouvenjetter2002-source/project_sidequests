<script setup lang="ts">
/* Grosses, blasses Zeichen im Hintergrund von Kacheln und Titeln */
defineProps<{ seite: string }>()
</script>

<template>
  <svg aria-hidden="true" viewBox="0 0 120 120" fill="currentColor">
    <g v-if="seite === 'arbeitsjournal'" transform="rotate(8 60 60)"><path fill-rule="evenodd" d="M24 8h74a8 8 0 0 1 8 8v90a8 8 0 0 1-8 8H24zM42 34v8h48v-8zM42 54v8h48v-8zM42 74v8h30v-8z" /><rect x="12" y="8" width="8" height="106" rx="3" /></g>
    <path v-else-if="seite === 'lehrausgang'" fill-rule="evenodd" d="M60 8 L114 56 H102 V112 H18 V56 H6 Z M50 72 V112 H70 V72 Z" />
    <g v-else-if="seite === 'abrechnung'" transform="rotate(8 60 60)"><path fill-rule="evenodd" d="M24 6h72v106l-12-9-12 9-12-9-12 9-12-9-12 9zM38 26v8h44v-8zM38 46v8h44v-8zM38 68v10h24v-10z" /></g>
    <g v-else transform="rotate(38 60 60)"><rect x="48" y="0" width="24" height="12" rx="4" /><rect x="48" y="16" width="24" height="72" /><path d="M48 92h24l-12 26z" /></g>
  </svg>
</template>
