<script setup lang="ts">
/* Das graue Platzhalter-Bild: Kopf und Schultern. Steht anstelle einer Figur, solange keine ausgerüstet ist. */
</script>

<template>
  <svg class="platzhalter" viewBox="0 0 720 720" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Noch keine Figur ausgewählt">
    <rect width="720" height="720" class="flaeche" />
    <ellipse cx="361" cy="297" rx="141" ry="152" class="figur" />
    <path d="M60 740C60 540 200 462 361 462C522 462 660 540 660 740Z" class="figur" />
  </svg>
</template>

<style scoped>
.platzhalter { display: block; width: 100%; height: 100%; }
.flaeche { fill: var(--platzhalter-flaeche); }
.figur { fill: var(--platzhalter-figur); }
</style>
