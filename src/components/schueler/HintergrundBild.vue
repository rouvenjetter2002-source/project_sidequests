<script setup lang="ts">
/* Hintergrundbild (Standbild in hoher Auflösung). Animierte Hintergründe sind vorerst abgeschaltet. */
import { computed } from 'vue'
import { hintergrundBilder } from '../../assets/design'

const props = defineProps<{ name: string }>()
const bild = computed(() => hintergrundBilder[props.name])
</script>

<template>
  <img v-if="bild" :src="bild" alt="" />
</template>
