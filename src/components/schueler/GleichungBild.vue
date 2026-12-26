<script setup lang="ts">
/* Bilder der Mitmach-Erklärungen zu «Gleichungen» (Daten: GlBild in gleichungBau.ts).
   «fertig»: Die Karte ist gelöst. Erst dann bewegt sich etwas. */
import { computed } from 'vue'
import type { GDing, GlBild } from '../../api/gleichungBau'
import { einsetzen } from '../../api/gleichungSpiel'
import GleichungBand from './GleichungBand.vue'
import GleichungMurmeln from './GleichungMurmeln.vue'
import GleichungStrahl from './GleichungStrahl.vue'
import GleichungTabelle, { type TabellenZeile } from './GleichungTabelle.vue'
import GleichungTerm from './GleichungTerm.vue'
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
/** Die letzte Zeile ist neu: Die gesuchte Zelle zeigt zuerst «?» */
const zeilen = computed((): TabellenZeile[] => {
  const b = props.bild
  if (b.art !== 'tabelle') return []
  return b.zeilen.map((x, i) => {
    const w = b.terme.map((t) => einsetzen(t, x)), neu = i === b.zeilen.length - 1 && b.offen !== undefined
    const zelle = (k: 0 | 1) => (!neu || k < b.offen! || (k === b.offen && props.fertig) ? String(w[k]) : k === b.offen ? '?' : '')
    return { x: String(x), l: zelle(0), r: zelle(1), ...(b.unterschied ? { d: String(Math.abs(w[0] - w[1])) } : {}), neu }
  })
})
</script>

<template>
  <GleichungWaage v-if="bild.art === 'waage'" :dinge="dinge" :neigung="bild.neigung[fertig ? 1 : 0]" :summen="fertig ? bild.summen ?? bild.davor : bild.davor" />
  <GleichungMurmeln v-else-if="bild.art === 'murmeln'" :reihen="bild.reihen" :ganz="bild.ganz" :weg="bild.weg" :verteilen="bild.verteilen" :zaehlen="bild.zaehlen" :offen="bild.offen" :los="fertig" />
  <GleichungTerm v-else-if="bild.art === 'einsetzen'" :term="bild.term" :x="bild.x" :gibt="bild.gibt" :los="fertig" />
  <GleichungTerm v-else-if="bild.art === 'mal'" :mal="bild.k" :los="fertig" />
  <GleichungStrahl v-else-if="bild.art === 'strahl'" :ziel="bild.ziel" :von="bild.von" :nach="bild.nach" :x="bild.x" :x2="bild.x2" :los="fertig" />
  <GleichungTabelle v-else-if="bild.art === 'tabelle'" :terme="bild.terme" :zeilen="zeilen" :unterschied="bild.unterschied" :schritt="bild.unterschied && fertig" />
  <GleichungBand v-else :zeilen="bild.zeilen" :zusammen="bild.zusammen" :ohne="bild.ohne" :teilen="bild.teilen" :wert="bild.wert" :los="fertig" />
</template>
