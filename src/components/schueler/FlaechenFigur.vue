<script setup lang="ts">
/* Zeichnet eine Figur aus Kästchen auf einem Gitter (Daten aus flaechenFigur.ts). Ein Kästchen ist 40 Einheiten gross.
   Mit «malbar» meldet das Bild, über welches Kästchen der Finger fährt, mit «randbar» die Stelle am Rand. */
import { computed, ref } from 'vue'
import { halbEcken, masse, randStuecke, type FFigur, type FTeppich, type Z } from '../../api/flaechenFigur'

const props = defineProps<{
  figur: FFigur
  /** Grösse des Gitters in Kästchen */
  b: number
  h: number
  /** Kästchen, die leuchten; alle anderen treten zurück */
  hell?: Z[]
  teppich?: FTeppich
  teppichWeg?: boolean
  zaun?: boolean
  /** Diese Kästchen gehören fest zur Figur (andere Farbe als die eigenen) */
  fest?: FFigur
  malbar?: boolean
  randbar?: boolean
  /** Kästchen unter der Tastatur */
  zeiger?: Z | null
  klein?: boolean
  alt?: string
}>()
const emit = defineEmits<{ start: [p: Z, e: PointerEvent]; bewegt: [p: Z]; ende: [] }>()
const M = 40, R = 16
const svg = ref<SVGSVGElement | null>(null)
const zieht = ref(false)
const lebt = computed(() => !!props.malbar || !!props.randbar)
/** Stelle in Kästchen, nicht gerundet */
function stelle(e: PointerEvent): Z {
  const r = svg.value!.getBoundingClientRect(), k = (props.b * M + 2 * R) / r.width
  return [((e.clientX - r.left) * k - R) / M, ((e.clientY - r.top) * k - R) / M]
}
function greif(e: PointerEvent) { if (!lebt.value || (e.pointerType === 'mouse' && e.button !== 0)) return; zieht.value = true; svg.value?.setPointerCapture?.(e.pointerId); emit('start', stelle(e), e) }
function schieb(e: PointerEvent) { if (zieht.value) emit('bewegt', stelle(e)) }
function los() { if (zieht.value) { zieht.value = false; emit('ende') } }
/** Kleine Bilder stehen in der Mitte ihres Feldes */
const mitte = computed<Z>(() => { if (!props.klein) return [0, 0]; const m = masse(props.figur); return [((props.b - m.b) / 2) * M, ((props.h - m.h) / 2) * M] })
const istHell = (p: Z) => !props.hell || props.hell.some((q) => q[0] === p[0] && q[1] === p[1])
const eck = (l: Z[]) => l.map(([x, y]) => `${x * M},${y * M}`).join(' ')
const zaunWeg = computed(() => (props.zaun ? randStuecke(props.figur.ganz).map(([a, b]) => `M${a[0] * M} ${a[1] * M}L${b[0] * M} ${b[1] * M}`).join('') : ''))
</script>

<template>
  <svg
    ref="svg" class="ff" :class="{ 'ff--lebt': lebt, 'ff--klein': klein }" :viewBox="`0 0 ${b * M + 2 * R} ${h * M + 2 * R}`" :style="{ '--b': b * M + 2 * R }"
    :role="malbar ? undefined : 'img'" :aria-hidden="malbar || undefined" :aria-label="malbar ? undefined : alt ?? 'Figur aus Kästchen'" @pointerdown="greif" @pointermove="schieb" @pointerup="los" @pointercancel="los"
  >
    <g :transform="`translate(${R + mitte[0]} ${R + mitte[1]})`">
      <g v-if="!klein" class="ff-netz"><path v-for="x in b + 1" :key="`x${x}`" :d="`M${(x - 1) * M} 0V${h * M}`" /><path v-for="y in h + 1" :key="`y${y}`" :d="`M0 ${(y - 1) * M}H${b * M}`" /></g>
      <g v-if="fest" class="ff-fest"><rect v-for="p in fest.ganz" :key="p.join()" :x="p[0] * M" :y="p[1] * M" :width="M" :height="M" /><polygon v-for="q in fest.halb" :key="`${q.x},${q.y}`" :points="eck(halbEcken(q))" /></g>
      <g class="ff-zellen" :class="{ 'ff-zellen--eigen': fest }">
        <rect v-for="p in figur.ganz" :key="p.join()" :class="{ 'ff-matt': !istHell(p) }" :x="p[0] * M" :y="p[1] * M" :width="M" :height="M" />
        <polygon v-for="q in figur.halb" :key="`h${q.x},${q.y}`" :class="{ 'ff-matt': hell }" :points="eck(halbEcken(q))" />
      </g>
      <path v-if="zaun" :d="zaunWeg" class="ff-zaun" />
      <g v-if="teppich" class="ff-teppich" :class="{ 'ff-teppich--weg': teppichWeg }">
        <rect :x="teppich.x * M" :y="teppich.y * M" :width="teppich.b * M" :height="teppich.h * M" rx="4" />
        <rect :x="teppich.x * M + 7" :y="teppich.y * M + 7" :width="teppich.b * M - 14" :height="teppich.h * M - 14" rx="3" class="ff-muster" />
      </g>
      <rect v-if="zeiger" :x="zeiger[0] * M + 2" :y="zeiger[1] * M + 2" :width="M - 4" :height="M - 4" class="ff-zeiger" />
      <slot />
    </g>
  </svg>
</template>

<style scoped>
.ff { display: block; width: min(100%, calc(var(--b) * 1px)); max-height: 380px; height: auto; margin: 0 auto; overflow: visible; }
.ff--lebt { touch-action: none; cursor: pointer; user-select: none; -webkit-user-select: none; }
.ff--klein { max-height: 96px; }
.ff-netz { fill: none; stroke: var(--aufg-trenner); stroke-width: 1.5; }
.ff-zellen rect, .ff-zellen polygon, .ff-fest rect, .ff-fest polygon { stroke: var(--aufg-karte); stroke-width: 2.5; stroke-linejoin: round; fill: var(--aufg-bild-blau); transition: opacity 0.3s; }
.ff-zellen--eigen rect, .ff-zellen--eigen polygon { fill: var(--aufg-bild-orange); }
.ff-zellen .ff-matt { opacity: 0.35; }
.ff-zaun { fill: none; stroke: var(--aufg-bild-orange); stroke-width: 6; stroke-linecap: round; }
.ff-teppich { transition: transform 0.9s ease-in, opacity 0.9s ease-in; }
.ff-teppich rect { fill: var(--aufg-bild-rosa); stroke: var(--aufg-karte); stroke-width: 2.5; }
.ff-teppich .ff-muster { fill: none; stroke-width: 2; stroke-dasharray: 6 5; }
.ff-teppich--weg { transform: translateY(-70px); opacity: 0; }
.ff-zeiger { fill: none; stroke: var(--aufg-gold-1); stroke-width: 4; }
@media (prefers-reduced-motion: reduce) { .ff-teppich, .ff-zellen rect { transition: none; } }
</style>
