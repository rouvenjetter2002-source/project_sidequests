<script setup lang="ts">
/* Kurzes Formular auf Papier: Zeilen mit Beschriftung, Inhalt (Slot) und Linien zum Unterschreiben */
defineProps<{ titel: string; zeilen: [string, string][]; unterschriften: string[] }>()
</script>

<template>
  <article class="pu-papier blatt">
    <h2>{{ titel }}</h2>
    <div v-for="[l, w] in zeilen" :key="l" class="pu-papier__zeile"><span>{{ l }}</span><b>{{ w }}</b></div>
    <slot />
    <div class="pu-unter"><span v-for="u in unterschriften" :key="u">{{ u }}</span></div>
  </article>
</template>

<style scoped>
.blatt { gap: 0; padding: 30px 28px; box-shadow: none; }
.blatt h2 { margin-bottom: 8px; font-size: 27px; }
.blatt .pu-unter span { font-size: 13px; }
</style>
