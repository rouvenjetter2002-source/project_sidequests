<script setup lang="ts">
/* Der Spielername. «glas-eis» ist ein Namensstil aus mehreren Schichten (Schatten, Glaskörper, Lichtreflex, Kante);
   alle anderen Stile sind normale Schrift (Farbe und Schatten kommen vom Aufrufer). */
defineProps<{ text: string; stil: string }>()
</script>

<template>
  <span v-if="stil === 'glas-eis'" class="sname sname--glas-eis" role="img" :aria-label="text">
    <span class="sname__mass" aria-hidden="true">{{ text }}</span>
    <span class="sname__l sname__schatten" aria-hidden="true">{{ text }}</span>
    <span class="sname__l sname__koerper" aria-hidden="true">{{ text }}</span>
    <span class="sname__l sname__unten" aria-hidden="true">{{ text }}</span>
    <span class="sname__l sname__reflex" aria-hidden="true">{{ text }}</span>
    <span class="sname__l sname__streifen" aria-hidden="true">{{ text }}</span>
    <span class="sname__l sname__kante" aria-hidden="true">{{ text }}</span>
  </span>
  <span v-else>{{ text }}</span>
</template>
