<script setup lang="ts">
/* Meldung oben, wenn eine Quest geschafft ist */
import { QUEST_COINS, type Quest } from '../../api'
import BoosterBild from './BoosterBild.vue'
import MuenzeSymbol from './MuenzeSymbol.vue'
import ZielMeldung from './ZielMeldung.vue'
defineProps<{ quest: Quest; booster?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()
</script>

<template>
  <ZielMeldung titel="Quest geschafft!" :zeile="booster ? `${QUEST_COINS} Coins und ein Coin-Booster` : `Du bekommst ${QUEST_COINS} Coins.`" @fertig="emit('fertig')"><BoosterBild v-if="booster" :faktor="2" :size="36" /><MuenzeSymbol v-else :size="44" /></ZielMeldung>
</template>
