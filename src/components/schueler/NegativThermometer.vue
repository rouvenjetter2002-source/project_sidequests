<script setup lang="ts">
/* Thermometer mit Strichen. «lebt»: Das Kind zieht die Säule mit dem Finger, der Maus oder den Pfeiltasten. Die eingestellte Zahl steht absichtlich nicht da. */
import { computed, ref } from 'vue'
import { mz } from '../../api/negativSpiel'

const props = defineProps<{ von: number; bis: number; jede: number; wert: number; lebt?: boolean; marke?: string }>()
const emit = defineEmits<{ setze: [wert: number] }>()
const H = 350, X = 90
const y = (v: number) => 20 + ((props.bis - v) / (props.bis - props.von)) * H
const zahlen = computed(() => Array.from({ length: props.bis - props.von + 1 }, (_, i) => props.von + i))
const svg = ref<SVGSVGElement | null>(null)
let zieht = false
const grenze = (v: number) => Math.min(props.bis, Math.max(props.von, Math.round(v)))
function folge(e: PointerEvent) {
  const m = svg.value?.getScreenCTM()
  if (!m) return
  emit('setze', grenze(props.bis - (((e.clientY - m.f) / m.d - 20) / H) * (props.bis - props.von)))
}
function greif(e: PointerEvent) { if (!props.lebt || (e.pointerType === 'mouse' && e.button !== 0)) return; zieht = true; svg.value?.setPointerCapture?.(e.pointerId); folge(e) }
function schieb(e: PointerEvent) { if (zieht && props.lebt) folge(e) }
function taste(e: KeyboardEvent) { const d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -1 : 0; if (d && props.lebt) { e.preventDefault(); emit('setze', grenze(props.wert + d)) } }
</script>

<template>
  <svg
    ref="svg" class="nt" :class="[{ 'nt--lebt': lebt }, marke]" viewBox="0 0 180 420" :role="lebt ? 'slider' : 'img'" :tabindex="lebt ? 0 : -1" aria-label="Thermometer" aria-orientation="vertical"
    :aria-valuemin="von" :aria-valuemax="bis" :aria-valuenow="Math.round(wert)" :aria-valuetext="`${mz(Math.round(wert))} Grad`" @pointerdown="greif" @pointermove="schieb" @pointerup="zieht = false" @pointercancel="zieht = false" @keydown="taste"
  >
    <rect width="180" height="420" class="nt-griff" />
    <rect :x="X - 13" y="6" width="26" height="390" rx="13" class="nt-glas" /><circle :cx="X" cy="394" r="21" class="nt-glas" />
    <rect :x="X - 6" :y="y(wert)" width="12" :height="394 - y(wert)" class="nt-saeule" /><circle :cx="X" cy="394" r="15" class="nt-saeule" />
    <template v-for="v in zahlen" :key="v">
      <path :d="`M${X + 16} ${y(v)}h${v % 5 === 0 ? 20 : 11}`" class="nt-strich" :class="{ 'nt-strich--null': v === 0 }" />
      <text v-if="v % jede === 0" :x="X + 72" :y="y(v) + 5" class="nt-zahl" :class="{ 'nt-zahl--null': v === 0, 'nt-zahl--gross': jede > 1 }">{{ mz(v) }}</text>
    </template>
    <g v-if="lebt" :transform="`translate(${X - 36} ${y(wert)})`" class="nt-knopf"><path d="M20 0L-4 -13V13Z" /></g>
    <text x="22" y="24" class="nt-einheit">°C</text>
  </svg>
</template>

<style scoped>
.nt { user-select: none; -webkit-user-select: none; display: block; width: min(56%, 200px); height: auto; margin: 0 auto; border: var(--linie-mittel) solid transparent; border-radius: var(--radius); }
.nt--lebt { touch-action: none; cursor: grab; }
.nt:focus { outline: none; }
.nt:focus-visible { outline: var(--linie-aktiv) solid var(--aufg-gold-1); }
.nt-griff { fill: transparent; }
.nt-glas { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-text-klein); stroke-width: 2; }
.nt-saeule { fill: var(--aufg-falsch-1); }
.nt-strich { stroke: var(--aufg-text-klein); stroke-width: 2; }
.nt-strich--null { stroke: var(--aufg-gold-1); stroke-width: 4; }
.nt-zahl { fill: var(--aufg-frage-text); font-size: 14px; font-weight: 700; text-anchor: end; }
.nt-zahl--gross { font-size: 18px; }
.nt-zahl--null { fill: var(--aufg-gold-1); }
.nt-einheit { fill: var(--aufg-text-klein); font-size: 17px; font-weight: 700; }
.nt-knopf { fill: var(--aufg-gold-1); stroke: var(--aufg-karte); stroke-width: 2; stroke-linejoin: round; }
.nt.ns-richtig { border-color: var(--aufg-richtig); }
.nt.ns-fast { border-color: var(--aufg-fast-ring); }
.nt.ns-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
</style>
