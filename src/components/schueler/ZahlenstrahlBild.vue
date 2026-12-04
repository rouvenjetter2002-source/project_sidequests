<script setup lang="ts">
/* Das Bild einer Erklärungs-Karte zum Zahlenstrahl: Die Abschnitte zwischen 0 und 1 werden gezählt (nicht die Striche),
   dann färben sich die Abschnitte bis zum Punkt. Die Animation startet, sobald die Karte neu gezeigt wird (neuer :key). */
import { computed } from 'vue'
import type { ErklaerungsZahlenstrahl } from '../../api'
import BruchText from './BruchText.vue'
import { START, ZS_ZAEHLEN, ZS_FAERBEN, zahlenstrahlTakt } from './erklaerungsZeit'

const props = defineProps<{ zahlenstrahl: ErklaerungsZahlenstrahl }>()

const modus = computed(() => props.zahlenstrahl.modus ?? 'ablesen')
const x0 = 20
const laenge = 360
const y = 62
const x = (i: number) => x0 + (laenge * i) / props.zahlenstrahl.n
const takt = computed(() => zahlenstrahlTakt(props.zahlenstrahl))
const ruhig = computed(() => !!props.zahlenstrahl.ruhig)

const abschnitte = computed(() =>
  Array.from({ length: props.zahlenstrahl.n }, (_, i) => ({
    i,
    mitte: (x(i) + x(i + 1)) / 2,
    breite: x(i + 1) - x(i),
    zaehlt: START + i * ZS_ZAEHLEN,
    farbe: modus.value === 'zaehlen' ? 'keine' : i < props.zahlenstrahl.z ? 'gold' : modus.value === 'rest' ? 'gruen' : 'keine',
    farbVerzoegerung: takt.value.t1 + i * ZS_FAERBEN,
  })),
)
const zeigePunkt = computed(() => modus.value !== 'zaehlen')
const satz = computed(() => {
  const { n, z } = props.zahlenstrahl
  if (modus.value === 'zaehlen') return `${n} Abschnitte: Der Nenner ist ${n}`
  if (modus.value === 'rest') return `{${n - z}|${n}} fehlen noch bis 1`
  return `${z} von ${n} Abschnitten: {${z}|${n}}`
})
const beschreibung = computed(() => `Zahlenstrahl von 0 bis 1 mit ${props.zahlenstrahl.n} Abschnitten`)
</script>

<template>
  <div class="zs" :class="{ 'zs--ruhig': ruhig }" :style="{ '--ende': `${takt.ende}s` }" role="img" :aria-label="beschreibung">
    <svg class="strahl" viewBox="0 0 400 110">
      <g v-for="a in abschnitte" :key="a.i">
        <rect v-if="a.farbe !== 'keine'" :x="x(a.i)" :y="y - 9" :width="a.breite" height="18" class="feld" :class="`feld--${a.farbe}`" :style="{ '--d': `${a.farbVerzoegerung}s` }" />
        <text :x="a.mitte" :y="y - 18" text-anchor="middle" class="nr" :style="{ '--d': `${a.zaehlt}s`, fontSize: `${Math.min(18, a.breite * 0.55)}px` }">{{ a.i + 1 }}</text>
      </g>
      <line :x1="x0" :y1="y" :x2="x0 + laenge" :y2="y" class="achse" />
      <line v-for="i in zahlenstrahl.n + 1" :key="i" :x1="x(i - 1)" :y1="y - (i === 1 || i === zahlenstrahl.n + 1 ? 14 : 9)" :x2="x(i - 1)" :y2="y + (i === 1 || i === zahlenstrahl.n + 1 ? 14 : 9)" class="strich" />
      <text :x="x(0)" y="104" text-anchor="middle" class="ende">0</text>
      <text :x="x(zahlenstrahl.n)" y="104" text-anchor="middle" class="ende">1</text>
      <g v-if="zeigePunkt" class="punkt" :style="{ '--d': `${takt.ende}s` }">
        <line :x1="x(zahlenstrahl.z)" :y1="y" :x2="x(zahlenstrahl.z)" :y2="y - 30" class="stange" />
        <path :d="`M${x(zahlenstrahl.z)} ${y - 30} l11 5 l-11 5 z`" class="fahne" />
        <circle :cx="x(zahlenstrahl.z)" :cy="y" r="7" class="kugel" />
      </g>
    </svg>
    <p class="satz"><BruchText :text="satz" /></p>
  </div>
</template>

<style scoped>
.zs { display: flex; flex-direction: column; gap: 12px; align-items: stretch; width: 380px; max-width: 100%; }
.strahl { width: 100%; height: auto; overflow: visible; }
.achse { stroke: var(--aufg-frage-text); stroke-width: 3; stroke-linecap: round; opacity: 0.85; }
.strich { stroke: var(--aufg-frage-text); stroke-width: 2.5; stroke-linecap: round; opacity: 0.85; }
.ende { fill: var(--aufg-frage-text); font-size: 20px; font-weight: 800; font-family: inherit; }
.feld { animation: einblenden 0.18s ease-out var(--d) both; }
.feld--gold { fill: var(--aufg-gold-2); opacity: 0.95; }
.feld--gruen { fill: var(--aufg-weg-gruen); opacity: 0.8; }
.nr { fill: var(--aufg-gold-text); font-weight: 800; font-family: inherit; animation: einblenden 0.2s ease-out var(--d) both; }
.stange { stroke: var(--aufg-frage-text); stroke-width: 2.5; stroke-linecap: round; }
.fahne { fill: var(--aufg-weg-rot); }
.kugel { fill: var(--aufg-weg-rot); stroke: var(--aufg-frage-text); stroke-width: 2.5; }
.punkt { animation: einblenden 0.3s ease-out var(--d) both; }
.satz { margin: 0; text-align: center; font-size: 26px; font-weight: 700; color: var(--aufg-gold-text); animation: einblenden 0.4s ease-out calc(var(--ende) + 0.2s) both; }
.zs--ruhig * { animation: none !important; }
@keyframes einblenden { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .zs * { animation: none !important; } }
@media (max-width: 760px) {
  .zs { width: 100%; }
  .satz { font-size: 22px; }
}
</style>
