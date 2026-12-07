<script setup lang="ts">
/* Der «Zurück»-Knopf der Schüler-Seiten: immer oben links, zeigt links den Pfeil und den Namen der Seite, zu der er führt («‹ Mathe»), und geht immer einen Schritt hoch. */
import { useRouter } from 'vue-router'

defineProps<{ ziel: string; name: string }>()
const router = useRouter()
</script>

<template>
  <button type="button" class="zk" @click="router.push(ziel)">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
    {{ name }}
  </button>
</template>

<style scoped>
.zk { display: inline-flex; align-items: center; gap: var(--abstand-1); align-self: flex-start; padding: 0; border: 0; background: none; font-family: inherit; cursor: pointer; font-size: var(--text-alle-kurse); font-weight: 600; color: var(--farbe-text-leise); }
.zk:hover { color: var(--farbe-text-hell); }
@media (max-width: 760px) { .zk { min-height: 44px; font-size: 18px; } }
</style>
