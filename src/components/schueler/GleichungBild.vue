<script setup lang="ts">
/* Bilder der Mitmach-Erklärungen zu «Gleichungen» (Daten: GlBild in gleichungBau.ts).
   «fertig»: Die Karte ist gelöst. Erst dann bewegt sich etwas. */
import { computed } from 'vue'
import type { GDing, GlBild } from '../../api/gleichungBau'
import GleichungBand from './GleichungBand.vue'
import GleichungMurmeln from './GleichungMurmeln.vue'
import GleichungWaage, { type WaageDing } from './GleichungWaage.vue'

const props = defineProps<{ bild: GlBild; fertig: boolean }>()
const dinge = computed((): WaageDing[] => {
  const b = props.bild
  if (b.art !== 'waage') return []
  const karte = typeof b.links[0] === 'string', weg = b.weg === undefined ? -1 : b.links.lastIndexOf(b.weg)
  const ding = (d: GDing, id: string, seite: WaageDing['seite']): WaageDing => ({ id, text: String(d), seite, karte, gesucht: typeof d === 'string' && /[?□]/.test(d) })
  return [
    ...b.rechts.map((d, i) => ding(d, `r${i}`, 'r')), ...b.links.map((d, i) => ding(d, `l${i}`, props.fertig && i === weg ? 'r' : 'l')),
    ...(b.neu === undefined ? [] : [{ ...ding(b.neu, 'neu', props.fertig ? 'r' : 'oben'), gesucht: true }]),
  ]
})
</script>

<template>
  <GleichungWaage v-if="bild.art === 'waage'" :dinge="dinge" :neigung="bild.neigung[fertig ? 1 : 0]" :summen="fertig ? bild.summen ?? bild.davor : bild.davor" />
  <GleichungMurmeln v-else-if="bild.art === 'murmeln'" :reihen="bild.reihen" :ganz="bild.ganz" :weg="bild.weg" :verteilen="bild.verteilen" :zaehlen="bild.zaehlen" :offen="bild.offen" :los="fertig" />
  <GleichungBand v-else :zeilen="bild.zeilen" :zusammen="bild.zusammen" :ohne="bild.ohne" :teilen="bild.teilen" :wert="bild.wert" :los="fertig" />
</template>
