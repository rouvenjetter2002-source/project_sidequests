<script setup lang="ts">
import { computed } from 'vue'
/* Auswahl für Lückensätze: alle Antworten stehen ausgeschrieben untereinander als Knöpfe (kein Aufklappmenü, nichts zum Schieben).
   Kurze Antworten stehen am Computer zu zweit nebeneinander, das spart Platz. */
const props = defineProps<{ optionen: string[]; modelValue: number | null; beschriftung: string }>()
const emit = defineEmits<{ 'update:modelValue': [i: number] }>()
const kurz = computed(() => props.optionen.every((o) => o.length <= 16))
</script>

<template>
  <span class="ld" :class="{ 'ld--kurz': kurz }" role="radiogroup" :aria-label="beschriftung">
    <button
      v-for="(o, i) in optionen" :key="i" type="button" role="radio" class="ld__option"
      :class="{ 'ld__option--an': modelValue === i }" :aria-checked="modelValue === i" @click="emit('update:modelValue', i)"
    >
      <span>{{ o }}</span>
      <svg v-if="modelValue === i" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M4.5 10.5 8.5 14.5 15.5 6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
    </button>
  </span>
</template>

<style scoped>
.ld { display: flex; flex-direction: column; gap: 8px; width: 100%; margin: 6px 0; }
.ld__option { display: flex; justify-content: space-between; align-items: center; gap: 12px; min-height: 50px; padding: 8px 16px; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: var(--aufg-faerbe-leer); color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 700; line-height: 1.3; text-align: left; overflow-wrap: anywhere; }
.ld__option:hover { background: var(--aufg-faerbe-hover); }
.ld__option--an { border-color: var(--aufg-frage-text); background: var(--aufg-faerbe-hover); box-shadow: 0 0 0 3px var(--aufg-gold-rand); }
@media (min-width: 761px) { .ld--kurz { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 760px) { .ld__option { font-size: 17px; } }
</style>
