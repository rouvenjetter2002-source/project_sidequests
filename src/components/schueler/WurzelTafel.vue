<script setup lang="ts">
/* Stellentafel für grosse Zahlen: Jede Ziffer steht unter ihrer Stelle, von den Einern bis zu den Milliarden.
   Sind die Zahlen «zu», klappen die Ziffern auf, sobald «fertig» gilt. */
import { computed } from 'vue'
import type { PZeile } from '../../api/wurzelBau'
import { sanft, wurzelUhr } from './wurzelUhr'

const props = defineProps<{ zeilen: PZeile[]; zu?: boolean; fertig?: boolean; /** Die Zahl kommt aus dem Eingabefeld */ live?: boolean }>()
const NAMEN = ['Md', 'HM', 'ZM', 'M', 'HT', 'ZT', 'T', 'H', 'Z', 'E']
const F = 42, HOEHE = 74
const { lauf } = wurzelUhr(() => !!props.fertig, () => 1400)
const offen = computed(() => (props.zu ? lauf.value : 1))
const x = (i: number) => 10 + i * F + Math.floor((i + 2) / 3) * 5
const reihen = computed(() => props.zeilen.map((z, r) => {
  const ziffern = Number.isNaN(z.wert) ? '' : String(z.wert)
  return { y: 34 + r * HOEHE, text: z.text, ziffern: [...ziffern].map((c, i) => ({ c, x: x(NAMEN.length - ziffern.length + i) + F / 2, o: sanft(offen.value * 3 - (i / Math.max(1, ziffern.length)) * 2) })) }
}))
const breite = x(NAMEN.length - 1) + F + 10
const name = computed(() => props.zeilen.map((z) => `${z.text}${(props.zu && !props.fertig) || Number.isNaN(z.wert) ? '' : `: ${z.wert}`}`).join(', '))
</script>

<template>
  <svg :viewBox="`0 0 ${breite} ${36 + reihen.length * HOEHE}`" class="wt" role="img" :aria-label="`Stellentafel${name ? `, ${name}` : ''}`">
    <text v-for="(n, i) in NAMEN" :key="n" :x="x(i) + F / 2" y="20" class="wt-kopf">{{ n }}</text>
    <g v-for="(r, k) in reihen" :key="k">
      <text v-if="r.text" x="12" :y="r.y + 18" class="wt-name">{{ r.text }}</text>
      <rect v-for="(_, i) in NAMEN" :key="i" :x="x(i)" :y="r.y + (live ? 2 : 26)" :width="F - 3" height="42" rx="4" class="wt-feld" />
      <text v-for="(z, i) in r.ziffern" :key="`z${i}`" :x="z.x - 1.5" :y="r.y + (live ? 32 : 56)" class="wt-ziffer" :class="{ 'wt-null': z.c === '0' }" :opacity="z.o">{{ z.c }}</text>
    </g>
  </svg>
</template>

<style scoped>
.wt { display: block; width: min(100%, 520px); }
.wt-kopf { fill: var(--aufg-text-klein); font-size: 16px; font-weight: 700; text-anchor: middle; }
.wt-name { fill: var(--aufg-frage-text); font-size: 20px; font-weight: 700; }
.wt-feld { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-bild-blau); stroke-width: 1.5; }
.wt-ziffer { fill: var(--aufg-bild-orange); font-size: 28px; font-weight: 700; text-anchor: middle; }
.wt-null { fill: var(--aufg-frage-text); }
</style>
