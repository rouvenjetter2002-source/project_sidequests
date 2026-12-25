<script setup lang="ts">
/* Pro Takt ein Zahlenstrahl mit Sprüngen. «lauf» 0 bis 1: Alle hüpfen bis zum ersten Treffpunkt. «frei»: Das Kind lässt jeden Punkt selbst hüpfen. */
import { computed, onBeforeUnmount, ref } from 'vue'
import { kgv } from '../../api/teilerSpiel'

const props = defineProps<{ takte: number[]; lauf: number; namen?: string[]; frei?: boolean }>()
const ziel = computed(() => kgv(...props.takte))
/** Der Strahl geht immer weiter als bis zum Treffpunkt, damit er ihn nicht verrät */
const ende = computed(() => (props.frei ? Math.max(48, ziel.value + 2 * Math.max(...props.takte)) : ziel.value * 1.06))
const huepfer = ref(props.takte.map(() => 0)), wo = ref(props.takte.map(() => 0))
let uhr = 0
const ruhig = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
/** Jeder Punkt hüpft weich zu seinem Platz */
function schritt() {
  wo.value = wo.value.map((x, i) => { const d = huepfer.value[i] - x; return ruhig || Math.abs(d) < 0.05 ? huepfer.value[i] : x + Math.sign(d) * 0.05 })
  uhr = wo.value.some((x, i) => x !== huepfer.value[i]) ? requestAnimationFrame(schritt) : 0
}
function huepf(i: number, neu: number) { huepfer.value = huepfer.value.map((x, j) => (j === i ? neu : x)); if (!uhr) uhr = requestAnimationFrame(schritt) }
onBeforeUnmount(() => cancelAnimationFrame(uhr))
const x = (v: number) => 30 + (v / ende.value) * 424
const reihen = computed(() => props.takte.map((k, i) => {
  const stand = props.lauf ? (props.lauf * ziel.value) / k : wo.value[i], voll = Math.floor(stand + 1e-6), teil = Math.max(0, stand - voll), y = 52 + i * 76, hoch = Math.min(30, 10 + x(k) - 30)
  const bogen = (n: number) => `M${x(n * k)} ${y}Q${x((n + 0.5) * k)} ${y - 2 * hoch} ${x((n + 1) * k)} ${y}`
  return { k, y, stand, boegen: Array.from({ length: voll + (teil > 0 ? 1 : 0) }, (_, n) => ({ d: bogen(n), t: n < voll ? 1 : teil })), px: x(stand * k), py: y - 4 * hoch * teil * (1 - teil), zahl: voll * k }
}))
const treffen = computed(() => props.lauf === 1 || (props.frei && reihen.value.every((r) => r.zahl && r.zahl === reihen.value[0].zahl && r.stand * r.k === r.zahl)))
</script>

<template>
  <div class="th5">
    <svg :viewBox="`0 0 480 ${takte.length * 76 + 8}`" class="th5-bild" role="img" :aria-label="`Sprünge in ${takte.map((t) => `${t}er`).join(', ')}-Schritten`">
      <path v-if="treffen" :d="reihen.slice(1).map((r) => `M${r.px} ${r.y - 40}V${r.y - 10}`).join('')" class="th5-treff" />
      <g v-for="(r, i) in reihen" :key="i" :class="`th5-${i}`">
        <path :d="`M22 ${r.y}H466`" class="th5-linie" /><path :d="`M30 ${r.y - 8}V${r.y + 8}`" class="th5-linie" />
        <path v-for="(b, n) in r.boegen" :key="n" :d="b.d" pathLength="1" :stroke-dasharray="`${b.t} 2`" class="th5-bogen" />
        <circle :cx="r.px" :cy="r.py" r="9" class="th5-punkt" /><text :x="r.zahl ? Math.min(r.px, 452) : 30" :y="r.y + 28" class="th5-text">{{ r.zahl }}</text>
      </g>
    </svg>
    <div v-if="frei" class="th5-knoepfe" :class="{ 'th5-weg': lauf > 0 }">
      <div v-for="(k, i) in takte" :key="i" class="th5-wahl"><button type="button" :disabled="lauf > 0 || !huepfer[i]" :aria-label="`${namen?.[i]} zurück`" @click="huepf(i, huepfer[i] - 1)">−</button><span>{{ namen?.[i] }}</span><button type="button" :disabled="lauf > 0 || (huepfer[i] + 1) * k > ende" :aria-label="`${namen?.[i]} weiter`" @click="huepf(i, huepfer[i] + 1)">+</button></div>
    </div>
  </div>
</template>

<style scoped>
.th5 { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); width: 100%; }
.th5-bild { display: block; width: min(100%, 540px); }
.th5-linie { stroke: var(--aufg-frage-text); stroke-width: 3; stroke-linecap: round; }
.th5-bogen { fill: none; stroke: var(--th5-farbe); stroke-width: 4; }
.th5-punkt { fill: var(--th5-farbe); }
.th5-text { fill: var(--aufg-frage-text); font-size: 22px; font-weight: 700; text-anchor: middle; }
.th5-treff { stroke: var(--aufg-bild-gelb); stroke-width: 6; stroke-dasharray: 8 6; }
.th5-0 { --th5-farbe: var(--aufg-bild-blau); }
.th5-1 { --th5-farbe: var(--aufg-bild-orange); }
.th5-2 { --th5-farbe: var(--aufg-bild-gruen); }
.th5-3 { --th5-farbe: var(--aufg-bild-violett); }
.th5-knoepfe { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-3) var(--abstand-5); }
.th5-wahl { display: flex; align-items: center; gap: var(--abstand-2); font-weight: var(--gewicht-fett); }
.th5-wahl span { min-width: 4em; text-align: center; }
.th5-wahl button { width: 48px; height: 48px; font: inherit; color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.th5-wahl button:disabled { opacity: 0.45; }
.th5-weg { visibility: hidden; }
</style>
