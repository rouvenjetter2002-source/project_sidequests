<script setup lang="ts">
/* Der Spielername im gewählten Namensstil (Aussehen steht in styles/namen.css). Die Schrift selbst erbt er von der Umgebung. */
defineProps<{ text: string; stil: string; klein?: boolean }>()
</script>

<template>
  <span class="sname" :class="[`sname--${stil}`, { 'sname--klein': klein }]" :data-t="text"><span class="sname__t">{{ text }}</span></span>
</template>
