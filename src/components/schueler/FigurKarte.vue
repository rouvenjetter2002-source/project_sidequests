<script setup lang="ts">
/* Bild einer Figur für die Karten. Freigestellte Figuren (z. B. die Katze) stehen auf einem ruhigen dunklen Verlauf
   mit weichem Schatten. Andere Figuren zeigen ihr fertiges Kartenbild. */
import { computed } from 'vue'
import { figurAnimation, figurKarten, szenenBilder } from '../../assets/design'

const props = defineProps<{ figur: string }>()
const anim = computed(() => figurAnimation(props.figur))
const freigestellt = computed(() => anim.value?.steht)
const bild = computed(() => figurKarten[props.figur])
/** Eigene Szene dieser Figur, sonst der ruhige dunkle Verlauf */
const szene = computed(() => szenenBilder[props.figur.replace(/-\d+$/, '')] ?? szenenBilder[props.figur])
</script>

<template>
  <div v-if="freigestellt" class="szene" :style="szene ? { backgroundImage: `url(${szene})` } : undefined">
    <span class="schatten" />
    <img :src="freigestellt" :alt="figur" class="figur" :style="{ height: `${anim?.karte ?? 69}%` }" />
  </div>
  <img v-else-if="bild" :src="bild" :alt="figur" class="karte-bild" />
</template>

<style scoped>
.szene { position: absolute; inset: 0; overflow: hidden; background: linear-gradient(180deg, var(--figur-szene-oben), var(--figur-szene-unten)); background-size: cover; background-position: 50% 100%; }
.schatten { position: absolute; left: 50%; bottom: 9%; width: 62%; height: 6%; transform: translateX(-50%); border-radius: 50%; background: var(--figur-schatten); filter: blur(7px); }
.figur { position: absolute; left: 50%; bottom: 5%; width: auto; max-width: none; transform: translateX(-50%); display: block; }
.karte-bild { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
</style>
