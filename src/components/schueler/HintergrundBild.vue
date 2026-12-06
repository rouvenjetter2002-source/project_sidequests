<script setup lang="ts">
/* Hintergrundbild. Gibt es dazu ein Video, läuft es stumm im Kreis; mit «weniger Bewegung» bleibt das Standbild. */
import { computed } from 'vue'
import { hintergrundBilder, hintergrundVideos } from '../../assets/design'

const props = defineProps<{ name: string }>()
const bild = computed(() => hintergrundBilder[props.name])
const video = computed(() => hintergrundVideos[props.name])
const ruhig = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
</script>

<template>
  <video v-if="video && !ruhig" :src="video" :poster="bild" autoplay muted loop playsinline preload="auto" aria-hidden="true" />
  <img v-else-if="bild" :src="bild" alt="" />
</template>
