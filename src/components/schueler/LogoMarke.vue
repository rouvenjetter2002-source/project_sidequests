<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 34 })
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 42 42" aria-hidden="true" class="logo-marke">
    <path class="p1" d="M22.4 1.5 9.9 13.7l5.8 5.8L22.4 13l8.3 8.2 5.8-5.8z" />
    <path class="p2" d="m7 16.6 5.8 5.8 6.6 6.6-5.8 5.8L1.2 22.5z" />
    <path class="p3" d="m33.6 21.1-12 12-4.7 4.7 3.7 3.7 16.8-16.8z" />
    <path class="p4" d="m23 18.2 4.5 4.5-4.5 4.5-4.5-4.5z" />
  </svg>
</template>

<style scoped>
.p1 { fill: var(--logo-1); }
.p2 { fill: var(--logo-2); }
.p3 { fill: var(--logo-3); }
.p4 { fill: var(--logo-4); }
</style>
