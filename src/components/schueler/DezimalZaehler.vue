<script setup lang="ts">
/* Zähler mit Rollen wie bei einem Kilometerzähler. Eine Rolle dreht mit, sobald rechts davon zehn voll werden. */
import { computed } from 'vue'
import { dezMit } from '../../api/dezimalSpiel'

const props = defineProps<{ /** Stand in Tausendsteln, beim Rollen auch dazwischen */ wert: number; /** Ziffern nach dem Punkt */ stellen: number }>()
const rollen = computed(() => {
  const klein = 1000 / 10 ** props.stellen
  return Array.from({ length: props.stellen + 1 }, (_, i) => {
    const w = 1000 / 10 ** i, z = Math.floor(props.wert / w + 1e-9), rest = Math.max(0, props.wert - z * w), dreh = Math.max(0, 1 - (w - rest) / klein)
    return { x: 14 + i * 70 + (i ? 18 : 0), oben: z % 10, unten: (z + 1) % 10, dreh }
  })
})
const breite = computed(() => (props.stellen + 1) * 70 + 36)
</script>

<template>
  <svg :viewBox="`0 0 ${breite} 104`" class="dc" :style="{ maxWidth: `${breite}px` }" role="img" :aria-label="`Der Zähler steht auf ${dezMit(Math.round(wert), stellen)}`">
    <rect x="2" y="2" :width="breite - 4" height="100" rx="10" class="dc-kasten" />
    <svg v-for="(r, i) in rollen" :key="i" :x="r.x" y="14" width="60" height="76">
      <rect width="60" height="76" class="dc-rolle" />
      <text x="30" :y="57 - r.dreh * 76" class="dc-ziffer">{{ r.oben }}</text><text x="30" :y="133 - r.dreh * 76" class="dc-ziffer">{{ r.unten }}</text>
    </svg>
    <circle cx="88" cy="82" r="5.5" class="dc-punkt" />
  </svg>
</template>

<style scoped>
.dc { display: block; width: 100%; }
.dc-kasten { fill: var(--aufg-chip-rand); }
.dc-rolle { fill: var(--aufg-zweit-flaeche); }
.dc-ziffer { fill: var(--aufg-frage-text); font-size: 52px; font-weight: 700; text-anchor: middle; }
.dc-punkt { fill: var(--aufg-frage-text); }
</style>
