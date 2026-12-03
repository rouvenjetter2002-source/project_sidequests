<script setup lang="ts">
import AppIcon from '../../icons/AppIcon.vue'
import type { IconName } from '../../icons/icons'

defineProps<{
  icon: IconName
  text: string
}>()
</script>

<template>
  <div class="leer">
    <AppIcon :name="icon" :size="20" />
    <span>{{ text }}</span>
  </div>
</template>

<style scoped>
.leer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--abstand-3);
  min-height: var(--hoehe-leerfeld);
  padding: var(--abstand-4);
  border: var(--linie-duenn) dashed var(--leer-rand);
  border-radius: var(--radius-klein);
  color: var(--farbe-text-leise);
  font-size: var(--text-normal);
  font-weight: var(--gewicht-halbfett);
}
</style>
