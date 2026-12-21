<script setup lang="ts">
/* Knopf «Anhören» für ein Sound-Paket im Shop: drei richtige Antworten, eine falsche, dann der Stern */
import { computed, onBeforeUnmount } from 'vue'
import { probeLaeuft, probeStoppen, probeUmschalten, soundsErlaubt } from '../../composables/sound'

const props = defineProps<{ id: string }>()
const paket = computed(() => props.id.slice('sound-'.length))
const laeuft = computed(() => probeLaeuft.value === paket.value)
onBeforeUnmount(() => { if (laeuft.value) probeStoppen() })
</script>

<template>
  <button v-if="soundsErlaubt" type="button" class="probe" :aria-pressed="laeuft" @click.stop="probeUmschalten(paket)">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path v-if="laeuft" d="M6 6h12v12H6z" /><path v-else d="M7 4l13 8-13 8z" /></svg>
    {{ laeuft ? 'Stopp' : 'Anhören' }}
  </button>
  <p v-else class="probe-aus">Sounds sind in deiner Klasse gerade ausgeschaltet.</p>
</template>

<style scoped>
.probe { display: inline-flex; align-items: center; justify-content: center; gap: var(--abstand-2); min-height: 50px; padding: 0 var(--abstand-4); border: 2px solid var(--sammlung-rand); border-radius: var(--radius); background: transparent; color: var(--farbe-text); font: inherit; font-size: 18px; font-weight: 800; cursor: pointer; }
.probe:focus-visible { outline: 2px solid var(--farbe-fokus); outline-offset: 2px; }
.probe-aus { margin: 0; color: var(--farbe-text-leise); text-align: center; }
</style>
