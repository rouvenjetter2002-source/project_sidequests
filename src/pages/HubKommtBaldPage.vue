<script setup lang="ts">
/* Platzhalter für Bereiche des neuen Lehrer-Hubs, die noch gebaut werden */
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <section class="kommt-bald">
    <h1>{{ route.meta.titel }}</h1>
    <p>Dieser Bereich kommt bald.</p>
  </section>
</template>

<style scoped>
.kommt-bald h1 {
  margin: 0 0 var(--abstand-2);
  font-size: var(--text-seite);
}

.kommt-bald p {
  margin: 0;
  color: var(--farbe-text-leise);
}
</style>
