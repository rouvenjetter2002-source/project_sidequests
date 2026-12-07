<script setup lang="ts">
/*
  Zeigt Hölzchen-Figuren. Zwei Arten:
  - Anzeige: nur die Hölzchen der Figur «figur» (Vorgabebild)
  - Feld zum Legen: alle Plätze bis Figur «m». Antippen legt ein Hölzchen, nochmal antippen nimmt es weg.
    Wie bei «Bruch färben» kann man auch darüberstreichen.
  «hell»: die Hölzchen, die bei dieser Figur neu dazukommen, leuchten auf.
*/
import { computed } from 'vue'
import { hoelzchenPlaetze, type HoelzchenForm } from '../../api/hoelzchen'

const props = defineProps<{
  form: HoelzchenForm
  /** Anzeige: Nummer der gezeigten Figur */
  figur?: number
  /** Feld zum Legen: grösste Figur, für die Plätze da sind */
  m?: number
  gelegt?: boolean[]
  gesperrt?: boolean
  hell?: number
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
const breite = computed(() => (props.form === 'quadrate' ? maxFig.value : maxFig.value / 2 + 0.5) * SK + 2 * RAND)
const hoehe = SK + 2 * RAND
const px = (v: number) => v * SK + RAND
const voll = (i: number) => !feld.value || !!props.gelegt?.[i]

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
    :style="feld ? undefined : { width: `${breite * 0.62}px` }"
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
        :class="{ 'hr__platz--voll': voll(h.i) }"
        :x1="px(h.x1)" :y1="px(h.y1)" :x2="px(h.x2)" :y2="px(h.y2)"
        :stroke-width="DICKE + 2"
        stroke-linecap="round"
      />
      <line
        v-if="voll(h.i)"
        class="hr__holz"
        :class="{ 'hr__holz--hell': hell === h.fig, 'hr__holz--falsch': falsch?.[h.i], 'hr__holz--neu': feld }"
        :x1="px(h.x1)" :y1="px(h.y1)" :x2="px(h.x2)" :y2="px(h.y2)"
        :stroke-width="DICKE"
        stroke-linecap="round"
      />
      <line
        v-else-if="hell === h.fig"
        class="hr__holz hr__holz--hell hr__holz--geist"
        :x1="px(h.x1)" :y1="px(h.y1)" :x2="px(h.x2)" :y2="px(h.y2)"
        :stroke-width="DICKE"
        stroke-linecap="round"
      />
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
.hr__platz--voll { stroke: transparent; }
.hr__holz { stroke: var(--hoelzchen); transition: stroke 0.2s; pointer-events: none; }
.hr__holz--neu { animation: holz-pop 0.28s cubic-bezier(0.2, 0.9, 0.3, 1.3); }
.hr__holz--hell { stroke: var(--hoelzchen-hell); }
.hr__holz--geist { opacity: 0.55; stroke-dasharray: 6 10; }
.hr__holz--falsch { stroke: var(--aufg-falsch); }
.hr__treffer { stroke: transparent; cursor: pointer; outline: none; }
.hr--gesperrt .hr__treffer { cursor: default; }
@media (hover: hover) {
  .hr:not(.hr--gesperrt) .hr__treffer:hover ~ * { opacity: 1; }
  .hr__platz:has(+ .hr__treffer:hover), .hr__platz:has(+ .hr__holz + .hr__treffer:hover) { stroke: var(--aufg-faerbe-hover); }
}
.hr__treffer:focus-visible { stroke: var(--aufg-gold-1); stroke-opacity: 0.5; }
@keyframes holz-pop {
  0% { opacity: 0; stroke-width: 4; }
  100% { opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .hr__holz--neu { animation: none; }
}
</style>
