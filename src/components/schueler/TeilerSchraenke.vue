<script setup lang="ts">
/* Eine Reihe Schränke mit Nummern. «frei»: Antippen öffnet und schliesst eine Tür. */
import type { SpielMarke } from '../../api'
import TeilerTuer from './TeilerTuer.vue'

const props = defineProps<{ offen: boolean[]; marken?: SpielMarke[]; hell?: number; frei?: boolean; gesperrt?: boolean }>()
const emit = defineEmits<{ tippe: [i: number] }>()
const tippe = (i: number) => { if (props.frei && !props.gesperrt) emit('tippe', i) }
</script>

<template>
  <div class="tr" :class="{ 'tr--viel': offen.length > 12 }" role="group" aria-label="Schränke">
    <component
      :is="frei ? 'button' : 'div'" v-for="(o, i) in offen" :key="i" class="tr-schrank" :class="[marken?.[i] ? `tr-${marken[i]}` : '', { 'tr-hell': hell === i + 1 }]" :type="frei ? 'button' : undefined"
      :disabled="frei && gesperrt ? true : undefined" :aria-pressed="frei ? o : undefined" :aria-label="`Schrank ${i + 1}, ${o ? 'offen' : 'zu'}`" @click="tippe(i)"
    >
      <svg viewBox="0 0 60 80" aria-hidden="true"><TeilerTuer :offen="o" /></svg><b>{{ i + 1 }}</b>
    </component>
  </div>
</template>

<style scoped>
.tr { display: grid; grid-template-columns: repeat(6, minmax(0, 72px)); justify-content: center; gap: var(--abstand-2); width: 100%; color: var(--aufg-frage-text); }
.tr--viel { grid-template-columns: repeat(10, minmax(0, 44px)); }
.tr-schrank { box-sizing: border-box; display: flex; flex-direction: column; align-items: center; min-width: 0; padding: 4px 2px; font: inherit; color: inherit; background: transparent; border: var(--linie-mittel) solid transparent; border-radius: var(--radius-klein); }
.tr-schrank svg { display: block; width: min(100%, 52px); }
.tr-schrank:disabled { opacity: 1; }
.tr-schrank b { font-size: var(--text-normal); line-height: 1.3; }
.tr-richtig { border-color: var(--aufg-richtig); }
.tr-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.tr-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
.tr-hell { border-color: var(--aufg-bild-gelb); }
@media (max-width: 600px) { .tr { gap: 4px; } .tr--viel { grid-template-columns: repeat(5, minmax(0, 40px)); } .tr--viel svg { width: 30px; } }
</style>
