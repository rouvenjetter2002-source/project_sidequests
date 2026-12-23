<script setup lang="ts">
/* Mitteilungen, Termine und Umfragen der Lehrperson. Prüfungen haben ihren eigenen Streifen (PruefungStreifen). */
import type { Nachrichten } from '../../composables/nachrichten'
import AktuellesListe from './AktuellesListe.vue'

defineProps<{ n: Nachrichten; sperrText?: string }>()
const emit = defineEmits<{ umschalten: [] }>()
</script>

<template>
  <section v-if="n.andere.length || n.fehlt || n.zuViele" class="nachrichten" aria-label="Nachrichten">
    <AktuellesListe
      v-if="n.andere.length" :eintraege="n.andere" :antwort-laeuft="n.antwortLaeuft" :antwort-fehler="n.antwortFehler"
      :sperr-text="sperrText" @antworten="n.antworten"
    />
    <button v-if="n.zuViele" type="button" class="mehr" :aria-expanded="n.alleZeigen" @click="emit('umschalten')">
      {{ n.alleZeigen ? 'Weniger anzeigen' : `Alle ${n.aktuelles.length} Nachrichten anzeigen` }}
    </button>
    <div v-if="n.fehlt" role="alert" class="fehler">
      <span>Nachrichten oder Aufträge konnten nicht geladen werden.</span>
      <button type="button" class="mehr" @click="n.laden()">Nochmals versuchen</button>
    </div>
  </section>
</template>

<style scoped>
@media (min-width: 1060px) {
  .nachrichten :deep(.liste:has(> li:nth-child(2))) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: var(--wahl-abstand);
  }
}

.nachrichten {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.mehr {
  align-self: flex-start;
  min-height: 44px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--farbe-text-leise);
  font-family: inherit;
  font-size: 18px;
  text-decoration: underline;
  cursor: pointer;
}

.fehler {
  display: flex;
  flex-direction: column;
  gap: 4px;
  color: var(--farbe-text-leise);
  font-size: 18px;
}
</style>
