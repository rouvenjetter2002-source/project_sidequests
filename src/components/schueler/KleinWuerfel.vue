<script setup lang="ts">
/* Figuren aus Kleinwürfeln: ganze Würfel, einzelne Schichten, Reihen und einzelne Kleinwürfel, schräg von vorne gesehen.
   Gemeinsam für Theorie, Plakat und Stationen. */
import { computed } from 'vue'
import type { WuerfelBild, WuerfelFigur } from '../../api/lernenSek2L2Wuerfel'

const props = defineProps<{
  bild: WuerfelBild
  /** Plakat: ohne Bewegung */
  still?: boolean
  /** Stapeln: Die erste Figur ist die Schicht zum Nehmen, auf der zweiten liegen schon so viele */
  gelegt?: number
  ueber?: boolean
}>()
const emit = defineEmits<{ greif: [e: PointerEvent]; dazu: []; weg: [] }>()

/* Alles in Kleinwürfeln gemessen. So weit geht es pro Kleinwürfel nach hinten */
const DX = 0.42, DY = 0.3
interface Kasten { x: number; y: number; vorne: string; deckel: string; seite: string; linien: string }
const p = (x: number, y: number) => `${+x.toFixed(3)} ${+y.toFixed(3)}`
/** Ein Quader, vorne unten an (0,0): b breit, h hoch, t tief */
function quader(b: number, h: number, t: number) {
  const x = DX * t, y = -DY * t, linien: string[] = []
  for (let i = 1; i < b; i++) linien.push(`M${p(i, 0)}V${-h}l${p(x, y)}`)
  for (let i = 1; i < h; i++) linien.push(`M${p(0, -i)}H${b}l${p(x, y)}`)
  for (let i = 1; i < t; i++) linien.push(`M${p(DX * i, -h - DY * i)}h${b}v${h}`)
  return { vorne: `M0 0H${b}V${-h}H0Z`, deckel: `M0 ${-h}l${p(x, y)}h${b}L${p(b, -h)}Z`, seite: `M${b} 0l${p(x, y)}v${-h}L${p(b, -h)}Z`, linien: linien.join('') }
}
const lage = (f: WuerfelFigur) => (f.auf ? 1 + Math.max(0.5, 0.26 * f.k) : 1)
const hoehe = (f: WuerfelFigur, s: number) => (s ? (s - 1) * lage(f) + 1 + DY * f.k : 0)
const proReihe = (f: WuerfelFigur) => Math.max(3, f.k)
/** Höhe der Reihen und einzelnen Kleinwürfel vor dem Würfel */
const davor = (f: WuerfelFigur) => ((f.staebe ?? 0) + Math.ceil((f.einzeln ?? 0) / proReihe(f))) * 1.55

const plan = computed(() => {
  const l = props.bild.figuren, abstand = 0.5 + 0.14 * Math.max(...l.map((f) => Math.max(f.k, props.bild.platz ?? 0)))
  const schichten = l.map((f, i) => (props.gelegt !== undefined && i === 1 ? props.gelegt : f.schichten ?? f.k))
  const oben = Math.max(...l.map((f, i) => (props.bild.hoch ? props.bild.hoch + DY * f.k : props.bild.platz ? props.bild.platz * (1 + DY) : hoehe(f, schichten[i]))))
  const unten = Math.max(...l.map(davor))
  let x = 0
  const figuren = l.map((f, i) => {
    const eigen = Math.max(f.k * (1 + DX), f.einzeln ? Math.min(f.einzeln, proReihe(f)) * 1.55 : 0), breite = Math.max(eigen, (props.bild.platz ?? 0) * (1 + DX)), start = x + (breite - eigen) / 2
    x += breite + (i < l.length - 1 ? abstand : 0)
    const kaesten: (Kasten & { art: 'schicht' | 'stab' | 'einzeln' })[] = []
    const s = quader(f.k, 1, f.k), stab = quader(f.k, 1, 1), eins = quader(1, 1, 1)
    for (let q = 0; q < schichten[i]; q++) kaesten.push({ x: 0, y: -q * lage(f), ...s, art: 'schicht' })
    for (let q = 0; q < (f.staebe ?? 0); q++) kaesten.push({ x: 0, y: (q + 1) * 1.55, ...stab, art: 'stab' })
    for (let q = 0; q < (f.einzeln ?? 0); q++) kaesten.push({ x: (q % proReihe(f)) * 1.55, y: ((f.staebe ?? 0) + Math.floor(q / proReihe(f)) + 1) * 1.55, ...eins, art: 'einzeln' })
    return { f, start, mitte: start + f.k / 2, breite: eigen, kaesten, boden: s.vorne && `M0 0l${p(DX * f.k, -DY * f.k)}h${f.k}L${f.k} 0Z` }
  })
  const seiten = l.some((f) => f.seite !== undefined), namen = l.some((f) => f.name)
  /* Schrift und Rand wachsen mit der Zeichnung */
  const f = Math.max(0.13 * (oben + unten), 0.06 * x, 0.6), fuss = (seiten ? 1.25 * f : 0) + (namen ? 1.35 * f : 0) + 0.15
  return { figuren, f, oben, unten, seiten, x: x + 0.3, hoch: oben + unten + fuss + 0.15 }
})
</script>

<template>
  <svg class="kw" :class="{ 'kw--still': still }" :viewBox="`-0.15 ${-plan.oben - 0.15} ${plan.x} ${plan.hoch}`" :style="{ '--breite': plan.x, '--hoehe': plan.hoch }" role="group" aria-label="Figuren aus Kleinwürfeln">
    <g v-for="(g, i) in plan.figuren" :key="i" :transform="`translate(${g.start} 0)`" :class="{ 'kw__griff': gelegt !== undefined && i === 0, 'kw__turm': gelegt !== undefined && i === 1 }" :role="gelegt !== undefined && i < 2 ? 'button' : 'img'" :tabindex="gelegt !== undefined && i < 2 ? 0 : undefined" :data-ziel="gelegt !== undefined && i === 1 ? 'turm' : undefined"
      :aria-label="gelegt === undefined ? `Kante ${g.f.k}` : i ? `Dein Würfel mit ${gelegt} Schichten. Antippen nimmt eine Schicht weg.` : 'Eine Schicht auf den Würfel legen'"
      @pointerdown="gelegt !== undefined && i === 0 && emit('greif', $event)" @click="gelegt !== undefined && (i ? emit('weg') : emit('dazu'))" @keydown.enter.prevent="gelegt !== undefined && (i ? emit('weg') : emit('dazu'))">
      <rect v-if="gelegt !== undefined && i < 2" class="kw__fang" :x="-0.1" :y="i ? -plan.oben : -1 - DY * g.f.k" :width="g.breite + 0.2" :height="i ? plan.oben + 0.1 : 1.1 + DY * g.f.k" />
      <path v-if="gelegt !== undefined && i === 1" class="kw__boden" :class="{ 'kw__boden--ueber': ueber }" :d="g.boden" />
      <g v-for="(q, j) in g.kaesten" :key="`${q.art}${j}`" class="kw__kasten" :class="`kw__kasten--${q.art}`" :style="{ transform: `translate(${q.x}px, ${q.y}px)` }">
        <g class="kw__faellt" :style="{ '--wann': gelegt === undefined ? `${j * 0.07}s` : '0s' }"><path class="kw__vorne" :d="q.vorne" /><path class="kw__deckel" :d="q.deckel" /><path class="kw__seite" :d="q.seite" /><path class="kw__linien" :d="q.linien" /></g>
      </g>
      <text v-if="g.f.seite !== undefined" :x="g.f.k / 2" :y="plan.f * 1.05" :font-size="plan.f">{{ g.f.seite }}</text>
      <text v-if="g.f.name" class="kw__name" :x="g.f.seite === undefined ? g.breite / 2 : g.f.k / 2" :y="plan.unten + plan.f * (plan.seiten ? 2.3 : 1.15)" :font-size="plan.f">{{ g.f.name }}</text>
    </g>
  </svg>
</template>

<style scoped>
/* So hoch wie die Zeichnung sein darf, aber nie grössere Kleinwürfel als --k-max */
.kw { display: block; width: 100%; max-width: min(100%, calc(var(--breite) * var(--k-max, 32px)), calc(var(--hoch, 270px) * var(--breite) / var(--hoehe))); height: auto; margin: 0 auto; user-select: none; -webkit-user-select: none; }
.kw path { stroke: var(--st-tafel); stroke-width: 1.4; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
.kw .kw__vorne { fill: var(--aufg-antwort-a-2); }
.kw .kw__deckel { fill: var(--aufg-antwort-a-1); }
.kw .kw__seite { fill: var(--aufg-antwort-a-kante); }
.kw .kw__linien { fill: none; stroke-width: 1; }
.kw__kasten--stab .kw__vorne, .kw__kasten--einzeln .kw__vorne { fill: var(--aufg-antwort-b-2); }
.kw__kasten--stab .kw__deckel, .kw__kasten--einzeln .kw__deckel { fill: var(--aufg-antwort-b-1); }
.kw__kasten--stab .kw__seite, .kw__kasten--einzeln .kw__seite { fill: var(--aufg-antwort-b-kante); }
.kw__kasten { transition: transform 0.7s ease-in-out; }
.kw__faellt { animation: kw-faellt 0.35s ease-in backwards; animation-delay: var(--wann); }
.kw__griff { cursor: grab; touch-action: none; }
.kw__turm { cursor: pointer; }
.kw__griff, .kw__turm { outline: none; }
.kw rect.kw__fang { fill: transparent; }
.kw__griff:focus-visible .kw__fang, .kw__turm:focus-visible .kw__fang { stroke: var(--aufg-gold-1); stroke-width: 2; vector-effect: non-scaling-stroke; }
.kw .kw__boden { fill: var(--aufg-faerbe-leer); stroke: var(--aufg-gold-rand); stroke-width: 1.5; stroke-dasharray: 5 4; }
.kw .kw__boden--ueber { stroke: var(--aufg-gold-1); stroke-width: 3; }
.kw text { fill: var(--aufg-gold-text); font-weight: 800; text-anchor: middle; font-variant-numeric: tabular-nums; }
.kw--still * { animation: none; transition: none; }
@keyframes kw-faellt { from { opacity: 0; transform: translateY(-1.6px); } }
@media (prefers-reduced-motion: reduce) { .kw * { animation: none; transition: none; } }
@media (max-width: 760px) { .kw { --hoch: 190px; } }
</style>
