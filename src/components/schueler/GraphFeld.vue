<script setup lang="ts">
/* Bilder zum Graphen (2. Sek, «Folgen darstellen», Schritt 4): ein Graph aus Punkten, vier kleine Graphen oder zwei Reihen aus Figuren.
   Mit «setzen» zieht das Kind die Punkte selbst (oder tippt auf die Stelle, oder nimmt die Pfeiltasten). Gemeinsam für Theorie, Plakat, Stationen und Lernkontrolle. */
import { computed, onBeforeUnmount, ref } from 'vue'
import { bis, graphPunkte, type GraphBild, type GraphBilder } from '../../api/lernenSek2Basis'
import PlaettchenFigur from './PlaettchenFigur.vue'
import WerteTabelle from './WerteTabelle.vue'

const props = defineProps<{ bild: GraphBilder; /** Diese Punkte zieht das Kind: Figur → Höhe jetzt */ setzen?: Record<number, number>; klein?: boolean; still?: boolean }>()
const emit = defineEmits<{ setze: [figur: number, hoehe: number] }>()
const g = computed(() => (props.bild.art === 'graph' ? props.bild : null))
/* Zeichenfläche: gross mit Achsennamen, klein nur mit den wichtigsten Zahlen */
const M = computed(() => (props.klein ? { b: 200, h: 158, l: 34, r: 12, o: 10, u: 26, p: 7, t: 17 } : { b: 440, h: g.value?.hoch ? 400 : 300, l: 48, r: 22, o: 32, u: 62, p: 9, t: 17 }))
const px = (n: number) => M.value.l + (n * (M.value.b - M.value.l - M.value.r)) / (g.value!.figuren + 0.25)
const py = (y: number) => M.value.h - M.value.u - (y * (M.value.h - M.value.o - M.value.u)) / g.value!.max
const zahlen = computed(() => { const s = props.klein ? 5 : g.value!.max <= 10 ? 1 : 5; return bis(Math.floor(g.value!.max / s)).map((i) => i * s) })
const fett = (y: number) => y % 5 === 0
const punkte = computed(() => Object.entries(g.value!.punkte).map(([n, y]) => ({ n: Number(n), y })))
const zieht = computed(() => Object.entries(props.setzen ?? {}).map(([n, y]) => ({ n: Number(n), y })))
const stufen = computed(() => (g.value!.stufen ?? []).map((n) => ({ n, von: g.value!.punkte[n], zu: g.value!.punkte[n + 1] })))
const hell = computed(() => (g.value!.hell === undefined ? null : { n: g.value!.hell, y: g.value!.punkte[g.value!.hell] }))
const beschreibung = computed(() => (punkte.value.length ? `Graph: ${punkte.value.map((p) => `Figur ${p.n} bei ${p.y}`).join(', ')}` : 'Leerer Graph'))

/* ---------- Punkte ziehen ---------- */
const flaeche = ref<SVGSVGElement | null>(null)
const aktiv = ref<number | null>(null)
function ort(e: PointerEvent) { const r = flaeche.value!.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * M.value.b, y: ((e.clientY - r.top) / r.height) * M.value.h } }
function hoehe(y: number) { const m = M.value; return Math.max(0, Math.min(g.value!.max, Math.round(((m.h - m.u - y) / (m.h - m.o - m.u)) * g.value!.max))) }
function start(e: PointerEvent) {
  if (!zieht.value.length || (e.pointerType === 'mouse' && e.button !== 0)) return
  const o = ort(e), n = zieht.value.reduce((a, p) => (Math.abs(px(p.n) - o.x) < Math.abs(px(a) - o.x) ? p.n : a), zieht.value[0].n)
  aktiv.value = n; emit('setze', n, hoehe(o.y))
  window.addEventListener('pointermove', weiter); window.addEventListener('pointerup', ende); window.addEventListener('pointercancel', ende)
}
function weiter(e: PointerEvent) { if (aktiv.value !== null && flaeche.value && props.setzen) emit('setze', aktiv.value, hoehe(ort(e).y)) }
function ende() { aktiv.value = null; window.removeEventListener('pointermove', weiter); window.removeEventListener('pointerup', ende); window.removeEventListener('pointercancel', ende) }
onBeforeUnmount(ende)
function taste(p: { n: number; y: number }, d: number) { emit('setze', p.n, Math.max(0, Math.min(g.value!.max, p.y + d))) }
</script>

<template>
  <div v-if="bild.art === 'graphen'" class="gf-vier">
    <div v-for="(r, i) in bild.reihen" :key="i" class="gf-vier__feld" :data-ziel="i">
      <GraphFeld klein :still="still" :bild="({ art: 'graph', figuren: bild.figuren, max: bild.max, punkte: graphPunkte(r, bis(bild.figuren)) } as GraphBild)" />
      <span class="gf-vier__fuss"><b>{{ 'ABCD'[i] }}</b><slot name="karte" :i="i" /></span>
    </div>
  </div>
  <div v-else-if="bild.art === 'reihen'" class="gf-reihen">
    <div v-for="x in [{ name: 'A', r: bild.a }, { name: 'B', r: bild.b }]" :key="x.name" class="gf-reihe">
      <b class="gf-reihe__name">Reihe {{ x.name }}</b>
      <span v-for="n in 3" :key="n" class="gf-reihe__figur" :style="{ flexGrow: n + 1 }"><PlaettchenFigur :p="x.r" :n="n" klein /><small>Figur {{ n }}</small></span>
    </div>
  </div>
  <div v-else class="gf" :class="{ 'gf--still': still, 'gf--klein': klein, 'gf--hoch': bild.hoch }">
    <p v-if="bild.term" class="gf__term">Term: <b>{{ bild.term }}</b></p>
    <svg ref="flaeche" class="gf__bild" :class="{ 'gf__bild--ziehbar': zieht.length }" :viewBox="`0 0 ${M.b} ${M.h}`" :role="zieht.length ? 'group' : 'img'" :aria-label="beschreibung" @pointerdown="start">
      <g class="gf__gitter">
        <line v-for="y in bild.max" :key="`y${y}`" :x1="M.l" :x2="M.b - M.r" :y1="py(y)" :y2="py(y)" :class="{ 'gf__fett': fett(y), 'gf__weg': klein && !fett(y) }" />
        <line v-for="n in bild.figuren" :key="`x${n}`" :x1="px(n)" :x2="px(n)" :y1="M.o" :y2="M.h - M.u" />
      </g>
      <path class="gf__achse" :d="`M${M.l} ${M.o} V${M.h - M.u} H${M.b - M.r}`" />
      <text v-for="y in zahlen" :key="`t${y}`" class="gf__zahl" :x="M.l - 7" :y="py(y) + 6" text-anchor="end" :font-size="M.t">{{ y }}</text>
      <text v-for="n in bild.figuren" :key="`n${n}`" class="gf__zahl" :x="px(n)" :y="M.h - M.u + (klein ? 20 : 31)" text-anchor="middle" :font-size="M.t">{{ n }}</text>
      <template v-if="!klein">
        <text class="gf__name" x="4" y="18" :font-size="M.t">Plättchen</text>
        <text class="gf__name" :x="M.b - M.r" :y="M.h - 6" text-anchor="end" :font-size="M.t">Figur</text>
      </template>
      <g v-for="(h, n) in bild.tuerme" :key="`w${n}`"><circle v-for="i in h" :key="i" class="gf__stein" :cx="px(Number(n))" :cy="py(i)" :r="Math.min(8, (py(0) - py(1)) * 0.46)" :style="{ animationDelay: `${i * 0.04}s` }" /></g>
      <g v-for="s in stufen" :key="`s${s.n}`" class="gf__stufe"><path :d="`M${px(s.n)} ${py(s.von)} H${px(s.n + 1)} V${py(s.zu)}`" /><text :x="px(s.n + 1) - 8" :y="(py(s.von) + py(s.zu)) / 2 + 6" text-anchor="end" :font-size="M.t">+{{ s.zu - s.von }}</text></g>
      <path v-if="hell" class="gf__hell" :d="`M${M.l} ${py(hell.y)} H${px(hell.n)} V${py(0)}`" />
      <circle v-for="p in punkte" :key="`p${p.n}`" class="gf__punkt" :class="{ 'gf__punkt--null': p.n === 0 }" :cx="px(p.n)" :cy="py(p.y)" :r="M.p" />
      <template v-for="p in zieht" :key="`z${p.n}`">
        <path v-if="p.y > 0" class="gf__hell" :d="`M${M.l} ${py(p.y)} H${px(p.n)}`" />
        <circle class="gf__punkt gf__punkt--griff" :class="{ 'gf__punkt--zieht': aktiv === p.n }" :cx="px(p.n)" :cy="py(p.y)" r="13" tabindex="0" role="slider" :aria-label="`Punkt für Figur ${p.n}`" :aria-valuenow="p.y" aria-valuemin="0" :aria-valuemax="bild.max" @keydown.up.prevent="taste(p, 1)" @keydown.down.prevent="taste(p, -1)" />
      </template>
    </svg>
    <WerteTabelle v-if="bild.tabelle" class="gf__tabelle" :spalten="bild.figuren" :zahlen="bild.tabelle" />
  </div>
</template>

<style scoped>
.gf { display: flex; flex-direction: column; align-items: center; gap: 10px; width: 100%; max-width: 560px; margin: 0 auto; }
.gf p { margin: 0; }
.gf__term { font-size: 20px; font-weight: 700; color: var(--aufg-frage-text); }
.gf__term b { font-size: 26px; color: var(--aufg-gold-text); }
.gf__bild { display: block; width: 100%; max-width: 460px; height: auto; user-select: none; -webkit-user-select: none; }
.gf--hoch .gf__bild { max-width: 380px; }
.gf__bild--ziehbar { cursor: pointer; touch-action: none; }
.gf__gitter line { stroke: var(--aufg-text-klein); stroke-width: 1; opacity: 0.35; }
.gf__gitter .gf__fett { stroke-width: 1.6; opacity: 0.85; }
.gf__gitter .gf__weg { opacity: 0.2; }
.gf__achse { fill: none; stroke: var(--aufg-text-klein); stroke-width: 3; stroke-linecap: round; }
.gf__zahl { fill: var(--aufg-frage-text); font-weight: 700; }
.gf__name { fill: var(--aufg-gold-text); font-weight: 700; }
.gf__stein { fill: var(--aufg-antwort-a-1); animation: gf-faellt 0.4s ease-out backwards; }
.gf__stufe path { fill: none; stroke: var(--aufg-antwort-a-1); stroke-width: 3; stroke-dasharray: 5 4; }
.gf__stufe text { fill: var(--aufg-frage-text); font-weight: 800; }
.gf__stufe { animation: gf-rein 0.5s ease-out; }
.gf__hell { fill: none; stroke: var(--aufg-gold-text); stroke-width: 2.5; stroke-dasharray: 7 5; }
.gf__punkt { fill: var(--aufg-gold-text); stroke: var(--aufg-karte); stroke-width: 2.5; animation: gf-rein 0.4s ease-out; }
.gf__punkt--null { fill: var(--aufg-karte); stroke: var(--aufg-gold-text); stroke-width: 3.5; }
.gf__punkt--griff { cursor: grab; stroke: var(--aufg-frage-text); animation: none; }
.gf__punkt--zieht { cursor: grabbing; }
.gf__punkt:focus-visible { outline: none; stroke: var(--farbe-fokus); stroke-width: 5; }
.gf-vier { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; width: 100%; max-width: 520px; margin: 0 auto; }
.gf-vier__feld { display: grid; gap: 4px; padding: 6px; border: 2px solid var(--aufg-chip-rand); border-radius: 12px; background: var(--st-tafel); }
.gf-vier__fuss { display: flex; align-items: center; justify-content: center; gap: 10px; min-height: 42px; }
.gf-vier__fuss > b { font-size: 20px; color: var(--aufg-gold-text); }
.gf-reihen { display: grid; gap: 14px; width: 100%; max-width: 560px; margin: 0 auto; }
.gf-reihe { display: flex; align-items: flex-end; gap: 14px; }
.gf-reihe__name { flex: none; align-self: center; width: 72px; font-size: 18px; color: var(--aufg-gold-text); }
.gf-reihe__figur { flex: 1 1 0; display: grid; justify-items: center; gap: 4px; min-width: 0; }
.gf-reihe__figur small { font-size: 15px; font-weight: 700; color: var(--aufg-text-leise); }
.gf--still * { animation: none !important; }
@keyframes gf-rein { from { opacity: 0; } }
@keyframes gf-faellt { from { opacity: 0; transform: translateY(-30px); } }
@media (max-width: 760px) {
  .gf { gap: 6px; }
  .gf__bild, .gf--hoch .gf__bild { max-width: 330px; }
  .gf__gitter .gf__weg { display: none; }
  .gf__term { font-size: 16px; }
  .gf__term b { font-size: 20px; }
  .gf-vier { gap: 6px; }
  .gf-vier__feld { padding: 3px; }
  .gf-vier__fuss { min-height: 34px; gap: 6px; }
  .gf-reihen { gap: 8px; }
  .gf-reihe { gap: 6px; }
  .gf-reihe__name { width: 56px; font-size: 15px; }
  .gf-reihe__figur small { font-size: 12px; }
}
@media (prefers-reduced-motion: reduce) { .gf * { animation: none; } }
</style>
