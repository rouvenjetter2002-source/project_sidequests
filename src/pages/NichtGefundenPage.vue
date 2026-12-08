<script setup lang="ts">
import AppIcon from '../icons/AppIcon.vue'
</script>

<template>
  <main class="nicht-gefunden">
    <h1>Seite nicht gefunden</h1>
    <p>Diese Adresse gibt es nicht.</p>
    <RouterLink to="/lehrperson-test" class="link">
      <AppIcon name="pfeil-links" :size="18" />
      Zurück zu «Meine Klassen»
    </RouterLink>
  </main>
</template>

<style scoped>
.nicht-gefunden {
  max-width: var(--breite-inhalt);
  margin: 0 auto;
  padding: var(--abstand-6) var(--abstand-5);
}

.link {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-2);
  min-height: var(--hoehe-bedienelement);
}
</style>
