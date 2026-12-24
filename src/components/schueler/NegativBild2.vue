<script setup lang="ts">
/* Bilder der Mitmach-Erklärungen zu Level 2 (Daten: NBild in negativBau.ts). «lauf» geht von 0 bis 1, sobald die Karte gelöst ist. */
import { computed } from 'vue'
import type { NBild } from '../../api/negativBau'
import { mz } from '../../api/negativSpiel'
import NegativStrahl from './NegativStrahl.vue'

const props = defineProps<{ bild: Extract<NBild, { art: 'kippen' | 'weit' | 'plaetze' | 'nahe' | 'falten' | 'strecke' }>; lauf: number }>()

/* ---------- Das Thermometer kippt: Der untere Teil kommt nach links ---------- */
const kipp = computed(() => {
  const b = props.bild
  if (b.art !== 'kippen') return null
  const w = (Math.PI / 2) * (1 - props.lauf), lang = 240 + 240 * props.lauf, c = Math.cos(w), s = Math.sin(w)
  /** «quer»: Abstand neben der Skala, stehend rechts davon, liegend darunter */
  const ort = (v: number, quer = 0) => { const k = ((v - b.von) / (b.bis - b.von) - 0.5) * lang; return { x: 280 + k * c + quer * s, y: 140 - k * s + quer * c } }
  const strich = (v: number, l: number) => { const p = ort(v, -l), q = ort(v, l); return `M${p.x} ${p.y}L${q.x} ${q.y}` }
  return { ort, strich, zahlen: [...new Set([...b.zahlen, 0])], alle: Array.from({ length: b.bis - b.von + 1 }, (_, i) => b.von + i) }
})
/* ---------- Falten: Die Hälfte mit der Zahl klappt über die Null auf die andere Seite ---------- */
const falt = computed(() => {
  const b = props.bild
  if (b.art !== 'falten') return null
  const n = Math.max(6, Math.abs(b.zahl) + 1), e = 250 / n, w = Math.PI * props.lauf, v = Math.sign(b.zahl)
  const ort = (k: number) => ({ x: 280 + v * k * e * Math.cos(w), y: 118 - k * e * 0.36 * Math.sin(w) })
  return { n, e, v, ort, alle: Array.from({ length: n }, (_, i) => i + 1), k: Math.abs(b.zahl) }
})
const rand = computed(() => {
  const b = props.bild
  if (b.art !== 'nahe') return [0, 1]
  const l = [b.ziel, ...b.zahlen], d = (Math.max(...l) - Math.min(...l)) * 0.12
  return [Math.min(...l) - d, Math.max(...l) + d]
})
const NAMEN = ['Vorzeichen', 'Zehner', 'Einer']
</script>

<template>
  <svg v-if="bild.art === 'kippen'" viewBox="0 0 560 280" class="n2" role="img" aria-label="Ein Thermometer, das sich hinlegt und zum Zahlenstrahl wird">
    <g :opacity="1 - lauf">
      <path :d="`M${kipp!.ort(bild.von).x} ${kipp!.ort(bild.von).y}L${kipp!.ort(bild.bis).x} ${kipp!.ort(bild.bis).y}`" class="n2-glas" /><circle :cx="kipp!.ort(bild.von).x" :cy="kipp!.ort(bild.von).y" r="19" class="n2-saeule-kugel" />
      <path :d="`M${kipp!.ort(bild.von).x} ${kipp!.ort(bild.von).y}L${kipp!.ort(0).x} ${kipp!.ort(0).y}`" class="n2-saeule" />
    </g>
    <path :d="`M${kipp!.ort(bild.von).x} ${kipp!.ort(bild.von).y}L${kipp!.ort(bild.bis).x} ${kipp!.ort(bild.bis).y}`" class="n2-linie" :opacity="lauf" />
    <path v-for="v in kipp!.alle" :key="v" :d="kipp!.strich(v, kipp!.zahlen.includes(v) ? 15 : 8)" class="n2-linie" :class="{ 'n2-linie--null': v === 0 }" />
    <!-- Die Null steht auf der anderen Seite, sonst berührt sie eine Zahl daneben -->
    <text v-for="v in kipp!.zahlen" :key="`t${v}`" :x="kipp!.ort(v, v === 0 ? -38 : 42).x" :y="kipp!.ort(v, v === 0 ? -38 : 42).y + 9" class="n2-text" :class="v === 0 ? 'n2-text--null' : 'n2-text--rosa'">{{ mz(v) }}</text>
  </svg>

  <NegativStrahl v-else-if="bild.art === 'weit'" :von="bild.von" :bis="bild.bis" :strich="1" :schrift="[...bild.zahlen, 0]" alt="Zahlenstrahl mit zwei Abständen zur Null">
    <template #default="{ x }">
      <template v-for="(v, i) in bild.zahlen" :key="v">
        <path v-if="lauf > 0" :d="`M${x(0)} ${[88, 40][i]}H${x(v * lauf)}`" class="n2-balken" :class="{ 'n2-balken--zwei': i }" />
        <text v-if="lauf > 0" :x="(x(0) + x(v)) / 2" :y="[78, 30][i]" class="n2-text">{{ Math.round(-v * lauf) }}</text>
      </template>
    </template>
  </NegativStrahl>

  <svg v-else-if="bild.art === 'plaetze'" viewBox="0 0 400 150" class="n2 n2--schmal" role="img" aria-label="Drei Plätze: Vorzeichen, Zehner, Einer">
    <g v-for="(k, i) in bild.karten" :key="i" :transform="`translate(${70 + i * 130} 0)`">
      <rect x="-42" y="16" width="84" height="92" rx="12" class="n2-platz" :class="{ 'n2-platz--jetzt': i === bild.neu }" />
      <text v-if="i === bild.neu && lauf === 0" y="76" class="n2-text n2-text--null">?</text>
      <g v-if="k && (i < bild.neu || (i === bild.neu && lauf > 0))" :transform="`translate(0 ${i === bild.neu ? (lauf - 1) * 40 : 0})`" :opacity="i === bild.neu ? lauf : 1">
        <rect x="-42" y="16" width="84" height="92" rx="12" class="n2-karte" /><text y="77" class="n2-text n2-text--gross">{{ k }}</text>
      </g>
      <text y="138" class="n2-klein">{{ NAMEN[i] }}</text>
    </g>
  </svg>

  <NegativStrahl v-else-if="bild.art === 'nahe'" :von="rand[0]" :bis="rand[1]" :strich="0" :schrift="[bild.ziel]" alt="Zahlen neben der Zielzahl">
    <template #default="{ x }">
      <path v-if="lauf > 0" :d="`M${x(bild.ziel)} 112H${x(bild.ziel + (bild.richtig - bild.ziel) * lauf)}`" class="n2-balken" />
      <circle v-for="v in bild.zahlen" :key="v" :cx="x(v)" cy="112" r="8" class="n2-punkt" :class="{ 'n2-punkt--an': lauf === 1 && v === bild.richtig }" />
      <text v-if="lauf === 1" :x="x(bild.richtig)" y="84" class="n2-text n2-text--rosa">{{ mz(bild.richtig) }}</text>
    </template>
  </NegativStrahl>

  <svg v-else-if="bild.art === 'falten'" viewBox="0 0 560 175" class="n2" role="img" aria-label="Der Zahlenstrahl klappt bei der Null zusammen">
    <path d="M22 118H538" class="n2-linie" /><path v-for="k in falt!.alle" :key="k" :d="`M${280 - k * falt!.e} 109V127M${280 + k * falt!.e} 109V127`" class="n2-linie" />
    <path :d="`M280 118L${falt!.ort(falt!.n).x} ${falt!.ort(falt!.n).y}`" class="n2-linie n2-linie--neu" />
    <circle v-for="k in falt!.alle" :key="`p${k}`" :cx="falt!.ort(k).x" :cy="falt!.ort(k).y" :r="k === falt!.k ? 11 : 4" class="n2-punkt" :class="{ 'n2-punkt--an': k === falt!.k }" />
    <path d="M280 92V140" class="n2-linie n2-linie--null" /><text x="280" y="164" class="n2-text n2-text--null">0</text>
    <text :x="280 + bild.zahl * falt!.e" y="164" class="n2-text n2-text--rosa">{{ mz(bild.zahl) }}</text><text v-if="lauf === 1" :x="280 - bild.zahl * falt!.e" y="164" class="n2-text n2-text--rosa">{{ mz(-bild.zahl) }}</text>
  </svg>

  <NegativStrahl v-else :von="bild.von - (bild.bis - bild.von) * 0.06" :bis="bild.bis + (bild.bis - bild.von) * 0.06" :strich="0" :schrift="bild.schrift" alt="Zahlenstrahl mit einer Strecke bis zur Null">
    <template #default="{ x }">
      <path v-if="lauf > 0" :d="`M${x(bild.a)} 84H${x(bild.a + (bild.b - bild.a) * lauf)}`" class="n2-balken" />
      <text v-if="lauf > 0 && !bild.still" :x="(x(bild.a) + x(bild.b)) / 2" y="66" class="n2-text">{{ Math.round(Math.abs(bild.b - bild.a) * lauf) }}</text>
    </template>
  </NegativStrahl>
</template>

<style scoped>
.n2 { display: block; width: min(100%, 560px); overflow: visible; }
.n2--schmal { width: min(100%, 400px); }
.n2-linie { fill: none; stroke: var(--aufg-frage-text); stroke-width: 3; stroke-linecap: round; }
.n2-linie--neu { stroke: var(--aufg-bild-rosa); stroke-width: 5; }
.n2-linie--null { stroke: var(--aufg-gold-1); stroke-width: 5; }
.n2-glas { stroke: var(--aufg-chip-rand); stroke-width: 26; stroke-linecap: round; }
.n2-saeule { stroke: var(--aufg-falsch-1); stroke-width: 12; stroke-linecap: round; }
.n2-saeule-kugel { fill: var(--aufg-falsch-1); }
.n2-text { fill: var(--aufg-frage-text); font-size: 26px; font-weight: 700; text-anchor: middle; }
.n2-text--null { fill: var(--aufg-gold-1); }
.n2-text--rosa { fill: var(--aufg-bild-rosa); }
.n2-text--gross { font-size: 42px; }
.n2-klein { fill: var(--aufg-text-klein); font-size: 18px; font-weight: 600; text-anchor: middle; }
.n2-balken { fill: none; stroke: var(--aufg-bild-rosa); stroke-width: 8; stroke-linecap: round; }
.n2-balken--zwei { stroke: var(--aufg-bild-orange); }
.n2-platz { fill: none; stroke: var(--aufg-chip-rand); stroke-width: 3; stroke-dasharray: 8 6; }
.n2-platz--jetzt { stroke: var(--aufg-gold-1); }
.n2-karte { fill: var(--aufg-antwort-a-kante); stroke: var(--aufg-antwort-a-1); stroke-width: 3; }
.n2-punkt { fill: var(--aufg-frage-text); }
.n2-punkt--an { fill: var(--aufg-bild-rosa); }
</style>
