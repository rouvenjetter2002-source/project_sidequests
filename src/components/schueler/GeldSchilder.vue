<script setup lang="ts">
/* Schilder mit einem Wort und einem Betrag, zum Beispiel «Preis: a Franken» */
defineProps<{ schilder: [string, string][] }>()
</script>

<template>
  <div class="gs">
    <span v-for="([wort, betrag], i) in schilder" :key="i"><small>{{ wort }}</small><b>{{ betrag }}</b></span>
  </div>
</template>

<style scoped>
.gs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; width: min(100%, var(--gs-breit, 460px)); margin: 0 auto; }
.gs span { display: grid; gap: 2px; padding: 8px 4px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); text-align: center; }
.gs small { font-size: var(--gs-klein, 16px); font-weight: 700; color: var(--aufg-text-leise); }
.gs b { font-size: var(--gs-schrift, 19px); line-height: 1.3; font-weight: 800; color: var(--aufg-gold-text); }
@media (max-width: 760px) { .gs { gap: 6px; } .gs small { font-size: var(--gs-klein, 13px); } .gs span { padding: 8px 0; } .gs b { font-size: var(--gs-schrift, 14px); white-space: nowrap; } }
</style>
