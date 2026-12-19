<script setup lang="ts">
/* Eine Figur aus Hölzchen für die Mitmach-Erklärungen.
   - neuFig: Die Hölzchen, die zu dieser Figur neu dazugekommen sind, sind türkis (wie die gezählten Teile bei «Brüche»).
   - tippbar: Hölzchen lassen sich antippen. «getippt» sind die schon angetippten (türkis), «falschNr» wackelt kurz rot. */
import { computed, onBeforeUnmount } from 'vue'
import { hoelzchenMasse, hoelzchenPlaetze, type HoelzchenForm } from '../../api/hoelzchen'

const props = defineProps<{
  form: HoelzchenForm
  figur: number
  /** Breite in Pixeln. Ohne Angabe füllt die Figur ihren Platz und sitzt unten in der Mitte. */
  breite?: number
  neuFig?: number
  /** Wie viele der neuen Hölzchen liegen schon? Ohne Angabe: alle. */
  neuSichtbar?: number
  /** Neue Hölzchen werden gelegt (gezeichnet) statt einfach angezeigt */
  animiert?: boolean
  tippbar?: boolean
  getippt?: number[]
  falschNr?: number
}>()
const emit = defineEmits<{ tippen: [i: number, fig: number, wisch?: boolean] }>()

/* Drüberwischen: Wer auf ein Hölzchen drückt und weiterfährt, tippt alle Hölzchen an, über die er fährt. */
let wisch: { an: boolean; besucht: Set<number> } | null = null
let wischGetan = false
function wischStart(e: PointerEvent, i: number, fig: number) {
  if (!props.tippbar) return
  e.preventDefault()
  wisch = { an: !props.getippt?.includes(i), besucht: new Set([i]) }
  wischGetan = true
  emit('tippen', i, fig)
  window.addEventListener('pointermove', wischWeiter)
  window.addEventListener('pointerup', wischEnde, { once: true })
  window.addEventListener('pointercancel', wischEnde, { once: true })
}
function wischWeiter(e: PointerEvent) {
  if (!wisch) return
  const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-hz]') as SVGElement | null
  const i = el?.dataset?.hz
  if (i === undefined) return
  const nr = Number(i)
  if (wisch.besucht.has(nr)) return
  wisch.besucht.add(nr)
  if (!!props.getippt?.includes(nr) !== wisch.an) emit('tippen', nr, Number(el?.dataset?.fig ?? 0), true)
}
function wischEnde() { wisch = null; window.removeEventListener('pointermove', wischWeiter) }
onBeforeUnmount(wischEnde)
function klickHolz(i: number, fig: number) {
  if (wischGetan) { wischGetan = false; return }
  if (props.tippbar) emit('tippen', i, fig)
}

const SK = 64
const RAND = 18
const px = (v: number) => v * SK + RAND
const plaetze = computed(() => {
  let neu = 0
  return hoelzchenPlaetze(props.form, props.figur).map((p, i) => {
    const istNeu = props.neuFig !== undefined && p.fig === props.neuFig
    return { p, i, istNeu, nr: istNeu ? neu++ : -1 }
  })
})
const da = (e: { istNeu: boolean; nr: number }) => props.neuSichtbar === undefined || !e.istNeu || e.nr < props.neuSichtbar
const masse = computed(() => {
  const m = hoelzchenMasse(props.form, props.figur)
  return { b: m.b * SK + 2 * RAND, h: m.h * SK + 2 * RAND }
})
</script>

<template>
  <svg class="fig" :class="{ 'fig--fuellen': breite === undefined }" :viewBox="`0 0 ${masse.b} ${masse.h}`" preserveAspectRatio="xMidYMax meet" :style="breite !== undefined ? { width: `${breite}px` } : undefined" role="group" :aria-label="`Figur ${figur}`">
    <template v-for="e in plaetze" :key="e.i"><g v-if="da(e)" class="holz" :class="{ 'holz--neu': e.istNeu || getippt?.includes(e.i), 'holz--rein': animiert && e.istNeu, 'holz--tippbar': tippbar, 'holz--falsch': falschNr === e.i }" :data-hz="e.i" :data-fig="e.p.fig" @pointerdown="wischStart($event, e.i, e.p.fig)" @click="klickHolz(e.i, e.p.fig)">
      <line class="holz__rand" :x1="px(e.p.x1)" :y1="px(e.p.y1)" :x2="px(e.p.x2)" :y2="px(e.p.y2)" stroke-width="15" stroke-linecap="round" pathLength="1" />
      <line class="holz__koerper" :x1="px(e.p.x1)" :y1="px(e.p.y1)" :x2="px(e.p.x2)" :y2="px(e.p.y2)" stroke-width="12" stroke-linecap="round" pathLength="1" />
      <line class="holz__glanz" :x1="px(e.p.x1)" :y1="px(e.p.y1)" :x2="px(e.p.x2)" :y2="px(e.p.y2)" stroke-width="3" stroke-linecap="round" pathLength="1" />
      <line v-if="tippbar" class="holz__treffer" :x1="px(e.p.x1)" :y1="px(e.p.y1)" :x2="px(e.p.x2)" :y2="px(e.p.y2)" stroke-width="34" stroke-linecap="round" role="button" :aria-label="`Hölzchen ${e.i + 1} antippen`" tabindex="0" @keydown.enter.prevent="emit('tippen', e.i, e.p.fig)" @keydown.space.prevent="emit('tippen', e.i, e.p.fig)" />
    </g></template>
  </svg>
</template>

<style scoped>
.fig { display: block; max-width: 100%; height: auto; overflow: visible; }
.fig--fuellen { width: 100%; height: 100%; }
.holz { transform-box: fill-box; transform-origin: center; filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.45)); }
.holz__rand { stroke: var(--hoelzchen-rand); transition: stroke 0.25s; }
.holz__koerper { stroke: var(--hoelzchen); transition: stroke 0.25s; }
.holz__glanz { stroke: var(--hoelzchen-glanz); opacity: 0.7; transform: translateY(-1.5px); }
.holz__treffer { stroke: transparent; outline: none; }
.holz--tippbar { cursor: pointer; touch-action: none; }
.holz--tippbar:hover .holz__koerper { stroke: var(--aufg-antwort-a-2); }
.holz--neu .holz__koerper { stroke: var(--aufg-antwort-a-1); }
.holz--neu .holz__rand { stroke: var(--aufg-antwort-a-kante); }
.holz--neu .holz__glanz { stroke: #fff; opacity: 0.75; }
.holz--neu:not(.holz--rein) { animation: holz-pop 0.4s ease-out; }
.holz--rein line { stroke-dasharray: 1 1; animation: holz-legen 0.38s ease-out both; }
.holz--rein .holz__treffer { stroke-dasharray: none; animation: none; }
.holz--rein { animation: holz-leuchte 0.7s ease-out; }
.holz--falsch { animation: holz-wackeln 0.45s ease-in-out; }
.holz--falsch .holz__koerper { stroke: var(--aufg-falsch); }
@keyframes holz-legen { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes holz-leuchte { 0% { filter: drop-shadow(0 0 0 transparent); } 45% { filter: drop-shadow(0 0 9px var(--aufg-antwort-a-1)); } 100% { filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.45)); } }
@keyframes holz-pop { 0% { transform: scale(0.85); } 55% { transform: scale(1.14); } }
@keyframes holz-wackeln { 0%, 100% { translate: 0; } 25% { translate: -5px; } 75% { translate: 5px; } }
@media (prefers-reduced-motion: reduce) { .holz--neu, .holz--falsch { animation: none; }
  .holz--rein line { animation: none; stroke-dasharray: none; } }
</style>
