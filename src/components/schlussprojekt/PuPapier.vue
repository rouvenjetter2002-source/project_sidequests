<script setup lang="ts">
/* Ein Blatt zum Lesen und Drucken: Titel, wer, Textteile und auf Wunsch Linien zum Unterschreiben */
import type { PapierTeil } from '../../api'
defineProps<{ art?: string; titel: string; wer?: string; teile: PapierTeil[]; unterschriften?: string[] }>()
</script>

<template>
  <article class="pu-papier">
    <div class="pu-papier__kopf">
      <span v-if="art" class="pu-papier__art">{{ art }}</span>
      <h2>{{ titel }}</h2>
      <span v-if="wer" class="pu-papier__wer">{{ wer }}</span>
    </div>
    <div v-for="t in teile" :key="t.titel" class="pu-papier__teil" :class="{ 'pu-papier__teil--punkte': t.text.startsWith('•') }"><h3>{{ t.titel }}</h3><p>{{ t.text }}</p></div>
    <div v-if="unterschriften" class="pu-unter"><span v-for="u in unterschriften" :key="u">{{ u }}</span></div>
  </article>
</template>
