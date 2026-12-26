<script setup lang="ts">
/* Schokolade: Eine Tafel hat 10 Reihen, eine Reihe hat 10 Stückchen. Mit «tafeln» bleibt die Zeichnung beim Legen immer gleich gross (Platz für so viele Tafeln und je 12 Reihen und Stückchen). */
import { computed } from 'vue'
import { schokoText, type DSchoko } from '../../api/dezimalSpiel'

const props = defineProps<{ schoko: DSchoko; /** Platz für so viele Tafeln */ tafeln?: number }>()
const platz = computed(() => props.tafeln ?? props.schoko.t)
/** Seite eines Stückchens */
const c = computed(() => (platz.value > 2 ? 9 : 12))
const tafel = computed(() => 10 * c.value)
const reihe = (i: number) => ({ x: 6 + platz.value * (tafel.value + 10) + 6, y: 6 + i * (c.value + 3) + Math.floor(i / 5) * 7 })
/** Immer fünf untereinander, damit man die Fünf sieht */
const stueck = (i: number) => ({ x: reihe(0).x + tafel.value + 16 + Math.floor(i / 5) * (c.value + 8), y: 6 + (i % 5) * (c.value + 8) })
const breite = computed(() => stueck(10).x + c.value + 6)
const hoehe = computed(() => (props.tafeln ? 12 * (c.value + 3) + 26 : Math.max(tafel.value + 6, props.schoko.r ? reihe(props.schoko.r - 1).y + c.value : 0) + 6))
/** Trennlinien in einem Rechteck aus Stückchen */
const linien = (spalten: number, zeilen: number) => [...Array.from({ length: spalten - 1 }, (_, i) => `M${(i + 1) * c.value} 0v${zeilen * c.value}`), ...Array.from({ length: zeilen - 1 }, (_, i) => `M0 ${(i + 1) * c.value}h${spalten * c.value}`)].join('')
</script>

<template>
  <svg :viewBox="`0 0 ${breite} ${hoehe}`" class="ds" role="img" :aria-label="`Schokolade: ${schokoText(schoko) || 'noch nichts'}`">
    <g v-for="i in schoko.t" :key="`t${i}`" :transform="`translate(${6 + (i - 1) * (tafel + 10)} 6)`"><rect :width="tafel" :height="tafel" rx="2" class="ds-stueck" /><path :d="linien(10, 10)" class="ds-linie" /></g>
    <g v-for="i in schoko.r" :key="`r${i}`" :transform="`translate(${reihe(i - 1).x} ${reihe(i - 1).y})`"><rect :width="tafel" :height="c" rx="2" class="ds-stueck" /><path :d="linien(10, 1)" class="ds-linie" /></g>
    <rect v-for="i in schoko.s" :key="`s${i}`" :x="stueck(i - 1).x" :y="stueck(i - 1).y" :width="c" :height="c" rx="2" class="ds-stueck" />
  </svg>
</template>

<style scoped>
.ds { display: block; width: min(100%, 500px); }
.ds-stueck { fill: var(--aufg-bild-schoko); stroke: var(--aufg-bild-schoko-kante); stroke-width: 1.5; }
.ds-linie { fill: none; stroke: var(--aufg-bild-schoko-kante); stroke-width: 1.5; }
</style>
