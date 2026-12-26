<script setup lang="ts">
/* Eine Zeile im Formular: links die Frage mit Hilfe, rechts das Feld */
defineProps<{ titel: string; hilfe?: string; fuer?: string }>()
</script>

<template>
  <section class="pu-reihe">
    <div class="pu-reihe__kopf">
      <label v-if="fuer" :for="fuer">{{ titel }}</label>
      <h3 v-else>{{ titel }}</h3>
      <p v-if="hilfe" class="pu-hilfe">{{ hilfe }}</p>
    </div>
    <div class="pu-reihe__feld"><slot /></div>
  </section>
</template>
