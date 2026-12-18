<script setup lang="ts">
/* Verdeckte Kacheln unter der aktuellen Aufgabe: Man sieht, wie viele Aufgaben noch kommen, aber nicht die Fragen.
   Kommt eine Aufgabe dran, verschwindet ihre verdeckte Kachel, und die echte Kachel klappt auf. */
import { computed } from 'vue'

type Ausgang = 'offen' | 'richtig' | 'loesung'
const props = defineProps<{ schritte: Ausgang[]; vorher?: boolean; nr?: number }>()
/* «nr» ist die Aufgabe, die gerade sichtbar ist. So verschwindet keine Kachel, bevor die echte Aufgabe da ist. */
const jetzt = computed(() => (props.nr !== undefined ? (props.nr >= props.schritte.length ? -1 : props.nr) : props.schritte.findIndex((a) => a === 'offen')))
/* Vor dem Start (Einführung) ist auch die erste Aufgabe noch verdeckt */
const nummern = computed(() => (jetzt.value < 0 ? [] : props.schritte.map((_, i) => i + 1).slice(props.vorher ? jetzt.value : jetzt.value + 1)))
</script>

<template>
  <div v-if="nummern.length" class="st-verdeckt" :aria-label="`Noch ${nummern.length} Aufgaben`" role="img">
    <div v-for="n in nummern" :key="n" class="st-verdeckt__kachel">Aufgabe {{ n }}</div>
  </div>
</template>
