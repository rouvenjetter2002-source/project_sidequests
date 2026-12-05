<script setup lang="ts">
/* Bild einer Figur für die Karten. Freigestellte Figuren (z. B. die Katze) stehen auf einem ruhigen dunklen Verlauf
   mit weichem Schatten. Andere Figuren zeigen ihr fertiges Kartenbild. */
import { computed } from 'vue'
import { figurKarten, katzeSteht } from '../../assets/design'

const props = defineProps<{ figur: string }>()
const freigestellt = computed(() => (props.figur === 'katze' ? katzeSteht : undefined))
const bild = computed(() => figurKarten[props.figur])
</script>

<template>
  <div v-if="freigestellt" class="szene">
    <span class="schatten" />
    <img :src="freigestellt" :alt="figur" class="figur" />
  </div>
  <img v-else-if="bild" :src="bild" :alt="figur" class="karte-bild" />
</template>

<style scoped>
.szene { position: absolute; inset: 0; overflow: hidden; background: linear-gradient(180deg, var(--figur-szene-oben), var(--figur-szene-unten)); }
.schatten { position: absolute; left: 50%; bottom: 9%; width: 62%; height: 6%; transform: translateX(-50%); border-radius: 50%; background: var(--figur-schatten); filter: blur(7px); }
.figur { position: absolute; left: 50%; bottom: 8%; width: 92%; max-height: 80%; object-fit: contain; object-position: 50% 100%; transform: translateX(-50%); display: block; }
.karte-bild { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
</style>
