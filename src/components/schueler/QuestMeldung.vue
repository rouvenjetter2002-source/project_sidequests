<script setup lang="ts">
/* Meldung oben, wenn eine Quest geschafft ist */
import { QUEST_COINS, type Quest } from '../../api'
import QuestSymbol from './QuestSymbol.vue'
import ZielMeldung from './ZielMeldung.vue'
defineProps<{ quest: Quest }>()
const emit = defineEmits<{ fertig: [] }>()
</script>

<template>
  <ZielMeldung titel="Quest geschafft!" :zeile="`Du bekommst ${QUEST_COINS} Coins.`" @fertig="emit('fertig')"><QuestSymbol :art="quest.art" /></ZielMeldung>
</template>
