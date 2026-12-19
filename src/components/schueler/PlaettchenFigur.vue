<script setup lang="ts">
/* Eine Figur aus Plättchen: s feste (grau) und n Gruppen mit je k Plättchen (jede Gruppe steht in einer Spalte).
   «neu»: Die letzte Gruppe leuchtet. «extra»: Nummern von Plättchen, die zu viel sind (zum Antippen). «getippt»: schon angetippt. */
import { computed, onBeforeUnmount } from 'vue'
import type { Streifen } from '../../api/plaettchen'

const props = defineProps<{ p: Streifen; n: number; neu?: boolean; extra?: number[]; tippbar?: boolean; getippt?: number[]; klein?: boolean; markiert?: number[]; einfarbig?: boolean; platzN?: number; mitte?: boolean; streichen?: boolean; ein?: boolean; loesung?: number[]; falsch?: number[] }>()
const emit = defineEmits<{ tippen: [i: number]; setze: [i: number, an: boolean] }>()

const D = computed(() => (props.klein ? 14 : 20))
const GAP = computed(() => D.value + 4)
const fest = computed(() => props.p.s)
/** Das Startstück steht in einer Spalte mit höchstens 4 Plättchen, danach folgt die nächste Spalte */
const festSpalten = computed(() => Math.ceil(fest.value / Math.min(4, Math.max(fest.value, 1))))
const hoehe = computed(() => Math.max(props.p.k, Math.min(4, fest.value)) * GAP.value + 6)
const spalten = computed(() => festSpalten.value + Math.max(props.n, props.platzN ?? 0))
/** Mit «mitte» steht die Figur in der Mitte ihres reservierten Platzes */
const versatz = computed(() => (props.mitte ? ((props.platzN ?? 0) - props.n) * GAP.value / 2 : 0))
const breite = computed(() => spalten.value * GAP.value + 10)

interface Punkt { x: number; y: number; art: 'fest' | 'gruppe' | 'neu' | 'extra'; i: number }
const punkte = computed<Punkt[]>(() => {
  const out: Punkt[] = []
  let idx = 0
  const unten = hoehe.value - GAP.value / 2 - 2
  for (let i = 0; i < fest.value; i++) out.push({ x: versatz.value + 8 + Math.floor(i / 4) * GAP.value + D.value / 2, y: unten - (i % 4) * GAP.value, art: 'fest', i: idx++ })
  for (let g = 0; g < props.n; g++) {
    for (let j = 0; j < props.p.k; j++) {
      out.push({ x: versatz.value + 8 + (festSpalten.value + g) * GAP.value + D.value / 2, y: unten - j * GAP.value, art: props.neu && g === props.n - 1 ? 'neu' : 'gruppe', i: idx++ })
    }
  }
  /* Zusätzliche Plättchen (zum Wegtippen) stehen als oberstes Plättchen auf den ersten Gruppen */
  for (const e of props.extra ?? []) {
    const g = e % Math.max(props.n, 1)
    out.push({ x: versatz.value + 8 + (festSpalten.value + g) * GAP.value + D.value / 2, y: unten - props.p.k * GAP.value, art: 'extra', i: 1000 + e })
  }
  return out
})
const istGetippt = (i: number) => !!props.getippt?.includes(i)
const istAn = (i: number) => istGetippt(i) || !!props.markiert?.includes(i)
/* Streichen: Mit dem Finger oder der Maus über mehrere Plättchen fahren. Das erste Plättchen bestimmt, ob angewählt oder abgewählt wird. */
let strichModus: boolean | null = null
/* Drüberwischen beim Antippen: Wer auf ein Plättchen drückt und weiterfährt, tippt alle Plättchen an, über die er fährt (oder nimmt sie weg, wenn das erste schon angetippt war). */
let wisch: { an: boolean; besucht: Set<number> } | null = null
let wischGetan = false
const tippbarArt = (pt: Punkt) => pt.art === 'extra' || pt.art === 'gruppe' || pt.art === 'fest' || pt.art === 'neu'
function wischStart(e: PointerEvent, pt: Punkt) {
  if (!props.tippbar || !tippbarArt(pt)) return
  e.preventDefault()
  wisch = { an: !istAn(pt.i), besucht: new Set([pt.i]) }
  wischGetan = true
  emit('tippen', pt.i)
  window.addEventListener('pointermove', wischWeiter)
  window.addEventListener('pointerup', wischEnde, { once: true })
  window.addEventListener('pointercancel', wischEnde, { once: true })
}
function wischWeiter(e: PointerEvent) {
  if (!wisch) return
  const el = document.elementFromPoint(e.clientX, e.clientY) as SVGElement | null
  const i = el?.dataset?.pt
  if (i === undefined) return
  const nr = Number(i)
  if (wisch.besucht.has(nr)) return
  wisch.besucht.add(nr)
  if (istAn(nr) !== wisch.an) emit('tippen', nr)
}
function wischEnde() { wisch = null; window.removeEventListener('pointermove', wischWeiter) }
function strichStart(e: PointerEvent, pt: Punkt) {
  if (!props.streichen) return wischStart(e, pt)
  if (!props.tippbar) return
  e.preventDefault()
  strichModus = !props.markiert?.includes(pt.i)
  emit('setze', pt.i, strichModus)
  window.addEventListener('pointermove', strichWeiter)
  window.addEventListener('pointerup', strichEnde, { once: true })
}
function strichWeiter(e: PointerEvent) {
  if (strichModus === null) return
  const el = document.elementFromPoint(e.clientX, e.clientY) as SVGElement | null
  const i = el?.dataset?.pt
  if (i !== undefined) emit('setze', Number(i), strichModus)
}
function strichEnde() { strichModus = null; window.removeEventListener('pointermove', strichWeiter) }
onBeforeUnmount(() => { strichEnde(); wischEnde() })
function klick(pt: Punkt) {
  if (props.streichen) return
  if (wischGetan) { wischGetan = false; return }
  if (props.tippbar && (pt.art === 'extra' || pt.art === 'gruppe' || pt.art === 'fest' || pt.art === 'neu')) emit('tippen', pt.i)
}
</script>

<template>
  <svg class="pf" :viewBox="`0 0 ${breite} ${hoehe + (extra?.length ? GAP : 0)}`" :style="{ maxWidth: `${breite * (klein ? 1 : 1.2)}px` }" role="img" :aria-label="`Figur mit ${p.s + p.k * n} Plättchen`">
    <g :transform="extra?.length ? `translate(0 ${GAP})` : ''">
      <circle
        v-for="pt in punkte" :key="pt.i" :cx="pt.x" :cy="pt.y" :r="D / 2" class="pf__p" :class="[`pf__p--${einfarbig && pt.art === 'fest' ? 'gruppe' : pt.art}`, { 'pf__p--tipp': tippbar, 'pf__p--ein': ein, 'pf__p--weg': istGetippt(pt.i), 'pf__p--mark': !!markiert?.includes(pt.i), 'pf__p--loes': !!loesung?.includes(pt.i), 'pf__p--falsch': !!falsch?.includes(pt.i) }]"
        :style="ein ? { animationDelay: `${(pt.i % Math.max(p.k, 1)) * 70}ms` } : undefined"
        :data-pt="pt.i"
        @pointerdown="strichStart($event, pt)"
        @click="klick(pt)"
      />
    </g>
  </svg>
</template>

<style scoped>
.pf { width: 100%; height: auto; display: block; margin: 0 auto; }
.pf__p { stroke: var(--aufg-gold-rand); stroke-width: 1.5; transition: fill 0.5s, opacity 0.4s, r 0.4s; }
.pf__p--ein { animation: pf-ein 0.5s ease-out backwards; }
@keyframes pf-ein { from { opacity: 0; } }
.pf__p--fest { fill: var(--aufg-hinter, #5a6577); fill-opacity: 0.9; }
.pf__p--gruppe { fill: var(--aufg-antwort-a-1); fill-opacity: 0.9; }
.pf__p--neu { fill: var(--aufg-antwort-b-1); fill-opacity: 1; }
.pf__p--extra { fill: var(--aufg-antwort-a-1); fill-opacity: 0.9; }
.pf__p--tipp { cursor: pointer; touch-action: none; }
.pf__p--tipp:hover { stroke-width: 3; }
.pf__p--mark { fill: var(--aufg-gold-1); fill-opacity: 1; stroke: var(--aufg-gold-text); stroke-width: 3; }
.pf__p--loes { fill: var(--aufg-richtig); fill-opacity: 1; stroke: var(--aufg-richtig); stroke-width: 3; }
.pf__p--falsch { fill: var(--aufg-falsch); fill-opacity: 1; stroke: var(--aufg-falsch); stroke-width: 3; }
.pf__p--weg { opacity: 0.15; fill: var(--aufg-falsch); }
</style>
