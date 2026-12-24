<script setup lang="ts">
/* Kleiner Knopf neben einem Zahlenfeld: setzt ein Minus oder nimmt es weg. Viele Handy-Tastaturen haben bei Zahlen kein Minus. */
import { wechsle } from '../../api/negativSpiel'

defineProps<{ gesperrt?: boolean; name?: string }>()
const wert = defineModel<string>({ required: true })
</script>

<template>
  <button type="button" class="vk" :disabled="gesperrt" :aria-label="`Vorzeichen wechseln${name ? ` bei ${name}` : ''}`" @click="wert = wechsle(wert)">+/−</button>
</template>

<style scoped>
.vk {
  flex: none; min-width: 48px; min-height: 48px; padding: 0 var(--abstand-2); font: inherit; font-size: var(--text-normal); font-weight: var(--gewicht-fett); color: var(--aufg-frage-text);
  background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein);
}
.vk:disabled { visibility: hidden; }
</style>
