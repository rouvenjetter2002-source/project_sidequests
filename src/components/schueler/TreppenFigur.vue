<script setup lang="ts">
/* Treppe aus Kästchen: Reihe 1 hat 1 Kästchen, jede weitere 1 mehr. Auf Wunsch mit einer zweiten, gleichen Treppe, die sich dreht und ein Rechteck ergibt.
   Gemeinsam für Theorie, Plakat, Lernkontrolle und Stationen. */
import { computed, ref } from 'vue'
import type { StufenBild } from '../../api/lernenSek2L2Treppe'

const props = withDefaults(defineProps<{
  bild: StufenBild
  /** Plakat: ohne Bewegung */
  still?: boolean
  /** Das Kind darf die Treppe anfassen */
  aktiv?: boolean
  /** Leere Reihe: so viele Kästchen liegen darin */
  gelegt?: number
  /** Zweite Treppe: so oft um einen Viertel gedreht, liegt sie schon auf dem Platz? */
  viertel?: number
  daran?: boolean
  /** Die zweite Treppe wird gerade gezogen */
  fort?: boolean
  ueber?: boolean
  /** Die Treppe lässt sich grösser und kleiner ziehen, bis zu so vielen Reihen */
  max?: number
}>(), { gelegt: 0, viertel: 0, max: 0 })
const emit = defineEmits<{ greif: [e: PointerEvent]; tippe: []; reihe: [k: number]; reihen: [n: number] }>()

const K = 20
const n = computed(() => props.bild.reihen)
const spalten = computed(() => (props.bild.breit ? 2 * props.bild.platz + 3 : Math.max(props.bild.platz + 1, props.bild.leer ?? 0)))
/** Schrift und Rand wachsen mit der Zeichnung, damit die Zahlen immer gleich gross aussehen */
const f = computed(() => Math.max(props.bild.platz * K * 0.12, spalten.value * K * 0.058))
const rand = computed(() => (props.bild.seiten || props.bild.zahlen || props.bild.breit ? f.value * 2 : K / 2))
const box = computed(() => `${-rand.value} ${-rand.value} ${spalten.value * K + 2 * rand.value} ${props.bild.platz * K + rand.value + K / 2}`)
const alle = (m: number) => Array.from({ length: m }, (_, i) => i + 1)
const zellen = computed(() => !props.bild.schema)
const stufenPfad = (von: number, bis: number) => `M0 ${(von - 1) * K} ${alle(bis - von + 1).map((i) => `H${(von + i - 1) * K} v${K}`).join(' ')} H0 Z`

const liegtDaran = computed(() => props.bild.zweite === 'daran' || (props.bild.zweite === 'neben' && !!props.daran))
/** Am Platz in der Mitte, neben der zweiten Treppe ganz am Rand */
const xErste = computed(() => (props.bild.zweite === 'neben' ? 0.5 : props.bild.zweite === 'daran' ? (spalten.value - n.value - 1) / 2 : (spalten.value - (props.bild.leer ? Math.max(n.value, props.bild.leer) : props.max ? props.max : n.value)) / 2) * K)
const xZweite = computed(() => (liegtDaran.value ? xErste.value + K : (n.value + 2.5) * K))
const grad = computed(() => (props.bild.zweite === 'daran' ? 180 : props.viertel * 90))

const flaeche = ref<SVGSVGElement | null>(null)
function ort(e: PointerEvent): { x: number; y: number } {
  const m = flaeche.value!.getScreenCTM()!.inverse()
  return { x: (e.clientX * m.a + m.e - xErste.value) / K, y: (e.clientY * m.d + m.f) / K }
}
/** Leere Reihe: antippen oder darüberziehen legt bis dorthin. Nochmals auf das letzte Kästchen tippen nimmt es weg */
let legt = false
function legen(e: PointerEvent, los = false) {
  if (!props.aktiv || (los && e.pointerType === 'mouse' && e.button !== 0)) return
  if (los) { legt = true; (e.currentTarget as Element).setPointerCapture(e.pointerId) } else if (!legt) return
  const k = Math.min(props.bild.leer!, Math.max(los ? 1 : 0, Math.ceil(ort(e).x)))
  emit('reihe', los && k === props.gelegt ? k - 1 : k)
}
let zieht = false
function groesse(e: PointerEvent, los = false) {
  if (!props.aktiv || !props.max || (los && e.pointerType === 'mouse' && e.button !== 0)) return
  if (los) { zieht = true; (e.currentTarget as Element).setPointerCapture(e.pointerId) } else if (!zieht) return
  emit('reihen', Math.min(props.max, Math.max(1, Math.ceil(ort(e).y))))
}
function taste(e: KeyboardEvent) {
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
  if (!d || !props.aktiv) return
  e.preventDefault(); emit('reihe', Math.min(props.bild.leer!, Math.max(0, props.gelegt + d)))
}
</script>

<template>
  <svg ref="flaeche" class="sf" :class="{ 'sf--still': still, 'sf--ziehen': aktiv && max }" :viewBox="box" :style="{ '--breite': spalten * K + 2 * rand, '--hoehe': bild.platz * K + rand + K / 2 }" role="group" :aria-label="`Treppe mit ${bild.schema ? 'vielen' : n} Reihen`" @pointerdown="groesse($event, true)" @pointermove="groesse($event)" @pointerup="zieht = false" @pointercancel="zieht = false">
    <rect v-if="max" class="sf__fang" :x="xErste" y="0" :width="max * K" :height="max * K" />
    <!-- Der leere Platz für die zweite Treppe -->
    <g v-if="bild.zweite === 'neben' && aktiv" data-ziel="platz" :transform="`translate(${xErste} 0)`">
      <rect class="sf__fang" x="0" y="0" :width="(n + 1) * K" :height="n * K" />
      <path class="sf__platz" :class="{ 'sf__platz--ueber': ueber }" :d="`M${K} 0 H${(n + 1) * K} V${n * K} ${alle(n).map((i) => `h${-K} ${i < n ? `v${-K}` : ''}`).join(' ')} Z`" />
    </g>
    <g class="sf__teil" :style="{ transform: `translate(${xErste}px, 0)` }">
      <g v-if="zellen">
        <g v-for="i in n" :key="i" class="sf__reihe" :class="{ 'sf__reihe--neu': i > n - (bild.neu ?? 0) }" :style="{ '--wann': `${bild.neu || max ? 0 : (0.6 * i) / n}s` }">
          <rect v-for="j in i" :key="j" :x="(j - 1) * K + 0.6" :y="(i - 1) * K + 0.6" :width="K - 1.2" :height="K - 1.2" rx="2.4" />
        </g>
      </g>
      <path v-else class="sf__ganz" :d="stufenPfad(1, n)" />
      <path v-if="bild.geplant" class="sf__platz" :d="stufenPfad(n + 1, n + bild.geplant)" />
      <template v-if="bild.zahlen"><text v-for="i in n" :key="i" class="sf__zahl" :x="i * K + f * 0.45" :y="(i - 0.5) * K" dy="0.36em" :font-size="Math.min(f, K * 0.9)">{{ i }}</text></template>
      <!-- Die leere Reihe -->
      <g v-if="bild.leer" class="sf__leer" role="slider" tabindex="0" aria-label="Kästchen in der leeren Reihe" aria-valuemin="0" :aria-valuemax="bild.leer" :aria-valuenow="gelegt" @pointerdown="legen($event, true)" @pointermove="legen($event)" @pointerup="legt = false" @pointercancel="legt = false" @keydown="taste">
        <rect v-for="j in bild.leer" :key="j" :class="{ 'sf__liegt': j <= gelegt }" :x="(j - 1) * K + 0.8" :y="n * K + 0.8" :width="K - 1.6" :height="K - 1.6" rx="2.4" />
      </g>
    </g>
    <g v-if="bild.zweite" class="sf__teil sf__zweite" :class="{ 'sf__zweite--fort': fort, 'sf__zweite--griff': aktiv }" :style="{ transform: `translate(${xZweite}px, 0) rotate(${grad}deg)`, transformOrigin: `${(n * K) / 2}px ${(n * K) / 2}px` }" @pointerdown="aktiv && emit('greif', $event)" @click="aktiv && emit('tippe')">
      <rect v-if="aktiv" class="sf__fang" x="0" y="0" :width="daran ? 0 : n * K" :height="n * K" />
      <template v-if="zellen"><template v-for="i in n" :key="i"><rect v-for="j in i" :key="j" :x="(j - 1) * K + 0.6" :y="(i - 1) * K + 0.6" :width="K - 1.2" :height="K - 1.2" rx="2.4" /></template></template>
      <path v-else :d="stufenPfad(1, n)" />
    </g>
    <g v-if="bild.seiten" class="sf__seiten" :transform="`translate(${xErste} 0)`" :font-size="f">
      <text :x="-f * 0.5" :y="(n * K) / 2" dy="0.36em" text-anchor="end">{{ bild.seiten[0] }}</text>
      <text :x="((n + 1) * K) / 2" :y="-f * 0.5" text-anchor="middle">{{ bild.seiten[1] }}</text>
    </g>
  </svg>
</template>

<style scoped>
/* So hoch wie die Zeichnung sein darf, aber nie grössere Kästchen als --k-max */
.sf { display: block; user-select: none; -webkit-user-select: none; width: 100%; max-width: calc(var(--breite) / 20 * var(--k-max, 30px)); max-height: var(--hoch, 270px); margin: 0 auto; color: var(--aufg-frage-text); font-variant-numeric: tabular-nums; }
.sf--ziehen { cursor: ns-resize; touch-action: none; }
.sf rect, .sf path { fill: var(--aufg-antwort-a-1); }
.sf .sf__reihe--neu rect, .sf .sf__liegt, .sf .sf__zweite rect, .sf .sf__zweite path { fill: var(--aufg-antwort-b-2); }
.sf rect.sf__fang { fill: transparent; }
.sf .sf__platz { fill: var(--aufg-faerbe-leer); stroke: var(--aufg-gold-rand); stroke-width: 1.5; stroke-dasharray: 5 4; vector-effect: non-scaling-stroke; }
.sf .sf__platz--ueber { stroke: var(--aufg-gold-1); stroke-width: 2.5; }
.sf__teil { transition: transform 0.9s ease-in-out; }
.sf__reihe { animation: sf-rein 0.3s ease-out backwards; animation-delay: var(--wann); }
.sf__zweite { animation: sf-rein 0.4s ease-out; }
.sf__zweite--griff { cursor: grab; touch-action: none; transition-duration: 0.25s; opacity: 0.85; }
.sf__zweite--fort { opacity: 0.25; }
.sf__leer { cursor: pointer; touch-action: none; outline: none; }
.sf .sf__leer rect:not(.sf__liegt) { fill: var(--aufg-faerbe-leer); stroke: var(--aufg-gold-rand); stroke-dasharray: 3 2; }
.sf__leer:focus-visible rect { stroke: var(--aufg-gold-1); }
.sf text { fill: var(--aufg-gold-text); font-weight: 800; }
.sf__seiten text { animation: sf-rein 0.4s ease-out; }
.sf--still * { animation: none; transition: none; }
@keyframes sf-rein { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .sf * { animation: none; transition: none; } }
@media (max-width: 760px) { .sf { max-height: var(--hoch, 190px); } }
</style>
