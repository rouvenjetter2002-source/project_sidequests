<script setup lang="ts">
/* Präsentation: Aufbau, Ideen für den Einstieg und was das Kind braucht */
import { computed } from 'vue'
import { PRAES_AUFBAU, PRAES_EINSTIEG, PRAES_MATERIAL } from '../../api'
import { useProjektBlatt } from '../../composables/projektBlatt'
import PuSchritte from './PuSchritte.vue'
import PuWahl from './PuWahl.vue'
const { daten, status, statusText } = useProjektBlatt<{ wahl: string[] }>('praesentation', { wahl: [] })
const wahl = computed({ get: () => daten.wahl, set: (w) => { daten.wahl = w } })
</script>

<template>
  <section class="pu-tafel"><h2>So ist sie aufgebaut</h2><PuSchritte :punkte="PRAES_AUFBAU" /></section>
  <section class="pu-tafel">
    <div class="pu-kopf"><h2>Ideen für den Einstieg</h2><p class="pu-hilfe">«Hallo, ich möchte euch heute etwas erzählen über …» ist langweilig.</p></div>
    <div class="pu-drei"><div v-for="i in PRAES_EINSTIEG" :key="i.titel" class="idee"><h3>{{ i.titel }}</h3><p class="pu-lauftext">{{ i.text }}</p></div></div>
  </section>
  <section class="pu-tafel">
    <div class="pu-kopf"><h2>Was brauchst du?</h2><p class="pu-hilfe">Tippe an, was du für deine Präsentation brauchst. Deine Lehrperson sieht es.</p></div>
    <PuWahl v-model="wahl" titel="Material für die Präsentation" :texte="PRAES_MATERIAL" />
    <span v-if="status" class="pu-hilfe" role="status">{{ statusText }}</span>
  </section>
</template>

<style scoped>
.idee { display: flex; flex-direction: column; gap: 5px; }
.idee h3 { font-size: 20px; }
</style>
