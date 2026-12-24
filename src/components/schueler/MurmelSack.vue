<script setup lang="ts">
/* Ein Sack. Zu: man sieht nur den Stoff. Offen: die Murmeln liegen darin, zuerst die für den Buchstaben (türkis), dann die dazu (orange). */
import { computed } from 'vue'

const props = defineProps<{ innen?: [number, number]; still?: boolean }>()
const murmeln = computed(() => Array.from({ length: props.innen ? props.innen[0] + props.innen[1] : 0 }, (_, i) => ({ i, dazu: i >= props.innen![0], x: 22.4 + (i % 4) * 18.4, y: 99 - Math.floor(i / 4) * 18.4 })))
</script>

<template>
  <svg class="ms" :class="{ 'ms--still': still }" viewBox="0 0 100 116" aria-hidden="true">
    <path class="ms__stoff" :class="{ 'ms__stoff--offen': innen }" d="M34 30 C10 42 3 66 5 90 C6 106 14 112 28 112 L72 112 C86 112 94 106 95 90 C97 66 90 42 66 30 Z" />
    <path class="ms__stoff" d="M34 24 C30 16 27 10 25 4 C34 8 41 2 50 5 C59 2 66 8 75 4 C73 10 70 16 66 24 Z" />
    <rect class="ms__band" x="31" y="22" width="38" height="9" rx="4.5" />
    <circle v-for="m in murmeln" :key="m.i" class="ms__murmel" :class="{ 'ms__murmel--dazu': m.dazu }" :cx="m.x" :cy="m.y" r="8.4" :style="{ animationDelay: `${m.i * 40}ms` }" />
  </svg>
</template>

<style scoped>
.ms { display: block; width: 100%; }
.ms__stoff { fill: var(--st-einmal); stroke: var(--aufg-gold-rand); stroke-width: 2.5; stroke-linejoin: round; transition: fill 0.3s; }
.ms__stoff--offen { fill: var(--st-tafel); }
.ms__band { fill: var(--aufg-gold-1); }
.ms__murmel { fill: var(--aufg-antwort-a-1); animation: ms-faellt 0.35s ease-in backwards; }
.ms__murmel--dazu { fill: var(--aufg-antwort-b-2); }
.ms--still .ms__murmel { animation: none; }
@keyframes ms-faellt { from { opacity: 0; transform: translateY(-46px); } }
@media (prefers-reduced-motion: reduce) { .ms__murmel { animation: none; } }
</style>
