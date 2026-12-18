<script setup lang="ts">
/* Einstiegs-Animation («Vorführung») unter dem Bild: Eine Figur aus dem Bild wird Schritt für Schritt zur Rechnung.
   Startstück, Gruppen, Figurnummer und Term erscheinen nacheinander, jeder Schritt mit einem kurzen Satz.
   Sie ersetzt das frühere Beispiel mit anderen Zahlen: Es sind die Zahlen der Reihe im Bild. */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { RegelVorfuehrung } from '../../api/lernenL1'
import PlaettchenFigur from './PlaettchenFigur.vue'

const props = defineProps<{ v: RegelVorfuehrung }>()
const emit = defineEmits<{ fertig: [] }>()

const ENDE = 5
const schritt = ref(0)
let timer = 0
const insgesamt = computed(() => props.v.s0 + props.v.z * props.v.fig)

const text = computed(() => {
  const { fig, z, s0, term } = props.v
  return [
    `Figur ${fig} aus der Reihe.`,
    `Zuerst das Startstück: ${s0}.`,
    `Dazu ${fig} Gruppen mit je ${z} Plättchen.`,
    `Im Term ${term} steht n für die Figurnummer ${fig}.`,
    `So wird aus ${term} die Rechnung ${z} ⋅ ${fig} + ${s0}.`,
    `Das Ergebnis: ${insgesamt.value} Plättchen.`,
  ][schritt.value]
})
const gruppen = computed(() => (schritt.value >= 2 ? props.v.fig : 0))
const markiert = computed(() => (schritt.value === 1 ? Array.from({ length: props.v.s0 }, (_, i) => i) : []))

function weiter() {
  if (schritt.value >= ENDE) { window.clearInterval(timer); emit('fertig'); return }
  schritt.value += 1
  if (schritt.value >= ENDE) { window.clearInterval(timer); emit('fertig') }
}
onMounted(() => {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { schritt.value = ENDE; emit('fertig'); return }
  timer = window.setInterval(weiter, 1700)
})
onBeforeUnmount(() => window.clearInterval(timer))
</script>

<template>
  <section class="vf" aria-label="Vorführung">
    <div class="vf__figur">
      <PlaettchenFigur :p="{ s: v.s0, k: v.z }" :n="gruppen" :platz-n="v.fig" :markiert="markiert" ein />
    </div>
    <div class="vf__rechnung" aria-hidden="true">
      <span class="vf__term" :class="{ 'vf__term--da': schritt >= 3 }">{{ v.term }}</span>
      <span class="vf__pfeil" :class="{ 'vf__pfeil--da': schritt >= 4 }">→</span>
      <span class="vf__teile" :class="{ 'vf__teile--da': schritt >= 4 }">
        <b class="vf__z">{{ v.z }}</b> ⋅ <b class="vf__n">{{ v.fig }}</b> + <b class="vf__s">{{ v.s0 }}</b>
      </span>
      <span class="vf__gleich" :class="{ 'vf__gleich--da': schritt >= 5 }">= <b>{{ insgesamt }}</b></span>
    </div>
    <p class="vf__satz" aria-live="polite">{{ text }}</p>
  </section>
</template>

<style scoped>
.vf { display: grid; justify-items: center; gap: var(--st-abstand-klein); padding: var(--st-abstand); border-radius: var(--radius-kachel); background: var(--aufg-zweit-flaeche); border: 1px solid var(--aufg-chip-rand); animation: vf-rein 0.4s ease-out; }
.vf__figur { width: min(220px, 60%); min-height: calc(var(--st-bild-hoehe) * 0.8); display: grid; align-items: end; }
.vf__rechnung { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 10px; font-size: 28px; font-weight: 800; min-height: 44px; }
.vf__term, .vf__pfeil, .vf__teile, .vf__gleich { opacity: 0; transform: translateY(6px); transition: opacity 0.5s, transform 0.5s; }
.vf__term--da, .vf__pfeil--da, .vf__teile--da, .vf__gleich--da { opacity: 1; transform: none; }
.vf__term { color: var(--aufg-frage-text); }
.vf__pfeil { color: var(--aufg-text-leise); }
.vf__z { color: var(--aufg-antwort-a-1); }
.vf__n { color: var(--aufg-richtig); }
.vf__s { color: var(--aufg-gold-1); }
.vf__gleich b { color: var(--aufg-frage-text); }
.vf__satz { margin: 0; min-height: 3.1em; text-align: center; font-size: var(--st-text); font-weight: 700; line-height: 1.45; color: var(--aufg-frage-text); }
@keyframes vf-rein { from { opacity: 0; transform: translateY(8px); } }
@media (max-width: 760px) { .vf__rechnung { font-size: 24px; } .vf__satz { font-size: var(--st-text-handy); } }
@media (prefers-reduced-motion: reduce) { .vf, .vf__term, .vf__pfeil, .vf__teile, .vf__gleich { animation: none; transition: none; } }
</style>
