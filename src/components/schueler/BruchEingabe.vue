<script setup lang="ts">
/* Einen Bruch eintippen: zwei Felder mit Bruchstrich dazwischen. Der Wert ist ein Text wie «2n/3» oder «(n+4)/2», leer, solange ein Feld noch leer ist. */
import { ref, watch } from 'vue'
import { bereinigeZaehlerFeld } from '../../api/bruchTerm'

const props = defineProps<{ modelValue: string; falsch?: boolean; gesperrt?: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [text: string]; enter: [] }>()
const z = ref(''), n = ref('')
const alsText = () => (z.value === '' || n.value === '' ? '' : `${/[+\-−–]/.test(z.value) ? `(${z.value})` : z.value}/${n.value}`)
/** Kommt der Wert von aussen (gespeicherter Stand, Lösung), stehen die Teile in den Feldern */
watch(() => props.modelValue, (t) => { if (t === alsText()) return; const i = t.lastIndexOf('/'); z.value = i < 0 ? '' : t.slice(0, i).replace(/^\((.*)\)$/, '$1'); n.value = i < 0 ? '' : t.slice(i + 1) }, { immediate: true })
function tippe(e: Event, feld: 'z' | 'n') {
  const el = e.target as HTMLInputElement
  el.value = feld === 'z' ? bereinigeZaehlerFeld(el.value) : el.value.replace(/\D/g, '').slice(0, 3)
  if (feld === 'z') z.value = el.value; else n.value = el.value
  emit('update:modelValue', alsText())
}
</script>

<template>
  <span class="be" role="group" aria-label="Bruch">
    <input class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': falsch }" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Zähler" :value="z" :disabled="gesperrt" @input="tippe($event, 'z')" @keydown.enter="emit('enter')" />
    <span class="be__strich" aria-hidden="true" />
    <input class="st-eingabe st-eingabe--breit" :class="{ 'st-eingabe--falsch': falsch }" type="text" inputmode="numeric" autocomplete="off" aria-label="Nenner" :value="n" :disabled="gesperrt" @input="tippe($event, 'n')" @keydown.enter="emit('enter')" />
  </span>
</template>

<style scoped>
.be { display: inline-grid; justify-items: center; gap: 6px; }
.be .st-eingabe { height: 46px; }
.be__strich { justify-self: stretch; height: 4px; border-radius: var(--radius-rund); background: var(--aufg-frage-text); }
</style>
