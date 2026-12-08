<script setup lang="ts">
/* Vorschau der Aufgabenseite neben der Auswahl der Sammlung: Der Fortschritt läuft in einer Schleife durch zehn Aufgaben.
   Man sieht so, wie Figur, Hintergrund, Fortschritt und Rundenende mit der gewählten Ausrüstung aussehen. */
import { onBeforeUnmount, onMounted, ref, computed } from 'vue'
import { figurAnimation } from '../../assets/design'
import { konfetti } from '../../composables/konfetti'
import AufgabeBuehne from './AufgabeBuehne.vue'
import FortschrittsLeiste from './FortschrittsLeiste.vue'

const props = defineProps<{ look: { figur: string | null; hintergrund: string | null; fortschritt: 'weg' | 'leiste'; effekt: 'konfetti' | 'keiner' } }>()

const ruhig = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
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

const meldung = ref('')
function rundenendeAnsehen() {
  if (props.look.effekt === 'konfetti') {
    konfetti(90)
    meldung.value = ''
  } else {
    meldung.value = 'Mit «Kein Effekt» passiert am Ende nichts.'
    window.setTimeout(() => (meldung.value = ''), 2500)
  }
}
</script>

<template>
  <section class="vorschau" aria-labelledby="vorschau-titel">
    <div class="vorschau__kopf">
      <h3 id="vorschau-titel">So sieht deine Aufgabenseite aus</h3>
      <button type="button" class="vorschau__link" @click="rundenendeAnsehen">Rundenende ansehen</button>
    </div>
    <AufgabeBuehne v-if="look.fortschritt === 'weg'" :key="durchlauf" :verlauf="verlauf" :stufe="1" :figur="look.figur" :hintergrund="look.hintergrund" :position="position" @angekommen="angekommen" />
    <FortschrittsLeiste v-else :verlauf="verlauf" :stufe="1" :position="position" />
    <p v-if="meldung" class="vorschau__meldung" role="status">{{ meldung }}</p>
  </section>
</template>

<style scoped>
.vorschau { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.vorschau__kopf { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.vorschau h3 { margin: 0; font-size: 18px; font-weight: 700; }
.vorschau__link { border: 0; padding: 0; background: none; font: inherit; font-size: var(--text-alle-kurse); font-weight: 600; color: var(--farbe-text-leise); cursor: pointer; }
.vorschau__link:hover { color: var(--farbe-text-hell); }
.vorschau__link:focus-visible { outline: 2px solid var(--farbe-fokus); outline-offset: 2px; }
.vorschau__meldung { margin: 0; color: var(--farbe-text-leise); font-size: 14px; }
</style>
