<script setup lang="ts">
/* Eine zweistellige Zahl. Ein Knopf tauscht ihre Ziffern, sie wechseln im Bogen den Platz. */
import { computed, ref } from 'vue'

const props = defineProps<{ zahl: number; gesperrt?: boolean }>()
const getippt = ref(false)
const da = computed(() => getippt.value || !!props.gesperrt)
const ziffern = computed(() => String(props.zahl).split(''))
</script>

<template>
  <div class="tx">
    <svg viewBox="0 0 320 150" class="tx-bild" role="img" :aria-label="da ? `${zahl} und ${ziffern[1]}${ziffern[0]}` : `Die Zahl ${zahl}`">
      <g v-for="(z, i) in ziffern" :key="`o${i}`" :transform="`translate(${130 + i * 60} 38)`"><rect x="-26" y="-32" width="52" height="60" rx="9" class="tx-feld" :class="`tx-${i}`" /><text y="10" class="tx-text">{{ z }}</text></g>
      <g v-for="(z, i) in ziffern" :key="`u${i}`" class="tx-wandert" :style="{ transform: `translate(${130 + (da ? 1 - i : i) * 60}px, ${da ? 112 : 38}px)`, opacity: da ? 1 : 0 }"><rect x="-26" y="-32" width="52" height="60" rx="9" class="tx-feld" :class="`tx-${i}`" /><text y="10" class="tx-text">{{ z }}</text></g>
    </svg>
    <button type="button" class="tx-knopf" :class="{ 'tx-weg': da }" :disabled="da" @click="getippt = true">Ziffern tauschen</button>
  </div>
</template>

<style scoped>
.tx { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-2); width: 100%; }
.tx-bild { display: block; width: min(100%, 320px); }
.tx-feld { stroke-width: 3; }
.tx-0 { fill: var(--aufg-antwort-a-kante); stroke: var(--aufg-antwort-a-1); }
.tx-1 { fill: var(--aufg-antwort-b-kante); stroke: var(--aufg-antwort-b-1); }
.tx-text { fill: var(--aufg-frage-text); font-size: 34px; font-weight: 700; text-anchor: middle; }
.tx-wandert { transition: transform 0.8s ease, opacity 0.2s ease; }
.tx-knopf { min-height: 52px; padding: 0 var(--abstand-4); font: inherit; font-weight: var(--gewicht-fett); color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.tx-weg { visibility: hidden; }
@media (prefers-reduced-motion: reduce) { .tx-wandert { transition: none; } }
</style>
