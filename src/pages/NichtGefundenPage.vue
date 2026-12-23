<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { aktuellesKind } from '../api'
import AppIcon from '../icons/AppIcon.vue'

/* Kinder kommen zurück auf ihre Startseite, Lehrpersonen zu ihren Klassen */
const fuerKind = ref(useRoute().path.startsWith('/schueler'))
onMounted(async () => {
  if (!fuerKind.value) fuerKind.value = (await aktuellesKind().catch(() => null)) !== null
})
</script>

<template>
  <main class="nicht-gefunden">
    <h1>Seite nicht gefunden</h1>
    <p>Diese Adresse gibt es nicht.</p>
    <RouterLink :to="fuerKind ? '/schueler' : '/lehrperson'" class="link">
      <AppIcon name="pfeil-links" :size="18" />
      {{ fuerKind ? 'Zurück zur Startseite' : 'Zurück zu «Meine Klassen»' }}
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
