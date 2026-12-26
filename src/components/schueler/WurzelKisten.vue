<script setup lang="ts">
/* n Behälter (Kisten, Häuser, Bäume), in jedem liegen n Dinge. Sie gehen beim Antippen oder Drüberwischen auf. */
import { computed, ref } from 'vue'

const props = defineProps<{ n: number; ding: string; /** So viele Behälter sind offen (sonst öffnet sie das Kind) */ offen?: number; greifbar?: boolean }>()
const B = 72, H = 76, L = 12
const angetippt = ref<number[]>([])
const auf = (i: number) => (props.offen !== undefined ? i < props.offen : angetippt.value.includes(i))
const spalten = computed(() => (props.n <= 5 ? props.n : Math.ceil(props.n / 2)))
const breite = computed(() => 5 * (B + L) - L), hoehe = computed(() => (props.n > 5 ? 2 : 1) * (H + L) + 4)
const platz = (i: number) => {
  const reihe = Math.floor(i / spalten.value), inReihe = Math.min(spalten.value, props.n - reihe * spalten.value)
  return { x: (breite.value - inReihe * (B + L) + L) / 2 + (i % spalten.value) * (B + L), y: 8 + reihe * (H + L) }
}
/** Dinge im Behälter: höchstens 5 in einer Reihe */
const dinge = computed(() => { const s = props.n <= 4 ? 2 : props.n <= 6 ? 3 : 5, r = Math.ceil(props.n / s), m = Math.min(15, 60 / s); return Array.from({ length: props.n }, (_, i) => { const reihe = Math.floor(i / s), da = Math.min(s, props.n - reihe * s); return { x: B / 2 + (i % s - (da - 1) / 2) * m, y: 46 + (reihe - (r - 1) / 2) * m, r: m * 0.36 } }) })
let wischt = false, wischAuf = true
function triff(e: PointerEvent, start = false) {
  const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-kiste]')
  if (!el) return
  const i = Number(el.getAttribute('data-kiste')), da = angetippt.value.includes(i)
  if (start) wischAuf = !da
  if (da !== wischAuf) angetippt.value = wischAuf ? [...angetippt.value, i] : angetippt.value.filter((x) => x !== i)
}
function runter(e: PointerEvent) { if (props.greifbar) { wischt = true; triff(e, true) } }
</script>

<template>
  <svg :viewBox="`0 0 ${breite} ${hoehe}`" class="wki" :class="{ 'wki--greif': greifbar }" role="img" :aria-label="`${n}-mal ${ding}`" @pointerdown="runter" @pointermove="(e) => wischt && triff(e)" @pointerup="wischt = false" @pointercancel="wischt = false" @pointerleave="wischt = false">
    <g v-for="(_, i) in n" :key="i" :data-kiste="i" :class="{ 'wki-auf': auf(i) }" :transform="`translate(${platz(i).x} ${platz(i).y})`">
      <rect :width="B" :height="H" class="wki-treffer" />
      <template v-if="ding === 'Baum'"><rect x="31" y="58" width="10" height="18" class="wki-stamm" /><circle cx="36" cy="38" r="35" class="wki-krone" /></template>
      <template v-else-if="ding === 'Haus'"><rect x="4" y="22" width="64" height="54" class="wki-wand" /><path d="M0 24L36 0L72 24Z" class="wki-dach" /></template>
      <template v-else><rect x="3" y="18" width="66" height="58" rx="4" class="wki-wand" /></template>
      <g class="wki-dinge"><template v-for="(d, j) in dinge" :key="j">
        <rect v-if="ding === 'Haus'" :x="d.x - d.r" :y="d.y + 3 - d.r" :width="2 * d.r" :height="2 * d.r" rx="1" class="wki-ding" /><circle v-else :cx="d.x" :cy="ding === 'Baum' ? d.y - 8 : d.y + 1" :r="d.r" class="wki-ding" />
      </template></g>
      <rect v-if="ding !== 'Baum' && ding !== 'Haus'" x="0" y="10" width="72" height="13" rx="3" class="wki-deckel" />
    </g>
  </svg>
</template>

<style scoped>
.wki { display: block; width: min(100%, 440px); }
.wki--greif { cursor: pointer; touch-action: none; user-select: none; }
.wki-treffer { fill: transparent; }
.wki-wand, .wki-krone { fill: var(--aufg-bild-blau); transition: fill-opacity 0.4s; }
.wki-krone { fill: var(--aufg-richtig); }
.wki-auf .wki-wand, .wki-auf .wki-krone { fill-opacity: 0.28; }
.wki-dach, .wki-deckel, .wki-stamm { fill: var(--aufg-bild-orange); }
.wki-deckel { transform-box: fill-box; transform-origin: left bottom; transition: transform 0.4s ease-in-out; }
.wki-auf .wki-deckel { transform: rotate(-14deg); }
.wki-dinge { opacity: 0; transform: scale(0.4); transform-origin: 36px 46px; transition: transform 0.4s ease-out, opacity 0.3s; }
.wki-auf .wki-dinge { opacity: 1; transform: none; }
.wki-ding { fill: var(--aufg-bild-gelb); }
@media (prefers-reduced-motion: reduce) { .wki * { transition: none; } }
</style>
