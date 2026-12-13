<script setup lang="ts">
const eingabe = defineModel<string>({ required: true })
const props = defineProps<{ rechnung?: boolean; stellen?: number; ergebnis: 'offen' | 'richtig' | 'loesung' }>()
const emit = defineEmits<{ pruefen: [] }>()

function lesen(event: Event) {
  const feld = event.target as HTMLInputElement
  if (!props.rechnung) feld.value = feld.value.replace(/[^0-9]/g, '').slice(0, props.stellen ?? 2)
  eingabe.value = feld.value
}
</script>

<template>
  <div class="antwortzeile">
    <input :value="eingabe" class="eingabe" :inputmode="rechnung ? 'text' : 'numeric'" autocomplete="off" :maxlength="rechnung ? 10 : stellen ?? 2" :aria-label="rechnung ? 'Rechnung' : 'Antwort'"
      :disabled="ergebnis !== 'offen'" :class="{ 'eingabe--rechnung': rechnung, 'eingabe--ok': ergebnis === 'richtig', 'eingabe--loesung': ergebnis === 'loesung' }"
      @input="lesen" @keydown.enter.prevent="emit('pruefen')" />
    <button v-if="ergebnis === 'offen'" type="button" class="pruefen" @click="emit('pruefen')">Prüfen</button>
  </div>
</template>

<style scoped>
.antwortzeile { display: flex; align-items: center; gap: 16px; }
.eingabe { width: 110px; height: 70px; box-sizing: border-box; text-align: center; font: inherit; font-size: 44px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 14px; outline: none; }
.eingabe--rechnung { width: 6em; font-size: var(--text-kachel); }
.antwortzeile:has(.eingabe--rechnung) { flex-wrap: wrap; justify-content: center; }
.eingabe:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.eingabe--ok { border-color: var(--aufg-richtig-rand); background: var(--aufg-richtig-hinter); }
.eingabe--loesung { border-color: var(--aufg-antwort-e-1); animation: zahl-gross 0.6s cubic-bezier(0.2, 1.4, 0.4, 1); }
.eingabe:disabled { opacity: 1; }
@keyframes zahl-gross { 0% { opacity: 0; transform: scale(0.2) rotate(-12deg); } 100% { opacity: 1; transform: scale(1) rotate(0); } }
@media (prefers-reduced-motion: reduce) {
  .eingabe--loesung { animation: none; }
}
</style>
