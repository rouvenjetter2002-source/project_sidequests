<script setup lang="ts">
/* Kurze Regeln in drei Spalten, unten auf einer Seite */
import type { Regeln } from '../../api'
defineProps<{ titel: string; regeln: Regeln }>()
</script>

<template>
  <section class="regeln">
    <h2>{{ titel }}</h2>
    <div class="pu-tafel">
      <div class="pu-regeln">
        <div v-for="r in regeln" :key="r.titel" class="pu-regel">
          <h3>{{ r.titel }}</h3>
          <p v-for="s in r.saetze" :key="s">{{ s }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.regeln { display: flex; flex-direction: column; gap: 14px; }
</style>
