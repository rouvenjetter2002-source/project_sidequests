<script setup lang="ts">
/* Schachteln, die mit «n» beschriftet sind. Optional: ein Schild darunter («n = 4») und Stifte, die in die offene Schachtel fallen.
   Die Stifte erscheinen nacheinander (Verzögerung), reihum von Schachtel zu Schachtel. Danach bewegt sich nichts mehr. */
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  anzahl: number
  /** Text unter jeder Schachtel, zum Beispiel «n = 4» */
  schild?: string
  /** Stifte pro Schachtel (nur sichtbar, wenn die Schachtel offen ist) */
  stifte?: number
  offen?: boolean
  /** Lose Stifte oberhalb der Schachteln (zum Beispiel alle Stifte zusammen) */
  lose?: number
  /** Ohne Bewegung (für die Aufgabe selbst) */
  still?: boolean
}>(), { stifte: 0, offen: false, lose: 0, still: false })

const K = computed(() => Math.max(1, Math.min(props.anzahl, 6)))
const B = 130
const breite = computed(() => K.value * B)
const cx = (i: number) => i * B + B / 2
const S = 9.2
const PRO_REIHE = 15
const reihen = computed(() => (props.lose > 0 ? Math.ceil(props.lose / PRO_REIHE) : 0))
const band = computed(() => reihen.value * 52 + (reihen.value ? 14 : 0))
const weite = computed(() => Math.max(breite.value, props.lose > 0 ? Math.min(props.lose, PRO_REIHE) * 16 + 20 : 0))
const versatz = computed(() => (weite.value - breite.value) / 2)
const losePos = computed(() => Array.from({ length: props.lose }, (_, i) => {
  const r = Math.floor(i / PRO_REIHE)
  const inReihe = Math.min(PRO_REIHE, props.lose - r * PRO_REIHE)
  return { key: i, x: weite.value / 2 + ((i % PRO_REIHE) - (inReihe - 1) / 2) * 16, y: r * 52 - 4 }
}))
/** Alle Stifte: Schachtel b, Stift j, Platz und Wartezeit (reihum, damit man das Verteilen sieht) */
const liste = computed(() => {
  const l: { key: string; x: number; wait: number }[] = []
  for (let j = 0; j < props.stifte; j++) for (let b = 0; b < K.value; b++) {
    l.push({ key: `${b}-${j}`, x: cx(b) + (j - (props.stifte - 1) / 2) * S, wait: (j * K.value + b) * 0.11 })
  }
  return l
})
</script>

<template>
  <svg class="sb" :class="{ 'sb--still': still }" :viewBox="`0 0 ${weite} ${182 + band}`" role="img" :aria-label="`${K} Schachtel${K > 1 ? 'n' : ''} mit je n Stiften`">
    <g v-for="l in losePos" :key="`l${l.key}`" :transform="`translate(${l.x} ${l.y - 53 * 0.8}) scale(0.8)`">
      <rect x="-3" y="62" width="6" height="48" rx="1.5" class="sb__holz" />
      <polygon points="-3,62 3,62 0,53" class="sb__spitze" />
    </g>
    <g :transform="`translate(${versatz} ${band})`">
    <template v-if="offen">
      <g v-for="s in liste" :key="s.key" class="sb__stift" :style="{ transform: `translateX(${s.x}px)` }">
        <g class="sb__stift-in" :style="{ animationDelay: `${s.wait}s` }">
          <rect x="-3" y="62" width="6" height="48" rx="1.5" class="sb__holz" />
          <polygon points="-3,62 3,62 0,53" class="sb__spitze" />
        </g>
      </g>
    </template>
    <g v-for="i in K" :key="`k${i}`">
      <g class="sb__deckel" :class="{ 'sb__deckel--offen': offen }" :style="{ transformOrigin: `${cx(i - 1)}px 90px` }">
        <rect :x="cx(i - 1) - 46" y="70" width="92" height="22" rx="6" class="sb__rand" />
      </g>
      <rect :x="cx(i - 1) - 40" y="92" width="80" height="62" rx="8" class="sb__box" />
      <text :x="cx(i - 1)" y="135" text-anchor="middle" class="sb__n">n</text>
      <text v-if="schild" :x="cx(i - 1)" y="178" text-anchor="middle" class="sb__schild">{{ schild }}</text>
    </g>
    </g>
  </svg>
</template>

<style scoped>
.sb { display: block; width: 100%; max-width: 560px; max-height: 260px; height: auto; margin: 0 auto; overflow: visible; }
.sb__rand, .sb__box { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-gold-rand); stroke-width: 3; }
.sb__n { fill: var(--aufg-gold-text); font-size: 38px; font-weight: 800; font-style: italic; }
.sb__schild { fill: var(--aufg-frage-text); font-size: 24px; font-weight: 800; }
.sb__deckel { transition: transform 0.55s ease-in-out; }
.sb__deckel--offen { transform: translate(52px, -30px) rotate(24deg); }
.sb__stift { transition: transform 0.4s ease-out; }
.sb__stift-in { animation: stift-fall 0.45s ease-out both; }
.sb__holz { fill: var(--aufg-antwort-a-1); stroke: var(--aufg-antwort-a-kante); stroke-width: 1.5; }
.sb__spitze { fill: var(--aufg-gold-text); }
@keyframes stift-fall { from { opacity: 0; transform: translateY(-46px); } to { opacity: 1; transform: none; } }
.sb--still .sb__deckel, .sb--still .sb__stift { transition: none; }
.sb--still .sb__stift-in { animation: none; }
@media (prefers-reduced-motion: reduce) { .sb__deckel, .sb__stift { transition: none; } .sb__stift-in { animation: none; } }
</style>
