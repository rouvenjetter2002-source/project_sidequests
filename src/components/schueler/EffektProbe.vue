<script setup lang="ts">
/* Knopf «Ansehen» für einen Stern-Effekt im Shop: spielt ihn einmal mit Geräusch. Nochmals tippen stoppt. */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { sternEffektVon } from '../../api/garderobe'
import { effektVorladen, probeStoppen } from '../../composables/sound'
import { effektLaeuft, effektStoppen, sternEffekt } from '../../effekte'

const props = defineProps<{ id: string }>()
const gestartet = ref(false)
const laeuft = computed(() => gestartet.value && effektLaeuft.value === sternEffektVon(props.id))
let auftrag = 0
function beenden() {
  auftrag++
  gestartet.value = false
  effektStoppen()
  probeStoppen()
}
async function umschalten() {
  const warAn = laeuft.value
  beenden()
  if (warAn) return
  /* Bild und Ton beginnen zusammen: kurz auf den Ton warten, höchstens 1 Sekunde */
  const nr = auftrag
  await Promise.race([effektVorladen(sternEffektVon(props.id)), new Promise((r) => setTimeout(r, 1000))])
  if (nr !== auftrag) return
  sternEffekt(sternEffektVon(props.id))
  gestartet.value = true
}
onMounted(() => void effektVorladen(sternEffektVon(props.id)))
onBeforeUnmount(() => {
  auftrag++
  if (laeuft.value) beenden()
})
</script>

<template>
  <button type="button" class="probe" :aria-pressed="laeuft" @click.stop="umschalten">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path v-if="laeuft" d="M6 6h12v12H6z" /><path v-else d="M7 4l13 8-13 8z" /></svg>
    {{ laeuft ? 'Stopp' : 'Ansehen' }}
  </button>
</template>

<style scoped>
.probe { display: inline-flex; align-items: center; justify-content: center; gap: var(--abstand-2); min-height: 50px; padding: 0 var(--abstand-4); border: 2px solid var(--sammlung-rand); border-radius: var(--radius); background: transparent; color: var(--farbe-text); font: inherit; font-size: 18px; font-weight: 800; cursor: pointer; }
.probe:focus-visible { outline: 2px solid var(--farbe-fokus); outline-offset: 2px; }
</style>
