<script setup lang="ts">
/* Zahlenmauer mit drei Reihen. Steine: 0 bis 2 unten, 3 und 4 in der Mitte, 5 oben. Was in einem leeren Stein (null) steht, bestimmt der Platzhalter «leer». */
import { mz } from '../../api/negativSpiel'

defineProps<{ steine: (number | null)[]; /** Diese Steine leuchten */ dabei?: number[]; /** Dieser Stein ist gesucht */ neu?: number }>()
const REIHEN = [[5], [3, 4], [0, 1, 2]]
</script>

<template>
  <div class="nm">
    <div v-for="r in REIHEN" :key="r[0]" class="nm-reihe">
      <div v-for="i in r" :key="i" class="nm-stein" :class="{ 'nm-stein--dabei': dabei?.includes(i), 'nm-stein--neu': neu === i, 'nm-stein--leer': steine[i] === null }">
        <template v-if="steine[i] !== null">{{ mz(steine[i]!) }}</template><slot v-else name="leer" :stein="i" />
      </div>
    </div>
    <slot />
  </div>
</template>

<style scoped>
.nm { position: relative; display: flex; flex-direction: column; gap: 6px; width: min(100%, 440px); color: var(--aufg-frage-text); font-size: 24px; font-weight: var(--gewicht-fett); }
.nm-reihe { display: flex; justify-content: center; gap: 6px; }
.nm-stein { box-sizing: border-box; display: flex; align-items: center; justify-content: center; gap: 3px; width: calc((100% - 12px) / 3); height: 64px; padding: 2px; background: var(--aufg-antwort-a-kante); border: var(--linie-mittel) solid var(--aufg-antwort-a-1); border-radius: var(--radius-klein); }
.nm-stein--leer { background: var(--aufg-zweit-flaeche); border-color: var(--aufg-chip-rand); }
.nm-stein--dabei { border-color: var(--aufg-bild-orange); }
.nm-stein--neu { border-color: var(--aufg-gold-1); }
</style>
