<script setup lang="ts">
defineProps<{ icon: 'verlauf' | 'abzeichen' | 'aktuell'; text: string }>()
</script>

<template>
  <div class="leer">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <template v-if="icon === 'verlauf'">
        <path d="M4 12a8 8 0 1 0 3-6.2" />
        <path d="M4 4v4h4" />
      </template>
      <template v-else-if="icon === 'aktuell'">
        <path d="M13 2L4 14h7l-1 8 9-12h-7z" />
      </template>
      <template v-else>
        <circle cx="12" cy="9" r="5.5" />
        <path d="M8.8 13.5L7 21l5-2.6 5 2.6-1.8-7.5" />
      </template>
    </svg>
    {{ text }}
  </div>
</template>

<style scoped>
.leer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  height: var(--hoehe-karte);
  border-radius: var(--radius-karte);
  border: 1.5px dashed var(--leer-rand);
  color: var(--leer-text);
  font-size: var(--text-leer);
  font-weight: 600;
}
svg { flex-shrink: 0; }
</style>
