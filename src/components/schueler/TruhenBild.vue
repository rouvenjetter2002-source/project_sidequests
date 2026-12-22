<script setup lang="ts">
/* Eine Truhe, zu oder offen. Beide Bilder sind gleich gross, der Truhenkörper steht am selben Ort. */
import type { TruhenArt } from '../../api'
defineProps<{ art: TruhenArt; offen?: boolean }>()
const bilder = import.meta.glob<string>('../../assets/truhen/*.webp', { eager: true, query: '?url', import: 'default' })
</script>

<template>
  <span class="tb" :class="{ 'tb--knapp': !offen }"><img :src="bilder[`../../assets/truhen/${art}-${offen ? 'offen' : 'zu'}.webp`]" alt="" draggable="false" /></span>
</template>

<style scoped>
.tb { display: block; aspect-ratio: 1; overflow: hidden; }
.tb img { display: block; width: 100%; height: 100%; object-fit: cover; user-select: none; }
/* Geschlossen ist oben viel leer: Ausschnitt nur mit der Truhe */
.tb--knapp { aspect-ratio: 52 / 42; }
.tb--knapp img { width: 123.1%; height: auto; max-width: none; margin: -42.3% 0 0 -15.4%; }
</style>
