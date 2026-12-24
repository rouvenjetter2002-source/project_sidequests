<script setup lang="ts">
/* Erklärung «Artikel»: Wörter aus zwei Teilen. Nach der Antwort leuchtet der hintere Teil auf, bei «weg» gleitet der vordere zur Seite. Die Zeichnung springt nicht. */
import type { ErkBild } from '../../api/erklaerungKarte'

defineProps<{ bild: Extract<ErkBild, { art: 'wortteile' }>; fertig: boolean }>()
</script>

<template>
  <div class="wt" :class="{ 'wt--fertig': fertig, 'wt--weg': bild.weg, 'wt--auf': bild.auf, 'wt--vorne': bild.vorne }">
    <p v-for="(z, i) in bild.zeilen" :key="i" class="wt-wort"><span class="wt-vorne">{{ z[0] }}</span><b class="wt-hinten" :class="{ 'wt-mitte': z[2] !== undefined }">{{ z[1] }}</b><span v-if="z[2] !== undefined" class="wt-ende">{{ z[2] }}</span></p>
  </div>
</template>

<style scoped>
.wt { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-3); width: 100%; min-height: 72px; color: var(--aufg-frage-text); }
.wt-wort { display: flex; margin: 0; font-size: clamp(18px, 5vw, 26px); font-weight: var(--gewicht-fett); line-height: 1.3; }
.wt-vorne, .wt-hinten { padding: var(--abstand-2) 0; border: var(--linie-mittel) solid var(--aufg-gold-rand); background: var(--aufg-zweit-flaeche); }
.wt-vorne { padding-left: var(--abstand-3); border-right: 0; border-radius: var(--radius-klein) 0 0 var(--radius-klein); transition: transform 0.6s ease-in-out, opacity 0.5s ease-in 0.1s; }
.wt-hinten { padding-right: var(--abstand-3); border-left: 0; border-radius: 0 var(--radius-klein) var(--radius-klein) 0; transition: color 0.4s ease 0.2s, background 0.4s ease 0.2s; }
.wt-ende { padding: var(--abstand-2) var(--abstand-3) var(--abstand-2) 0; border: var(--linie-mittel) solid var(--aufg-gold-rand); border-left: 0; border-radius: 0 var(--radius-klein) var(--radius-klein) 0; background: var(--aufg-zweit-flaeche); }
.wt-mitte { padding-right: 0; border-right: 0; border-radius: 0; }
.wt--fertig .wt-hinten { color: var(--aufg-knopf-text); background: var(--aufg-gold-1); }
.wt--fertig.wt--weg .wt-vorne { transform: translateX(-48px); opacity: 0; }
.wt--fertig.wt--weg .wt-hinten { box-shadow: -8px 0 0 var(--aufg-gold-1); }
.wt-vorne, .wt-hinten { transition-property: color, background, transform, opacity, margin, border-radius; }
.wt--fertig.wt--auf .wt-hinten { margin-left: var(--abstand-4); border-left: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); padding-left: var(--abstand-3); }
.wt--fertig.wt--auf .wt-vorne { border-right: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); padding-right: var(--abstand-3); }
.wt--fertig.wt--vorne .wt-vorne { color: var(--aufg-knopf-text); background: var(--aufg-gold-1); }
.wt--fertig.wt--vorne .wt-hinten { color: inherit; background: var(--aufg-zweit-flaeche); }
@media (prefers-reduced-motion: reduce) { .wt * { transition: none; } }
</style>
