<script setup lang="ts">
/* Eine Figur aus Hölzchen für die Mitmach-Erklärungen.
   - neuFig: Die Hölzchen, die zu dieser Figur neu dazugekommen sind, sind türkis (wie die gezählten Teile bei «Brüche»).
   - tippbar: Hölzchen lassen sich antippen. «getippt» sind die schon angetippten (türkis), «falschNr» wackelt kurz rot. */
import { computed } from 'vue'
import { hoelzchenMasse, hoelzchenPlaetze, type HoelzchenForm } from '../../api/hoelzchen'

const props = defineProps<{
  form: HoelzchenForm
  figur: number
  /** Breite in Pixeln. Ohne Angabe füllt die Figur ihren Platz und sitzt unten in der Mitte. */
  breite?: number
  neuFig?: number
  tippbar?: boolean
  getippt?: number[]
  falschNr?: number
}>()
const emit = defineEmits<{ tippen: [i: number, fig: number] }>()

const SK = 64
const RAND = 18
const px = (v: number) => v * SK + RAND
const plaetze = computed(() => hoelzchenPlaetze(props.form, props.figur))
const masse = computed(() => {
  const m = hoelzchenMasse(props.form, props.figur)
  return { b: m.b * SK + 2 * RAND, h: m.h * SK + 2 * RAND }
})
</script>

<template>
  <svg class="fig" :class="{ 'fig--fuellen': breite === undefined }" :viewBox="`0 0 ${masse.b} ${masse.h}`" preserveAspectRatio="xMidYMax meet" :style="breite !== undefined ? { width: `${breite}px` } : undefined" role="group" :aria-label="`Figur ${figur}`">
    <g v-for="(p, i) in plaetze" :key="i" class="holz" :class="{ 'holz--neu': (neuFig !== undefined && p.fig === neuFig) || getippt?.includes(i), 'holz--tippbar': tippbar, 'holz--falsch': falschNr === i }" @click="tippbar && emit('tippen', i, p.fig)">
      <line class="holz__rand" :x1="px(p.x1)" :y1="px(p.y1)" :x2="px(p.x2)" :y2="px(p.y2)" stroke-width="15" stroke-linecap="round" />
      <line class="holz__koerper" :x1="px(p.x1)" :y1="px(p.y1)" :x2="px(p.x2)" :y2="px(p.y2)" stroke-width="12" stroke-linecap="round" />
      <line class="holz__glanz" :x1="px(p.x1)" :y1="px(p.y1)" :x2="px(p.x2)" :y2="px(p.y2)" stroke-width="3" stroke-linecap="round" />
      <line v-if="tippbar" class="holz__treffer" :x1="px(p.x1)" :y1="px(p.y1)" :x2="px(p.x2)" :y2="px(p.y2)" stroke-width="34" stroke-linecap="round" role="button" :aria-label="`Hölzchen ${i + 1} antippen`" tabindex="0" @keydown.enter.prevent="emit('tippen', i, p.fig)" @keydown.space.prevent="emit('tippen', i, p.fig)" />
    </g>
  </svg>
</template>

<style scoped>
.fig { display: block; max-width: 100%; height: auto; overflow: visible; }
.fig--fuellen { width: 100%; height: 100%; }
.holz { transform-box: fill-box; transform-origin: center; filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.45)); }
.holz__rand { stroke: var(--hoelzchen-rand); transition: stroke 0.25s; }
.holz__koerper { stroke: var(--hoelzchen); transition: stroke 0.25s; }
.holz__glanz { stroke: var(--hoelzchen-glanz); opacity: 0.7; transform: translateY(-1.5px); }
.holz__treffer { stroke: transparent; outline: none; }
.holz--tippbar { cursor: pointer; }
.holz--tippbar:hover .holz__koerper { stroke: var(--aufg-antwort-a-2); }
.holz--neu .holz__koerper { stroke: var(--aufg-antwort-a-1); }
.holz--neu .holz__rand { stroke: var(--aufg-antwort-a-kante); }
.holz--neu .holz__glanz { stroke: #fff; opacity: 0.75; }
.holz--neu { animation: holz-pop 0.4s ease-out; }
.holz--falsch { animation: holz-wackeln 0.45s ease-in-out; }
.holz--falsch .holz__koerper { stroke: var(--aufg-falsch); }
@keyframes holz-pop { 0% { transform: scale(0.85); } 55% { transform: scale(1.14); } }
@keyframes holz-wackeln { 0%, 100% { translate: 0; } 25% { translate: -5px; } 75% { translate: 5px; } }
@media (prefers-reduced-motion: reduce) { .holz--neu, .holz--falsch { animation: none; } }
</style>
