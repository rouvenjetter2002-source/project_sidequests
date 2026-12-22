<script setup lang="ts">
/* Rundes Symbol einer Quest, für jede Art ein eigenes Zeichen und eine eigene Farbe */
import type { QuestArt } from '../../api'
defineProps<{ art: QuestArt }>()
const PFAD: Record<QuestArt, string> = {
  /* Haken, Zielscheibe, Blitz, Ziel-Flagge, zwei Bücher */
  richtig: 'M5 12.5l4.5 4.5L19 7.5',
  sauber: 'M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 0 0 0-17M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8M12 12h.01',
  folge: 'M13 3L5.5 13.5H11L10 21l8-11h-5.5z',
  runden: 'M6 21V4M6 4.5h12l-3 4l3 4H6',
  themen: 'M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-1.5H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-1.5h6z',
}
</script>

<template>
  <span class="qs" :class="`qs--${art}`" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path :d="PFAD[art]" /></svg>
  </span>
</template>

<style scoped>
.qs { display: grid; place-items: center; width: 100%; aspect-ratio: 1; border-radius: 30%; color: var(--quest-zeichen); background: var(--quest-richtig); box-shadow: inset 0 0.1rem 0 var(--quest-kante-hell), inset 0 -0.2rem 0 var(--quest-kante-dunkel); }
.qs svg { width: 62%; height: 62%; }
.qs--sauber { background: var(--quest-sauber); }
.qs--folge { background: var(--quest-folge); }
.qs--runden { background: var(--quest-runden); }
.qs--themen { background: var(--quest-themen); }
</style>
