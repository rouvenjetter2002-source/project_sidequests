<script setup lang="ts">
import { bewegungAus } from '../../composables/bewegung'
/* Vorschau der Aufgabenseite im Fenster der Sammlung: Der Fortschritt läuft in einer Schleife durch zehn Aufgaben.
   Man sieht so, wie Figur, Hintergrund, Fortschritt mit der gewählten Ausrüstung aussehen. */
import { onBeforeUnmount, onMounted, ref, computed } from 'vue'
import type { SternEffekt } from '../../api/types'
import { figurAnimation } from '../../assets/design'
import AufgabeBuehne from './AufgabeBuehne.vue'
import FortschrittsLeiste from './FortschrittsLeiste.vue'

const props = defineProps<{ look: { figur: string | null; hintergrund: string | null; fortschritt: 'weg' | 'leiste'; effekt: SternEffekt } }>()

const ruhig = bewegungAus()
const position = ref(ruhig ? 3 : 0)
/** Neuer Durchlauf = die Bühne wird neu aufgebaut, damit die Figur nicht rückwärts zum Start läuft */
const durchlauf = ref(0)
let takt: number | undefined
/** Wie in einer echten Runde: erst die Antwort (der Weg hinter der Figur färbt sich), dann läuft die Figur weiter.
    Die nächste Antwort kommt erst, wenn die Figur angekommen ist. Am Ziel kurz warten, dann von vorn. */
const beantwortet = ref(ruhig ? 3 : 0)
let laeuft = false
function schritt() {
  if (beantwortet.value <= position.value) {
    beantwortet.value = position.value + 1
    plane(500)
  } else if (position.value >= 9) {
    position.value = 0
    beantwortet.value = 0
    durchlauf.value += 1
    plane(700)
  } else {
    position.value += 1
    laeuft = true
    /* Falls die Figur nicht meldet, dass sie angekommen ist (keine Figur, wenig Bewegung), geht es nach einer Weile trotzdem weiter */
    plane(props.look.fortschritt === 'weg' && figurAnimation(props.look.figur) ? 9000 : 1400)
  }
}
function plane(warten: number) {
  window.clearTimeout(takt)
  takt = window.setTimeout(schritt, warten)
}
/** Die Figur ist an der nächsten Station angekommen */
function angekommen() {
  if (!laeuft) return
  laeuft = false
  plane(700)
}
onMounted(() => {
  if (!ruhig) plane(700)
})
onBeforeUnmount(() => window.clearTimeout(takt))
const verlauf = computed<('richtig' | 'falsch' | null)[]>(() => Array.from({ length: 10 }, (_, i) => (i < beantwortet.value ? (i === 2 ? 'falsch' : 'richtig') : null)))

</script>

<template>
  <section class="vorschau" aria-label="Vorschau der Aufgabenseite">
    <AufgabeBuehne v-if="look.fortschritt === 'weg'" :key="durchlauf" :verlauf="verlauf" :stufe="1" :figur="look.figur" :hintergrund="look.hintergrund" :position="position" @angekommen="angekommen" />
    <FortschrittsLeiste v-else :verlauf="verlauf" :stufe="1" :position="position" />
  </section>
</template>

<style scoped>
.vorschau { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
</style>
