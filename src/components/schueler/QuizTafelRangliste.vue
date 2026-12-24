<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { QuizTeilnehmer } from '../../api'
import QuizKindKachel from './QuizKindKachel.vue'

/* Die Rangliste an der Tafel nach einer Frage: erst die alte Reihenfolge, dann rutschen die Kinder an ihren neuen Platz und die Punkte zählen hoch. */
const props = defineProps<{
  /** Alle Kinder mit neuem Stand, nach Punkten geordnet; platz = Platz nach den neuen Punkten */
  liste: (QuizTeilnehmer & { platz: number })[]
  /** Punkte vor dieser Frage (Kind-Nummer → Punkte); leer = keine Bewegung zeigen */
  vorher: Record<string, number>
  maximal?: number
}>()

const MAX = props.maximal ?? 10
/* Ab sechs Kindern in zwei Spalten: links die vorderen Plätze, rechts die nächsten. So passt alles ohne Schieben auf die Tafel. */
const zeilen = computed(() => (neu.value.length > 5 ? Math.ceil(neu.value.length / 2) : neu.value.length))
const hoehe = computed(() => (zeilen.value > 4 ? '7.4rem' : '8.6rem'))
const neu = computed(() => props.liste.slice(0, MAX))
const hatVorher = computed(() => Object.keys(props.vorher).length > 0)
const alt = computed(() =>
  [...neu.value].sort((a, b) => (props.vorher[b.id] ?? 0) - (props.vorher[a.id] ?? 0) || a.name.localeCompare(b.name, 'de-CH')),
)
const neuSortiert = ref(!hatVorher.value)
const reihenfolge = computed(() => (neuSortiert.value ? neu.value : alt.value))
/* Platz nach den Punkten, die gerade angezeigt werden */
const platzVon = (t: QuizTeilnehmer & { platz: number }) => (neuSortiert.value ? t.platz : 1 + alt.value.filter((x) => (props.vorher[x.id] ?? 0) > (props.vorher[t.id] ?? 0)).length)
const fortschritt = ref(hatVorher.value ? 0 : 1)
let raf = 0
let timer: ReturnType<typeof setTimeout> | null = null
onMounted(() => {
  if (!hatVorher.value) return
  timer = setTimeout(() => {
    neuSortiert.value = true
    const start = performance.now()
    const schritt = (t: number) => {
      fortschritt.value = Math.min(1, (t - start) / 1200)
      if (fortschritt.value < 1) raf = requestAnimationFrame(schritt)
    }
    raf = requestAnimationFrame(schritt)
  }, 1400)
})
onBeforeUnmount(() => { if (timer) clearTimeout(timer); cancelAnimationFrame(raf) })
const punkteAnzeige = (t: QuizTeilnehmer) => {
  const v = props.vorher[t.id] ?? t.punkte
  return Math.round(v + (t.punkte - v) * fortschritt.value)
}
/* Wie viele Plätze ist das Kind durch diese Frage nach oben gerutscht? (erst wenn die neue Reihenfolge gezeigt wird) */
const aufstieg = (t: QuizTeilnehmer) => {
  if (!hatVorher.value || !neuSortiert.value) return 0
  const platzAlt = 1 + alt.value.filter((x) => (props.vorher[x.id] ?? 0) > (props.vorher[t.id] ?? 0)).length
  const platzNeu = 1 + neu.value.filter((x) => x.punkte > t.punkte).length
  return Math.max(0, platzAlt - platzNeu)
}
const delta = (t: QuizTeilnehmer) => (hatVorher.value && neuSortiert.value ? Math.max(0, t.punkte - (props.vorher[t.id] ?? t.punkte)) : 0)
</script>

<template>
  <section class="rl" data-thema="schueler" aria-label="Rangliste">
    <h2>Rangliste</h2>
    <TransitionGroup tag="ol" name="rl" class="rl__liste" :class="{ 'rl__liste--zwei': neu.length > 5 }" :style="{ '--zeilen': zeilen }">
      <QuizKindKachel
        v-for="t in reihenfolge"
        :key="t.id"
        :name="t.name"
        :ausruestung="t.ausruestung"
        :stand="t.stand"
        :platz="platzVon(t)"
        :punkte="punkteAnzeige(t)"
        :delta="delta(t)"
        :aufstieg="aufstieg(t)"
        :hoehe="hoehe"
      />
    </TransitionGroup>
    <p v-if="liste.length > MAX" class="rl__mehr">und {{ liste.length - MAX }} weitere</p>
  </section>
</template>

<style scoped>
.rl { display: flex; flex-direction: column; gap: 1rem; }
.rl h2 { margin: 0; font-size: 2.4rem; color: var(--farbe-text, #fff); }
.rl__liste { display: flex; flex-direction: column; gap: 0.9rem; margin: 0; padding: 0; list-style: none; }
@media (min-width: 1000px) { .rl__liste--zwei { display: grid; grid-auto-flow: column; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: repeat(var(--zeilen), auto); gap: 1rem 1.4rem; } }
.rl-move { transition: transform 0.9s cubic-bezier(0.3, 0.9, 0.3, 1); }
.rl__mehr { margin: 0; font-size: 1.3rem; opacity: 0.7; }
</style>
