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
/** Wie viele Teile der Streifen in Zeile r hat (bei gleichem Zähler verschieden, sonst überall gleich) */
const nennerVon = (r: number) => props.vergleich.nenner?.[r] ?? props.vergleich.n
const zeilen = computed(() => {
  let davor = 0
  return props.vergleich.zahlen.map((k, r) => {
    const n = nennerVon(r)
    const zeile = {
      k,
      n,
      teile: Array.from({ length: n }, (_, i) => ({ gefaerbt: i < k, verzoegerung: START + (davor + i) * schritt.value })),
      fertig: START + (davor + k) * schritt.value,
    }
    davor += k
    return zeile
  })
})
const ende = computed(() => START + props.vergleich.zahlen.reduce((a, b) => a + b, 0) * schritt.value)
/** Welche Zeile gewinnt: gleicher Nenner → grösster/kleinster Zähler; gleicher Zähler → kleinster Nenner ist der grössere Bruch */
const siegerZeile = computed(() => {
  if (props.vergleich.haelfte) return -1
  const { zahlen, gross, nenner } = props.vergleich
  const werte = nenner ? nenner : zahlen
  const ziel = nenner ? (gross ? Math.min(...werte) : Math.max(...werte)) : gross ? Math.max(...werte) : Math.min(...werte)
  return werte.indexOf(ziel)
})
const satz = computed(() => {
  const { zahlen, gross, n, haelfte } = props.vergleich
  if (haelfte) {
    const z = zahlen[0]
    return `{${z}|${n}} ist ${2 * z < n ? 'kleiner als die Hälfte' : 2 * z === n ? 'genau die Hälfte' : 'grösser als die Hälfte'}`
  }
  const b = (r: number) => `{${zahlen[r]}|${nennerVon(r)}}`
  if (zahlen.length === 2) {
    const andere = siegerZeile.value === 0 ? 1 : 0
    return `${b(siegerZeile.value)} ist ${gross ? 'grösser' : 'kleiner'} als ${b(andere)}`
  }
  return `${b(siegerZeile.value)} ist der ${gross ? 'grösste' : 'kleinste'}`
})
const breite = 200
const hoehe = 40
</script>

<template>
  <div class="vb" :class="{ 'vb--ruhig': vergleich.ruhig }" :style="{ '--ende': `${ende}s` }" role="img" :aria-label="`Vergleich: ${zeilen.map((z) => `${z.k} von ${z.n} Teilen gefärbt`).join(', ')}`">
    <div v-for="(z, r) in zeilen" :key="r" class="zeile" :class="{ 'zeile--sieger': r === siegerZeile }" :style="{ '--fertig': `${z.fertig}s` }">
      <svg class="streifen" :viewBox="`0 0 ${breite} ${hoehe}`">
        <g v-for="(t, i) in z.teile" :key="i">
          <rect :x="i * (breite / z.n)" y="0" :width="breite / z.n" :height="hoehe" class="teil" :class="{ 'teil--gefaerbt': t.gefaerbt }" :style="{ '--d': `${t.verzoegerung}s` }" />
          <text v-if="t.gefaerbt && !vergleich.ruhig" :x="i * (breite / z.n) + breite / z.n / 2" :y="hoehe / 2 + 7" text-anchor="middle" class="zahl" :style="{ fontSize: `${Math.min(20, (breite / z.n) * 0.6)}px`, '--d': `${t.verzoegerung}s` }">{{ i + 1 }}</text>
        </g>
        <line v-if="vergleich.haelfte" :x1="breite / 2" :x2="breite / 2" y1="-5" :y2="hoehe + 5" class="mitte" />
      </svg>
      <span class="bruch"><BruchText :text="`{${z.k}|${z.n}}`" /></span>
    </div>
    <p class="satz"><BruchText :text="satz" /></p>
  </div>
</template>

<style scoped>
.vb { display: flex; flex-direction: column; gap: 12px; align-items: stretch; width: 360px; max-width: 100%; }
.zeile { display: flex; align-items: center; gap: 16px; padding: 6px 10px; border-radius: 12px; border: 2px solid transparent; }
.zeile .bruch { flex: none; min-width: 52px; font-size: 34px; font-weight: 800; color: var(--aufg-frage-text); animation: einblenden 0.25s ease-out var(--fertig) both; }
.zeile--sieger { animation: sieger 0.3s ease-out var(--ende) both; }
.streifen { flex: 1; min-width: 0; height: 40px; overflow: visible; }
.mitte { stroke: var(--aufg-weg-gruen); stroke-width: 4; stroke-dasharray: 6 4; stroke-linecap: round; }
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
