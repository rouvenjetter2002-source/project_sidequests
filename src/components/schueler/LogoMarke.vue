<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 30 })
</script>

<template>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" :width="size" :height="size" aria-hidden="true" focusable="false">
    <path d="M11 3 3 11h8z" class="hell" />
    <path d="m13 3 8 8h-8z" class="dunkel" />
    <path d="m11 21-8-8h8z" class="dunkel" />
    <path d="m13 21 8-8h-8z" class="hell" />
  </svg>
</template>

<style scoped>
.hell {
  fill: var(--farbe-akzent);
}
.dunkel {
  fill: var(--farbe-akzent-dunkel);
}
</style>
