<script setup lang="ts">
/* Schachteln, die mit «n» beschriftet sind, mit bunten Stiften. Optional: ein Schild darunter («n = 4»),
   lose Stifte oberhalb (zum Beispiel alle Stifte zusammen) und Stifte, die nacheinander in die offene Schachtel fallen.
   Die Stifte fallen reihum von Schachtel zu Schachtel. Danach bewegt sich nichts mehr. */
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  anzahl: number
  /** Text unter jeder Schachtel, zum Beispiel «n = 4» */
  schild?: string
  /** Stifte pro Schachtel (nur sichtbar, wenn die Schachtel offen ist) */
  stifte?: number
  offen?: boolean
  /** Lose Stifte oberhalb der Schachteln */
  lose?: number
  /** Ohne Bewegung (für die Aufgabe selbst) */
  still?: boolean
  /** Kleinere Darstellung (in der Erklärung) */
  klein?: boolean
}>(), { stifte: 0, offen: false, lose: 0, still: false, klein: false })

const K = computed(() => Math.max(1, Math.min(props.anzahl, 6)))
const B = 200
const S = 14
const PRO_REIHE = 12
const reihen = computed(() => (props.lose > 0 ? Math.ceil(props.lose / PRO_REIHE) : 0))
const band = computed(() => reihen.value * 112 + (reihen.value ? 20 : 0))
const breite = computed(() => Math.max(K.value * B, props.lose > 0 ? Math.min(props.lose, PRO_REIHE) * 26 + 30 : 0))
const cx = (i: number) => (breite.value - K.value * B) / 2 + i * B + B / 2
const hoehe = computed(() => 292 + band.value)
const farben = ['a', 'b', 'c', 'd', 'e']

const liste = computed(() => {
  const l: { key: string; x: number; wait: number; farbe: string }[] = []
  for (let j = 0; j < props.stifte; j++) for (let b = 0; b < K.value; b++) {
    l.push({ key: `${b}-${j}`, x: cx(b) + (j - (props.stifte - 1) / 2) * S, wait: (j * K.value + b) * 0.11, farbe: farben[j % farben.length] })
  }
  return l
})
const losePos = computed(() => Array.from({ length: props.lose }, (_, i) => {
  const r = Math.floor(i / PRO_REIHE)
  const inReihe = Math.min(PRO_REIHE, props.lose - r * PRO_REIHE)
  return { key: i, x: breite.value / 2 + ((i % PRO_REIHE) - (inReihe - 1) / 2) * 26, y: r * 112, farbe: farben[i % farben.length] }
}))
</script>

<template>
  <svg class="sb" :class="{ 'sb--still': still, 'sb--klein': klein }" :style="{ '--k': Math.min(K, 4) }" :viewBox="`0 0 ${breite} ${hoehe}`" role="img" :aria-label="`${K} Schachtel${K > 1 ? 'n' : ''} mit je n Stiften`">
    <g v-for="l in losePos" :key="`l${l.key}`" :transform="`translate(${l.x} ${l.y})`">
      <rect x="-8" y="26" width="16" height="74" rx="2" :class="`sb__holz sb__holz--${l.farbe}`" />
      <polygon points="-8,26 8,26 0,4" class="sb__spitze" />
      <polygon points="-3,13 3,13 0,4" class="sb__mine" />
    </g>
    <defs><clipPath id="sb-oberhalb"><rect x="-1000" y="-1000" width="4000" height="1146" /></clipPath></defs>
    <g :transform="`translate(0 ${band})`">
      <g v-if="offen" clip-path="url(#sb-oberhalb)">
        <g v-for="s in liste" :key="s.key" class="sb__stift" :style="{ transform: `translateX(${s.x}px)` }">
          <g class="sb__stift-in" :style="{ animationDelay: `${s.wait}s` }">
            <rect x="-6" y="82" width="12" height="126" rx="2" :class="`sb__holz sb__holz--${s.farbe}`" />
            <polygon points="-6,82 6,82 0,60" class="sb__spitze" />
            <polygon points="-2.5,70 2.5,70 0,60" class="sb__mine" />
          </g>
        </g>
      </g>
      <g v-for="i in K" :key="`k${i}`">
        <g v-if="!(offen && still)" class="sb__deckel" :class="{ 'sb__deckel--offen': offen }" :style="{ transformOrigin: `${cx(i - 1)}px 150px` }">
          <rect :x="cx(i - 1) - 78" y="112" width="156" height="34" rx="9" class="sb__rand" />
        </g>
        <rect :x="cx(i - 1) - 70" y="146" width="140" height="110" rx="12" class="sb__box" />
        <text :x="cx(i - 1)" y="216" text-anchor="middle" class="sb__n">n</text>
        <text v-if="schild" :x="cx(i - 1)" y="288" text-anchor="middle" class="sb__schild">{{ schild }}</text>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.sb { display: block; width: 100%; max-width: calc(var(--k, 1) * 230px); max-height: 280px; height: auto; margin: 0 auto; overflow: visible; }
.sb__rand { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-gold-rand); stroke-width: 4; }
.sb__box { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-gold-rand); stroke-width: 4; }
.sb__n { fill: var(--aufg-gold-text); font-size: 78px; font-weight: 800; font-style: italic; }
.sb__schild { fill: var(--aufg-frage-text); font-size: 38px; font-weight: 800; }
.sb__deckel { transition: transform 0.55s ease-in-out; }
.sb__deckel--offen { transform: translate(70px, -44px) rotate(24deg); }
.sb__stift { transition: transform 0.4s ease-out; }
.sb__stift-in { animation: stift-fall 0.45s ease-out both; }
.sb__holz { stroke: rgba(0, 0, 0, 0.35); stroke-width: 1.5; }
.sb__holz--a { fill: var(--aufg-antwort-a-1); }
.sb__holz--b { fill: var(--aufg-antwort-b-1); }
.sb__holz--c { fill: var(--aufg-antwort-c-1); }
.sb__holz--d { fill: var(--aufg-antwort-d-1); }
.sb__holz--e { fill: var(--aufg-antwort-e-1); }
.sb__spitze { fill: #f2d6a8; }
.sb__mine { fill: #3a3a45; }
.sb--klein { max-height: 250px; }
.sb--still .sb__deckel, .sb--still .sb__stift { transition: none; }
.sb--still .sb__stift-in { animation: none; }
@keyframes stift-fall { from { opacity: 0; transform: translateY(-70px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .sb__deckel, .sb__stift { transition: none; } .sb__stift-in { animation: none; } }
</style>
