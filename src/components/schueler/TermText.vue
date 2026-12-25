<script setup lang="ts">
/* Text aus einer Lektion. Stehen Brüche mit Buchstaben darin («2n/3»), bekommen sie einen richtigen Bruchstrich. Sonst ganz gewöhnlicher Text. */
import { computed } from 'vue'
import { hatBruch } from '../../api/bruchstrich'
import BruchText from './BruchText.vue'

const props = defineProps<{ text: string }>()
/* «n = 4» bleibt am Zeilenende beisammen */
const fest = computed(() => props.text.replace(/\b([a-z]) = (?=\d)/g, '$1\u00a0=\u00a0'))
</script>

<template><BruchText v-if="hatBruch(text)" :text="text" /><template v-else>{{ fest }}</template></template>
