<script setup lang="ts">
/* Einen Sprung auf dem Zahlenstrahl zeichnen: Das Kind tippt oder zieht den Frosch an die Landung, bei «offen» zuerst an den Start. Die gewählte Zahl steht absichtlich nicht da. */
import { computed, ref } from 'vue'
import { mz } from '../../api/negativSpiel'
import NegativStrahl from './NegativStrahl.vue'
import { bogen } from './negativBogen'

const props = defineProps<{ von: number; bis: number; offen: boolean; start: number | null; landung: number | null; lebt?: boolean; marken: string[] }>()
const emit = defineEmits<{ setze: [was: 0 | 1, wert: number] }>()
const strahl = ref<InstanceType<typeof NegativStrahl> | null>(null)
const schrift = computed(() => Array.from({ length: props.bis - props.von + 1 }, (_, i) => props.von + i).filter((v) => v % 5 === 0))
/** Was gerade gesetzt wird: 0 der Start, 1 die Landung */
const was = ref<0 | 1>(props.offen && props.start === null ? 0 : 1)
const froesche = computed(() => [...(props.start === null ? [] : [{ x: props.start, blass: props.landung !== null }]), ...(props.landung === null ? [] : [{ x: props.landung }])])
let zieht = false
const grenze = (v: number) => Math.min(props.bis, Math.max(props.von, Math.round(v)))
function folge(e: PointerEvent) {
  if (!strahl.value) return
  /* Über die gezeichnete Breite rechnen: Das stimmt auch, wenn die Seite verkleinert ist */
  const svg = strahl.value.$el as SVGSVGElement, r = svg.getBoundingClientRect(), klick = ((e.clientX - r.left) / r.width) * svg.viewBox.baseVal.width, a = strahl.value.x(props.von), b = strahl.value.x(props.bis)
  emit('setze', was.value, grenze(props.von + ((klick - a) / (b - a)) * (props.bis - props.von)))
}
function greif(e: PointerEvent) { if (!props.lebt || (e.pointerType === 'mouse' && e.button !== 0)) return; zieht = true; (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId); folge(e) }
function schieb(e: PointerEvent) { if (zieht && props.lebt) folge(e) }
const rueck = (d: number) => { if (props.lebt) emit('setze', was.value, grenze((was.value ? props.landung ?? props.start ?? 0 : props.start ?? 0) + d)) }
function taste(e: KeyboardEvent) { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d && props.lebt) { e.preventDefault(); rueck(d) } }
const jetzt = computed(() => (was.value ? props.landung : props.start))
</script>

<template>
  <div class="nq">
    <div v-if="offen" class="nq-wahl" :class="{ 'nq-unsichtbar': !lebt }" role="group" aria-label="Was setzt du?">
      <button v-for="(t, i) in ['Start', 'Landung']" :key="t" type="button" class="nq-teil" :class="{ 'nq-teil--an': was === i }" :disabled="!lebt" :aria-pressed="was === i" @click="was = i as 0 | 1">{{ i + 1 }}. {{ t }} setzen</button>
    </div>
    <div
      class="nq-strahl" :class="[{ 'nq-strahl--lebt': lebt }, marken.includes('ns-fast') ? 'ns-fast' : marken[1]]" :role="lebt ? 'slider' : 'img'" :tabindex="lebt ? 0 : -1" :aria-label="was ? 'Landung des Froschs' : 'Start des Froschs'" :aria-valuemin="von" :aria-valuemax="bis" :aria-valuenow="jetzt ?? 0" :aria-valuetext="jetzt === null ? 'noch nicht gesetzt' : mz(jetzt)"
      @pointerdown="greif" @pointermove="schieb" @pointerup="zieht = false" @pointercancel="zieht = false" @keydown="taste"
    >
      <NegativStrahl ref="strahl" :von="von" :bis="bis" :strich="1" :schrift="schrift" :froesche="froesche" alt="Zahlenstrahl mit Frosch">
        <template #default="{ x }"><path v-if="start !== null && landung !== null && start !== landung" :d="bogen(x(start), x(landung)).d" class="nq-bogen" /></template>
      </NegativStrahl>
    </div>
    <div class="nq-stufen" :class="{ 'nq-unsichtbar': !lebt }">
      <button type="button" class="nq-knopf" :disabled="!lebt" aria-label="Einen Strich nach links" @click="rueck(-1)">◀</button>
      <span class="nq-hilfe">{{ offen ? 'Tippe zuerst den Start an. Wähle dann «Landung setzen».' : 'Tippe an, wo der Frosch landet.' }} Mit den Pfeilen geht es Strich für Strich.</span>
      <button type="button" class="nq-knopf" :disabled="!lebt" aria-label="Einen Strich nach rechts" @click="rueck(1)">▶</button>
    </div>
  </div>
</template>

<style scoped>
.nq { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); width: 100%; }
.nq-wahl { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-3); }
.nq-teil { min-height: 48px; padding: 0 var(--abstand-4); font: inherit; font-size: var(--text-normal); font-weight: var(--gewicht-fett); color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); }
.nq-teil--an { background: var(--aufg-antwort-a-kante); border-color: var(--aufg-antwort-a-1); }
.nq-strahl { box-sizing: border-box; display: flex; justify-content: center; width: min(100%, 720px); padding: var(--abstand-2) 0; border: var(--linie-mittel) solid transparent; border-radius: var(--radius); user-select: none; -webkit-user-select: none; }
.nq-strahl--lebt { touch-action: none; cursor: pointer; }
.nq-strahl:focus { outline: none; }
.nq-strahl:focus-visible { outline: var(--linie-aktiv) solid var(--aufg-gold-1); }
.nq-bogen { fill: none; stroke: var(--aufg-bild-orange); stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }
.nq-stufen { display: flex; align-items: center; justify-content: center; gap: var(--abstand-4); }
.nq-knopf { flex: none; width: 52px; height: 52px; padding: 0; font: inherit; color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.nq-hilfe { text-align: center; font-size: var(--text-normal); color: var(--aufg-text-klein); }
.nq-unsichtbar { visibility: hidden; }
.nq-strahl.ns-richtig { border-color: var(--aufg-richtig); }
.nq-strahl.ns-fast { border-color: var(--aufg-fast-ring); }
.nq-strahl.ns-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
</style>
