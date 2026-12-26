<script setup lang="ts">
/* Skala mit zwei angeschriebenen Abschnitten: Waage mit Zeiger, Messbecher mit Sirup oder Messband mit Marke. */
import { computed } from 'vue'
import { dez, type DSkala } from '../../api/dezimalSpiel'

const props = defineProps<{ skala: DSkala }>()
const n = computed(() => 2 * props.skala.teile)
/** Anteil 0 bis 1 auf der ganzen Skala */
const anteil = computed(() => (props.skala.wert - props.skala.von) / (2 * props.skala.gross))
const striche = computed(() => Array.from({ length: n.value + 1 }, (_, i) => {
  const t = props.skala.teile, zahl = i % t === 0
  return { i, a: i / n.value, zahl: zahl ? dez(props.skala.von + (i / t) * props.skala.gross) : '', lang: zahl ? 26 : t === 10 && i % 5 === 0 ? 19 : 12 }
}))
/* Waage: Der Bogen geht von links unten nach rechts unten */
const winkel = (a: number) => ((-110 + a * 220) * Math.PI) / 180
const punkt = (a: number, r: number) => ({ x: 240 + r * Math.sin(winkel(a)), y: 168 - r * Math.cos(winkel(a)) })
const vonBis = (a: number, r1: number, r2: number) => { const p = punkt(a, r1), q = punkt(a, r2); return `M${p.x} ${p.y}L${q.x} ${q.y}` }
const hoch = (a: number) => 226 - a * 190
const quer = (a: number) => 40 + a * 400
const beschrieb = computed(() => {
  const { art, von, gross, teile } = props.skala
  return `${{ waage: 'Waage mit Zeiger', becher: 'Messbecher mit Sirup', band: 'Messband mit Marke' }[art]}. Angeschrieben sind ${dez(von)}, ${dez(von + gross)} und ${dez(von + 2 * gross)}. Dazwischen sind je ${teile} gleiche Teile. ${{ waage: 'Der Zeiger', becher: 'Der Sirup', band: 'Die Marke' }[art]} steht beim ${Math.round(anteil.value * n.value)}. Strich nach ${dez(von)}.`
})
</script>

<template>
  <svg :viewBox="`0 0 480 ${skala.art === 'band' ? 130 : skala.art === 'waage' ? 236 : 246}`" class="dk" role="img" :aria-label="beschrieb">
    <template v-if="skala.art === 'waage'">
      <circle cx="240" cy="168" r="158" class="dk-flaeche dk-uhr" />
      <path v-for="s in striche" :key="s.i" :d="vonBis(s.a, 146, 146 - s.lang)" class="dk-strich" :class="{ 'dk-strich--zahl': s.zahl }" />
      <template v-for="s in striche" :key="`z${s.i}`"><text v-if="s.zahl" :x="punkt(s.a, 96).x" :y="punkt(s.a, 96).y + 8" class="dk-zahl">{{ s.zahl }}</text></template>
      <path :d="vonBis(anteil, 0, 130)" class="dk-zeiger" /><circle cx="240" cy="168" r="11" class="dk-nabe" /><text x="240" y="216" class="dk-zahl">kg</text>
    </template>
    <template v-else-if="skala.art === 'becher'">
      <rect x="150" :y="hoch(anteil)" width="180" :height="234 - hoch(anteil)" class="dk-sirup" />
      <path d="M150 12V234H330V12" class="dk-glas" /><path d="M330 50h34a16 16 0 0 1 16 16v80a16 16 0 0 1-16 16h-34" class="dk-glas" />
      <path :d="`M150 ${hoch(anteil)}h180`" class="dk-spiegel" />
      <path v-for="s in striche" :key="s.i" :d="`M150 ${hoch(s.a)}h${s.lang + 8}`" class="dk-strich" :class="{ 'dk-strich--zahl': s.zahl }" />
      <template v-for="s in striche" :key="`z${s.i}`"><text v-if="s.zahl" x="138" :y="hoch(s.a) + 8" class="dk-zahl dk-zahl--links">{{ s.zahl }}</text></template>
      <text x="308" y="40" class="dk-zahl">l</text>
    </template>
    <template v-else>
      <rect x="10" y="44" width="460" height="76" rx="6" class="dk-flaeche" />
      <path v-for="s in striche" :key="s.i" :d="`M${quer(s.a)} 45v${s.lang}`" class="dk-strich" :class="{ 'dk-strich--zahl': s.zahl }" />
      <template v-for="s in striche" :key="`z${s.i}`"><text v-if="s.zahl" :x="quer(s.a)" y="104" class="dk-zahl">{{ s.zahl }}</text></template>
      <path :d="`M${quer(anteil)} 43l-11 -28h22z`" class="dk-marke" />
    </template>
  </svg>
</template>

<style scoped>
.dk { display: block; width: min(100%, 500px); }
.dk-flaeche { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-chip-rand); stroke-width: 2; }
.dk-strich { stroke: var(--aufg-frage-text); stroke-width: 2; }
.dk-strich--zahl { stroke-width: 3.5; }
.dk-zahl { fill: var(--aufg-frage-text); font-size: 23px; font-weight: 700; text-anchor: middle; }
.dk-zahl--links { text-anchor: end; }
.dk-zeiger { stroke: var(--aufg-bild-orange); stroke-width: 4; stroke-linecap: round; }
.dk-nabe, .dk-marke { fill: var(--aufg-bild-orange); }
.dk-sirup { fill: var(--aufg-bild-rosa); opacity: 0.45; }
.dk-spiegel { stroke: var(--aufg-bild-rosa); stroke-width: 3; }
.dk-glas { fill: none; stroke: var(--aufg-chip-rand); stroke-width: 4; stroke-linejoin: round; }
</style>
