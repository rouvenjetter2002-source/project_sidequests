<script setup lang="ts">
/* Runde Markierung für «sitzt» (Haken) und «noch üben» (Stift), als Zeichnung statt Schriftzeichen */
defineProps<{ art: 'ok' | 'noch' }>()
</script>

<template>
  <span class="ss" :class="`ss--${art}`" aria-hidden="true">
    <svg v-if="art === 'ok'" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
    <svg v-else width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1-4L16 5l3 3L8 19z" /><path d="M14 7l3 3" /></svg>
  </span>
</template>

<style scoped>
.ss { flex: none; width: 44px; height: 44px; display: grid; place-items: center; border-radius: 50%; color: var(--aufg-knopf-text); box-shadow: 0 3px 0 var(--aufg-gold-kante), inset 0 1px 0 var(--aufg-weiss-leicht); }
.ss--ok { background: linear-gradient(180deg, var(--aufg-richtig-1), var(--aufg-richtig-2)); box-shadow: 0 3px 0 var(--aufg-richtig-kante), inset 0 1px 0 var(--aufg-weiss-leicht); }
.ss--noch { background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); }
</style>
