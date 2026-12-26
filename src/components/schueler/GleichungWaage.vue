<script setup lang="ts">
/* Balkenwaage zu «Gleichungen». Stützen halten sie gerade («neigung» null). Ohne Stützen kippt sie auf die schwerere Seite.
   Gewichte gleiten, wenn sie die Seite wechseln. Antippbare Gewichte («wahl») lassen sich auch ziehen. */
import { computed } from 'vue'
import { handStil, useZiehen } from './ziehen'

export interface WaageDing { id: string; text: string; /** «regal»: liegt noch neben der Waage. «oben»: schwebt unsichtbar über der rechten Schale */ seite: 'l' | 'r' | 'regal' | 'oben'; karte?: boolean; gesucht?: boolean; wahl?: boolean; marke?: string }
const props = defineProps<{ dinge: WaageDing[]; neigung: number | null; summen?: [string, string]; regal?: boolean; gesperrt?: boolean }>()
const emit = defineEmits<{ tippe: [id: string] }>()

const winkel = computed(() => { const n = props.neigung ?? 0; return n ? -Math.sign(n) * Math.min(9, 4 + Math.abs(n) * 0.35) : 0 })
const tief = (seite: string) => { const h = 130 * Math.sin((winkel.value * Math.PI) / 180); return seite === 'l' ? -h : seite === 'regal' ? 0 : h }
const zeichen = computed(() => (props.neigung === null ? '?' : props.neigung > 0 ? '>' : props.neigung < 0 ? '<' : '='))
const orte = computed(() => props.dinge.map((d) => {
  const reihe = props.dinge.filter((x) => x.seite === d.seite), i = reihe.indexOf(d)
  if (d.seite === 'regal') { const alle = props.dinge.filter((x) => x.wahl); return { x: 240 + (alle.indexOf(d) - (alle.length - 1) / 2) * 72, y: 314 } }
  const mitte = d.seite === 'l' ? 110 : 370
  return { x: mitte + (i - (reihe.length - 1) / 2) * 58, y: (d.seite === 'oben' ? 60 : 172) + tief(d.seite) }
}))
const ansage = computed(() => {
  const was = (s: string) => props.dinge.filter((d) => d.seite === s).map((d) => (d.gesucht && d.text === '?' ? 'ein gesuchtes Gewicht' : d.karte ? d.text : `${d.text} kg`)).join(', ') || 'nichts'
  return `Waage. Links: ${was('l')}. Rechts: ${was('r')}. ${props.neigung === null ? 'Stützen halten sie gerade.' : props.neigung ? `Sie kippt nach ${props.neigung > 0 ? 'links' : 'rechts'}.` : 'Sie steht gerade.'}`
})
/* ---------- Ziehen: Auf eine andere Fläche gezogen ist gleich wie angetippt ---------- */
const { zug, greif, schieb, lassLos, getippt } = useZiehen<WaageDing>({ darf: () => !props.gesperrt, fallen: (d, ziel) => { if (ziel && ziel !== d.seite) emit('tippe', d.id) } })
const FORM = 'M-26 0L-21 -46H21L26 0Z'
</script>

<template>
  <div class="gw" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
    <svg :viewBox="`0 0 480 ${regal ? 324 : 240}`" class="gw-svg" role="group" :aria-label="ansage">
      <path d="M240 52V222M196 226H284" class="gw-fuss" />
      <g class="gw-stuetzen" :class="{ 'gw-stuetzen--weg': neigung !== null }"><path d="M34 182V228M186 182V228M294 182V228M446 182V228" /></g>
      <g class="gw-dreh" :style="{ transform: `rotate(${winkel}deg)` }"><path d="M110 52H370" class="gw-balken" /></g>
      <g v-for="s in (['l', 'r'] as const)" :key="s" class="gw-gleit" :style="{ transform: `translate(${s === 'l' ? 110 : 370}px, ${tief(s)}px)` }">
        <path d="M0 52L-84 172M0 52L84 172" class="gw-schnur" /><path d="M-90 172H90L78 182H-78Z" class="gw-schale" />
        <rect x="-92" y="52" width="184" height="136" class="gw-ziel" :data-ziel="s" />
      </g>
      <g class="gw-zeichen" :class="{ 'gw-zeichen--gleich': neigung === 0 }"><circle cx="240" cy="52" r="25" /><text :key="zeichen" x="240" y="63">{{ zeichen }}</text></g>
      <template v-if="summen"><text v-for="(t, i) in summen" :key="`${i}${t}`" :x="i ? 370 : 110" y="231" class="gw-summe">{{ t }}</text></template>
      <g v-if="regal"><path d="M88 314H392" class="gw-brett" /><rect x="80" y="240" width="320" height="84" class="gw-ziel" data-ziel="regal" /></g>
      <g
        v-for="(d, i) in dinge" :key="d.id" :data-ziel="d.seite" class="gw-gleit gw-ding" :class="[{ 'gw-wahl': d.wahl && !gesperrt, 'gw-gesucht': d.gesucht, 'gw-aus': d.seite === 'oben' || (zug?.aktiv && zug.teil.id === d.id) }, d.marke ? `gw-${d.marke}` : '']" :style="{ transform: `translate(${orte[i].x}px, ${orte[i].y}px)` }"
        v-bind="d.wahl ? { role: 'button', tabindex: gesperrt ? -1 : 0, 'aria-label': `${d.text} kg ${d.seite === 'l' ? 'links' : d.seite === 'r' ? 'rechts' : 'neben der Waage'}, verschieben`, 'aria-disabled': gesperrt } : { 'aria-hidden': true }"
        @pointerdown="d.wahl && greif($event, d)" @click="d.wahl && !gesperrt && getippt(() => emit('tippe', d.id))" @keydown.enter.prevent="d.wahl && !gesperrt && emit('tippe', d.id)" @keydown.space.prevent="d.wahl && !gesperrt && emit('tippe', d.id)"
      >
        <template v-if="d.karte"><rect x="-84" y="-48" width="168" height="46" rx="8" class="gw-karte" /><text y="-17" class="gw-term">{{ d.text }}</text></template>
        <template v-else><path d="M-9 -45V-53A9 9 0 0 1 9 -53V-45" class="gw-griff" /><path :d="FORM" class="gw-eisen" /><text y="-20" class="gw-zahl">{{ d.text }}</text><text y="-4" class="gw-kg">kg</text></template>
      </g>
    </svg>
    <Teleport to="body">
      <div v-if="zug?.aktiv" class="gw-hand" data-thema="schueler" :style="handStil(zug)" aria-hidden="true">
        <svg viewBox="-27 -64 54 65" :width="zug.breite" :height="zug.hoehe"><path d="M-9 -45V-53A9 9 0 0 1 9 -53V-45" class="gw-griff" /><path :d="FORM" class="gw-eisen" /><text y="-20" class="gw-zahl">{{ zug.teil.text }}</text><text y="-4" class="gw-kg">kg</text></svg>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.gw { display: flex; justify-content: center; width: 100%; }
.gw-svg { display: block; width: min(100%, 520px); overflow: visible; }
text { fill: var(--aufg-frage-text); font-weight: 700; text-anchor: middle; user-select: none; -webkit-user-select: none; }
.gw-fuss { fill: none; stroke: var(--aufg-chip-rand); stroke-width: 9; stroke-linecap: round; }
.gw-balken { stroke: var(--aufg-bild-gelb); stroke-width: 9; stroke-linecap: round; }
.gw-schnur { fill: none; stroke: var(--aufg-frage-text); stroke-width: 2; opacity: 0.55; }
.gw-schale { fill: var(--aufg-bild-gelb); }
.gw-stuetzen { fill: none; stroke: var(--aufg-chip-rand); stroke-width: 7; stroke-linecap: round; transition: transform 0.35s ease-in, opacity 0.35s; }
.gw-stuetzen--weg { transform: translateY(40px); opacity: 0; }
.gw-dreh { transform-origin: 240px 52px; transition: transform 1s cubic-bezier(0.34, 1.45, 0.5, 1) 0.2s; }
.gw-gleit { transition: transform 1s cubic-bezier(0.34, 1.45, 0.5, 1) 0.2s; }
.gw-ding { transition-property: transform, opacity; }
.gw-ding.gw-wahl { transition: transform 0.45s ease-in-out; }
.gw-ziel { fill: transparent; }
.gw-brett { stroke: var(--aufg-chip-rand); stroke-width: 6; stroke-linecap: round; }
.gw-zeichen circle { fill: var(--aufg-bild-schoko-kante); stroke: var(--aufg-bild-gelb); stroke-width: 4; }
.gw-zeichen text { font-size: 32px; }
.gw-zeichen--gleich circle { fill: var(--aufg-richtig); }
.gw-summe { font-size: 23px; fill: var(--aufg-bild-gelb); animation: gw-da 0.4s ease-out; }
.gw-eisen { fill: var(--aufg-bild-blau); stroke: var(--aufg-frage-text); stroke-width: 1.5; }
.gw-griff { fill: none; stroke: var(--aufg-bild-blau); stroke-width: 5; }
.gw-zahl { fill: var(--farbe-auf-signal); font-size: 25px; }
.gw-kg { fill: var(--farbe-auf-signal); font-size: 16px; }
.gw-gesucht .gw-eisen { fill: var(--aufg-bild-orange); }
.gw-gesucht .gw-griff { stroke: var(--aufg-bild-orange); }
.gw-karte { fill: var(--aufg-bild-blau); }
.gw-gesucht .gw-karte { fill: var(--aufg-bild-orange); }
.gw-term { fill: var(--farbe-auf-signal); font-size: 23px; }
.gw-wahl { cursor: pointer; touch-action: none; }
.gw-wahl:hover .gw-eisen { stroke-width: 4; }
.gw-ding:focus, .gw-ding:focus-visible { outline: none; }
.gw-ding:focus-visible .gw-eisen { stroke: var(--aufg-gold-1); stroke-width: 5; }
.gw-richtig .gw-eisen, .gw-loesung .gw-eisen { stroke: var(--aufg-richtig); stroke-width: 5; }
.gw-loesung .gw-eisen { stroke-dasharray: 7 4; }
.gw-fast .gw-eisen { stroke: var(--aufg-fast-ring); stroke-width: 5; }
.gw-aus { opacity: 0; }
.gw-hand { position: fixed; left: 0; top: 0; z-index: 50; pointer-events: none; }
.gw-hand svg { display: block; }
.gw-hand text { font-family: var(--schrift); }
@keyframes gw-da { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .gw-dreh, .gw-gleit, .gw-stuetzen, .gw-ding.gw-wahl { transition: none; } .gw-summe { animation: none; } }
</style>
