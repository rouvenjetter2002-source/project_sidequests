<script setup lang="ts">
/* Streifen zu «Gleichungen»: Zeilen aus Stücken, massstäblich gezeichnet. Orange Stücke sind gleich lang und gesucht.
   «los»: Jetzt bewegt es sich (Rest abschneiden, gleiche Stücke zählen). */
import { computed } from 'vue'
import type { GBand } from '../../api/gleichungSpiel'

const props = defineProps<{ zeilen: GBand[]; zusammen?: number; ohne?: boolean; teilen?: boolean; wert?: number; zahlen?: boolean; los?: boolean }>()
const links = computed(() => (props.zeilen.some((z) => z.name) ? 72 : 0))
const bild = computed(() => {
  const lang = Math.max(...props.zeilen.map((z) => z.stuecke.reduce((a, t) => a + t.w, 0))), f = (476 - links.value) / lang
  let nr = 0
  return props.zeilen.map((z, r) => {
    let x = links.value + 2
    return { name: z.name, y: 18 + r * 64, stuecke: z.stuecke.map((t, i) => {
      const s = { x, b: t.w * f, gleich: !!t.x, nr: t.x ? ++nr : 0, weg: !!props.ohne && !t.x && z.stuecke.length > 1 && i === z.stuecke.length - 1, text: props.zahlen ? (t.x ? 'x' : String(t.w)) : t.x ? (props.wert === undefined ? '?' : `${props.wert} cm`) : t.offen && !props.los ? '?' : `${t.w} cm`, w: t.w }
      x += s.b
      return s
    }) }
  })
})
const rest = computed(() => (props.zusammen === undefined ? 0 : props.zusammen - (props.los ? bild.value.flatMap((z) => z.stuecke).filter((t) => t.weg).reduce((a, t) => a + t.w, 0) : 0)))
const ansage = computed(() => props.zeilen.map((z) => `${z.name ? `${z.name}: ` : ''}${z.stuecke.map((t) => (t.x ? 'gesuchtes Stück' : props.zahlen ? String(t.w) : t.offen && !props.los ? 'Stück' : `${t.w} cm`)).join(', ')}`).join('. '))
</script>

<template>
  <div class="gb">
    <svg :viewBox="`0 0 480 ${zeilen.length * 64 + 4}`" class="gb-svg" role="img" :aria-label="ansage">
      <g v-for="(z, r) in bild" :key="r">
        <text v-if="z.name" x="0" :class="{ 'gb-aus': ohne && los && z.name.endsWith('cm') }" :y="z.y + 28" class="gb-name">{{ z.name }}</text>
        <g v-for="(t, i) in z.stuecke" :key="i" class="gb-stueck" :class="{ 'gb-weg': los && t.weg }">
          <rect :x="t.x" :y="z.y" :width="t.b" height="40" rx="3" :class="t.gleich ? 'gb-gleich' : 'gb-fest'" />
          <text :x="t.x + t.b / 2" :y="z.y + 27" class="gb-text">{{ t.text }}</text>
          <g v-if="teilen && los && t.gleich" class="gb-nr" :style="{ animationDelay: `${t.nr * 220}ms` }"><circle :cx="t.x + t.b / 2" :cy="z.y - 5" r="13" /><text :x="t.x + t.b / 2" :y="z.y + 2">{{ t.nr }}</text></g>
        </g>
      </g>
    </svg>
    <p v-if="zusammen !== undefined">Alle Stücke zusammen: {{ ohne && los ? rest : zusammen }} cm</p>
  </div>
</template>

<style scoped>
.gb { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-2); width: 100%; }
.gb p { margin: 0; font-weight: var(--gewicht-fett); color: var(--aufg-bild-gelb); }
.gb-svg { display: block; width: min(100%, 540px); overflow: visible; }
text { fill: var(--aufg-frage-text); font-weight: 700; }
.gb-name { font-size: 21px; transition: opacity 0.8s; }
.gb-aus { opacity: 0; }
.gb-text { fill: var(--farbe-auf-signal); font-size: 21px; text-anchor: middle; }
.gb-gleich { fill: var(--aufg-bild-orange); stroke: var(--farbe-auf-signal); stroke-width: 2; }
.gb-fest { fill: var(--aufg-bild-blau); stroke: var(--farbe-auf-signal); stroke-width: 2; }
.gb-stueck { transition: transform 0.8s ease-in, opacity 0.8s ease-in; }
.gb-weg { transform: translate(30px, 26px); opacity: 0; }
.gb-nr { animation: gb-da 0.25s ease-out backwards; }
.gb-nr circle { fill: var(--aufg-bild-schoko-kante); stroke: var(--aufg-bild-gelb); stroke-width: 2; }
.gb-nr text { font-size: 18px; text-anchor: middle; }
@keyframes gb-da { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .gb-stueck { transition: none; } .gb-nr { animation: none; } }
</style>
