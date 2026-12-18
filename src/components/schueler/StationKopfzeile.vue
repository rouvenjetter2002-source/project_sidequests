<script setup lang="ts">
/* Kopfzeile einer geführten Aufgabe (Standard): «Aufgabe 2 von 3» und «Mit Hilfe» oder «Allein». */
defineProps<{ fuehrung: 'zeigen' | 'zusammen' | 'allein'; nr?: number; von?: number }>()
</script>

<template>
  <div class="st-kopfzeile">
    <div v-if="nr !== undefined && von" class="st-fortschritt" :aria-label="`Aufgabe ${nr} von ${von}`">
      <i v-for="k in von" :key="k" :class="{ 'st-fertig': k < nr, 'st-jetzt': k === nr }" />
      <span>Aufgabe {{ nr }} von {{ von }}</span>
    </div>
    <span class="st-pille" :class="fuehrung === 'allein' ? 'st-pille--allein' : 'st-pille--hilfe'">{{ fuehrung === 'allein' ? 'Allein' : 'Mit Hilfe' }}</span>
  </div>
</template>
