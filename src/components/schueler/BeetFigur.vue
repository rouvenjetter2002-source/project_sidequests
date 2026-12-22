<script setup lang="ts">
/* Ein Gartenbeet: links die Breite (Reihen), oben die Länge. Türkis = n Meter (Länge unbekannt, darum ohne Felder), Grau = einzelne Quadratmeter.
   Mit «griff» zieht das Kind die Ecke, mit «tippbar» tippt es Rand oder Fläche an. */
import { computed, ref } from 'vue'
import type { BeetMass } from '../../api/lernenL5'

const props = defineProps<{
  beet: BeetMass
  /** So viele Reihen und Meter haben Platz (die Zeichnung springt nicht) */
  reihen: number
  platz?: number
  /** Leere Wiese um das Beet herum */
  wiese?: number
  griff?: boolean
  tippbar?: boolean
  hell?: 'feld' | 'reihe' | 'plus' | 'rand' | 'flaeche'
  klein?: boolean
}>()
const emit = defineEmits<{ ziehen: [b: BeetMass]; tipp: [wo: 'rand' | 'flaeche'] }>()

/* Ein Meter ist 40 Einheiten breit. n ist absichtlich kein Vielfaches davon: Man kann seine Länge nicht abzählen. */
const M = 40, LI = 46
const OB = props.klein ? 58 : 50, RE = props.klein ? 4 : 24, UN = RE
/* Auf der Wiese ist bei 2n jedes n kürzer gezeichnet, damit die Wiese gleich gross bleibt */
const N = computed(() => (props.wiese !== undefined && props.beet.lang > 1 ? 92 : 144))
const wieseLang = computed(() => (props.wiese ?? 0) - (props.beet.lang > 1 ? 1 : 0))
const nTeil = computed(() => props.beet.lang * N.value)
const w = computed(() => nTeil.value + props.beet.kurz * M)
const h = computed(() => props.beet.breit * M)
const breite = computed(() => (props.wiese !== undefined ? nTeil.value + wieseLang.value * M : (props.platz ?? 0) * M || w.value))
const hoehe = computed(() => props.reihen * M)
const felder = computed(() => Array.from({ length: props.beet.breit * props.beet.kurz }, (_, i) => ({ r: Math.floor(i / props.beet.kurz), s: i % props.beet.kurz })))
const feldHell = (f: { r: number; s: number }) => (props.hell === 'feld' ? f.r === 0 && f.s === 0 : props.hell === 'reihe' ? f.r === 0 : props.hell === 'plus' || props.hell === 'flaeche')
const reiheHell = (r: number) => (props.hell === 'reihe' && r === 0) || props.hell === 'flaeche'

const svg = ref<SVGSVGElement | null>(null)
const zieht = ref(false)
const grenze = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))
function setze(breit: number, kurz: number) {
  const neu = { ...props.beet, breit: grenze(breit, 1, props.reihen), kurz: grenze(kurz, 0, wieseLang.value) }
  if (neu.breit !== props.beet.breit || neu.kurz !== props.beet.kurz) emit('ziehen', neu)
}
function punkt(e: PointerEvent | MouseEvent) {
  const k = svg.value!.getBoundingClientRect(), mass = (LI + breite.value + RE) / k.width
  return { x: (e.clientX - k.left) * mass - LI - nTeil.value, y: (e.clientY - k.top) * mass - OB }
}
function start(e: PointerEvent) { if (!props.griff) return; zieht.value = true; svg.value?.setPointerCapture?.(e.pointerId); e.preventDefault() }
function bewege(e: PointerEvent) { if (!zieht.value || !props.griff) return; const p = punkt(e); setze(Math.round(p.y / M), Math.round(p.x / M)) }
let eben = false
function ende() { if (zieht.value) { zieht.value = false; eben = true; window.setTimeout(() => { eben = false }, 0) } }
/** Statt zu ziehen, darf man auch auf die Wiese tippen: Dorthin geht die Ecke */
function klick(e: MouseEvent) { if (!props.griff || eben) return; const p = punkt(e); if (p.y < 0 || p.y > hoehe.value) return; setze(Math.ceil(p.y / M), Math.ceil(p.x / M)) }
function taste(e: KeyboardEvent) {
  const d = ({ ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] } as Record<string, [number, number]>)[e.key]
  if (!d || !props.griff) return
  e.preventDefault(); setze(props.beet.breit + d[0], props.beet.kurz + d[1])
}
</script>

<template>
  <svg ref="svg" class="bf" :class="{ 'bf--klein': klein, 'bf--zieht': zieht, 'bf--griff': griff }" :viewBox="`0 0 ${LI + breite + RE} ${OB + hoehe + UN}`" :style="{ '--b': LI + breite + RE }" @pointermove="bewege" @pointerup="ende" @pointercancel="ende" @click="klick">
    <g :transform="`translate(${LI} ${OB})`">
      <g v-if="wiese !== undefined" class="bf__wiese">
        <rect x="0" y="0" :width="breite" :height="hoehe" rx="8" />
        <path v-for="r in reihen - 1" :key="`r${r}`" :d="`M0 ${r * M}H${breite}`" />
        <path v-for="s in wieseLang" :key="`s${s}`" :d="`M${nTeil + (s - 1) * M} 0V${hoehe}`" />
      </g>
      <!-- Teil mit unbekannter Länge: Reihen sind zu sehen, einzelne Meter nicht -->
      <template v-if="beet.lang">
        <g v-for="r in beet.breit" :key="`n${r}`">
          <rect v-for="l in beet.lang" :key="l" class="bf__n" :class="{ 'bf__hell': reiheHell(r - 1) }" :x="(l - 1) * N + 1.5" :y="(r - 1) * M + 1.5" :width="N - 3" :height="M - 3" rx="5" />
          <path v-for="l in beet.lang" :key="`f${l}`" class="bf__furche" :d="`M${(l - 1) * N + 14} ${(r - 0.5) * M}H${l * N - 14}`" />
        </g>
      </template>
      <g v-for="f in felder" :key="`${f.r}-${f.s}`" class="bf__feld" :transform="`translate(${nTeil + f.s * M} ${f.r * M})`">
        <rect class="bf__z" :class="{ 'bf__hell': feldHell(f) }" x="1.5" y="1.5" :width="M - 3" :height="M - 3" rx="5" />
        <path v-if="!klein" class="bf__spross" d="M20 29V19M20 21C14 21 12 17 12 13C17 13 20 16 20 21C20 16 23 13 28 13C28 17 26 21 20 21" />
      </g>
      <rect class="bf__rand" :class="{ 'bf__rand--hell': hell === 'rand' }" x="0" y="0" :width="w" :height="h" rx="7" />
      <!-- Masse: links die Breite, oben die Länge -->
      <g class="bf__masse">
        <path :d="`M-12 3V${h - 3}M-18 3H-6M-18 ${h - 3}H-6`" /><text class="bf__zahl" x="-32" :y="h / 2">{{ beet.breit }}</text>
        <template v-for="l in beet.lang" :key="l"><path :d="`M${(l - 1) * N + 3} -12H${l * N - 3}M${(l - 1) * N + 3} -18V-6M${l * N - 3} -18V-6`" /><text class="bf__zahl bf__zahl--n" :x="(l - 0.5) * N" :y="klein ? -40 : -34">n</text></template>
        <template v-if="beet.kurz"><path :d="`M${nTeil + 3} -12H${w - 3}M${nTeil + 3} -18V-6M${w - 3} -18V-6`" /><text class="bf__zahl" :x="nTeil + (beet.kurz * M) / 2" :y="klein ? -40 : -34">{{ beet.kurz }}</text></template>
      </g>
      <template v-if="tippbar">
        <rect class="bf__tipp" role="button" tabindex="0" aria-label="Die Fläche des Beets" x="12" y="12" :width="w - 24" :height="h - 24" rx="4" @click.stop="emit('tipp', 'flaeche')" @keydown.enter="emit('tipp', 'flaeche')" />
        <rect class="bf__tipp bf__tipp--rand" role="button" tabindex="0" aria-label="Der Rand des Beets" x="0" y="0" :width="w" :height="h" rx="7" @click.stop="emit('tipp', 'rand')" @keydown.enter="emit('tipp', 'rand')" />
      </template>
      <g v-if="griff" class="bf__griff" role="button" tabindex="0" :aria-label="`Ecke des Beets ziehen: ${beet.breit} Meter breit, Pfeiltasten ändern die Grösse`" :transform="`translate(${w} ${h})`" @pointerdown="start" @touchstart.prevent @keydown="taste" @click.stop>
        <circle class="bf__fang" r="30" /><circle r="15" /><path d="M-5 -5L5 5M5 0V5H0M-5 0V-5H0" />
      </g>
    </g>
  </svg>
</template>

<style scoped>
.bf { display: block; width: min(100%, calc(var(--b) * 1.35px)); margin: 0 auto; overflow: visible; }
.bf--klein { width: 100%; }
.bf--griff { cursor: pointer; }
.bf__wiese rect { fill: var(--st-tafel); stroke: var(--aufg-chip-rand); stroke-width: 1.5; }
.bf__wiese path { stroke: var(--aufg-chip-rand); stroke-width: 1; stroke-dasharray: 3 6; opacity: 0.7; }
.bf__n { fill: var(--st-jedes); transition: filter 0.3s; }
.bf__z { fill: var(--st-einmal); transition: fill 0.3s; }
.bf__hell { stroke: var(--aufg-gold-1); stroke-width: 3; filter: brightness(1.18); }
.bf__furche { fill: none; stroke: var(--farbe-kopf); stroke-width: 2; stroke-linecap: round; stroke-dasharray: 1 11; opacity: 0.4; }
.bf__spross { fill: none; stroke: var(--aufg-richtig); stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; opacity: 0.85; }
.bf__feld { animation: bf-da 0.35s ease-out; }
@keyframes bf-da { from { opacity: 0; } }
.bf__rand { fill: none; stroke: var(--aufg-gold-rand); stroke-width: 3; transition: stroke 0.2s, stroke-width 0.2s; pointer-events: none; }
.bf__rand--hell { stroke: var(--aufg-gold-1); stroke-width: 9; }
.bf__masse path { fill: none; stroke: var(--aufg-text-leise); stroke-width: 2; stroke-linecap: round; }
.bf__zahl { font-size: 27px; font-weight: 800; text-anchor: middle; dominant-baseline: central; fill: var(--aufg-frage-text); }
.bf__zahl--n { fill: var(--st-jedes); }
.bf__tipp { fill: transparent; stroke: transparent; cursor: pointer; }
.bf__tipp--rand { fill: none; stroke-width: 30; pointer-events: stroke; }
.bf__tipp:hover:not(.bf__tipp--rand) { fill: var(--aufg-faerbe-hover); }
.bf__tipp--rand:hover { stroke: var(--aufg-faerbe-hover); }
.bf__tipp:focus-visible, .bf__griff:focus-visible { outline: 3px solid var(--farbe-fokus); outline-offset: 2px; }
.bf__griff { cursor: grab; touch-action: none; }
.bf--zieht .bf__griff, .bf--zieht { cursor: grabbing; }
.bf__griff circle { fill: var(--aufg-gold-1); stroke: var(--farbe-kopf); stroke-width: 2.5; }
.bf__griff .bf__fang { fill: transparent; stroke: none; }
.bf__griff path { fill: none; stroke: var(--farbe-kopf); stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; pointer-events: none; }
.bf__griff:hover circle:not(.bf__fang) { filter: brightness(1.12); }
@media (max-width: 760px) { .bf__zahl { font-size: 33px; } .bf--klein .bf__zahl { font-size: 44px; } }
@media (prefers-reduced-motion: reduce) { .bf__feld { animation: none; } .bf__rand, .bf__n, .bf__z { transition: none; } }
</style>
