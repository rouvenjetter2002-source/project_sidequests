<script setup lang="ts">
/* Ein Bild aus n gleich grossen Teilen, die man anklicken kann, um sie zu färben (orange) oder die Farbe wegzunehmen. */
import { computed } from 'vue'
import { zelle } from '../../api'

const props = defineProps<{ art: 'kreis' | 'streifen' | 'rechteck'; n: number; gefaerbt: boolean[]; gesperrt: boolean }>()
const emit = defineEmits<{ (e: 'umschalten', i: number): void }>()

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
</script>

<template>
  <svg class="faerbe" :class="{ 'faerbe--gesperrt': gesperrt }" viewBox="0 0 200 200" role="group" :aria-label="`${formName} mit ${n} gleich grossen Teilen. Tippe auf Teile, um sie zu färben.`">
    <path
      v-for="(d, i) in teile"
      :key="i"
      :d="d"
      class="teil"
      :class="{ 'teil--gefaerbt': gefaerbt[i] }"
      role="button"
      :tabindex="gesperrt ? -1 : 0"
      :aria-pressed="!!gefaerbt[i]"
      :aria-label="`Teil ${i + 1} von ${n}`"
      @click="umschalten(i)"
      @keydown.enter.prevent="umschalten(i)"
      @keydown.space.prevent="umschalten(i)"
    />
  </svg>
</template>

<style scoped>
.faerbe { display: block; width: 100%; height: 100%; overflow: visible; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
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
