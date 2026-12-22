<script setup lang="ts">
/* Verdiente Truhen, die noch zu sind: ein Balken mit den Truhen, ein Knopf öffnet sie */
import type { Truhe } from '../../api'
import TruhenBild from './TruhenBild.vue'
defineProps<{ truhen: Truhe[] }>()
defineEmits<{ oeffnen: [] }>()
</script>

<template>
  <button type="button" class="tl" @click="$emit('oeffnen')">
    <span class="tl__bilder" aria-hidden="true"><TruhenBild v-for="t in truhen.slice(0, 3)" :key="t.id" :art="t.art" class="tl__bild" /></span>
    <span class="tl__text">{{ truhen.length === 1 ? 'Du hast eine Truhe!' : `Du hast ${truhen.length} Truhen!` }}</span>
    <span class="tl__knopf">Öffnen</span>
  </button>
</template>

<style scoped>
.tl { display: flex; align-items: center; gap: 12px 20px; width: 100%; padding: 12px 24px; border: 0; border-radius: var(--radius-gross); background: var(--truhe-leiste); box-shadow: inset 0 0 0 2px var(--truhe-rand), 0 0 28px var(--truhe-schein); color: inherit; font: inherit; text-align: left; cursor: pointer; }
.tl__bilder { display: flex; flex: none; }
.tl__bild { width: 84px; animation: tl-wackeln 3s ease-in-out infinite; }
.tl__bild + .tl__bild { margin-left: -14px; animation-delay: 0.25s; }
.tl__text { flex: 1; font-size: var(--text-titel); font-weight: 800; line-height: 1.2; }
.tl__knopf { flex: none; padding: 10px 24px; border-radius: 14px; background: var(--truhe-knopf); color: var(--truhe-knopf-text); font-size: 18px; font-weight: 800; }
@keyframes tl-wackeln { 0%, 76%, 100% { transform: rotate(0); } 80%, 88% { transform: rotate(-5deg); } 84%, 92% { transform: rotate(5deg); } }
@media (max-width: 820px) { .tl { padding: 10px 14px; gap: 12px; } .tl__bild { width: 58px; } .tl__bild + .tl__bild { margin-left: -24px; } .tl__text { font-size: 17px; } .tl__knopf { padding: 9px 14px; font-size: 16px; } }
@media (prefers-reduced-motion: reduce) { .tl__bild { animation: none; } }
</style>
