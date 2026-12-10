<script setup lang="ts">
/* Münzen-Symbol für Coins */
withDefaults(defineProps<{ size?: number }>(), { size: 18 })
</script>

<template>
  <svg class="muenze" :width="size" :height="size" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="10.5" class="muenze__flaeche" />
    <circle cx="12" cy="12" r="5.5" class="muenze__innen" />
  </svg>
</template>

<style scoped>
.muenze {
  flex: none;
}

.muenze__flaeche {
  fill: var(--rang-3);
  stroke: var(--farbe-muenze-dunkel);
  stroke-width: 2;
}

.muenze__innen {
  fill: none;
  stroke: var(--farbe-muenze-dunkel);
  stroke-width: 1.8;
}
</style>
