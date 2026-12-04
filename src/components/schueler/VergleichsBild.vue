<script setup lang="ts">
/* Das Bild einer Erklärungs-Karte zum Vergleichen: Streifen untereinander (alle gleich in Teile geteilt),
   die gefärbten Teile werden nacheinander gezählt, am Ende steht der Vergleich in Worten.
   Die Animation startet, sobald die Karte neu gezeigt wird (die Elternkomponente setzt dafür einen neuen :key). */
import { computed } from 'vue'
import type { ErklaerungsVergleich } from '../../api'
import BruchText from './BruchText.vue'
import { START, vergleichSchritt } from './erklaerungsZeit'

const props = defineProps<{ vergleich: ErklaerungsVergleich }>()

const schritt = computed(() => (props.vergleich.ruhig ? 0 : vergleichSchritt(props.vergleich)))
const zeilen = computed(() => {
  let davor = 0
  return props.vergleich.zahlen.map((k) => {
    const zeile = {
      k,
      teile: Array.from({ length: props.vergleich.n }, (_, i) => ({ gefaerbt: i < k, verzoegerung: START + (davor + i) * schritt.value })),
      fertig: START + (davor + k) * schritt.value,
    }
    davor += k
    return zeile
  })
})
const ende = computed(() => START + props.vergleich.zahlen.reduce((a, b) => a + b, 0) * schritt.value)
const sieger = computed(() => {
  const z = props.vergleich.zahlen
  return props.vergleich.gross ? Math.max(...z) : Math.min(...z)
})
const satz = computed(() => {
  const { n, zahlen, gross } = props.vergleich
  const b = (k: number) => `{${k}|${n}}`
  if (zahlen.length === 2) {
    const andere = zahlen.find((k) => k !== sieger.value) ?? zahlen[0]
    return `${b(sieger.value)} ist ${gross ? 'grösser' : 'kleiner'} als ${b(andere)}`
  }
  return `${b(sieger.value)} ist der ${gross ? 'grösste' : 'kleinste'}`
})
const breite = 200
const hoehe = 40
const zellBreite = computed(() => breite / props.vergleich.n)
</script>

<template>
  <div class="vb" :class="{ 'vb--ruhig': vergleich.ruhig }" :style="{ '--ende': `${ende}s` }" role="img" :aria-label="`Vergleich: ${vergleich.zahlen.map((k) => `${k} von ${vergleich.n} Teilen gefärbt`).join(', ')}`">
    <div v-for="(z, r) in zeilen" :key="r" class="zeile" :class="{ 'zeile--sieger': z.k === sieger }" :style="{ '--fertig': `${z.fertig}s` }">
      <svg class="streifen" :viewBox="`0 0 ${breite} ${hoehe}`">
        <g v-for="(t, i) in z.teile" :key="i">
          <rect :x="i * zellBreite" y="0" :width="zellBreite" :height="hoehe" class="teil" :class="{ 'teil--gefaerbt': t.gefaerbt }" :style="{ '--d': `${t.verzoegerung}s` }" />
          <text v-if="t.gefaerbt && !vergleich.ruhig" :x="i * zellBreite + zellBreite / 2" :y="hoehe / 2 + 7" text-anchor="middle" class="zahl" :style="{ fontSize: `${Math.min(20, zellBreite * 0.6)}px`, '--d': `${t.verzoegerung}s` }">{{ i + 1 }}</text>
        </g>
      </svg>
      <span class="bruch"><BruchText :text="`{${z.k}|${vergleich.n}}`" /></span>
    </div>
    <p class="satz"><BruchText :text="satz" /></p>
  </div>
</template>

<style scoped>
.vb { display: flex; flex-direction: column; gap: 12px; align-items: stretch; width: 360px; max-width: 100%; }
.zeile { display: flex; align-items: center; gap: 16px; padding: 6px 10px; border-radius: 12px; border: 2px solid transparent; }
.zeile .bruch { flex: none; min-width: 52px; font-size: 34px; font-weight: 800; color: var(--aufg-frage-text); animation: einblenden 0.25s ease-out var(--fertig) both; }
.zeile--sieger { animation: sieger 0.3s ease-out var(--ende) both; }
.streifen { flex: 1; min-width: 0; height: 40px; }
.teil { fill: rgba(255, 255, 255, 0.92); stroke: var(--aufg-knopf-text); stroke-width: 2.5; }
.teil--gefaerbt { fill: var(--aufg-gold-2); animation: faerben 0.18s ease-out var(--d) both; }
.zahl { font-weight: 800; fill: var(--aufg-knopf-text); animation: einblenden 0.2s ease-out var(--d) both; pointer-events: none; }
.satz { margin: 0; text-align: center; font-size: 26px; font-weight: 700; color: var(--aufg-gold-text); animation: einblenden 0.4s ease-out calc(var(--ende) + 0.2s) both; }
.vb--ruhig * { animation: none !important; }
@keyframes faerben { from { fill: rgba(255, 255, 255, 0.92); } }
@keyframes einblenden { from { opacity: 0; transform: translateY(6px); } }
@keyframes sieger { to { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); } }
@media (prefers-reduced-motion: reduce) { .vb * { animation: none !important; } }
@media (max-width: 760px) {
  .vb { width: 100%; }
  .zeile .bruch { font-size: 28px; min-width: 44px; }
  .satz { font-size: 22px; }
}
</style>
