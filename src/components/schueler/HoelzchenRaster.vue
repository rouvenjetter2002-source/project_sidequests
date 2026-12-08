<script setup lang="ts">
/*
  Zeigt Hölzchen-Figuren. Zwei Arten:
  - Anzeige: nur die Hölzchen der Figur «figur» (Vorgabebild)
  - Feld zum Legen: alle Plätze bis Figur «m». Antippen legt ein Hölzchen, nochmal antippen nimmt es weg.
    Wie bei «Bruch färben» kann man auch darüberstreichen.
  «hell»: die Hölzchen, die bei dieser Figur neu dazukommen, leuchten auf.
*/
import { computed } from 'vue'
import { AUFBAU_ALT, AUFBAU_SCHRITT, hoelzchenMasse, hoelzchenPlaetze, type HoelzchenForm } from '../../api/hoelzchen'

const props = defineProps<{
  form: HoelzchenForm
  /** Anzeige: Nummer der gezeigten Figur */
  figur?: number
  /** Feld zum Legen: grösste Figur, für die Plätze da sind */
  m?: number
  gelegt?: boolean[]
  gesperrt?: boolean
  hell?: number
  /** Anzeige: Jede Figur in einer eigenen Farbe (Gruppen), das Anfangs-Hölzchen grau */
  gruppen?: boolean
  /** Anzeige: Die Hölzchen, die zu dieser Figur neu dazukommen, erscheinen nacheinander (grün) */
  neu?: number
  /** Anzeige: Aufbau-Animation. Zahl = Sekunden, nach denen diese Figur anfängt zu erscheinen. Ohne Zahl steht alles sofort da. */
  aufbau?: number
  /** Anzeige: Grösse (Standard 0.62) */
  skala?: number
  /** Nach dem Prüfen: welche Plätze falsch belegt sind (rot) */
  falsch?: boolean[]
}>()
const emit = defineEmits<{ (e: 'setzen', i: number, gelegt: boolean): void }>()

const SK = 64
const RAND = 18
const DICKE = 12
const feld = computed(() => props.gelegt !== undefined)
const maxFig = computed(() => (feld.value ? props.m ?? 1 : props.figur ?? 1))
const alle = computed(() => hoelzchenPlaetze(props.form, maxFig.value))
const plaetze = computed(() => alle.value.map((h, i) => ({ ...h, i })).filter((h) => feld.value || h.fig <= (props.figur ?? 1)))
const masse = computed(() => hoelzchenMasse(props.form, maxFig.value))
const breite = computed(() => masse.value.b * SK + 2 * RAND)
const hoehe = computed(() => masse.value.h * SK + 2 * RAND)
const px = (v: number) => v * SK + RAND
/** Das Hölzchen am Anfang, das zu keiner Gruppe gehört: bei Quadraten und Dreiecken das erste, bei Sechsecken die linke Seite */
const anfang = computed(() => (props.form === 'sechsecke' ? 4 : 0))
const gruppenKlasse = (i: number, fig: number) => (props.gruppen ? (i === anfang.value ? 'hr__g0' : `hr__g${((fig - 1) % 4) + 1}`) : '')
const voll = (i: number) => !feld.value || !!props.gelegt?.[i]
/** Reihenfolge der neuen Hölzchen (0, 1, 2 …) für die Verzögerung */
const neuNr = computed(() => {
  const m = new Map<number, number>()
  plaetze.value.filter((h) => h.fig === props.neu).forEach((h, k) => m.set(h.i, k))
  return m
})

/** Aufbau: Was von der Figur davor schon da ist, erscheint zuerst gemeinsam. Die neuen Hölzchen fliegen danach eins nach dem anderen an ihren Platz
    (bei Gruppen kommt das graue Hölzchen zuletzt). */
const aufbauInfo = computed(() => {
  const m = new Map<number, { neu: boolean; d: number }>()
  if (props.aufbau === undefined || feld.value) return m
  const fig = props.figur ?? 1
  const alt = plaetze.value.filter((h) => h.fig < fig)
  const neu = plaetze.value.filter((h) => h.fig === fig)
  if (props.gruppen) neu.sort((a, b) => Number(a.i === anfang.value) - Number(b.i === anfang.value))
  alt.forEach((h, k) => m.set(h.i, { neu: false, d: props.aufbau! + k * 0.03 }))
  const ab = props.aufbau + (alt.length ? AUFBAU_ALT : 0)
  neu.forEach((h, k) => m.set(h.i, { neu: true, d: ab + k * AUFBAU_SCHRITT }))
  return m
})
const holzStil = (i: number) => {
  const a = aufbauInfo.value.get(i)
  if (a) return { '--d': `${a.d}s` }
  return neuNr.value.has(i) ? { '--d': `${0.3 + (neuNr.value.get(i) ?? 0) * 0.45}s` } : undefined
}

/* Drüberstreichen: Wer auf einen leeren Platz drückt, legt überall Hölzchen, wo er hinstreicht. Wer auf ein Hölzchen drückt, nimmt Hölzchen weg. */
let streichen: { modus: boolean; letzter: number } | null = null
function platzBei(x: number, y: number): number | null {
  const el = document.elementFromPoint(x, y) as HTMLElement | null
  const i = el?.dataset?.i
  return i === undefined ? null : Number(i)
}
function runter(e: PointerEvent) {
  if (!feld.value || props.gesperrt) return
  const i = platzBei(e.clientX, e.clientY)
  if (i === null) return
  streichen = { modus: !props.gelegt?.[i], letzter: i }
  ;(e.currentTarget as SVGElement).setPointerCapture?.(e.pointerId)
  emit('setzen', i, streichen.modus)
}
function bewegt(e: PointerEvent) {
  if (!streichen) return
  const i = platzBei(e.clientX, e.clientY)
  if (i === null || i === streichen.letzter) return
  streichen.letzter = i
  emit('setzen', i, streichen.modus)
}
function hoch() {
  streichen = null
}
function taste(i: number) {
  if (!props.gesperrt) emit('setzen', i, !props.gelegt?.[i])
}
</script>

<template>
  <svg
    class="hr"
    :class="{ 'hr--feld': feld, 'hr--gesperrt': gesperrt }"
    :viewBox="`0 0 ${breite} ${hoehe}`"
    :style="feld ? undefined : { width: `${breite * (skala ?? 0.62)}px` }"
    role="group"
    :aria-label="feld ? 'Feld zum Legen der Hölzchen' : `Figur ${figur}`"
    @pointerdown.prevent="runter"
    @pointermove="bewegt"
    @pointerup="hoch"
    @pointercancel="hoch"
  >
    <g v-for="h in plaetze" :key="h.i">
      <line
        v-if="feld"
        class="hr__platz"
        :x1="px(h.x1)" :y1="px(h.y1)" :x2="px(h.x2)" :y2="px(h.y2)"
        :stroke-width="DICKE + 2"
        stroke-linecap="round"
      />
      <g class="hr__holz" :class="[gruppenKlasse(h.i, h.fig), { 'hr__holz--voll': voll(h.i), 'hr__holz--hell': hell === h.fig || neuNr.has(h.i), 'hr__holz--ein': neuNr.has(h.i) && !aufbauInfo.has(h.i), 'hr__holz--alt': aufbauInfo.get(h.i)?.neu === false, 'hr__holz--fliegen': aufbauInfo.get(h.i)?.neu === true, 'hr__holz--falsch': falsch?.[h.i] }]" :style="holzStil(h.i)">
        <line class="hr__rand" :x1="px(h.x1)" :y1="px(h.y1)" :x2="px(h.x2)" :y2="px(h.y2)" :stroke-width="DICKE + 3" stroke-linecap="round" />
        <line class="hr__koerper" :x1="px(h.x1)" :y1="px(h.y1)" :x2="px(h.x2)" :y2="px(h.y2)" :stroke-width="DICKE" stroke-linecap="round" />
        <line class="hr__glanz" :x1="px(h.x1)" :y1="px(h.y1)" :x2="px(h.x2)" :y2="px(h.y2)" stroke-width="3" stroke-linecap="round" />
      </g>
      <line
        v-if="feld"
        class="hr__treffer"
        :x1="px(h.x1)" :y1="px(h.y1)" :x2="px(h.x2)" :y2="px(h.y2)"
        stroke-width="34"
        stroke-linecap="round"
        :data-i="h.i"
        role="button"
        :tabindex="gesperrt ? -1 : 0"
        :aria-pressed="voll(h.i)"
        :aria-label="`Platz ${h.i + 1}`"
        @keydown.enter.prevent="taste(h.i)"
        @keydown.space.prevent="taste(h.i)"
      />
    </g>
  </svg>
</template>

<style scoped>
.hr { display: block; max-width: 100%; height: auto; overflow: visible; }
.hr--feld { width: 100%; height: 100%; touch-action: none; user-select: none; -webkit-tap-highlight-color: transparent; }
.hr__platz { stroke: var(--aufg-faerbe-leer); transition: stroke 0.2s; pointer-events: none; }
/* Ein Hölzchen: dunkler Rand, helles Holz, schmaler Glanz. Es wächst aus der Mitte seines Platzes und schrumpft wieder, wenn man es wegnimmt. */
.hr__holz {
  pointer-events: none;
  transform-box: fill-box;
  transform-origin: center;
  opacity: 0;
  transform: scale(0.4);
  transition: opacity 0.16s ease, transform 0.16s ease;
  filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.45));
}
.hr__holz--voll { opacity: 1; transform: scale(1); transition: opacity 0.12s ease, transform 0.3s cubic-bezier(0.2, 0.9, 0.3, 1.4); }
.hr__holz--ein { animation: holz-ein 0.45s cubic-bezier(0.2, 0.9, 0.3, 1.3) var(--d, 0s) both; }
@keyframes holz-ein { from { opacity: 0; transform: scale(0.4); } }
.hr__holz--alt { animation: holz-alt 0.4s ease-out var(--d, 0s) backwards; }
.hr__holz--fliegen { animation: holz-fliegen 0.7s cubic-bezier(0.2, 0.9, 0.3, 1.2) var(--d, 0s) backwards; }
/* Neue Hölzchen kommen von links (dort steht die Figur davor), drehen sich ein und wachsen */
@keyframes holz-alt { from { opacity: 0; transform: scale(0.6); } }
@keyframes holz-fliegen {
  0% { opacity: 0; transform: translate(-70px, -40px) rotate(-60deg) scale(0.2); }
  50% { opacity: 1; }
  100% { opacity: 1; transform: none; }
}
.hr__rand { stroke: var(--hoelzchen-rand); transition: stroke 0.2s; }
.hr__koerper { stroke: var(--hoelzchen); transition: stroke 0.2s; }
.hr__g0 .hr__koerper { stroke: var(--hoelzchen-anfang); }
.hr__g1 .hr__koerper { stroke: var(--hoelzchen-gruppe-1); }
.hr__g2 .hr__koerper { stroke: var(--hoelzchen-gruppe-2); }
.hr__g3 .hr__koerper { stroke: var(--hoelzchen-gruppe-3); }
.hr__g4 .hr__koerper { stroke: var(--hoelzchen-gruppe-4); }
.hr__glanz { stroke: var(--hoelzchen-glanz); opacity: 0.7; transform: translateY(-1.5px); }
.hr__holz--hell { opacity: 1; transform: scale(1); }
.hr__holz--hell:not(.hr__holz--voll) { opacity: 0.55; }
.hr__holz--hell { filter: drop-shadow(0 0 3px var(--hoelzchen-leuchten)) drop-shadow(0 0 10px var(--hoelzchen-leuchten)); animation: holz-leuchten 1.6s ease-in-out infinite; }
.hr__holz--hell.hr__holz--fliegen { animation: holz-fliegen 0.7s cubic-bezier(0.2, 0.9, 0.3, 1.2) var(--d, 0s) backwards, holz-leuchten 1.6s ease-in-out calc(var(--d, 0s) + 0.7s) infinite; }
.hr__holz--hell.hr__holz--alt { animation: holz-alt 0.4s ease-out var(--d, 0s) backwards, holz-leuchten 1.6s ease-in-out infinite; }
.hr__holz--hell.hr__holz--ein { animation: holz-ein 0.45s cubic-bezier(0.2, 0.9, 0.3, 1.3) var(--d, 0s) both, holz-leuchten 1.6s ease-in-out calc(var(--d, 0s) + 0.45s) infinite; }
.hr__holz--hell .hr__koerper { stroke: var(--hoelzchen-hell); animation: holz-farbe 1.6s ease-in-out infinite; }
.hr__holz--hell .hr__rand { stroke: var(--hoelzchen-hell-rand); }
.hr__holz--hell .hr__glanz { stroke: #fff; opacity: 0.95; }
@keyframes holz-leuchten {
  0%, 100% { filter: drop-shadow(0 0 2px var(--hoelzchen-leuchten)) drop-shadow(0 0 5px var(--hoelzchen-leuchten)); }
  50% { filter: drop-shadow(0 0 4px var(--hoelzchen-leuchten)) drop-shadow(0 0 16px var(--hoelzchen-leuchten)); }
}
@keyframes holz-farbe {
  0%, 100% { stroke: var(--hoelzchen-hell-2); }
  50% { stroke: var(--hoelzchen-hell); }
}
.hr__holz--falsch .hr__koerper { stroke: var(--aufg-falsch); }
.hr__treffer { stroke: transparent; cursor: pointer; outline: none; }
.hr--gesperrt .hr__treffer { cursor: default; }
@media (hover: hover) {
  .hr:not(.hr--gesperrt) .hr__platz:has(+ .hr__holz + .hr__treffer:hover) { stroke: var(--aufg-faerbe-hover); }
}
.hr__treffer:focus-visible { stroke: var(--aufg-gold-1); stroke-opacity: 0.5; }
@media (prefers-reduced-motion: reduce) {
  .hr__holz, .hr__holz--voll { transition: none; }
  .hr__holz--ein, .hr__holz--alt, .hr__holz--fliegen, .hr__holz--hell, .hr__holz--hell .hr__koerper { animation: none; }
}
</style>
