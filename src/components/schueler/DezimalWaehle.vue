<script setup lang="ts">
/* Mehrere Karten antippen: Dezimalzahlen, Brüche und Prozentzahlen. */
import type { SpielMarke } from '../../api'
import { vorlesen } from '../../api/dezimalSpiel'
import BruchText from './BruchText.vue'

const props = defineProps<{ karten: string[]; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]] }>()
const tippe = (i: number) => { if (!props.gesperrt) emit('aendern', props.ein.map((x, k) => (k === i ? (x ? '' : '1') : x))) }
</script>

<template>
  <div class="dw" :class="{ 'dw--vier': karten.length === 4 }" role="group" aria-label="Karten">
    <button v-for="(k, i) in karten" :key="k" type="button" :aria-pressed="!!ein[i]" :aria-label="vorlesen(k)" :class="[{ 'dw-an': ein[i] }, ein[i] && marken[i] ? `dw-${marken[i]}` : '']" :disabled="gesperrt" @click="tippe(i)"><BruchText :text="k" /></button>
  </div>
</template>

<style scoped>
.dw { display: grid; grid-template-columns: repeat(3, minmax(0, 120px)); justify-content: center; gap: var(--abstand-3); width: 100%; }
.dw--vier { grid-template-columns: repeat(2, minmax(0, 140px)); }
button { height: 72px; padding: 0; font: inherit; font-size: 24px; font-weight: var(--gewicht-fett); color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); }
button:disabled { opacity: 1; }
.dw-an { background: var(--aufg-antwort-a-kante); border-color: var(--aufg-gold-1); }
.dw-richtig { border-color: var(--aufg-richtig); }
.dw-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.dw-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
</style>
