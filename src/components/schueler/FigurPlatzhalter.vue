<script setup lang="ts">
/* Das graue Platzhalter-Bild: Kopf und Schultern. Steht anstelle einer Figur, solange keine ausgerüstet ist. */
</script>

<template>
  <svg class="platzhalter" viewBox="0 0 720 720" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Noch keine Figur ausgewählt">
    <rect width="720" height="720" class="flaeche" />
    <ellipse cx="361" cy="297" rx="141" ry="152" class="figur" />
    <path d="M78 653C78 520 200 458 361 458C522 458 642 520 642 653Z" class="figur" />
  </svg>
</template>

<style scoped>
.platzhalter { display: block; width: 100%; height: 100%; }
.flaeche { fill: var(--platzhalter-flaeche); }
.figur { fill: var(--platzhalter-figur); }
</style>
