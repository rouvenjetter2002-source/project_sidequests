<script setup lang="ts">
/* Felder, auf denen immer mehr liegt: Reiskörner, Lagen Papier oder Personen.
   Zuerst sind «da» Felder zu sehen. Ist die Aufgabe gelöst, wandern die Dinge vermehrt auf die nächsten Felder. */
import { computed } from 'vue'
import type { PBrett } from '../../api/wurzelSpiel'
import { tausender } from '../../api/zahlAnzeige'
import { sanft, wurzelUhr } from './wurzelUhr'

const props = defineProps<PBrett & { fertig: boolean }>()
const F = 96, L = 12, Z = 128
const spalten = computed(() => Math.min(4, props.werte.length)), breite = 4 * (F + L) - L
const hoehe = computed(() => Math.ceil(props.werte.length / 4) * Z)
const neue = computed(() => Math.max(1, props.werte.length - props.da))
const { lauf } = wurzelUhr(() => props.fertig, () => 600 + 600 * neue.value)
const ecke = (i: number) => { const r = Math.floor(i / 4), inR = Math.min(spalten.value, props.werte.length - 4 * r); return { x: (breite - inR * (F + L) + L) / 2 + (i % 4) * (F + L), y: r * Z + 2 } }
/** Anteil, zu dem das Feld i schon gefüllt ist */
const anteil = (i: number) => (i < props.da ? 1 : sanft(lauf.value * neue.value - (i - props.da)))
/** Plätze der Dinge auf einem Feld */
function plaetze(w: number, i: number) {
  const e = ecke(i)
  if (props.form === 'lage') { const h = Math.min(8, 80 / w); return Array.from({ length: w }, (_, j) => ({ x: e.x + F / 2, y: e.y + 88 - (j + 0.5) * h, m: h })) }
  const s = Math.ceil(Math.sqrt(w)), r = Math.ceil(w / s), m = Math.min(22, 84 / s)
  return Array.from({ length: w }, (_, j) => { const q = Math.floor(j / s), da = Math.min(s, w - q * s); return { x: e.x + F / 2 + (j % s - (da - 1) / 2) * m, y: e.y + F / 2 + (q - (r - 1) / 2) * m, m } })
}
const felder = computed(() => props.werte.map((w, i) => {
  const a = anteil(i), ziel = a > 0 ? plaetze(w, i) : [], vor = a > 0 && a < 1 && i ? plaetze(props.werte[i - 1], i - 1) : ziel
  return { ...ecke(i), a, w, name: props.namen[i], dinge: ziel.map((z, j) => { const v = vor[j % vor.length]; return { x: v.x + (z.x - v.x) * a, y: v.y + (z.y - v.y) * a, m: v.m + (z.m - v.m) * a } }) }
}))
const bildName = computed(() => props.namen.map((n, i) => (i < props.da || props.fertig ? `${n}: ${tausender(props.werte[i])}` : n)).join(', '))
</script>

<template>
  <svg :viewBox="`0 0 ${breite} ${hoehe}`" class="wbr" role="img" :aria-label="bildName">
    <g v-for="(f, i) in felder" :key="i">
      <rect :x="f.x" :y="f.y" :width="F" :height="F" rx="5" class="wbr-feld" :class="{ 'wbr-ziel': i === felder.length - 1, 'wbr-hell': (i + Math.floor(i / 4)) % 2 }" />
      <text :x="f.x + F / 2" :y="f.y + F + 20" class="wbr-name">{{ f.name }}</text>
      <text v-if="i === felder.length - 1 && f.a === 0" :x="f.x + F / 2" :y="f.y + F / 2 + 12" class="wbr-frage">?</text>
    </g>
    <g v-for="(f, i) in felder" :key="`d${i}`"><template v-for="(d, j) in f.dinge" :key="j">
      <ellipse v-if="form === 'korn'" :cx="d.x" :cy="d.y" :rx="d.m * 0.4" :ry="d.m * 0.25" :transform="`rotate(-35 ${d.x} ${d.y})`" class="wbr-korn" />
      <rect v-else-if="form === 'lage'" :x="d.x - 36" :y="d.y - d.m * 0.38" width="72" :height="d.m * 0.76" class="wbr-korn" />
      <path v-else :d="`M${d.x - d.m * 0.34} ${d.y + d.m * 0.42}a${d.m * 0.34} ${d.m * 0.4} 0 0 1 ${d.m * 0.68} 0zM${d.x - d.m * 0.18} ${d.y - d.m * 0.2}a${d.m * 0.18} ${d.m * 0.18} 0 1 0 ${d.m * 0.36} 0a${d.m * 0.18} ${d.m * 0.18} 0 1 0 ${-d.m * 0.36} 0z`" class="wbr-korn" />
    </template></g>
  </svg>
</template>

<style scoped>
.wbr { display: block; width: min(100%, 440px); }
.wbr-feld { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-bild-blau); stroke-width: 2; }
.wbr-hell { fill: var(--aufg-bild-blau); fill-opacity: 0.3; }
.wbr-ziel { stroke: var(--aufg-bild-orange); stroke-width: 4; }
.wbr-korn { fill: var(--aufg-bild-gelb); }
.wbr-name { fill: var(--aufg-frage-text); font-size: 17px; font-weight: 700; text-anchor: middle; }
.wbr-frage { fill: var(--aufg-bild-orange); font-size: 36px; font-weight: 700; text-anchor: middle; }
</style>
