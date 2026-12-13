<script setup lang="ts">
/* Linien-Diagramm: Trefferquote pro Runde, die älteste links. Darüber fahren zeigt die Runde. */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

export interface KurvenPunkt {
  /** 0–100 */
  wert: number
  datum: string
  titel: string
  detail: string
}
const props = defineProps<{ punkte: KurvenPunkt[] }>()

const HOEHE = 220
const RAND = { links: 44, rechts: 16, oben: 12, unten: 24 }
const rahmen = ref<HTMLElement | null>(null)
const breite = ref(600)
let beobachter: ResizeObserver | null = null
onMounted(() => {
  if (!rahmen.value) return
  beobachter = new ResizeObserver(([e]) => { if (e) breite.value = Math.max(240, e.contentRect.width) })
  beobachter.observe(rahmen.value)
})
onBeforeUnmount(() => beobachter?.disconnect())

const x = (i: number) => {
  const platz = breite.value - RAND.links - RAND.rechts
  return RAND.links + (props.punkte.length > 1 ? (platz * i) / (props.punkte.length - 1) : platz / 2)
}
const y = (wert: number) => RAND.oben + (HOEHE - RAND.oben - RAND.unten) * (1 - wert / 100)
const linie = computed(() => props.punkte.map((p, i) => `${x(i)},${y(p.wert)}`).join(' '))
/* Bei sehr vielen Runden nur die Linie, Punkte würden verklumpen */
const mitPunkten = computed(() => props.punkte.length <= 40)

const aktiv = ref<number | null>(null)
watch(() => props.punkte, () => (aktiv.value = null))
function zeigen(e: PointerEvent) {
  const links = (e.currentTarget as SVGElement).getBoundingClientRect().left
  const stelle = e.clientX - links
  let beste = 0
  props.punkte.forEach((_, i) => { if (Math.abs(x(i) - stelle) < Math.abs(x(beste) - stelle)) beste = i })
  aktiv.value = beste
}
function taste(e: KeyboardEvent) {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
  e.preventDefault()
  e.stopPropagation()
  const n = props.punkte.length - 1
  aktiv.value = Math.min(n, Math.max(0, (aktiv.value ?? n) + (e.key === 'ArrowLeft' ? -1 : 1)))
}
const punkt = computed(() => (aktiv.value === null ? null : (props.punkte[aktiv.value] ?? null)))
</script>

<template>
  <div ref="rahmen" class="kurve">
    <svg :width="breite" :height="HOEHE" role="img" tabindex="0" :aria-label="`Trefferquote in ${punkte.length} Runden. Mit den Pfeiltasten durch die Runden gehen.`" data-pfeiltasten @pointermove="zeigen" @pointerdown="zeigen" @pointerleave="aktiv = null" @blur="aktiv = null" @keydown="taste">
      <g v-for="w in [0, 50, 100]" :key="w">
        <line class="raster" :x1="RAND.links" :x2="breite - RAND.rechts" :y1="y(w)" :y2="y(w)" />
        <text class="achse" :x="RAND.links - 8" :y="y(w) + 4" text-anchor="end">{{ w }}%</text>
      </g>
      <text class="achse" :x="RAND.links" :y="HOEHE - 6">{{ punkte[0]?.datum }}</text>
      <text v-if="punkte.length > 1" class="achse" :x="breite - RAND.rechts" :y="HOEHE - 6" text-anchor="end">{{ punkte[punkte.length - 1]?.datum }}</text>
      <line v-if="aktiv !== null" class="zeiger" :x1="x(aktiv)" :x2="x(aktiv)" :y1="RAND.oben" :y2="HOEHE - RAND.unten" />
      <polyline class="linie" :points="linie" />
      <template v-for="(p, i) in punkte" :key="i">
        <circle v-if="mitPunkten || aktiv === i" class="punkt" :class="{ 'punkt--aktiv': aktiv === i }" :cx="x(i)" :cy="y(p.wert)" :r="aktiv === i ? 6 : 4" />
      </template>
    </svg>
    <div v-if="punkt && aktiv !== null" class="info" :class="{ 'info--links': x(aktiv) > breite / 2 }" :style="{ left: `${x(aktiv)}px` }" role="status">
      <strong>{{ punkt.wert }}%</strong>
      <span>{{ punkt.titel }}</span>
      <span class="leise">{{ punkt.detail }}</span>
    </div>
  </div>
</template>

<style scoped>
.kurve {
  position: relative;
  width: 100%;
  overflow: hidden;
}

svg {
  display: block;
  touch-action: pan-y;
}

svg:focus-visible {
  outline: var(--fokus-rahmen);
}

.raster {
  stroke: var(--farbe-linie);
  stroke-width: 1;
}

.zeiger {
  stroke: var(--farbe-rand-sanft);
  stroke-width: 1;
}

.achse {
  fill: var(--farbe-text-leise);
  font-size: var(--text-klein);
  font-variant-numeric: tabular-nums;
}

.linie {
  fill: none;
  stroke: var(--farbe-akzent);
  stroke-width: 2;
  stroke-linejoin: round;
  stroke-linecap: round;
}

.punkt {
  fill: var(--farbe-akzent);
  stroke: var(--farbe-seite);
  stroke-width: 2;
}

.info {
  position: absolute;
  top: var(--abstand-2);
  display: flex;
  flex-direction: column;
  margin-left: var(--abstand-3);
  padding: var(--abstand-2) var(--abstand-3);
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  border-radius: var(--radius);
  background: var(--farbe-seite);
  font-size: var(--text-klein);
  white-space: nowrap;
  pointer-events: none;
}

.info--links {
  margin-left: 0;
  transform: translateX(calc(-100% - var(--abstand-3)));
}

.leise {
  color: var(--farbe-text-leise);
}
</style>
