<script setup lang="ts">
/* Knopf «Drucken»: Das Blatt (Slot «blatt») wird nur für den Ausdruck kurz direkt in den body gelegt, siehe «Drucken» in schlussprojekt.css. */
import { inject, nextTick, ref } from 'vue'
import { farbKlasse, farbStil } from '../../api'
import { projektKey } from '../../composables/projektBlatt'

const props = withDefaults(defineProps<{ text?: string; ruhig?: boolean; farbe?: string }>(), { text: 'Drucken', farbe: '' })
const projekt = inject(projektKey, null)
const farbe = () => props.farbe || projekt?.value.kurs.farbe || 'indigo'
const druckt = ref(false)
async function drucken() {
  druckt.value = true
  await nextTick()
  const fertig = () => { druckt.value = false; window.removeEventListener('afterprint', fertig) }
  window.addEventListener('afterprint', fertig)
  window.print()
}
</script>

<template>
  <button type="button" :class="ruhig ? 'pu-ruhigknopf' : 'stein-knopf pu-druckknopf'" @click="drucken">{{ text }}</button>
  <Teleport v-if="druckt" to="body">
    <table class="pu pu-druck" :class="farbKlasse(farbe())" :style="farbStil(farbe())" role="presentation" aria-hidden="true">
      <thead><tr><td /></tr></thead>
      <tbody><tr><td><slot /></td></tr></tbody>
      <tfoot><tr><td /></tr></tfoot>
    </table>
  </Teleport>
</template>

<style scoped>
.pu-druckknopf { align-self: flex-start; cursor: pointer; }
.pu-ruhigknopf { min-height: 46px; padding: 0 18px; border: 0; border-radius: var(--hub-knopf-radius); background: var(--hub-knopf-ruhig); box-shadow: var(--hub-knopf-ruhig-schatten); color: var(--farbe-text); font: inherit; font-weight: 700; cursor: pointer; }
</style>
