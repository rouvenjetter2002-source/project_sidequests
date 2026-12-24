<script setup lang="ts">
/* Farbiger Kreis mit den Anfangsbuchstaben eines Kindes */
import { computed } from 'vue'

const { vorname, initial, farbe } = defineProps<{ vorname: string; initial: string; /** 1 bis 6 */ farbe: number }>()
const text = computed(() => `${vorname.charAt(0)}${initial.charAt(0)}`.toLocaleUpperCase('de-CH'))
</script>

<template>
  <span class="kreis" :class="`kreis--${farbe}`" aria-hidden="true">{{ text }}</span>
</template>

<style scoped>
.kreis {
  display: grid;
  flex: none;
  place-items: center;
  width: var(--abstand-6);
  height: var(--abstand-6);
  border-radius: var(--radius-rund);
  color: var(--rang-text);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-fett);
}
.kreis--1 { background: var(--farbe-akzent); }
.kreis--2 { background: var(--rang-6); }
.kreis--3 { background: var(--rang-3); }
.kreis--4 { background: var(--rang-1); }
.kreis--5 { background: var(--rang-2); }
.kreis--6 { background: var(--rang-5); }
</style>
