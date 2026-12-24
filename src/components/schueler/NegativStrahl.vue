<script setup lang="ts">
/* Zahlenstrahl mit Strichen, Zahlen und Fröschen. «boegen»: Sprünge, die schon gemacht sind */
import { computed } from 'vue'
import { mz, rund } from '../../api/negativSpiel'

const props = defineProps<{ von: number; bis: number; strich: number; schrift: number[]; froesche?: { x: number; hoch?: number; blass?: boolean }[]; boegen?: [number, number][]; /** Ohne Platz für Sprünge */ flach?: boolean; alt?: string }>()
const B = 560, R = 34
const x = (v: number) => R + ((v - props.von) / (props.bis - props.von)) * (B - 2 * R)
const striche = computed(() => (props.strich ? Array.from({ length: Math.round((props.bis - props.von) / props.strich) + 1 }, (_, i) => rund(props.von + i * props.strich)) : props.schrift))
defineExpose({ x })
</script>

<template>
  <svg class="nl" :viewBox="flach ? `0 56 ${B} 114` : `0 0 ${B} 170`" role="img" :aria-label="alt ?? 'Zahlenstrahl mit Frosch'">
    <path :d="`M8 112H${B - 8}`" class="nl-linie" />
    <path v-for="v in striche" :key="v" :d="`M${x(v)} ${schrift.includes(v) ? 99 : 103}V${schrift.includes(v) ? 125 : 121}`" class="nl-linie" />
    <text v-for="v in schrift" :key="`t${v}`" :x="x(v)" y="156" class="nl-zahl">{{ mz(v) }}</text>
    <path v-for="([a, b], i) in boegen" :key="`b${i}`" :d="`M${x(a)} 104Q${(x(a) + x(b)) / 2} 52 ${x(b)} 104`" class="nl-bogen" />
    <slot :x="x" />
    <g v-for="(f, i) in froesche" :key="`f${i}`" :transform="`translate(${x(f.x)} ${108 - (f.hoch ?? 0)})`" class="nl-frosch" :opacity="f.blass ? 0.45 : 1">
      <path d="M-19 0q-3 -12 8 -14M19 0q3 -12 -8 -14" class="nl-bein" /><ellipse cy="-13" rx="14" ry="12" /><circle cx="-8" cy="-26" r="6.5" /><circle cx="8" cy="-26" r="6.5" />
      <circle cx="-8" cy="-27" r="3.4" class="nl-auge" /><circle cx="8" cy="-27" r="3.4" class="nl-auge" /><path d="M-6 -13q6 5 12 0" class="nl-mund" />
    </g>
  </svg>
</template>

<style scoped>
.nl { display: block; width: min(100%, 640px); overflow: visible; }
.nl-linie { fill: none; stroke: var(--aufg-frage-text); stroke-width: 3; stroke-linecap: round; }
.nl-zahl { fill: var(--aufg-frage-text); font-size: 26px; font-weight: 700; text-anchor: middle; }
.nl-bogen { fill: none; stroke: var(--aufg-bild-orange); stroke-width: 3.5; stroke-linecap: round; }
.nl-frosch { fill: var(--aufg-weg-gruen); }
.nl-bein { fill: none; stroke: var(--aufg-weg-gruen); stroke-width: 6; stroke-linecap: round; }
.nl-auge { fill: var(--aufg-karte); }
.nl-mund { fill: none; stroke: var(--aufg-karte); stroke-width: 2; stroke-linecap: round; }
</style>
