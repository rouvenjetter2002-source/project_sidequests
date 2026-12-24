<script setup lang="ts">
/* Lampe zum Ausprobieren über dem Zahlenfeld: Jeder Druck schaltet um. Geprüft wird nur die eingetippte Zahl. Ist die Aufgabe fertig, steht die Lampe richtig. */
import { computed, ref } from 'vue'
import NegativLampe from './NegativLampe.vue'

const props = defineProps<{ /** So viele Minus stehen in der Rechnung */ n: number; gesperrt?: boolean }>()
const druck = ref(0)
const minus = computed(() => (props.gesperrt ? props.n : druck.value) % 2 === 1)
</script>

<template>
  <div class="nsc">
    <NegativLampe :minus="minus" />
    <button type="button" class="nsc-knopf" :class="{ 'nsc-unsichtbar': gesperrt }" :disabled="gesperrt" @click="druck++">Umschalten</button>
  </div>
</template>

<style scoped>
.nsc { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); width: 100%; }
.nsc-knopf { min-height: 48px; padding: 0 var(--abstand-5); font: inherit; font-size: var(--text-normal); font-weight: var(--gewicht-fett); color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.nsc-unsichtbar { visibility: hidden; }
</style>
