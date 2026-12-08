<script setup lang="ts">
/* Neuer Lehrer-Hub: wird hier neu gebaut. Der alte Bereich liegt unter /lehrperson-test. */
import AppIcon from '../icons/AppIcon.vue'
</script>

<template>
  <main class="neuer-hub">
    <h1>Neuer Lehrer-Hub</h1>
    <p>Diese Seite ist im Aufbau.</p>
    <RouterLink to="/lehrperson-test" class="link">
      Zum alten Lehrer-Bereich (Test)
      <AppIcon name="pfeil-rechts" :size="18" />
    </RouterLink>
  </main>
</template>

<style scoped>
.neuer-hub {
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
