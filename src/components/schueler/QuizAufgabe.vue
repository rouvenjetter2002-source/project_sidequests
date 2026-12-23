<script setup lang="ts">
/* Live-Quiz: eine echte Aufgabe von Sidequests in ihrer eigenen Ansicht.
   Bei den Kindern zum Lösen, an der Tafel («gross») nur zum Anschauen und so gross, wie der Platz reicht. */
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref } from 'vue'
import type { QuizAbgabe, QuizAnsicht } from '../../api/quizAufgaben'

const AufgabenSeite = defineAsyncComponent(() => import('../../pages/SchuelerAufgabePage.vue'))
defineProps<{ quiz: QuizAnsicht; gross?: boolean }>()
const emit = defineEmits<{ abgabe: [abgabe: QuizAbgabe] }>()

const seite = ref<{ quizZeitUm: () => void } | null>(null)
defineExpose({ zeitUm: () => seite.value?.quizZeitUm() })

/* Tafel: Die Aufgabe wird in dieser Breite gezeichnet und dann vergrössert */
const BREITE = 1040
const aussen = ref<HTMLElement | null>(null)
const innen = ref<HTMLElement | null>(null)
const platz = ref({ breite: BREITE, hoehe: 500 })
const inhalt = ref(400)
const mass = computed(() => Math.max(0.5, Math.min(platz.value.breite / BREITE, platz.value.hoehe / Math.max(1, inhalt.value), 1.9)))
let beobachter: ResizeObserver | null = null
/** Was neben der Aufgabe noch auf der Tafel steht (Zeit, Namen, Knöpfe), zählt ab. Mindestens 45% der Höhe bleiben der Aufgabe. */
const messen = () => {
  const a = aussen.value, i = innen.value
  if (!a || !i) return
  inhalt.value = i.offsetHeight
  const tafel = a.closest<HTMLElement>('[data-tafel]'), seite = a.closest<HTMLElement>('[data-tafel-inhalt]')
  const letztes = seite?.lastElementChild as HTMLElement | null | undefined
  let hoehe = window.innerHeight * 0.6
  if (tafel && seite && letztes) hoehe = tafel.clientHeight - parseFloat(getComputedStyle(tafel).paddingBottom) - (seite.offsetTop + letztes.offsetTop + letztes.offsetHeight - a.offsetHeight)
  platz.value = { breite: a.clientWidth, hoehe: Math.max(hoehe, window.innerHeight * 0.45) }
}
onMounted(() => {
  if (!innen.value || !aussen.value) return
  beobachter = new ResizeObserver(messen)
  beobachter.observe(innen.value)
  beobachter.observe(aussen.value)
  const umfeld = aussen.value.closest('[data-tafel-inhalt]')
  if (umfeld) for (const k of umfeld.children) beobachter.observe(k)
  window.addEventListener('resize', messen)
  messen()
})
onBeforeUnmount(() => { beobachter?.disconnect(); window.removeEventListener('resize', messen) })
</script>

<template>
  <div v-if="gross" ref="aussen" class="gross" :style="{ height: `${inhalt * mass}px` }">
    <div ref="innen" class="gross__innen" :style="{ width: `${BREITE}px`, transform: `translateX(-50%) scale(${mass})` }">
      <AufgabenSeite :quiz="quiz" />
    </div>
  </div>
  <AufgabenSeite v-else ref="seite" :quiz="quiz" @abgabe="emit('abgabe', $event)" />
</template>

<style scoped>
.gross { position: relative; width: 100%; }
.gross__innen { position: absolute; top: 0; left: 50%; transform-origin: top center; }
</style>
