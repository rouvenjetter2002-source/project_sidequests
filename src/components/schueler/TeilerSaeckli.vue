<script setup lang="ts">
/* Mandarinen, Nüsse und so weiter liegen als Haufen oben und wandern in die Säckli. «frei»: Das Kind verteilt selbst, mit + bekommt jedes Säckli eines dazu. */
import { computed, ref } from 'vue'

const props = defineProps<{ namen: string[]; mengen: number[]; k: number; /** Alles ist verteilt */ voll?: boolean; frei?: boolean }>()
const B = 360, FARBE: Record<string, string> = { Mandarinen: 'orange', Nüsse: 'blau', Guetzli: 'gelb', Schöggeli: 'violett', Lebkuchen: 'rosa' }
const selbst = ref(props.mengen.map(() => 0))
const gelegt = computed(() => props.mengen.map((n, i) => (props.voll ? n / props.k : selbst.value[i])))
const rest = computed(() => props.mengen.map((n, i) => n - gelegt.value[i] * props.k))
const aendere = (i: number, um: number) => { selbst.value = selbst.value.map((x, j) => (j === i ? x + um : x)) }
/** Alle Masse hängen nur von der Aufgabe ab, darum springt nichts */
const mass = computed(() => {
  const breit = B / props.k, sack = Math.min(150, breit - 8), proReihe = sack >= 112 ? 10 : 5, haufen = props.mengen.length > 2 ? 11 : 13, ding = Math.min(12, (sack - 8) / (proReihe + 0.4))
  const zeilen = props.mengen.map((n) => Math.ceil(n / props.k / proReihe)), oben = 30 + Math.ceil(Math.max(...props.mengen) / 10) * haufen + 26
  return { breit, sack, proReihe, haufen, ding, zeilen, oben, tief: zeilen.reduce((a, b) => a + b, 0) * ding + props.mengen.length * 4 + 10 }
})
const platz = (i: number, proReihe: number, d: number) => ({ x: ((i % proReihe) + (i % proReihe > 4 ? 0.4 : 0) + 0.5) * d, y: (Math.floor(i / proReihe) + 0.5) * d })
const dinge = computed(() => props.mengen.flatMap((n, m) => Array.from({ length: n }, (_, i) => {
  const { breit, sack, proReihe, haufen, ding, zeilen, oben } = mass.value, spalte = B / props.mengen.length, drin = i >= n - gelegt.value[m] * props.k
  if (!drin) { const p = platz(i, 10, haufen); return { m, i, x: spalte * (m + 0.5) - 5.2 * haufen + p.x, y: 30 + p.y, r: haufen * 0.4 } }
  const j = n - 1 - i, p = platz(Math.floor(j / props.k), proReihe, ding), dazu = zeilen.slice(0, m).reduce((a, b) => a + b, 0) * ding + m * 4
  return { m, i, x: (j % props.k + 0.5) * breit - sack / 2 + (sack - (proReihe + (proReihe > 5 ? 0.4 : 0)) * ding) / 2 + p.x, y: oben + 8 + dazu + p.y, r: ding * 0.4 }
})))
</script>

<template>
  <div class="tk5">
    <svg :viewBox="`0 0 ${B} ${mass.oben + mass.tief + 6}`" class="tk5-bild" role="img" :aria-label="`${mengen.map((n, i) => `${n} ${namen[i]}`).join(' und ')}, ${k} Säckli`">
      <text v-for="(n, i) in namen" :key="n" :x="(B / namen.length) * (i + 0.5)" y="18" class="tk5-text">{{ n }}: {{ rest[i] }}</text>
      <g v-for="i in k" :key="i" :transform="`translate(${(i - 0.5) * mass.breit} ${mass.oben})`">
        <path :d="`M${-mass.sack / 2} 0V${mass.tief - 8}q0 8 8 8H${mass.sack / 2 - 8}q8 0 8-8V0`" class="tk5-sack" /><path :d="`M${-mass.sack / 2} 0l${mass.sack / 8}-9 ${mass.sack / 8} 9 ${mass.sack / 8}-9 ${mass.sack / 8} 9 ${mass.sack / 8}-9 ${mass.sack / 8} 9 ${mass.sack / 8}-9 ${mass.sack / 8} 9`" class="tk5-sack tk5-rand" />
      </g>
      <circle v-for="d in dinge" :key="`${d.m}-${d.i}`" r="1" :class="`tk5-${FARBE[namen[d.m]]}`" :style="{ transform: `translate(${d.x}px, ${d.y}px) scale(${d.r})` }" />
    </svg>
    <template v-if="frei">
      <div class="tk5-knoepfe" :class="{ 'tk5-weg': voll }">
        <div v-for="(n, i) in namen" :key="n" class="tk5-wahl"><button type="button" :disabled="voll || !selbst[i]" :aria-label="`${n}: aus jedem Säckli eines weg`" @click="aendere(i, -1)">−</button><span>{{ n }}</span><button type="button" :disabled="voll || rest[i] < k" :aria-label="`${n}: in jedes Säckli eines`" @click="aendere(i, 1)">+</button></div>
      </div>
      <p class="tk5-klein" :class="{ 'tk5-weg': voll }">Mit + bekommt jedes Säckli etwas dazu.</p>
    </template>
  </div>
</template>

<style scoped>
.tk5 { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); width: 100%; }
.tk5-bild { display: block; width: min(100%, 460px); }
.tk5-text { fill: var(--aufg-frage-text); font-size: 15px; font-weight: 700; text-anchor: middle; }
.tk5-sack { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-bild-rot); stroke-width: 2.5; stroke-linejoin: round; }
.tk5-rand { fill: none; }
circle { transition: transform 0.7s ease-in-out; }
.tk5-orange { fill: var(--aufg-bild-orange); }
.tk5-blau { fill: var(--aufg-bild-blau); }
.tk5-gelb { fill: var(--aufg-bild-gelb); }
.tk5-violett { fill: var(--aufg-bild-violett); }
.tk5-rosa { fill: var(--aufg-bild-rosa); }
.tk5-knoepfe { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-3) var(--abstand-5); }
.tk5-wahl { display: flex; align-items: center; gap: var(--abstand-2); font-weight: var(--gewicht-fett); }
.tk5-wahl span { min-width: 6em; text-align: center; }
.tk5-wahl button { width: 48px; height: 48px; font: inherit; color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.tk5-wahl button:disabled { opacity: 0.45; }
.tk5-klein { margin: 0; font-size: var(--text-normal); text-align: center; }
.tk5-weg { visibility: hidden; }
@media (prefers-reduced-motion: reduce) { circle { transition: none; } }
</style>
