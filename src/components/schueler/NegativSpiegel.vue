<script setup lang="ts">
/* Zahlenstrahl mit einem Spiegel bei der Null. Das Kind tippt oder zieht den zweiten Frosch an seinen Platz. Die gewählte Zahl steht absichtlich nicht da. */
import { ref } from 'vue'
import { mz } from '../../api/negativSpiel'
import NegativStrahl from './NegativStrahl.vue'

const props = defineProps<{ von: number; bis: number; sitzt: number; wert: number | null; lebt?: boolean; marke?: string }>()
const emit = defineEmits<{ setze: [wert: number] }>()
const strahl = ref<InstanceType<typeof NegativStrahl> | null>(null)
let zieht = false
const grenze = (v: number) => Math.min(props.bis, Math.max(props.von, Math.round(v)))
function folge(e: PointerEvent) {
  if (!strahl.value) return
  /* Über die gezeichnete Breite rechnen: Das stimmt auch, wenn die Seite verkleinert ist */
  const svg = strahl.value.$el as SVGSVGElement, r = svg.getBoundingClientRect(), klick = ((e.clientX - r.left) / r.width) * svg.viewBox.baseVal.width + svg.viewBox.baseVal.x
  const a = strahl.value.x(props.von), b = strahl.value.x(props.bis)
  emit('setze', grenze(props.von + ((klick - a) / (b - a)) * (props.bis - props.von)))
}
function greif(e: PointerEvent) { if (!props.lebt || (e.pointerType === 'mouse' && e.button !== 0)) return; zieht = true; (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId); folge(e) }
function schieb(e: PointerEvent) { if (zieht && props.lebt) folge(e) }
const rueck = (d: number) => { if (props.lebt) emit('setze', grenze((props.wert ?? 0) + d)) }
function taste(e: KeyboardEvent) { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d && props.lebt) { e.preventDefault(); rueck(d) } }
</script>

<template>
  <div class="np">
    <div
      class="np-strahl" :class="[{ 'np-strahl--lebt': lebt }, marke]" :role="lebt ? 'slider' : 'img'" :tabindex="lebt ? 0 : -1" aria-label="Zahlenstrahl mit Spiegel bei der Null" :aria-valuemin="von" :aria-valuemax="bis" :aria-valuenow="wert ?? 0" :aria-valuetext="wert === null ? 'noch nicht gesetzt' : mz(wert)"
      @pointerdown="greif" @pointermove="schieb" @pointerup="zieht = false" @pointercancel="zieht = false" @keydown="taste"
    >
      <NegativStrahl ref="strahl" :von="von" :bis="bis" :strich="1" :schrift="[0, 1]" :froesche="[{ x: sitzt, blass: wert !== null }, ...(wert === null ? [] : [{ x: wert }])]" flach alt="Zahlenstrahl mit Frosch">
        <template #default="{ x }"><path :d="`M${x(0)} 62V126`" class="np-spiegel" /></template>
      </NegativStrahl>
    </div>
    <div class="np-stufen" :class="{ 'np-unsichtbar': !lebt }">
      <button type="button" class="np-knopf" :disabled="!lebt" aria-label="Einen Strich nach links" @click="rueck(-1)">◀</button>
      <span class="np-hilfe">Tippe auf den Zahlenstrahl. Mit den Pfeilen geht es Strich für Strich.</span>
      <button type="button" class="np-knopf" :disabled="!lebt" aria-label="Einen Strich nach rechts" @click="rueck(1)">▶</button>
    </div>
  </div>
</template>

<style scoped>
.np { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); width: 100%; }
.np-strahl { box-sizing: border-box; display: flex; justify-content: center; width: min(100%, 720px); padding: var(--abstand-2) 0; border: var(--linie-mittel) solid transparent; border-radius: var(--radius); user-select: none; -webkit-user-select: none; }
.np-strahl--lebt { touch-action: none; cursor: pointer; }
.np-strahl:focus { outline: none; }
.np-strahl:focus-visible { outline: var(--linie-aktiv) solid var(--aufg-gold-1); }
.np-spiegel { fill: none; stroke: var(--aufg-gold-1); stroke-width: 4; stroke-linecap: round; }
.np-stufen { display: flex; align-items: center; justify-content: center; gap: var(--abstand-4); }
.np-knopf { flex: none; width: 52px; height: 52px; padding: 0; font: inherit; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.np-hilfe { text-align: center; font-size: var(--text-normal); color: var(--aufg-text-klein); }
.np-unsichtbar { visibility: hidden; }
.np-strahl.ns-richtig { border-color: var(--aufg-richtig); }
.np-strahl.ns-fast { border-color: var(--aufg-fast-ring); }
.np-strahl.ns-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
</style>
