<script setup lang="ts">
/* Hügel zwischen zwei Zahlen. Die Kugel liegt bei x und rollt mit «lauf» (0 bis 1) zur Zahl «zu». */
import { computed } from 'vue'
import { dez } from '../../api/dezimalSpiel'

const props = defineProps<{ a: number; b: number; x?: number; zu?: number; lauf: number; /** Diese Zahl erscheint mit «lauf» oben auf dem Hügel */ mitte?: boolean }>()
const quer = (f: number) => 60 + f * 360
const hoch = (f: number) => 150 - 92 * ((1 - Math.cos(2 * Math.PI * f)) / 2)
const anteil = (w: number) => (w - props.a) / (props.b - props.a)
const huegel = computed(() => `M10 150H60${Array.from({ length: 41 }, (_, i) => `L${quer(i / 40)} ${hoch(i / 40)}`).join('')}H470V172H10Z`)
const kugel = computed(() => {
  if (props.x === undefined) return null
  const f0 = anteil(props.x), f = f0 + (anteil(props.zu ?? props.x) - f0) * props.lauf * props.lauf, x = quer(f), y = hoch(f)
  /* Die Kugel liegt auf dem Hang auf: Mitte senkrecht zum Hang verschoben */
  const steigung = (hoch(f + 0.005) - hoch(f - 0.005)) / 3.6, n = Math.hypot(steigung, 1)
  return { x: x + (steigung / n) * 15, y: y - 15 / n, dreh: ((f - f0) * 360 * 180) / (Math.PI * 15) }
})
const striche = Array.from({ length: 11 }, (_, i) => ({ x: quer(i / 10), lang: i % 5 ? 8 : 14 }))
</script>

<template>
  <svg viewBox="0 0 480 214" class="dh" role="img" :aria-label="`Hügel zwischen ${dez(a)} und ${dez(b)}${x === undefined ? '' : `, die Kugel liegt bei ${dez(x)}`}`">
    <path :d="huegel" class="dh-huegel" />
    <path v-for="s in striche" :key="s.x" :d="`M${s.x} 172v${s.lang}`" class="dh-strich" />
    <path d="M10 172h460" class="dh-strich" />
    <text x="60" y="210" class="dh-text">{{ dez(a) }}</text><text x="420" y="210" class="dh-text">{{ dez(b) }}</text>
    <g v-if="mitte" :style="{ opacity: lauf }"><path d="M240 58V172" class="dh-mitte" /><text x="240" y="210" class="dh-text dh-text--neu">{{ dez((a + b) / 2) }}</text></g>
    <g v-if="kugel">
      <g :transform="`translate(${kugel.x} ${kugel.y}) rotate(${kugel.dreh})`"><circle r="15" class="dh-kugel" /><path d="M-15 0A15 15 0 0 1 15 0" class="dh-band" /></g>
      <text :x="kugel.x" :y="kugel.y - 22" class="dh-text">{{ dez(x!) }}</text>
    </g>
  </svg>
</template>

<style scoped>
.dh { display: block; width: min(100%, 500px); }
.dh-huegel { fill: var(--aufg-bild-gruen); opacity: 0.55; }
.dh-strich { fill: none; stroke: var(--aufg-frage-text); stroke-width: 2.5; }
.dh-mitte { fill: none; stroke: var(--aufg-bild-gelb); stroke-width: 3; stroke-dasharray: 6 5; }
.dh-text { fill: var(--aufg-frage-text); font-size: 23px; font-weight: 700; text-anchor: middle; }
.dh-text--neu { fill: var(--aufg-bild-gelb); }
.dh-kugel { fill: var(--aufg-bild-orange); }
.dh-band { fill: none; stroke: var(--aufg-frage-text); stroke-width: 3; }
</style>
