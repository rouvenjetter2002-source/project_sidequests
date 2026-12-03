<script setup lang="ts">
import { useId } from 'vue'

withDefaults(defineProps<{ size?: number }>(), { size: 22 })
const id = useId()
</script>

<template>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" :width="size" :height="size" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient :id="`${id}-m`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" class="hell" />
        <stop offset="1" class="dunkel" />
      </linearGradient>
    </defs>
    <circle cx="12" cy="12" r="11" :fill="`url(#${id}-m)`" />
    <circle cx="12" cy="12" r="8.2" fill="none" class="ring" stroke-width="1.6" />
    <path d="M12 7.6 16.4 12 12 16.4 7.6 12z" class="kern" />
  </svg>
</template>

<style scoped>
.hell {
  stop-color: var(--muenze-hell);
}
.dunkel {
  stop-color: var(--muenze-dunkel);
}
.ring {
  stroke: var(--muenze-rand);
}
.kern {
  fill: var(--muenze-rand);
}
</style>
