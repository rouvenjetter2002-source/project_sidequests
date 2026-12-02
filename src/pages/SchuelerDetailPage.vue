<script setup lang="ts">
import { useRoute } from 'vue-router'
const route = useRoute()
</script>

<template>
  <section>
    <h1>Ein Schüler</h1>
    <p>Hier steht später der Fortschritt von Schüler {{ route.params.schuelerId }}.</p>
  </section>
</template>
