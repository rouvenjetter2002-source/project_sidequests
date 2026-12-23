<script setup lang="ts">
/* Das Internet ist weg: Das Ergebnis einer Runde wartet im Browser und wird automatisch nochmals geschickt. */
import { onBeforeUnmount, ref, watch } from 'vue'
import { offeneRunden } from '../../api'

const geschafft = ref(false)
let uhr = 0
watch(offeneRunden, (neu, alt) => {
  window.clearTimeout(uhr)
  geschafft.value = neu === 0 && alt > 0
  if (geschafft.value) uhr = window.setTimeout(() => (geschafft.value = false), 5000)
})
onBeforeUnmount(() => window.clearTimeout(uhr))
</script>

<template>
  <div role="status">
    <p v-if="offeneRunden > 0" class="nng"><b>Noch nicht gespeichert.</b> Du hast gerade kein Internet. Dein Ergebnis wird automatisch gespeichert, sobald es wieder geht.</p>
    <p v-else-if="geschafft" class="nng nng--gut"><b>Gespeichert.</b> Dein Ergebnis ist angekommen.</p>
  </div>
</template>

<style scoped>
.nng { margin: 0 0 16px; padding: 12px 18px; border: 2px solid var(--farbe-warn); border-radius: var(--stein-radius); background: var(--farbe-warn-sanft); color: var(--farbe-text-hell); font-size: 18px; line-height: 1.35; }
.nng--gut { border-color: var(--farbe-akzent); background: var(--farbe-akzent-sanft); }
@media (max-width: 760px) { .nng { font-size: 16px; padding: 10px 14px; } }
</style>
