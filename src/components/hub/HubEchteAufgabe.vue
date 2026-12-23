<script setup lang="ts">
/* Eine echte Aufgabe, gezeichnet mit der Aufgabenseite der Schüler. Nur zum Anschauen.
   Ohne «stand» ist sie noch nicht gelöst, mit «stand» steht die Antwort des Schülers oder die Lösung da. */
import { computed, ref, watch } from 'vue'
import { aufgabeMitBildern } from '../../composables/aufgabeBilder'
import { kontrollFrage, type Aufgabe } from '../../api'
import CheckInFrageFeld from '../schueler/CheckInFrageFeld.vue'
import QuizAufgabe from '../schueler/QuizAufgabe.vue'

const props = defineProps<{
  aufgabe: Aufgabe
  stand?: Record<string, unknown>
  /** Auf dem Whiteboard: volle Breite, die Karte wird dort verkleinert */
  karte?: boolean
  /** Handy: in echter Grösse statt verkleinert */
  schmal?: boolean
}>()

const frage = computed(() => kontrollFrage(props))
const fertig = ref<Aufgabe | null>(null)
watch(
  () => props.aufgabe,
  async (a) => {
    const neu = await aufgabeMitBildern(a)
    if (a === props.aufgabe) fertig.value = neu
  },
  { immediate: true },
)
</script>

<template>
  <!-- Die Farben der Kinderseite gelten nur mit data-thema="schueler" -->
  <div class="echt" :class="{ 'echt--karte': karte }" data-thema="schueler" inert>
    <CheckInFrageFeld v-if="frage" :frage="frage" :antwort="String(stand?.antwort ?? '')" :auswertung="!!stand" />
    <QuizAufgabe v-else-if="fertig" :gross="!karte && !schmal" :quiz="{ aufgabe: fertig, modus: stand ? 'loesung' : 'schauen', stand }" />
  </div>
</template>

<style scoped>
.echt {
  padding: var(--abstand-4);
  border-radius: var(--radius-gross);
  background: var(--aufg-karte);
  color: var(--aufg-frage-text);
  font-family: var(--schrift);
}

.echt--karte {
  padding: var(--abstand-6);
}
</style>
