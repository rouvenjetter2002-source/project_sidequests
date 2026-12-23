<script setup lang="ts">
/* Ein Turm aus gleich grossen Kästchen. Die Grösse eines Kästchens kommt von aussen (--k). */
defineProps<{ n: number; farbe: 'a' | 'b' }>()
</script>

<template>
  <span class="kt" :class="`kt--${farbe}`" aria-hidden="true"><i v-for="x in n" :key="x" /></span>
</template>

<style scoped>
.kt { display: flex; flex-direction: column; width: var(--k); }
.kt i { box-sizing: border-box; width: var(--k); height: var(--k); border: 1px solid var(--st-tafel); border-radius: 3px; background: var(--aufg-antwort-a-1); }
.kt--b i { background: var(--aufg-antwort-b-2); }
</style>
