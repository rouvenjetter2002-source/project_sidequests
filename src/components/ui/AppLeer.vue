<script setup lang="ts">
/* Leerer Zustand: grosses Symbol, ein Satz, was man tun kann, darunter die Knöpfe */
import AppIcon from '../../icons/AppIcon.vue'
import type { IconName } from '../../icons/icons'

defineProps<{ icon: IconName; titel: string; text?: string }>()
</script>

<template>
  <div class="leer">
    <span class="leer__symbol" aria-hidden="true"><AppIcon :name="icon" :size="32" /></span>
    <p class="leer__titel">{{ titel }}</p>
    <p v-if="text" class="leer__text">{{ text }}</p>
    <div v-if="$slots.default" class="leer__knoepfe"><slot /></div>
  </div>
</template>

<style scoped>
.leer {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--abstand-2);
  padding: var(--abstand-6) var(--abstand-4);
  border: var(--linie-duenn) dashed var(--farbe-rand-sanft);
  border-radius: var(--radius-flaeche);
  background: var(--flaeche-verlauf);
  box-shadow: var(--flaeche-glanz);
  text-align: center;
}

.leer p {
  margin: 0;
}

.leer__symbol {
  display: inline-flex;
  padding: var(--abstand-3);
  border-radius: var(--radius-rund);
  background: var(--farbe-akzent-sanft);
  color: var(--farbe-akzent);
}

.leer__titel {
  font-weight: var(--gewicht-fett);
}

.leer__text {
  max-width: 34rem;
  color: var(--farbe-text-leise);
}

.leer__knoepfe {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--abstand-2);
  margin-top: var(--abstand-2);
}
</style>
