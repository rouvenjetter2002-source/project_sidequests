<script setup lang="ts">
/* Haus mit Lift: ein Stockwerk pro Zahl, unter dem Boden liegen die Untergeschosse. «lebt»: Das Kind zieht den Lift mit dem Finger, der Maus oder den Pfeiltasten. */
import { computed, ref } from 'vue'
import { mz } from '../../api/negativSpiel'

const props = defineProps<{ von: number; bis: number; wert: number; /** Hier ist der Lift gestartet */ start?: number; lebt?: boolean; marke?: string }>()
const emit = defineEmits<{ setze: [wert: number] }>()
const R = 28, DACH = 34
const H = computed(() => DACH + (props.bis - props.von + 1) * R + 8)
/** Oberer Rand eines Stockwerks */
const y = (v: number) => DACH + (props.bis - v) * R
const stoecke = computed(() => Array.from({ length: props.bis - props.von + 1 }, (_, i) => props.bis - i))
const svg = ref<SVGSVGElement | null>(null)
let zieht = false
const grenze = (v: number) => Math.min(props.bis, Math.max(props.von, Math.round(v)))
function folge(e: PointerEvent) {
  const r = svg.value?.getBoundingClientRect()
  if (r) emit('setze', grenze(props.bis - ((((e.clientY - r.top) / r.height) * H.value - DACH) / R - 0.5)))
}
function greif(e: PointerEvent) { if (!props.lebt || (e.pointerType === 'mouse' && e.button !== 0)) return; zieht = true; svg.value?.setPointerCapture?.(e.pointerId); folge(e) }
function schieb(e: PointerEvent) { if (zieht && props.lebt) folge(e) }
function taste(e: KeyboardEvent) { const d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -1 : 0; if (d && props.lebt) { e.preventDefault(); emit('setze', grenze(props.wert + d)) } }
</script>

<template>
  <svg
    ref="svg" class="nh" :class="[{ 'nh--lebt': lebt }, marke]" :viewBox="`0 0 230 ${H}`" :role="lebt ? 'slider' : 'img'" :tabindex="lebt ? 0 : -1" aria-label="Haus mit Lift" aria-orientation="vertical"
    :aria-valuemin="von" :aria-valuemax="bis" :aria-valuenow="Math.round(wert)" :aria-valuetext="`Stock ${mz(Math.round(wert))}`" @pointerdown="greif" @pointermove="schieb" @pointerup="zieht = false" @pointercancel="zieht = false" @keydown="taste"
  >
    <rect width="230" :height="y(0) + R" class="nh-luft" /><rect :y="y(0) + R" width="230" :height="H - y(0) - R" class="nh-erde" />
    <path :d="`M52 ${DACH}L115 6L178 ${DACH}Z`" class="nh-dach" />
    <g v-for="v in stoecke" :key="v">
      <rect x="58" :y="y(v)" width="114" :height="R" :class="v < 0 ? 'nh-keller' : 'nh-wand'" />
      <template v-if="v > 0"><rect x="65" :y="y(v) + 8" width="15" height="12" class="nh-fenster" /><rect x="150" :y="y(v) + 8" width="15" height="12" class="nh-fenster" /></template>
      <rect v-else-if="v === 0" x="148" :y="y(v) + 6" width="14" :height="R - 6" class="nh-tuer" />
      <text x="46" :y="y(v) + R / 2 + 6" class="nh-zahl" :class="{ 'nh-zahl--null': v === 0 }">{{ mz(v) }}</text>
    </g>
    <rect x="92" :y="DACH" width="46" :height="(bis - von + 1) * R" class="nh-schacht" />
    <path v-for="v in stoecke" :key="`l${v}`" :d="`M58 ${y(v)}H172`" class="nh-decke" />
    <path :d="`M0 ${y(0) + R}H230`" class="nh-boden" />
    <g v-if="start !== undefined"><rect x="96" :y="y(start) + 3" width="38" :height="R - 6" rx="3" class="nh-start" /><text x="180" :y="y(start) + R / 2 + 5" class="nh-text">Start</text></g>
    <path :d="`M115 ${DACH}V${y(wert) + 4}`" class="nh-seil" />
    <g :transform="`translate(0 ${y(wert)})`"><rect x="95" y="2" width="40" :height="R - 4" rx="4" class="nh-lift" /><path :d="`M115 4V${R - 4}`" class="nh-spalt" /></g>
  </svg>
</template>

<style scoped>
.nh { display: block; width: min(68%, 230px); height: auto; margin: 0 auto; border: var(--linie-mittel) solid transparent; border-radius: var(--radius); user-select: none; -webkit-user-select: none; }
.nh--lebt { touch-action: none; cursor: grab; }
.nh:focus { outline: none; }
.nh:focus-visible { outline: var(--linie-aktiv) solid var(--aufg-gold-1); }
.nh-luft { fill: var(--aufg-bild-blau); opacity: 0.22; }
.nh-erde { fill: var(--aufg-antwort-b-kante); opacity: 0.6; }
.nh-dach { fill: var(--aufg-bild-orange); }
.nh-wand { fill: var(--aufg-antwort-a-kante); }
.nh-keller { fill: var(--aufg-antwort-f-kante); }
.nh-fenster { fill: var(--aufg-frage-text); opacity: 0.75; }
.nh-tuer { fill: var(--aufg-antwort-b-kante); }
.nh-schacht { fill: var(--aufg-karte); }
.nh-decke { stroke: var(--aufg-text-klein); stroke-width: 1.5; opacity: 0.6; }
.nh-boden { stroke: var(--aufg-gold-1); stroke-width: 3; }
.nh-seil { stroke: var(--aufg-text-klein); stroke-width: 2; }
.nh-lift { fill: var(--aufg-gold-1); stroke: var(--aufg-karte); stroke-width: 2; }
.nh-spalt { stroke: var(--aufg-karte); stroke-width: 2; }
.nh-start { fill: none; stroke: var(--aufg-gold-1); stroke-width: 2; stroke-dasharray: 5 4; }
.nh-zahl { fill: var(--aufg-frage-text); font-size: 18px; font-weight: 700; text-anchor: end; }
.nh-zahl--null { fill: var(--aufg-gold-1); }
.nh-text { fill: var(--aufg-frage-text); font-size: 16px; font-weight: 700; }
.nh.ns-richtig { border-color: var(--aufg-richtig); }
.nh.ns-fast { border-color: var(--aufg-fast-ring); }
.nh.ns-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
</style>
