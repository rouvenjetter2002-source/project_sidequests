<script setup lang="ts">
/* Beispiel (Standard): grau und gestrichelt, über der Aufgabe. Zum Anschauen, nicht zum Tippen. */
import { computed } from 'vue'
const props = defineProps<{ text: string }>()
const inhalt = computed(() => props.text.replace(/^Beispiel mit anderen Zahlen:\s*/, ''))
</script>

<template>
  <div class="st-beispiel">
    <span class="st-beispiel__tag">Beispiel mit anderen Zahlen · zum Anschauen</span>
    <span>{{ inhalt }}</span>
  </div>
</template>
