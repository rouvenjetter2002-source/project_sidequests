<script setup lang="ts">
/* Die Menü-Symbole aus dem Design (gefüllt, teils halbtransparent) */
export type MenueSymbolName = 'start' | 'sidequests' | 'kurse' | 'fortschritt' | 'rangliste' | 'shop' | 'profil'
withDefaults(defineProps<{ name: MenueSymbolName; size?: number }>(), { size: 31 })
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <template v-if="name === 'start'">
      <path d="M12 2.8 2.6 11a.9.9 0 0 0 .6 1.6H4.6V20a1.2 1.2 0 0 0 1.2 1.2h4V15h4.4v6.2h4A1.2 1.2 0 0 0 19.4 20v-7.4h1.4a.9.9 0 0 0 .6-1.6z" />
    </template>
    <template v-else-if="name === 'sidequests'">
      <path d="M12 2.4l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.2l-5.9 3.2 1.2-6.5L2.5 9.3l6.6-.9z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" />
    </template>
    <template v-else-if="name === 'kurse'">
      <path d="M6 2.8h11.5A1.5 1.5 0 0 1 19 4.3V16.8H7.3A1.8 1.8 0 0 0 6 17.3z" />
      <path d="M7.3 18.3H19V20.7a.8.8 0 0 1-.8.8H7.3a1.6 1.6 0 0 1 0-3.2z" fill-opacity=".62" />
      <path class="strich" d="M9.3 6.8h6.2" />
      <path class="strich" d="M9.3 10h4" />
    </template>
    <template v-else-if="name === 'fortschritt'">
      <rect x="3.5" y="12" width="4.6" height="8.5" rx="1.3" fill-opacity=".62" />
      <rect x="9.7" y="3.5" width="4.6" height="17" rx="1.3" />
      <rect x="15.9" y="8" width="4.6" height="12.5" rx="1.3" fill-opacity=".8" />
    </template>
    <template v-else-if="name === 'rangliste'">
      <path d="M7 3h10v6.2a5 5 0 0 1-10 0z" />
      <path d="M7 5.5H4v1.5a4 4 0 0 0 3.6 4M17 5.5h3V7a4 4 0 0 1-3.6 4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" fill="none" />
      <rect x="10.8" y="13.8" width="2.4" height="3.7" fill-opacity=".62" />
      <rect x="7.5" y="17.5" width="9" height="3.3" rx="1.2" />
    </template>
    <template v-else-if="name === 'shop'">
      <path d="M9 10.5V7.8a3 3 0 0 1 6 0v2.7" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none" />
      <path d="M5.2 8.6h13.6l1.1 11a1.4 1.4 0 0 1-1.4 1.6H5.5a1.4 1.4 0 0 1-1.4-1.6z" />
      <circle class="loch" cx="9.2" cy="12.6" r="1.1" />
      <circle class="loch" cx="14.8" cy="12.6" r="1.1" />
    </template>
    <template v-else>
      <circle cx="12" cy="7.6" r="4.2" />
      <path d="M3.8 20.6c0-4.3 3.6-7 8.2-7s8.2 2.7 8.2 7a.8.8 0 0 1-.8.8H4.6a.8.8 0 0 1-.8-.8z" fill-opacity=".72" />
    </template>
  </svg>
</template>

<style scoped>
.strich {
  fill: none;
  stroke: var(--farbe-kopf);
  stroke-opacity: 0.4;
  stroke-width: 1.8;
  stroke-linecap: round;
}
.loch {
  fill: var(--farbe-kopf);
  fill-opacity: 0.4;
}
</style>
