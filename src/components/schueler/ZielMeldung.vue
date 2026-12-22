<script setup lang="ts">
/* Kurze Meldung oben am Bildschirm (Flamme, Quest). Sie geht von selbst weg und stört das Weiterüben nicht. */
import { onBeforeUnmount, onMounted } from 'vue'
const props = defineProps<{ titel: string; zeile: string; dauer?: number }>()
const emit = defineEmits<{ fertig: [] }>()
let uhr = 0
onMounted(() => { uhr = window.setTimeout(() => emit('fertig'), props.dauer ?? 3600) })
onBeforeUnmount(() => window.clearTimeout(uhr))
</script>

<template>
  <Teleport to="body">
    <div class="meldung" data-thema="schueler" role="status">
      <span class="meldung__bild"><slot /></span>
      <span class="meldung__text"><b>{{ titel }}</b><span>{{ zeile }}</span></span>
    </div>
  </Teleport>
</template>

<style scoped>
.meldung { position: fixed; z-index: 60; top: 18px; left: 50%; display: flex; align-items: center; gap: 16px; padding: 12px 24px 12px 18px; border-radius: var(--radius-gross); background: var(--woche-flaeche); color: var(--farbe-text); box-shadow: inset 0 0 0 1px var(--woche-rand), var(--woche-schatten); pointer-events: none; animation: herein 0.5s cubic-bezier(0.2, 1.3, 0.4, 1) both; }
.meldung__bild { width: 40px; flex: none; }
.meldung__text { display: flex; flex-direction: column; white-space: nowrap; font-size: 16px; }
.meldung__text b { font-size: 20px; }
@keyframes herein { from { opacity: 0; transform: translate(-50%, -120%); } to { opacity: 1; transform: translate(-50%, 0); } }
@media (max-width: 820px) { .meldung { top: 10px; gap: 12px; } .meldung__text { font-size: 14px; } .meldung__text b { font-size: 17px; } }
</style>
