<script setup lang="ts">
/* Mehrere Antworten zum Antippen. Was zusammen nicht geht, schaltet sich gegenseitig aus. */
import { wahlTippen } from '../../api'
defineProps<{ titel: string; texte: string[] }>()
const wahl = defineModel<string[]>({ required: true })
</script>

<template>
  <div role="group" :aria-label="titel" class="pu-chips">
    <button v-for="t in texte" :key="t" type="button" class="pu-chip" :aria-pressed="wahl.includes(t)" @click="wahl = wahlTippen(wahl, t)">{{ t }}</button>
  </div>
</template>
