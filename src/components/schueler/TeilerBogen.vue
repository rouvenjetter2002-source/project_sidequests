<script setup lang="ts">
/* Teiler-Regenbogen: Zahlen der Grösse nach, jeder Bogen verbindet zwei Teiler. Ein Bogen von einer Zahl zu sich selbst ist ein kleiner Ring (Quadratzahl). */
import { computed } from 'vue'

const props = defineProps<{ werte: string[]; boegen: [number, number][]; hell?: number[]; neu?: number[]; marken?: string[]; /** So weit ist jeder Bogen gezeichnet (0 bis 1) */ lauf?: number[] }>()
const B = 480, Y = 168
const abstand = computed(() => Math.min(96, (B - 56) / Math.max(1, props.werte.length - 1)))
const x = (i: number) => B / 2 + (i - (props.werte.length - 1) / 2) * abstand.value
const FARBEN = ['rot', 'orange', 'gruen', 'blau', 'violett', 'rosa']
const teile = computed(() => props.boegen.map(([a, b], i) => {
  const r = Math.abs(x(b) - x(a)) / 2, h = Math.min(r, 14 + r * 0.55)
  return { d: a === b ? `M${x(a) - 7} 146A9 13 0 1 1 ${x(a) + 7} 146` : `M${x(Math.min(a, b))} 144A${r} ${h} 0 0 1 ${x(Math.max(a, b))} 144`, farbe: `tbo-${FARBEN[i % FARBEN.length]}`, hell: props.hell?.includes(i), lauf: props.lauf?.[i] ?? 1 }
}))
</script>

<template>
  <svg :viewBox="`0 0 ${B} 184`" class="tbo" role="img" :aria-label="werte.length ? `Teiler-Regenbogen: ${werte.join(', ')}` : 'Teiler-Regenbogen, noch leer'">
    <path v-for="(t, i) in teile" :key="i" :d="t.d" pathLength="1" class="tbo-bogen" :class="[t.farbe, { 'tbo-hell': t.hell }]" :stroke-dasharray="`${t.lauf} 2`" :visibility="t.lauf ? 'visible' : 'hidden'" />
    <text v-for="(w, i) in werte" :key="i" :x="x(i)" :y="Y + 9" class="tbo-zahl" :class="[marken?.[i], { 'tbo-neu': neu?.includes(i) || w === '?' }]">{{ w }}</text>
    <text v-if="!werte.length" :x="B / 2" y="100" class="tbo-leer">Hier wächst dein Regenbogen.</text>
  </svg>
</template>

<style scoped>
.tbo { display: block; width: min(100%, 520px); }
.tbo-bogen { fill: none; stroke-width: 6; }
.tbo-hell { stroke-width: 12; }
.tbo-rot { stroke: var(--aufg-bild-rot); }
.tbo-orange { stroke: var(--aufg-bild-orange); }
.tbo-gruen { stroke: var(--aufg-bild-gruen); }
.tbo-blau { stroke: var(--aufg-bild-blau); }
.tbo-violett { stroke: var(--aufg-bild-violett); }
.tbo-rosa { stroke: var(--aufg-bild-rosa); }
.tbo-zahl { fill: var(--aufg-frage-text); font-size: 28px; font-weight: 700; text-anchor: middle; }
.tbo-leer { fill: var(--aufg-frage-text); font-size: 20px; text-anchor: middle; }
.tbo-neu { fill: var(--aufg-gold-1); }
</style>
