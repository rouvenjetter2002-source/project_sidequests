<script setup lang="ts">
import { useId } from 'vue'

withDefaults(defineProps<{ size?: number }>(), { size: 24 })
const id = useId()
</script>

<template>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" :width="size" :height="size" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient :id="`${id}-s`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" class="oben" />
        <stop offset="1" class="unten" />
      </linearGradient>
    </defs>
    <path
      d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"
      :fill="`url(#${id}-s)`"
      class="rand"
      stroke-width="1.2"
      stroke-linejoin="round"
    />
  </svg>
</template>

<style scoped>
.oben {
  stop-color: var(--stern-oben);
}
.unten {
  stop-color: var(--stern-unten);
}
.rand {
  stroke: var(--stern-rand);
}
</style>
