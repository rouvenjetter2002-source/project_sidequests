<script setup lang="ts">
/* Die Flamme in fünf Grössen: 0 (aus), 1 klein, 2 gross, 3 blau, 4 violett. Die Breite bestimmt der Platz aussen herum.
   Sie lodert als Schleife aus 24 Einzelbildern. «ruhig»: stehendes Bild, für die Rangliste und kleine Symbole. */
import { computed, ref, watch } from 'vue'
import { bewegungAus } from '../../composables/bewegung'
const props = defineProps<{ stufe: number; ruhig?: boolean }>()
const bilder = import.meta.glob<string>('../../assets/flammen/*.webp', { eager: true, query: '?url', import: 'default' })
/* Bis die Schleife geladen ist, steht das ruhige Bild da */
const geladen = ref(0)
watch(() => props.stufe, async (stufe) => {
  if (props.ruhig || stufe < 1 || bewegungAus()) return
  const vorab = new Image()
  vorab.src = bilder[`../../assets/flammen/${stufe}-lodert.webp`] ?? ''
  try { await vorab.decode(); geladen.value = stufe } catch { /* dann bleibt das ruhige Bild */ }
}, { immediate: true })
const lodert = computed(() => !props.ruhig && props.stufe > 0 && geladen.value === props.stufe)
const bild = computed(() => bilder[`../../assets/flammen/${props.stufe}${lodert.value ? '-lodert' : ''}.webp`])
</script>

<template>
  <span class="fl" :class="[`fl--${stufe}`, { 'fl--lodert': lodert }]" aria-hidden="true"><span class="fl__fenster"><img :src="bild" alt="" draggable="false" /></span></span>
</template>

<style scoped>
.fl { position: relative; display: block; width: 100%; aspect-ratio: 100 / 130; --schein: var(--flamme-1s); }
.fl--3 { --schein: var(--flamme-3s); }
.fl--4 { --schein: var(--flamme-4s); }
.fl__fenster { position: relative; display: block; width: 100%; height: 100%; overflow: hidden; }
img { display: block; height: 100%; width: 100%; max-width: none; user-select: none; }
.fl--lodert img { width: 2400%; animation: fl-lodern 1.5s steps(24) infinite; }
/* Warmer Schein hinter der Flamme */
.fl--lodert::before { content: ''; position: absolute; inset: 0 -30% -8%; background: radial-gradient(closest-side at 50% 62%, var(--schein), transparent); animation: fl-schein 1.5s ease-in-out infinite; }
@keyframes fl-lodern { to { transform: translateX(-100%); } }
@keyframes fl-schein { 0%, 100% { opacity: 0.55; } 40% { opacity: 0.85; } 70% { opacity: 0.6; } }
</style>
