<script setup lang="ts">
/* Bilder der Mitmach-Erklärungen zu Level 3 (Daten: NBild in negativBau.ts). «lauf» geht von 0 bis 1, sobald die Karte gelöst ist. */
import { computed } from 'vue'
import type { NBild } from '../../api/negativBau'
import NegativHaus from './NegativHaus.vue'
import NegativStrahl from './NegativStrahl.vue'
import { bogen } from './negativBogen'

const props = defineProps<{ bild: Extract<NBild, { art: 'lift' | 'satz' | 'richtung' }>; lauf: number }>()
const ort = computed(() => (props.bild.art === 'satz' ? props.bild.start + (props.bild.ziel - props.bild.start) * props.lauf : 0))
</script>

<template>
  <NegativHaus v-if="bild.art === 'lift'" class="n3-haus" :von="bild.von" :bis="bild.bis" :wert="bild.start + (bild.ziel - bild.start) * lauf" />
  <NegativStrahl v-else-if="bild.art === 'satz'" :von="bild.von" :bis="bild.bis" :strich="0" :schrift="bild.schrift" alt="Zahlenstrahl mit einem Sprung">
    <template #default="{ x }">
      <path v-if="bild.vorher !== undefined" :d="bogen(x(bild.vorher), x(bild.start)).d" class="n3-bogen n3-bogen--alt" />
      <path v-if="lauf === 1" :d="bogen(x(bild.start), x(bild.ziel)).d" class="n3-bogen" />
      <g :transform="`translate(${x(ort)} ${108 - bogen(x(bild.start), x(bild.ziel)).hoch(lauf)})`" class="n3-frosch">
        <path d="M-19 0q-3 -12 8 -14M19 0q3 -12 -8 -14" class="n3-bein" /><ellipse cy="-13" rx="14" ry="12" /><circle cx="-8" cy="-26" r="6.5" /><circle cx="8" cy="-26" r="6.5" />
        <circle cx="-8" cy="-27" r="3.4" class="n3-auge" /><circle cx="8" cy="-27" r="3.4" class="n3-auge" /><path d="M-6 -13q6 5 12 0" class="n3-mund" />
      </g>
    </template>
  </NegativStrahl>
  <NegativStrahl v-else :von="bild.von" :bis="bild.bis" :strich="0" :schrift="bild.schrift" :froesche="[{ x: bild.start }]" alt="Zahlenstrahl mit Frosch">
    <template #default="{ x }"><path v-if="lauf > 0" :d="`M${x(bild.start) + bild.nach * 28} 52h${bild.nach * 90 * lauf}m${-bild.nach * 14} -12l${bild.nach * 14} 12l${-bild.nach * 14} 12`" class="n3-pfeil" /></template>
  </NegativStrahl>
</template>

<style scoped>
.n3-haus { width: min(56%, 190px); }
.n3-bogen, .n3-pfeil { fill: none; stroke: var(--aufg-bild-orange); stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }
.n3-bogen--alt { opacity: 0.6; }
.n3-pfeil { stroke: var(--aufg-bild-rosa); stroke-width: 7; }
.n3-frosch { fill: var(--aufg-weg-gruen); }
.n3-bein { fill: none; stroke: var(--aufg-weg-gruen); stroke-width: 6; stroke-linecap: round; }
.n3-auge { fill: var(--aufg-karte); }
.n3-mund { fill: none; stroke: var(--aufg-karte); stroke-width: 2; stroke-linecap: round; }
</style>
