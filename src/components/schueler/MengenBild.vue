<script setup lang="ts">
/* Erklärungs-Bild «Bruch einer Menge»: Die Dinge erscheinen, wandern in gleich grosse Gruppen,
   dann leuchtet eine Gruppe auf und ihre Zahl steht darunter. Startet neu, wenn die Karte neu gezeigt wird (neuer :key). */
import { computed } from 'vue'
import type { ErklaerungsMenge } from '../../api'
import { formPfade } from '../../api/mengeBild'
import { START, ME_ERSCHEINEN, mengeTakt } from './erklaerungsZeit'

const props = defineProps<{ menge: ErklaerungsMenge }>()

const pfade = computed(() => formPfade(props.menge.art))
const takt = computed(() => mengeTakt(props.menge))
const m = computed(() => props.menge.n / props.menge.gruppen)
const spaltenInGruppe = computed(() => (m.value <= 2 ? m.value : Math.ceil(m.value / 2)))
const zeilenInGruppe = computed(() => Math.ceil(m.value / spaltenInGruppe.value))
const SKALA = computed(() => {
  const abstand = Math.min(38, (boxB.value - 12) / spaltenInGruppe.value)
  /* Zwischen zwei Zeilen muss der Apfel (Höhe etwa 2,7 Radien) Platz haben */
  return Math.min(15, abstand / 2.2, zeilenInGruppe.value > 1 ? abstand / 2.8 : 15)
})
/** Der Apfel sitzt mit Stiel und Blatt höher als er tief ist: nach unten schieben, damit er mittig ist */
const versatz = computed(() => (props.menge.art === 'apfel' ? 0.325 * SKALA.value : 0))
const LUECKE = 10
const boxB = computed(() => (360 - LUECKE * (props.menge.gruppen - 1)) / props.menge.gruppen)

const dinge = computed(() => {
  const { n } = props.menge
  const proGruppe = m.value
  const reihen = n <= 6 ? 1 : 2
  const spalten = Math.ceil(n / reihen)
  const sx = Math.min(52, 340 / spalten)
  const gs = proGruppe <= 2 ? proGruppe : Math.ceil(proGruppe / 2)
  const gz = Math.ceil(proGruppe / gs)
  const gAbstand = Math.min(38, (boxB.value - 12) / gs)
  return Array.from({ length: n }, (_, i) => {
    const r = Math.floor(i / spalten)
    const imRand = reihen === 2 && r === 1 ? n - spalten : spalten
    const startX = 200 + ((i % spalten) - (imRand - 1) / 2) * sx
    const startY = reihen === 1 ? 95 : 73 + r * 44
    const g = Math.floor(i / proGruppe)
    const k = i % proGruppe
    const zeileInG = Math.floor(k / gs)
    const imRandG = zeileInG === gz - 1 && proGruppe % gs !== 0 ? proGruppe % gs : gs
    const endX = 20 + g * (boxB.value + LUECKE) + boxB.value / 2 + ((k % gs) - (imRandG - 1) / 2) * gAbstand
    const endY = 95 + (zeileInG - (gz - 1) / 2) * gAbstand
    return { g, startX, startY, endX, endY, d: START + i * ME_ERSCHEINEN, gruppe: g === 0 }
  })
})
</script>

<template>
  <div class="mb" :class="{ 'mb--ruhig': menge.ruhig }" :style="{ '--wandern': `${takt.wandern}s`, '--leuchten': `${takt.leuchten}s` }" role="img" :aria-label="`${menge.n} gleiche Dinge, in ${menge.gruppen} gleich grosse Gruppen geteilt. In jeder Gruppe sind ${m}.`">
    <svg viewBox="0 0 400 190" class="mb__svg">
      <rect v-for="g in menge.gruppen" :key="`b${g}`" class="box" :class="{ 'box--erste': g === 1 }" :x="20 + (g - 1) * (boxB + LUECKE)" y="48" :width="boxB" height="94" rx="12" />
      <g v-for="(d, i) in dinge" :key="i" :transform="`translate(${d.endX} ${d.endY + versatz})`" :class="{ 'ding--erste': d.gruppe, ding: true }">
        <g class="wander" :style="{ '--ax': `${d.startX - d.endX}px`, '--ay': `${d.startY - d.endY}px` }">
          <g class="erscheint" :style="{ '--d': `${d.d}s` }" :transform="`scale(${SKALA})`">
            <path v-for="(p, j) in pfade" :key="j" :d="p.d" :fill="p.fill" :stroke="p.stroke" :stroke-width="p.breite" stroke-linejoin="round" stroke-linecap="round" />
          </g>
        </g>
      </g>
      <text class="zahl" :x="20 + boxB / 2" y="176" text-anchor="middle">{{ m }}</text>
    </svg>
  </div>
</template>

<style scoped>
.mb { width: 380px; max-width: 100%; }
.mb__svg { width: 100%; height: auto; display: block; overflow: visible; }
.box { fill: none; stroke: var(--aufg-frage-text); stroke-width: 2; stroke-dasharray: 6 5; opacity: 0; animation: box-da 0.4s ease-out calc(var(--wandern) + 0.25s) forwards; }
.box--erste { animation: box-da 0.4s ease-out calc(var(--wandern) + 0.25s) forwards, box-leuchtet 0.4s ease-out var(--leuchten) forwards; }
.ding { animation: dimmen 0.4s ease-out var(--leuchten) forwards; }
.ding--erste { animation: none; }
.wander { animation: wandern 0.55s cubic-bezier(0.4, 0, 0.2, 1) var(--wandern) both; }
.erscheint { animation: erscheinen 0.25s ease-out var(--d) both; }
.zahl { fill: var(--aufg-gold-text); font-size: 30px; font-weight: 800; font-family: inherit; opacity: 0; animation: zahl-da 0.4s ease-out calc(var(--leuchten) + 0.2s) forwards; }
.mb--ruhig .box, .mb--ruhig .zahl { animation: none; opacity: 1; }
.mb--ruhig .box:not(.box--erste) { opacity: 0.35; }
.mb--ruhig .box--erste { fill: var(--aufg-gold-1); fill-opacity: 0.2; stroke: var(--aufg-gold-1); stroke-width: 3.5; stroke-dasharray: none; }
.mb--ruhig .ding:not(.ding--erste) { opacity: 0.4; }
.mb--ruhig .wander { animation: none; transform: none; }
.mb--ruhig .erscheint { animation: none; }
@keyframes erscheinen { from { opacity: 0; transform: scale(0.9); } }
@keyframes wandern { from { transform: translate(var(--ax), var(--ay)); } to { transform: translate(0, 0); } }
@keyframes box-da { to { opacity: 0.5; } }
@keyframes box-leuchtet { 0% { opacity: 0.5; } 100% { opacity: 1; fill: var(--aufg-gold-1); fill-opacity: 0.2; stroke: var(--aufg-gold-1); stroke-width: 3.5; stroke-dasharray: 0; } }
@keyframes dimmen { to { opacity: 0.4; } }
@keyframes zahl-da { to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .mb * { animation: none !important; } .box { opacity: 0.5; } .zahl { opacity: 1; } }
@media (max-width: 760px) { .mb { width: 100%; } }
</style>
