<script setup lang="ts">
/* Magisches Quadrat mit 9 Feldern von oben links nach unten rechts. Was in einem leeren Feld (null) steht, bestimmt der Platzhalter «leer». */
import { mz } from '../../api/negativSpiel'

defineProps<{ zahlen: (number | null)[]; /** Diese Felder leuchten */ dabei?: number[]; /** Diese Felder bleiben leer */ blass?: number[] }>()
</script>

<template>
  <div class="nqu">
    <div v-for="(n, i) in zahlen" :key="i" class="nqu-feld" :class="{ 'nqu-feld--dabei': dabei?.includes(i), 'nqu-feld--leer': n === null, 'nqu-feld--blass': blass?.includes(i) }">
      <template v-if="n !== null">{{ mz(n) }}</template><slot v-else-if="!blass?.includes(i)" name="leer" :feld="i" />
    </div>
  </div>
</template>

<style scoped>
.nqu { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; width: min(100%, 390px); color: var(--aufg-frage-text); font-size: 24px; font-weight: var(--gewicht-fett); }
.nqu-feld { box-sizing: border-box; display: flex; align-items: center; justify-content: center; gap: 3px; height: 64px; padding: 2px; background: var(--aufg-antwort-a-kante); border: var(--linie-mittel) solid var(--aufg-antwort-a-1); border-radius: var(--radius-klein); }
.nqu-feld--leer { background: var(--aufg-zweit-flaeche); border-color: var(--aufg-chip-rand); }
.nqu-feld--blass { border-style: dashed; opacity: 0.45; }
.nqu-feld--dabei { border-color: var(--aufg-gold-1); box-shadow: inset 0 0 0 2px var(--aufg-gold-1); }
</style>
