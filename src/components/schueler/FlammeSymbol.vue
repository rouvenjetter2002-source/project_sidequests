<script setup lang="ts">
import { useId } from 'vue'

withDefaults(defineProps<{ size?: number }>(), { size: 24 })
const id = useId()
</script>

<template>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" :width="size" :height="size" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient :id="`${id}-f`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" class="oben" />
        <stop offset="1" class="unten" />
      </linearGradient>
    </defs>
    <path
      d="M12.5 1.5c.7 4.1 6 6.4 6 12.6a6.5 6.5 0 0 1-13 0c0-2.5 1.2-4.2 2.5-5.5.2 1.8 1 2.9 2 3.5C9.5 8 10 4.8 12.5 1.5z"
      :fill="`url(#${id}-f)`"
    />
    <path d="M12 22.2a3.6 3.6 0 0 1-3.6-3.6c0-1.9 1.5-3 2.3-4.6.4 1.1 1.3 1.6 2 2.2.7.7 1.1 1.4 1.1 2.4A3.6 3.6 0 0 1 12 22.2z" class="innen" />
  </svg>
</template>

<style scoped>
.oben {
  stop-color: var(--flamme-oben);
}
.unten {
  stop-color: var(--flamme-unten);
}
.innen {
  fill: var(--flamme-innen);
}
</style>
