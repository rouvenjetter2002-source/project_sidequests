<script setup lang="ts">
/* Parallelogramm, Dreieck oder Trapez mit Grundseite und Höhe.
   Das schräge Stück lässt sich frei ziehen, eine zweite gleiche Figur dreht sich dazu, und die Linien lassen sich antippen. */
import { computed, ref } from 'vue'
import { gezeichnet, LINIEN, mass, type SchraegBild } from '../../api/lernenSek2L4Schraeg'

const props = withDefaults(defineProps<{
  bild: SchraegBild
  still?: boolean
  aktiv?: boolean
  /** Hier liegt das Stück gerade (in Metern neben seinem alten Ort). Ohne: nicht ziehbar */
  ort?: { x: number; y: number }
  /** Die zweite Figur ist da. Ohne: Sie lässt sich nicht dazuholen */
  weg?: boolean
  /** Gewählte Linie, −1 = noch keine. Ohne: nicht wählbar */
  linie?: number
  /* Ohne Vorgabe macht Vue aus «nicht angegeben» ein false */
}>(), { weg: undefined })
const emit = defineEmits<{ ort: [o: { x: number; y: number }]; klappe: []; linie: [i: number] }>()
const U = 30, RAND = 40
type P = [number, number]
const b = computed(() => props.bild)
const G = computed(() => gezeichnet(b.value, b.value.g))
const T = computed(() => (b.value.form === 'para' ? G.value : gezeichnet(b.value, b.value.p)))
const punkte = (l: P[]) => l.map(([x, y]) => `${+(x * U).toFixed(1)},${+(-y * U).toFixed(1)}`).join(' ')
const umriss = computed((): P[] => { const { s, h } = b.value; return [[0, 0], [G.value, 0], ...(T.value ? [[s + T.value, h] as P] : []), [s, h]] })
const rest = computed((): P[] => { const { s, h } = b.value; return [[s, 0], [G.value, 0], [G.value + s, h], [s, h]] })
const stueck = computed((): P[] => { const { s, h } = b.value; return [[0, 0], [s, 0], [s, h]] })
const versatz = computed(() => (props.ort ?? (b.value.verschoben ? { x: G.value, y: 0 } : { x: 0, y: 0 })))
const zwei = computed(() => props.weg ?? !!b.value.zweite)
/** Um diesen Punkt dreht sich die zweite Figur: die Mitte der Seite, an der sie anliegt */
const mitte = computed(() => ({ x: ((G.value + b.value.s + T.value) / 2) * U, y: (-b.value.h / 2) * U }))
const kasten = computed(() => {
  const { s, feldZwei, rahmen } = b.value, h = Math.max(b.value.h, rahmen?.h ?? 0), rechts = Math.max(G.value, s + T.value, feldZwei ? G.value + s + T.value : 0, rahmen?.b ?? 0)
  const x = -RAND, y = -h * U - RAND + (T.value && b.value.form === 'trapez' ? -4 : 14), w = rechts * U + 2 * RAND
  return { x, y, w, h: -y + 40 }
})
/** ort: Auf dieser Seite vom Punkt steht der Text, egal wie gross die Schrift ist */
interface Text { x: number; y: number; t: string; art: number; ort: 'unten' | 'oben' | 'rechts' | 'links' }
const texte = computed((): Text[] => {
  const { s, h, c, L, form, p, ohneHoehe } = b.value, l: Text[] = [], g = mass(b.value.g, L), x0 = b.value.verschoben ? s : 0
  l.push({ x: (x0 + G.value / 2) * U, y: 8, t: g, art: 0, ort: 'unten' })
  if (form === 'trapez') l.push({ x: (s + T.value / 2) * U, y: -h * U - 9, t: mass(p!, L), art: 3, ort: 'oben' })
  if (zwei.value && form === 'trapez') l.push({ x: (G.value + T.value / 2) * U, y: 8, t: mass(p!, L), art: 0, ort: 'unten' })
  if (!ohneHoehe) l.push({ x: s * U + 9, y: (-h / 2) * U, t: String(h), art: 2, ort: 'rechts' })
  if (c) l.push({ x: (s / 2) * U - 9, y: (-h / 2) * U - 9, t: String(c), art: 1, ort: 'links' })
  return l
})
interface Linie { i: number; a: P; e: P }
const linien = computed((): Linie[] => {
  const { s, h, form } = b.value
  return [{ i: 0, a: [0, 0], e: [G.value, 0] }, { i: 1, a: [0, 0], e: [s, h] }, { i: 2, a: [s, 0], e: [s, h] }, ...(form === 'trapez' ? [{ i: 3, a: [s, h] as P, e: [s + T.value, h] as P }] : [])]
})
const an = (i: number) => props.linie === i || (i === 2 && !!b.value.hell)

/* ---------- Stück frei ziehen ---------- */
const svg = ref<SVGSVGElement>()
let zug: { zeiger: number; x: number; y: number; ox: number; oy: number } | null = null
const greif = ref(false)
const rund = (o: { x: number; y: number }) => { const x = Math.min(G.value + 1, Math.max(-1, o.x)), y = Math.min(1, Math.max(-0.6, o.y)); return Math.hypot(x - G.value, y) < 0.9 ? { x: G.value, y: 0 } : { x, y } }
function start(e: PointerEvent) {
  if (!props.aktiv || !props.ort || zug) return
  zug = { zeiger: e.pointerId, x: e.clientX, y: e.clientY, ox: props.ort.x, oy: props.ort.y }; greif.value = true
  svg.value?.setPointerCapture(e.pointerId)
}
function bewegt(e: PointerEvent) {
  if (!zug || e.pointerId !== zug.zeiger) return
  const k = kasten.value.w / svg.value!.getBoundingClientRect().width / U
  emit('ort', { x: Math.min(G.value + 1, Math.max(-1, zug.ox + (e.clientX - zug.x) * k)), y: Math.min(1, Math.max(-0.6, zug.oy - (e.clientY - zug.y) * k)) })
}
/** Liegt es fast richtig, rastet es ein */
function ende(e: PointerEvent) { if (!zug || e.pointerId !== zug.zeiger) return; zug = null; greif.value = false; if (props.ort) emit('ort', rund(props.ort)) }
function taste(dx: number, dy: number) { if (props.aktiv && props.ort) emit('ort', rund({ x: props.ort.x + dx, y: props.ort.y + dy })) }
const holbar = computed(() => props.aktiv && props.weg !== undefined)
</script>

<template>
  <div class="sf" :class="{ 'sf--still': still }">
    <p v-if="bild.term || bild.wert" class="sf__kopf"><b v-if="bild.term" class="sf__term">{{ bild.term }}</b><span v-if="bild.wert" class="sf__wert">{{ bild.wert }}</span></p>
    <svg ref="svg" class="sf__bild" :class="{ 'sf__bild--ziehen': ort }" :viewBox="`${kasten.x} ${kasten.y} ${kasten.w} ${kasten.h}`" :style="{ '--vb': kasten.w, '--vh': kasten.h }" @pointermove="bewegt" @pointerup="ende" @pointercancel="ende">
      <g v-if="bild.feldZwei" class="sf__zweite" :class="{ 'sf__zweite--da': zwei }" :style="{ transformOrigin: `${mitte.x}px ${mitte.y}px` }"><polygon :points="punkte(umriss)" /></g>
      <template v-if="bild.schnitt">
        <polygon class="sf__leer" :points="punkte(stueck)" />
        <polygon class="sf__flaeche" :points="punkte(rest)" />
      </template>
      <polygon v-else class="sf__flaeche" :class="{ 'sf__flaeche--knopf': holbar }" :points="punkte(umriss)" :role="holbar ? 'button' : undefined" :tabindex="holbar ? 0 : undefined" :aria-label="holbar ? (weg ? 'Zweite Figur wegnehmen' : 'Zweite gleiche Figur dazuholen') : undefined" @click="holbar && emit('klappe')" @keydown.enter="holbar && emit('klappe')" />
      <template v-if="!bild.ohneHoehe">
        <line v-if="bild.s > G" class="sf__hilfe" :x1="G * U" y1="0" :x2="bild.s * U + 14" y2="0" />
        <line class="sf__hoehe" :class="{ 'sf__hoehe--an': an(2) }" :x1="bild.s * U" y1="0" :x2="bild.s * U" :y2="-bild.h * U" />
        <path class="sf__winkel" :d="bild.s > G ? `M${bild.s * U - 11} 0v-11h11` : `M${bild.s * U + 11} 0v-11h-11`" />
      </template>
      <line v-for="l in linien.filter((x) => x.i !== 2 && linie === x.i)" :key="`a${l.i}`" class="sf__hoehe--an" :x1="l.a[0] * U" :y1="-l.a[1] * U" :x2="l.e[0] * U" :y2="-l.e[1] * U" />
      <g v-if="bild.schnitt" class="sf__stueck" :class="{ 'sf__stueck--greif': aktiv && ort, 'sf__stueck--hand': greif }" :style="{ transform: `translate(${versatz.x * U}px, ${-versatz.y * U}px)` }" :role="aktiv && ort ? 'button' : undefined" :tabindex="aktiv && ort ? 0 : undefined" aria-label="Schräges Stück. Mit den Pfeiltasten verschieben." @pointerdown="start" @keydown.right.prevent="taste(1, 0)" @keydown.left.prevent="taste(-1, 0)" @keydown.up.prevent="taste(0, 1)" @keydown.down.prevent="taste(0, -1)"><polygon :points="punkte(stueck)" /></g>
      <text v-for="(t, i) in texte" :key="`t${i}`" class="sf__text" :class="[`sf__text--${t.ort}`, { 'sf__text--an': an(t.art) }]" :x="t.x" :y="t.y">{{ t.t }}</text>
      <template v-if="linie !== undefined">
        <line v-for="l in linien" :key="`z${l.i}`" class="sf__ziel" :data-linie="l.i" :x1="l.a[0] * U" :y1="-l.a[1] * U" :x2="l.e[0] * U" :y2="-l.e[1] * U" role="button" :tabindex="aktiv ? 0 : -1" :aria-pressed="linie === l.i" :aria-label="LINIEN[l.i]" @pointerdown="aktiv && emit('linie', l.i)" @keydown.enter="aktiv && emit('linie', l.i)" />
      </template>
    </svg>
  </div>
</template>

<style scoped>
.sf { display: grid; justify-items: center; gap: 6px; width: 100%; }
.sf__kopf { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 6px 16px; margin: 0; }
.sf__term { font-size: var(--ff-term, 24px); line-height: 1.3; color: var(--aufg-frage-text); }
.sf__wert { padding: 0 14px; border: 2px solid var(--aufg-gold-rand); border-radius: 18px; font-size: var(--ff-wert, 19px); line-height: 1.6; font-weight: 800; color: var(--aufg-gold-text); }
.sf__bild { display: block; width: min(100%, var(--vb) * var(--ff-mass, 1.7px), var(--ff-hoch, 270px) * var(--vb) / var(--vh)); height: auto; overflow: visible; user-select: none; -webkit-user-select: none; }
.sf__bild--ziehen { touch-action: none; }
.sf polygon { stroke: var(--aufg-frage-text); stroke-width: 3; stroke-linejoin: round; }
.sf .sf__flaeche { fill: color-mix(in srgb, var(--aufg-antwort-a-1) 42%, var(--aufg-karte)); }
.sf .sf__flaeche--knopf { cursor: pointer; outline: none; }
.sf .sf__flaeche--knopf:hover, .sf .sf__flaeche--knopf:focus-visible { stroke: var(--aufg-gold-1); }
.sf .sf__leer { fill: none; stroke-width: 2; stroke-dasharray: 6 6; opacity: 0.6; }
.sf__stueck polygon, .sf__zweite polygon { fill: color-mix(in srgb, var(--aufg-antwort-b-1) 62%, var(--aufg-karte)); }
.sf__stueck { transition: transform 0.6s ease-in-out; outline: none; }
.sf__stueck--greif { cursor: grab; }
.sf__stueck--greif:hover polygon, .sf__stueck--greif:focus-visible polygon { stroke: var(--aufg-gold-1); }
.sf__stueck--hand { cursor: grabbing; transition: none; }
.sf__zweite { opacity: 0; transition: transform 0.8s ease-in-out, opacity 0.3s; pointer-events: none; }
.sf__zweite--da { opacity: 1; transform: rotate(180deg); }
.sf__hoehe { stroke: var(--aufg-frage-text); stroke-width: 3; stroke-dasharray: 7 6; pointer-events: none; }
.sf__hoehe--an { stroke: var(--aufg-gold-1); stroke-width: 7; stroke-dasharray: none; pointer-events: none; }
.sf__hilfe { stroke: var(--aufg-frage-text); stroke-width: 2; stroke-dasharray: 5 6; opacity: 0.7; }
.sf__winkel { fill: none; stroke: var(--aufg-frage-text); stroke-width: 2; pointer-events: none; }
.sf__text { font-size: var(--ff-schrift, 22px); font-weight: 800; text-anchor: middle; dominant-baseline: central; fill: var(--aufg-frage-text); font-variant-numeric: tabular-nums; pointer-events: none; }
.sf__text--unten { dominant-baseline: hanging; }
.sf__text--oben { dominant-baseline: auto; }
.sf__text--rechts { text-anchor: start; }
.sf__text--links { text-anchor: end; }
.sf__text--an { fill: var(--aufg-gold-text); }
.sf__ziel { stroke: transparent; stroke-width: 30; pointer-events: stroke; cursor: pointer; outline: none; touch-action: none; }
.sf__ziel:hover, .sf__ziel:focus-visible { stroke: color-mix(in srgb, var(--aufg-gold-1) 30%, transparent); }
.sf--still * { transition: none; }
@media print { .sf polygon { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
@media (max-width: 760px) { .sf__bild { --ff-hoch: 200px; } .sf__text { font-size: var(--ff-schrift, 28px); } .sf__term { font-size: 20px; } .sf__wert { font-size: 17px; } }
@media (prefers-reduced-motion: reduce) { .sf * { transition: none; } }
</style>
