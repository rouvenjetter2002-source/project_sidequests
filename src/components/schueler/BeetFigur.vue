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
  /** Schnur zum Teilen: steht so viele Meter rechts vom türkisen Teil (−1 = mitten im türkisen Teil) */
  schnur?: number
  /** Hier ist das Beet geteilt, die Teile liegen getrennt. «teilbar» hält den Platz dafür frei */
  luecke?: number
  teilbar?: boolean
  /** Nur der Platz für die Lücke, ohne Platz für den Griff der Schnur */
  teilbarPlatz?: boolean
  /** Flächen, die in den beiden Teilen stehen */
  texte?: string[]
  /** Ein graues Beet, das rechts angelegt ist (darf eine andere Breite haben) */
  anhang?: { breit: number; kurz: number }
}>()
const emit = defineEmits<{ ziehen: [b: BeetMass]; tipp: [wo: 'rand' | 'flaeche']; schnur: [bei: number] }>()

/* Ein Meter ist 40 Einheiten breit. n ist absichtlich kein Vielfaches davon: Man kann seine Länge nicht abzählen. */
const M = 40, LI = 46, SPALT = 22
/** Griff der Schnur: auf der kleinen Zeichnung grösser, damit ihn ein Finger trifft */
const GR = props.klein ? 30 : 21
const OB = props.klein ? 58 : 50, RE = props.anhang !== undefined ? 46 : props.klein ? 4 : 24, UN = props.teilbar ? 2 * GR + 12 : props.klein ? 4 : 24
/* Auf der Wiese ist bei 2n jedes n kürzer gezeichnet, damit die Wiese gleich gross bleibt */
const N = computed(() => (props.wiese !== undefined && props.beet.lang > 1 ? 92 : 144))
const wieseLang = computed(() => (props.wiese ?? 0) - (props.beet.lang > 1 ? 1 : 0))
const nTeil = computed(() => props.beet.lang * N.value)
const graue = computed(() => props.anhang ?? { breit: props.beet.breit, kurz: props.beet.kurz })
/** Linker Rand des Meters s (0 = gleich rechts vom türkisen Teil); nach dem Teilen rückt der rechte Teil weg */
const stelle = (s: number, rechts = true) => nTeil.value + s * M + (props.luecke !== undefined && (s > props.luecke || (s === props.luecke && rechts)) ? SPALT : 0)
/** Beschriftung oben: jedes n, dann die Meter. Eine Schnur teilt die Meter in zwei Zahlen */
const segmente = computed(() => {
  const k = graue.value.kurz, bei = props.luecke ?? props.schnur ?? 0
  const grenzen = bei > 0 && bei < k ? [0, bei, k] : [0, k]
  return [
    ...Array.from({ length: props.beet.lang }, (_, l) => ({ x: l * N.value, b: N.value, t: 'n', n: true })),
    ...(k ? grenzen.slice(1).map((g, i) => ({ x: stelle(grenzen[i]), b: (g - grenzen[i]) * M, t: String(g - grenzen[i]), n: false })) : []),
  ]
})
const schnurX = computed(() => (props.schnur === undefined ? 0 : props.schnur < 0 ? nTeil.value - N.value / 2 : nTeil.value + props.schnur * M))
const w = computed(() => nTeil.value + props.beet.kurz * M)
const h = computed(() => props.beet.breit * M)
const breite = computed(() => (props.wiese !== undefined ? nTeil.value + wieseLang.value * M : (props.platz ?? 0) * M || w.value) + (props.teilbar || props.teilbarPlatz ? SPALT : 0))
const hoehe = computed(() => props.reihen * M)
const felder = computed(() => Array.from({ length: graue.value.breit * graue.value.kurz }, (_, i) => ({ r: Math.floor(i / graue.value.kurz), s: i % graue.value.kurz })))
const feldHell = (f: { r: number; s: number }) => (props.hell === 'feld' ? f.r === 0 && f.s === 0 : props.hell === 'reihe' ? f.r === 0 : props.hell === 'plus' || props.hell === 'flaeche')
const reiheHell = (r: number) => (props.hell === 'reihe' && r === 0) || props.hell === 'flaeche'

const svg = ref<SVGSVGElement | null>(null)
const zieht = ref(false)
const grenze = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))
function setze(breit: number, kurz: number) {
  const neu = { ...props.beet, breit: grenze(breit, 1, props.reihen), kurz: grenze(kurz, 0, wieseLang.value) }
  if (neu.breit !== props.beet.breit || neu.kurz !== props.beet.kurz) emit('ziehen', neu)
}
/** Die Schnur springt von Meter zu Meter; im türkisen Teil gibt es nur eine Stelle, dort kennt man die Meter nicht */
function spanne(x: number) {
  const s = props.beet.lang && x < -M / 2 ? -1 : grenze(Math.round(x / M), props.beet.lang ? 0 : 1, props.beet.kurz)
  if (s !== props.schnur) emit('schnur', s)
}
const lebt = () => !!props.griff || props.schnur !== undefined
function punkt(e: PointerEvent | MouseEvent) {
  const k = svg.value!.getBoundingClientRect(), mass = (LI + breite.value + RE) / k.width
  return { x: (e.clientX - k.left) * mass - LI - nTeil.value, y: (e.clientY - k.top) * mass - OB }
}
function start(e: PointerEvent) { if (!lebt()) return; zieht.value = true; svg.value?.setPointerCapture?.(e.pointerId); e.preventDefault() }
function bewege(e: PointerEvent) { if (!zieht.value || !lebt()) return; const p = punkt(e); if (props.schnur !== undefined) spanne(p.x); else setze(Math.round(p.y / M), Math.round(p.x / M)) }
let eben = false
function ende() { if (zieht.value) { zieht.value = false; eben = true; window.setTimeout(() => { eben = false }, 0) } }
/** Statt zu ziehen, darf man auch auf die Wiese tippen: Dorthin geht die Ecke */
function klick(e: MouseEvent) { if (!lebt() || eben) return; const p = punkt(e); if (props.schnur !== undefined) { spanne(p.x); return } if (p.y < 0 || p.y > hoehe.value) return; setze(Math.ceil(p.y / M), Math.ceil(p.x / M)) }
function taste(e: KeyboardEvent) {
  const d = ({ ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] } as Record<string, [number, number]>)[e.key]
  if (!d || !lebt()) return
  e.preventDefault()
  if (props.schnur !== undefined) { if (d[1]) emit('schnur', grenze(props.schnur + d[1], props.beet.lang ? -1 : 1, props.beet.kurz)); return }
  setze(props.beet.breit + d[0], props.beet.kurz + d[1])
}
</script>

<template>
  <svg ref="svg" class="bf" :class="{ 'bf--klein': klein, 'bf--zieht': zieht, 'bf--griff': griff || schnur !== undefined }" :viewBox="`0 0 ${LI + breite + RE} ${OB + hoehe + UN}`" :style="{ '--b': LI + breite + RE }" @pointermove="bewege" @pointerup="ende" @pointercancel="ende" @click="klick">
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
          <path v-for="l in texte ? 0 : beet.lang" :key="`f${l}`" class="bf__furche" :d="`M${(l - 1) * N + 14} ${(r - 0.5) * M}H${l * N - 14}`" />
        </g>
      </template>
      <g v-for="f in felder" :key="`${f.r}-${f.s}`" class="bf__feld" :transform="`translate(${stelle(f.s)} ${f.r * M})`">
        <rect class="bf__z" :class="{ 'bf__hell': feldHell(f) }" x="1.5" y="1.5" :width="M - 3" :height="M - 3" rx="5" />
        <path v-if="!klein && !texte" class="bf__spross" d="M20 29V19M20 21C14 21 12 17 12 13C17 13 20 16 20 21C20 16 23 13 28 13C28 17 26 21 20 21" />
      </g>
      <template v-if="luecke !== undefined">
        <rect class="bf__rand" x="0" y="0" :width="stelle(luecke, false)" :height="h" rx="7" />
        <rect class="bf__rand" :x="stelle(luecke)" y="0" :width="(beet.kurz - luecke) * M" :height="h" rx="7" />
      </template>
      <rect v-else class="bf__rand" :class="{ 'bf__rand--hell': hell === 'rand' }" x="0" y="0" :width="w" :height="h" rx="7" />
      <rect v-if="anhang?.kurz" class="bf__rand" :x="nTeil" y="0" :width="anhang.kurz * M" :height="anhang.breit * M" rx="7" />
      <template v-if="texte">
        <text class="bf__text" :class="{ 'bf__text--n': beet.lang }" :x="stelle(luecke ?? 0, false) / 2" :y="h / 2">{{ texte[0] }}</text>
        <text class="bf__text" :x="(stelle(luecke ?? 0) + stelle(beet.kurz)) / 2" :y="h / 2">{{ texte[1] }}</text>
      </template>
      <!-- Masse: links die Breite, oben die Länge -->
      <g class="bf__masse">
        <path :d="`M-12 3V${h - 3}M-18 3H-6M-18 ${h - 3}H-6`" /><text class="bf__zahl" x="-32" :y="h / 2">{{ beet.breit }}</text>
        <template v-if="anhang?.kurz"><path :d="`M${nTeil + anhang.kurz * M + 12} 3V${anhang.breit * M - 3}M${nTeil + anhang.kurz * M + 6} 3h12M${nTeil + anhang.kurz * M + 6} ${anhang.breit * M - 3}h12`" /><text class="bf__zahl" :x="nTeil + anhang.kurz * M + 32" :y="(anhang.breit * M) / 2">{{ anhang.breit }}</text></template>
        <template v-for="(g, i) in segmente" :key="i"><path :d="`M${g.x + 3} -12H${g.x + g.b - 3}M${g.x + 3} -18V-6M${g.x + g.b - 3} -18V-6`" /><text class="bf__zahl" :class="{ 'bf__zahl--n': g.n }" :x="g.x + g.b / 2" :y="klein ? -40 : -34">{{ g.t }}</text></template>
      </g>
      <template v-if="tippbar">
        <rect class="bf__tipp" role="button" tabindex="0" aria-label="Die Fläche des Beets" x="12" y="12" :width="w - 24" :height="h - 24" rx="4" @click.stop="emit('tipp', 'flaeche')" @keydown.enter="emit('tipp', 'flaeche')" />
        <rect class="bf__tipp bf__tipp--rand" role="button" tabindex="0" aria-label="Der Rand des Beets" x="0" y="0" :width="w" :height="h" rx="7" @click.stop="emit('tipp', 'rand')" @keydown.enter="emit('tipp', 'rand')" />
      </template>
      <g v-if="schnur !== undefined" class="bf__griff" role="button" tabindex="0" aria-label="Schnur ziehen, Pfeiltasten verschieben sie" :transform="`translate(${schnurX} 0)`" @pointerdown="start" @touchstart.prevent @keydown="taste" @click.stop>
        <path class="bf__schnur" :d="`M0 -6V${h + 14}`" /><rect class="bf__fang" :x="-2 * GR" y="-6" :width="4 * GR" :height="h + 2 * GR + 18" />
        <circle :cy="h + GR + 8" :r="GR" /><path :transform="`translate(0 ${h + GR + 8}) scale(${GR / 15})`" d="M-7 0H7M-4 -4L-8 0L-4 4M4 -4L8 0L4 4" />
      </g>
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
/* Beamer auf hellem Grund: dunkles Türkis, damit man das n auch hinten im Zimmer liest */
:global([data-beamer='hell'] .bf__zahl--n) { fill: var(--aufg-chip-akzent); }
.bf__tipp { fill: transparent; stroke: transparent; cursor: pointer; }
.bf__tipp--rand { fill: none; stroke-width: 30; pointer-events: stroke; }
.bf__tipp:hover:not(.bf__tipp--rand) { fill: var(--aufg-faerbe-hover); }
.bf__tipp--rand:hover { stroke: var(--aufg-faerbe-hover); }
.bf__tipp:focus-visible, .bf__griff:focus-visible { outline: 3px solid var(--farbe-fokus); outline-offset: 2px; }
.bf__griff { cursor: grab; touch-action: none; }
.bf--zieht .bf__griff, .bf--zieht { cursor: grabbing; }
.bf__griff circle { fill: var(--aufg-gold-1); stroke: var(--farbe-kopf); stroke-width: 2.5; }
.bf__griff .bf__schnur { stroke: var(--aufg-gold-1); stroke-width: 5; stroke-dasharray: 9 6; }
.bf__text { font-size: 34px; font-weight: 800; text-anchor: middle; dominant-baseline: central; fill: var(--aufg-frage-text); stroke: var(--st-einmal); stroke-width: 9; paint-order: stroke; stroke-linejoin: round; }
.bf__text--n { fill: var(--farbe-kopf); stroke: var(--st-jedes); }
.bf__griff .bf__fang { fill: transparent; stroke: none; }
.bf__griff path { fill: none; stroke: var(--farbe-kopf); stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; pointer-events: none; }
.bf__griff:hover circle:not(.bf__fang) { filter: brightness(1.12); }
@media (max-width: 760px) { .bf__zahl { font-size: 33px; } }
.bf--klein .bf__zahl { font-size: 44px; }
.bf--klein .bf__text { font-size: 48px; }
@media (prefers-reduced-motion: reduce) { .bf__feld { animation: none; } .bf__rand, .bf__n, .bf__z { transition: none; } }
</style>
