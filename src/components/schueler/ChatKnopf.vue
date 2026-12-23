<script setup lang="ts">
/* Der Chat-Knopf in der Kopfzeile, gleich gebaut wie der Konto-Knopf daneben. Rot steht, wie viele Gespräche neu sind. */
defineProps<{ neu?: number }>()
</script>

<template>
  <button type="button" class="chat-knopf" :aria-label="neu ? `Chat mit der Lehrperson, ${neu} ungelesen` : 'Chat mit der Lehrperson'">
    <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 18H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-8l-5 4Z" fill="currentColor" />
      <path class="zeilen" d="M7 8.5h10M7 12.5h6" />
    </svg>
    <span class="wort">Chat</span>
    <b v-if="neu" aria-hidden="true">{{ neu }}</b>
  </button>
</template>

<style scoped>
.chat-knopf { position: relative; flex: none; display: flex; align-items: center; gap: 9px; height: 50px; padding: 0 16px 0 13px; border: 0; border-radius: var(--radius-kopf-knopf); background: var(--knopf-kopf-flaeche); box-shadow: var(--knopf-kopf-schatten); color: var(--knopf-kopf-symbol); font: inherit; font-size: 18px; font-weight: 700; cursor: pointer; }
.zeilen { fill: none; stroke: var(--quest-dunkel); stroke-width: 2; stroke-linecap: round; }
b { position: absolute; top: -8px; right: -8px; min-width: 24px; box-sizing: border-box; padding: 0 6px; border-radius: 99px; background: var(--farbe-warn); color: var(--farbe-auf-akzent); font-size: 15px; line-height: 24px; text-align: center; }
@media (max-width: 760px) {
  .wort { display: none; }
  .chat-knopf { height: 44px; padding: 0 10px; }
}
</style>
