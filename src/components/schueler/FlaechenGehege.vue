<script setup lang="ts">
/* Gehege zum Ziehen («fGehege»): Das Kind zieht an der Ecke, die andere Seite passt sich an, damit der Zaun immer gleich lang bleibt.
   «wert» ist die Breite in ganzen Metern. Sie hilft beim Ausprobieren und wird nicht geprüft. */
import { computed, ref } from 'vue'
import type { FZusammen } from '../../api/flaechenFigur'
import ZusammenhangBild from './ZusammenhangBild.vue'

const props = defineProps<{ zaun: number; wert: string; gesperrt?: boolean }>()
const emit = defineEmits<{ setze: [wert: string] }>()
const halb = computed(() => props.zaun / 2)
const breite = computed(() => Math.min(halb.value - 1, Math.max(1, Number(props.wert) || 1)))
const bild = computed<FZusammen>(() => ({ art: 'gehege', b: halb.value - breite.value, h: breite.value, platz: [halb.value - 1, halb.value - 1] }))
const feld = ref<HTMLElement | null>(null)
let zieht = false
function setze(w: number) { const n = String(Math.min(halb.value - 1, Math.max(1, Math.round(w)))); if (n !== props.wert) emit('setze', n) }
/** Der Punkt auf dem Weg der Ecke, der dem Finger am nächsten liegt */
function folge(e: PointerEvent) {
  const svg = feld.value?.querySelector('svg'), ort = svg?.querySelector<SVGGElement>('.fg-griff')?.getScreenCTM()
  if (!svg || !ort) return
  const k = Number(svg.querySelector('.fg-griff')?.getAttribute('data-k')), x = (e.clientX - ort.e) / ort.a / k + halb.value - breite.value, y = (e.clientY - ort.f) / ort.d / k + breite.value
  setze((y - x + halb.value) / 2)
}
function greif(e: PointerEvent) { if (props.gesperrt || (e.pointerType === 'mouse' && e.button !== 0)) return; zieht = true; feld.value?.setPointerCapture?.(e.pointerId); folge(e) }
function schieb(e: PointerEvent) { if (zieht && !props.gesperrt) folge(e) }
function taste(e: KeyboardEvent) { const d = e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowRight' ? -1 : 0; if (d && !props.gesperrt) { e.preventDefault(); setze(breite.value + d) } }
</script>

<template>
  <div ref="feld" class="fg" :class="{ 'fg--lebt': !gesperrt }" role="slider" :tabindex="gesperrt ? -1 : 0" aria-label="Breite des Geheges, mit den Pfeiltasten ändern" :aria-valuemin="1" :aria-valuemax="halb - 1" :aria-valuenow="breite" :aria-valuetext="`${halb - breite} m lang und ${breite} m breit`" @pointerdown="greif" @pointermove="schieb" @pointerup="zieht = false" @pointercancel="zieht = false" @keydown="taste">
    <ZusammenhangBild :bild="bild" :t="0" gross>
      <template #default="{ k }"><g class="fg-griff" :data-k="k" :transform="`translate(${(halb - breite) * k} ${breite * k})`" :opacity="gesperrt ? 0 : 1"><circle r="22" class="fg-hof" /><circle r="11" class="fg-knopf" /></g></template>
    </ZusammenhangBild>
  </div>
  <p class="fg-klein" :class="{ 'fg-unsichtbar': gesperrt }">Ziehe am Punkt nach unten links. Der Zaun bleibt immer {{ zaun }} m lang.</p>
</template>

<style scoped>
.fg { width: 100%; max-width: 440px; border-radius: var(--radius-klein); }
.fg--lebt { touch-action: none; cursor: grab; }
.fg:focus { outline: none; }
.fg:focus-visible { outline: var(--linie-aktiv) solid var(--aufg-gold-1); }
.fg-hof { fill: var(--aufg-gold-1); opacity: 0.25; }
.fg-knopf { fill: var(--aufg-gold-1); stroke: var(--aufg-karte); stroke-width: 3; }
.fg-klein { margin: 0; text-align: center; font-size: var(--text-normal); color: var(--aufg-text-klein); }
.fg-unsichtbar { visibility: hidden; }
</style>
