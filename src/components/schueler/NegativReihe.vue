<script setup lang="ts">
/* Rechnungen untereinander, genau am Gleichheitszeichen ausgerichtet. Was rechts steht, bestimmt der Platzhalter «rechts». */
defineProps<{ zeilen: string[]; /** So sichtbar ist jede Zeile (0 bis 1) */ da?: number[]; /** Diese Zeile leuchtet */ gut?: number }>()
</script>

<template>
  <div class="nr5">
    <div v-for="(t, i) in zeilen" :key="i" class="nr5-zeile" :class="{ 'nr5-zeile--gut': gut === i }" :style="da ? { opacity: da[i] } : undefined">
      <span class="nr5-links">{{ t }}</span><span>{{ t === '…' ? '' : '=' }}</span><span class="nr5-rechts"><slot name="rechts" :zeile="i" /></span>
    </div>
  </div>
</template>

<style scoped>
.nr5 { display: grid; grid-template-columns: auto auto auto; gap: 6px 10px; justify-content: center; color: var(--aufg-frage-text); font-size: 24px; font-weight: var(--gewicht-fett); }
.nr5-zeile { display: grid; grid-column: 1 / -1; grid-template-columns: subgrid; align-items: center; min-height: 36px; padding: 0 10px; border: var(--linie-mittel) solid transparent; border-radius: var(--radius-klein); }
.nr5-zeile--gut { border-color: var(--aufg-richtig); }
.nr5-links { text-align: right; }
.nr5-rechts { position: relative; display: flex; align-items: center; gap: 6px; min-width: 2.4em; }
</style>
