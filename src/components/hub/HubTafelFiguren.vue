<script setup lang="ts">
import { computed } from 'vue'
import { figurPfad, type TafelFigur, type TafelPunkt } from '../../api'

const props = defineProps<{
  figuren: TafelFigur[]
  entwurf: TafelFigur | null
  auswahl: string
  sicht: { x: number; y: number; w: number; h: number; s: number }
}>()

const liste = computed(() => props.entwurf ? [...props.figuren, props.entwurf] : props.figuren)

// Gemeinsame Eckpunkte nur einmal beschriften, möglichst ausserhalb der Figur.
const ecken = computed(() => {
  const punkte = new Map<string, { p: TafelPunkt; f: TafelFigur; dx: number; dy: number }>()
  for (const f of liste.value) {
    const n = f.punkte.length
    const mx = f.punkte.reduce((sum, p) => sum + p.x, 0) / n
    const my = f.punkte.reduce((sum, p) => sum + p.y, 0) / n
    for (const p of f.punkte) {
      if (punkte.has(p.name) && f.id !== props.auswahl) continue
      const winkel = n === 1 ? -Math.PI / 4 : Math.atan2(p.y - my, p.x - mx) + (f.form === 'gerade' ? Math.PI / 2 : 0)
      punkte.set(p.name, { p, f, dx: 21 * Math.cos(winkel), dy: 21 * Math.sin(winkel) })
    }
  }
  return [...punkte.values()]
})
</script>

<template>
  <g class="figuren" pointer-events="none">
    <g v-for="f in liste" :key="f.id" :style="{ color: `var(--tafel-${f.farbe})` }" :data-form="f.form">
      <path
        v-if="f.punkte.length > 1"
        :d="figurPfad(f.form, f.punkte, sicht)"
        :stroke-width="(f.dicke + 2) / sicht.s"
        :stroke-dasharray="!f.id ? `${8 / sicht.s} ${6 / sicht.s}` : undefined"
        stroke="currentColor" stroke-linejoin="round" stroke-linecap="round"
        :fill="f.form === 'dreieck' || f.form === 'kreis' ? 'currentColor' : 'none'"
        :fill-opacity="f.id === auswahl ? 0.14 : 0.08"
      />
      <line
        v-if="f.form === 'kreis' && f.id === auswahl && f.punkte[0] && f.punkte[1]"
        :x1="f.punkte[0].x" :y1="f.punkte[0].y" :x2="f.punkte[1].x" :y2="f.punkte[1].y"
        stroke="currentColor" :stroke-width="2 / sicht.s" :stroke-dasharray="`${6 / sicht.s} ${5 / sicht.s}`"
      />
    </g>
    <g
      v-for="{ p, f, dx, dy } in ecken" :key="p.name" :data-punkt="p.name"
      :transform="`translate(${p.x} ${p.y}) scale(${1 / sicht.s})`"
      :style="{ color: `var(--tafel-${f.farbe})` }"
    >
      <circle v-if="auswahl === f.id" r="13" fill="currentColor" fill-opacity=".16" />
      <circle r="6.5" stroke="currentColor" stroke-width="3.5" class="punkt" />
      <text :x="dx" :y="dy" text-anchor="middle" dominant-baseline="central">{{ p.name }}</text>
    </g>
  </g>
</template>

<style scoped>
.punkt { fill: var(--tafel-flaeche); }
text {
  fill: currentColor;
  stroke: var(--tafel-flaeche);
  stroke-width: var(--abstand-1);
  paint-order: stroke;
  font: var(--gewicht-fett) var(--text-titel) var(--schrift);
}
</style>
