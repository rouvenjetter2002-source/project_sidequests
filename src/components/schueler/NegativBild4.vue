<script setup lang="ts">
/* Bilder der Mitmach-Erklärungen zu Level 4: Plättchen und Zahlenmauer (Daten: NBild in negativBau.ts). «lauf» geht von 0 bis 1, sobald die Karte gelöst ist. */
import { computed } from 'vue'
import type { NBild } from '../../api/negativBau'
import { mz } from '../../api/negativSpiel'
import NegativBrett, { type Plaettchen } from './NegativBrett.vue'
import NegativMauer from './NegativMauer.vue'

const props = defineProps<{ bild: Extract<NBild, { art: 'plaettchen' | 'mauer' }>; lauf: number }>()
const weich = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2)
/** Die Plättchen bewegen sich nacheinander: Wie weit ist Nummer j von n? */
const teil = (j: number, n: number) => { const breit = Math.min(1, 2.5 / n), los = n > 1 ? (j / (n - 1)) * (1 - breit) : 0; return weich(Math.min(1, Math.max(0, (props.lauf - los) / breit))) }
function reihe(sorte: 'plus' | 'minus'): Plaettchen[] {
  const b = props.bild
  if (b.art !== 'plaettchen') return []
  const da = b[sorte], um = (sorte === 'plus' ? b.p : b.m) ?? 0, n = b.tut === 'dazu' ? da + um : da, paare = Math.min(b.plus, b.minus)
  return Array.from({ length: n }, (_, i) => {
    const stil = (o: number, y: number) => ({ da: true, stil: { opacity: o, transform: `translateY(${y}%)`, transition: 'none' } })
    if (b.tut === 'dazu' && i >= da) { const t = teil(i - da, um); return stil(t, -90 * (1 - t)) }
    if (b.tut === 'weg' && i >= da - um) { const t = teil(i - (da - um), um); return stil(1 - t, -90 * t) }
    /* Plus und Minus rücken übereinander, dann verschwinden sie */
    if (b.tut === 'paare' && i < paare) { const t = teil(i, paare); return stil(t < 0.6 ? 1 : (1 - t) / 0.4, (sorte === 'plus' ? 1 : -1) * 55 * Math.min(1, t / 0.6)) }
    return { da: true }
  })
}
const plus = computed(() => reihe('plus')), minus = computed(() => reihe('minus'))
/** Mitte eines Steins in Prozent der Mauer */
const ORT = [[16.7, 83.5], [50, 83.5], [83.3, 83.5], [33.3, 50], [66.7, 50], [50, 16.5]]
const reise = computed(() => {
  const b = props.bild
  if (b.art !== 'mauer' || b.neu < 3 || props.lauf === 0 || props.lauf === 1) return []
  const t = weich(props.lauf)
  return b.dabei.map((i) => ({ i, text: mz(b.steine[i]!), stil: { left: `${ORT[i][0] + (ORT[b.neu][0] - ORT[i][0]) * t}%`, top: `${ORT[i][1] + (ORT[b.neu][1] - ORT[i][1]) * t}%` } }))
})
</script>

<template>
  <NegativBrett v-if="bild.art === 'plaettchen'" :plus="plus" :minus="minus" alt="Plus-Plättchen und Minus-Plättchen" />
  <NegativMauer v-else :steine="bild.steine" :dabei="bild.dabei" :neu="bild.neu">
    <template #leer="{ stein }"><span v-if="bild.neu === stein" class="n4-neu">{{ lauf === 1 || (bild.neu < 3 && lauf > 0.5) ? mz(bild.wert) : lauf === 0 || bild.neu < 3 ? '?' : '' }}</span></template>
    <span v-for="r in reise" :key="r.i" class="n4-reist" :style="r.stil" aria-hidden="true">{{ r.text }}</span>
  </NegativMauer>
</template>

<style scoped>
.n4-neu { color: var(--aufg-gold-1); }
.n4-reist { position: absolute; transform: translate(-50%, -50%); color: var(--aufg-bild-orange); }
</style>
