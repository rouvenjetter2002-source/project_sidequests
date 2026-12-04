<script setup lang="ts">
/* Ein Bild aus n gleich grossen Teilen, die man anklicken kann, um sie zu färben (orange) oder die Farbe wegzunehmen. */
import { computed } from 'vue'
import { zelle } from '../../api'

const props = defineProps<{ art: 'kreis' | 'streifen' | 'rechteck'; n: number; gefaerbt: boolean[]; gesperrt: boolean }>()
const emit = defineEmits<{ (e: 'umschalten', i: number): void; (e: 'setzen', i: number, gefaerbt: boolean): void }>()

const R = 86
const punkt = (w: number) => `${(100 + R * Math.sin(w)).toFixed(2)} ${(100 - R * Math.cos(w)).toFixed(2)}`
const teile = computed(() =>
  Array.from({ length: props.n }, (_, i) => {
    if (props.art === 'kreis') {
      const a0 = (2 * Math.PI * i) / props.n
      const a1 = (2 * Math.PI * (i + 1)) / props.n
      return `M100 100 L${punkt(a0)} A${R} ${R} 0 0 1 ${punkt(a1)} Z`
    }
    const z = zelle(props.art, props.n, i)
    return `M${z.x} ${z.y} h${z.breite} v${z.hoehe} h${-z.breite} Z`
  }),
)
const formName = computed(() => ({ kreis: 'Kreis', streifen: 'Streifen', rechteck: 'Rechteck' })[props.art])
function umschalten(i: number) {
  if (!props.gesperrt) emit('umschalten', i)
}

/* Drüberstreichen: Wer auf ein weisses Teil drückt, färbt alle Teile, über die er streicht. Wer auf ein gefärbtes drückt, nimmt die Farbe weg.
   Fährt man auf dem gleichen Weg zurück, wird das zuletzt Gemachte wieder rückgängig gemacht. */
let streichen: { modus: boolean; pfad: number[]; vorher: boolean[] } | null = null
function teilBei(x: number, y: number): number | null {
  const el = document.elementFromPoint(x, y) as HTMLElement | null
  const i = el?.dataset?.i
  return i === undefined ? null : Number(i)
}
function runter(e: PointerEvent) {
  if (props.gesperrt) return
  const i = teilBei(e.clientX, e.clientY)
  if (i === null) return
  streichen = { modus: !props.gefaerbt[i], pfad: [i], vorher: props.gefaerbt.map(Boolean) }
  ;(e.currentTarget as SVGElement).setPointerCapture?.(e.pointerId)
  emit('setzen', i, streichen.modus)
}
function bewegt(e: PointerEvent) {
  if (!streichen) return
  const i = teilBei(e.clientX, e.clientY)
  const pfad = streichen.pfad
  if (i === null || i === pfad[pfad.length - 1]) return
  if (pfad.length > 1 && i === pfad[pfad.length - 2]) {
    /* Zurückgefahren: das letzte Teil bekommt seinen alten Zustand wieder */
    const letztes = pfad.pop() as number
    emit('setzen', letztes, !!streichen.vorher[letztes])
    return
  }
  if (pfad.includes(i)) return
  pfad.push(i)
  emit('setzen', i, streichen.modus)
}
function hoch() {
  streichen = null
}
</script>

<template>
  <svg class="faerbe" :class="{ 'faerbe--gesperrt': gesperrt }" viewBox="0 0 200 200" role="group" @pointerdown.prevent="runter" @pointermove="bewegt" @pointerup="hoch" @pointercancel="hoch" :aria-label="`${formName} mit ${n} gleich grossen Teilen. Tippe auf Teile, um sie zu färben.`">
    <path
      v-for="(d, i) in teile"
      :key="i"
      :d="d"
      :data-i="i"
      class="teil"
      :class="{ 'teil--gefaerbt': gefaerbt[i] }"
      role="button"
      :tabindex="gesperrt ? -1 : 0"
      :aria-pressed="!!gefaerbt[i]"
      :aria-label="`Teil ${i + 1} von ${n}`"
      @keydown.enter.prevent="umschalten(i)"
      @keydown.space.prevent="umschalten(i)"
    />
  </svg>
</template>

<style scoped>
.faerbe { display: block; width: 100%; height: 100%; overflow: visible; touch-action: none; user-select: none; -webkit-tap-highlight-color: transparent; }
.teil {
  fill: var(--aufg-faerbe-leer);
  stroke: var(--aufg-faerbe-linie);
  stroke-width: 3;
  stroke-linejoin: round;
  cursor: pointer;
  transform-box: fill-box;
  transform-origin: center;
  transition: fill 0.22s ease, transform 0.18s cubic-bezier(0.2, 0.9, 0.3, 1.3), filter 0.22s ease;
}
.teil:hover { fill: var(--aufg-faerbe-hover); transform: scale(1.03); }
.teil:active { transform: scale(0.95); }
.teil--gefaerbt, .teil--gefaerbt:hover { fill: var(--aufg-bild-orange); filter: drop-shadow(0 0 6px var(--aufg-faerbe-glanz)); animation: faerbe-pop 0.32s cubic-bezier(0.2, 0.9, 0.3, 1.3); }
.teil:focus { outline: none; }
.teil:focus-visible { outline: none; stroke: var(--aufg-gold-1); stroke-width: 5; }
.faerbe--gesperrt .teil { cursor: default; transform: none; }
.faerbe--gesperrt .teil:hover { fill: var(--aufg-faerbe-leer); }
.faerbe--gesperrt .teil--gefaerbt:hover { fill: var(--aufg-bild-orange); }
@keyframes faerbe-pop {
  0% { transform: scale(0.88); }
  60% { transform: scale(1.06); }
  100% { transform: scale(1); }
}
@media (prefers-reduced-motion: reduce) {
  .teil, .teil--gefaerbt { transition: none; animation: none; }
}
</style>
