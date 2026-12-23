<script setup lang="ts">
/* Kleine Ameise für den Rand einer Figur (in einem SVG). «winkel»: Richtung, in die sie schaut (0 = nach rechts). */
defineProps<{ x: number; y: number; winkel?: number }>()
</script>

<template>
  <g class="ameise" :transform="`translate(${x} ${y}) rotate(${winkel ?? 0})`" aria-hidden="true">
    <path d="M-4 0L-9 -9M0 0V-10M4 0L9 -9M-4 0L-9 9M0 0V10M4 0L9 9M12 -2L18 -7M12 2L18 7" />
    <ellipse cx="-9" cy="0" rx="7" ry="5" /><ellipse cx="0" cy="0" rx="4.5" ry="3.5" /><circle cx="9" cy="0" r="4.5" />
  </g>
</template>

<style scoped>
.ameise { pointer-events: none; }
.ameise ellipse, .ameise circle { fill: var(--aufg-frage-text); stroke: var(--aufg-karte); stroke-width: 1.5; }
.ameise path { fill: none; stroke: var(--aufg-frage-text); stroke-width: 2; stroke-linecap: round; }
</style>
