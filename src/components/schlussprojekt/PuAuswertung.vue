<script setup lang="ts">
/* Projektauswertung: sechs Fragen, die das Kind in seiner Dokumentation beantwortet */
import { computed } from 'vue'
import { AUSWERTUNG_FRAGEN, blattText } from '../../api'
import { useProjekt } from '../../composables/projektBlatt'
import PuSchritte from './PuSchritte.vue'
const p = useProjekt()
const ziel = computed(() => (p.value.blaetter.anmeldung?.stand === 'genehmigt' ? blattText(p.value.blaetter.anmeldung, 'ziel').trim() : ''))
</script>

<template>
  <section class="pu-tafel">
    <h2>Beantworte diese 6 Fragen in deiner Dokumentation</h2>
    <PuSchritte v-slot="{ nr }" :punkte="AUSWERTUNG_FRAGEN"><p v-if="nr === 1 && ziel" class="ziel"><strong>Dein Projektziel:</strong> {{ ziel }}</p></PuSchritte>
  </section>
</template>

<style scoped>
.ziel { margin-top: 6px !important; padding: 12px 16px; border-radius: 8px; background: var(--pu-innen); font-size: 18px; line-height: 1.45; white-space: pre-line; }
</style>
