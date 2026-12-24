<script setup lang="ts">
/* Dreiecke und Parallelogramme zum Anfassen: das abgeschnittene Dreieck verschieben («fSchieben»),
   ein Trapez an das andere schieben («fTrapez»), die Höhe antippen («fLinie»), die Ecke C setzen («fEcke»). Geprüft wird in flaechenSpiel.ts. */
import { computed, ref } from 'vue'
import type { FlaechenSpiel, SpielMarke } from '../../api'
import { rechterWinkel, type Z } from '../../api/flaechenFigur'

const props = defineProps<{ spiel: Extract<FlaechenSpiel, { art: 'fSchieben' | 'fTrapez' | 'fLinie' | 'fEcke' }>; wert: string; marke: SpielMarke; gesperrt?: boolean }>()
const emit = defineEmits<{ setze: [wert: string] }>()
const s = computed(() => props.spiel)
const M = 40
const eck = (l: Z[], k = M) => l.map(([x, y]) => `${x * k},${y * k}`).join(' ')
const paar = (t: string): Z => { const [x, y] = t.split(',').map(Number); return [x, y] }
const fest = (x: number, von: number, bis: number) => Math.min(bis, Math.max(von, x))

/* ---------- Das Bild: Grösse in Einheiten, ox und oy sind der Rand links und oben ---------- */
const feld = computed(() => {
  const x = s.value
  if (x.art === 'fSchieben') return { b: x.g + x.v + 2, h: x.h + 2, ox: 1, oy: 1, k: M, rand: 4 }
  if (x.art === 'fTrapez') return { b: x.a + x.c + x.v + 4, h: x.h + 2, ox: 1, oy: 1, k: M, rand: 4 }
  if (x.art === 'fEcke') return { b: x.b, h: x.h, ox: 0, oy: 0, k: M, rand: 28 }
  const l = [...x.ecken, ...x.linien.flatMap((q) => [q.a, q.b]), ...(x.weiter ? [x.weiter] : [])], b = Math.max(...l.map((p) => p[0])), h = Math.max(...l.map((p) => p[1]))
  return { b, h, ox: 0, oy: 0, k: Math.min(46, 340 / b, 300 / h), rand: 38 }
})
const breite = computed(() => feld.value.b * feld.value.k + 2 * feld.value.rand), hoehe = computed(() => feld.value.h * feld.value.k + 2 * feld.value.rand)
const netz = computed(() => { const { b, h, ox, oy } = feld.value; return [...Array.from({ length: b + 1 }, (_, i) => `M${(i - ox) * M} ${-oy * M}V${(h - oy) * M}`), ...Array.from({ length: h + 1 }, (_, i) => `M${-ox * M} ${(i - oy) * M}H${(b - ox) * M}`)].join('') })

const svg = ref<SVGSVGElement | null>(null)
function stelle(e: PointerEvent): Z { const r = svg.value!.getBoundingClientRect(), f = breite.value / r.width, { rand, k, ox, oy } = feld.value; return [((e.clientX - r.left) * f - rand) / k - ox, ((e.clientY - r.top) * f - rand) / k - oy] }

/* ---------- Dreieck verschieben ---------- */
const START: Z = [2, 1]
const ort = computed<Z>(() => (props.wert ? paar(props.wert) : s.value.art === 'fTrapez' ? START : [0, 0]))
/** Das zweite Trapez, auf dem Kopf und am richtigen Platz */
const zweites = computed<Z[]>(() => { const x = s.value; return x.art === 'fTrapez' ? [[x.a, x.h], [x.a + x.c, x.h], [x.a + x.v + x.c, 0], [x.v + x.c, 0]] : [] })
const zug = ref<{ von: Z; start: Z; jetzt: Z } | null>(null)
const lage = computed<Z>(() => zug.value?.jetzt ?? ort.value)
const grenze = (p: Z): Z => { const x = s.value; return x.art === 'fSchieben' ? [fest(p[0], -1, x.g + 1), fest(p[1], -1, 1)] : x.art === 'fTrapez' ? [fest(p[0], -2, 3), fest(p[1], -1, 1)] : p }
const melde = (p: Z) => { const w = p.map(Math.round).join(); if (w !== props.wert && (props.wert || w !== ort.value.join())) emit('setze', w) }

/* ---------- Linie antippen ---------- */
/** Schilder mit Nummern stehen hinter dem Ende jeder Linie, ausserhalb der Figur */
const linien = computed(() => { const x = s.value, k = feld.value.k; return x.art !== 'fLinie' ? [] : x.linien.map((l) => { const n = Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1]), u: Z = [(l.b[0] - l.a[0]) / n, (l.b[1] - l.a[1]) / n]; return { d: `M${l.a[0] * k} ${l.a[1] * k}L${l.b[0] * k} ${l.b[1] * k}`, nr: [l.b[0] * k + u[0] * 21, l.b[1] * k + u[1] * 21] as Z } }) })
const abstand = (p: Z, a: Z, b: Z) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = fest(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy) }
function tippe(p: Z) {
  const x = s.value, k = feld.value.k
  if (x.art !== 'fLinie') return
  const weit = x.linien.map((l, i) => Math.min(abstand(p, l.a, l.b), Math.hypot(p[0] - linien.value[i].nr[0] / k, p[1] - linien.value[i].nr[1] / k) - 13 / k)), i = weit.indexOf(Math.min(...weit))
  if (weit[i] * k < 24) emit('setze', String(i))
}
const rechts = computed(() => { const x = s.value, k = feld.value.k; if (x.art !== 'fLinie' || !props.gesperrt || (props.marke !== 'richtig' && props.marke !== 'loesung')) return ''; const l = x.linien[x.richtig], p = (q: Z): Z => [q[0] * k, q[1] * k], [g0, g1] = x.grund, nah = Math.hypot(g0[0] - l.b[0], g0[1] - l.b[1]) > Math.hypot(g1[0] - l.b[0], g1[1] - l.b[1]) ? g0 : g1; return rechterWinkel(p(l.b), p(l.a), p(nah), 16) })

/* ---------- Ecke C setzen ---------- */
const c = computed<Z | null>(() => (s.value.art === 'fEcke' && props.wert ? paar(props.wert) : null))
function ecke(p: Z) { const x = s.value; if (x.art !== 'fEcke') return; const w = [fest(Math.round(p[0]), 0, x.b), fest(Math.round(p[1]), 0, x.h)].join(); if (w !== props.wert) emit('setze', w) }
/** Der Buchstabe steht auf der Seite, die von den anderen Ecken wegzeigt, und immer im Bild */
const namen = computed(() => {
  const x = s.value
  if (x.art !== 'fEcke') return []
  const l = [{ t: 'A', p: x.A }, { t: 'B', p: x.B }, ...(c.value ? [{ t: 'C', p: c.value }] : [])], m: Z = [l.reduce((a, q) => a + q.p[0], 0) / l.length, l.reduce((a, q) => a + q.p[1], 0) / l.length]
  return l.map(({ t, p }) => { let dx = p[0] - m[0], dy = p[1] - m[1] || (t === 'C' ? -0.3 : 0.3); const n = Math.hypot(dx, dy); dx /= n; dy /= n; return { t, p, x: fest(p[0] * M + dx * 21, -16, x.b * M + 16), y: fest(p[1] * M + dy * 21, -14, x.h * M + 15) + 7 } })
})

/* ---------- Finger, Maus, Tastatur ---------- */
const zieht = ref(false)
function greif(e: PointerEvent) {
  if (props.gesperrt || (e.pointerType === 'mouse' && e.button !== 0)) return
  const p = stelle(e), x = s.value
  if (x.art === 'fLinie') { tippe(p); return }
  if (x.art === 'fSchieben') {
    /* Das Dreieck mit etwas Rand rundherum: gut zu treffen, auch mit dem Finger */
    const q: Z = [p[0] - ort.value[0], p[1] - ort.value[1]]
    if (q[0] < -0.6 || q[0] > x.v + 0.6 || q[1] < -0.6 || q[1] > x.h + 0.6) return
    zug.value = { von: ort.value, start: p, jetzt: ort.value }
  } else if (x.art === 'fTrapez') {
    const q: Z = [p[0] - ort.value[0], p[1] - ort.value[1]]
    if (q[0] < Math.min(x.a, x.v + x.c) - 0.6 || q[0] > x.a + x.v + x.c + 0.6 || q[1] < -0.6 || q[1] > x.h + 0.6) return
    zug.value = { von: ort.value, start: p, jetzt: ort.value }
  } else ecke(p)
  zieht.value = true
  svg.value?.setPointerCapture?.(e.pointerId)
}
function schieb(e: PointerEvent) {
  if (!zieht.value) return
  const p = stelle(e), z = zug.value
  if (z) z.jetzt = grenze([z.von[0] + p[0] - z.start[0], z.von[1] + p[1] - z.start[1]]); else ecke(p)
}
function los() { zieht.value = false; if (zug.value) { melde(zug.value.jetzt); zug.value = null } }
function pfeil(e: KeyboardEvent) {
  const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, Z>)[e.key], x = s.value
  if (!d || props.gesperrt) return
  e.preventDefault()
  if (x.art === 'fSchieben' || x.art === 'fTrapez') melde(grenze([ort.value[0] + d[0], ort.value[1] + d[1]]))
  else if (x.art === 'fEcke') { const p = c.value ?? ([Math.floor(x.b / 2), Math.floor(x.h / 2)] as Z); ecke(c.value ? [p[0] + d[0], p[1] + d[1]] : p) }
  else { const n = x.linien.length; emit('setze', String(props.wert ? (Number(props.wert) + d[0] + d[1] + n) % n : 0)) }
}
const ansage = computed(() => {
  const x = s.value
  if (x.art === 'fSchieben') return `Parallelogramm mit abgeschnittenem Dreieck. Verschiebe das Dreieck mit den Pfeiltasten.${props.wert ? ` Verschoben um ${ort.value[0]} nach rechts und ${ort.value[1]} nach unten.` : ''}`
  if (x.art === 'fTrapez') return `Zwei gleiche Trapeze. Verschiebe das rosa Trapez mit den Pfeiltasten.${props.wert ? ` Abstand: ${ort.value[0]} nach rechts und ${ort.value[1]} nach unten.` : ''}`
  if (x.art === 'fLinie') return `Figur mit ${x.linien.length} Linien. Wähle mit den Pfeiltasten eine Linie.${props.wert ? ` Gewählt: Linie ${Number(props.wert) + 1}.` : ''}`
  return `Gitter mit den Ecken A und B. Setze C mit den Pfeiltasten.${c.value ? ` C liegt bei ${c.value[0]} nach rechts und ${x.h - c.value[1]} nach oben.` : ''}`
})
</script>

<template>
  <div class="fl" :class="[marke ? `fl-${marke}` : '', `fl--${s.art}`]" role="application" :tabindex="gesperrt ? -1 : 0" :aria-label="ansage" @keydown="pfeil">
    <svg ref="svg" class="fl-bild" :class="{ 'fl-lebt': !gesperrt }" :viewBox="`${-feld.rand - feld.ox * feld.k} ${-feld.rand - feld.oy * feld.k} ${breite} ${hoehe}`" :style="{ '--b': breite }" aria-hidden="true" @pointerdown="greif" @pointermove="schieb" @pointerup="los" @pointercancel="los">
      <template v-if="s.art === 'fSchieben'">
        <path :d="netz" class="fl-netz" />
        <polygon :points="eck([[s.v, 0], [s.g + s.v, 0], [s.g, s.h], [s.v, s.h]])" class="fl-innen" />
        <polygon :points="eck([[0, s.h], [s.v, 0], [s.v, s.h]])" class="fl-luecke" />
        <g :transform="`translate(${lage[0] * M} ${lage[1] * M})`" class="fl-stueck" :class="{ 'fl-stueck--frei': !zug }"><polygon :points="eck([[0, s.h], [s.v, 0], [s.v, s.h]])" /></g>
      </template>

      <template v-else-if="s.art === 'fTrapez'">
        <path :d="netz" class="fl-netz" />
        <polygon :points="eck([[0, s.h], [s.a, s.h], [s.v + s.c, 0], [s.v, 0]])" class="fl-innen" />
        <g :transform="`translate(${lage[0] * M} ${lage[1] * M})`" class="fl-stueck" :class="{ 'fl-stueck--frei': !zug }"><polygon :points="eck(zweites)" /></g>
      </template>

      <template v-else-if="s.art === 'fLinie'">
        <polygon :points="eck(s.ecken, feld.k)" class="fl-innen" />
        <path v-if="s.weiter" :d="`M${s.weiter[0] * feld.k} ${s.weiter[1] * feld.k}L${s.grund[0][0] * feld.k} ${s.grund[0][1] * feld.k}`" class="fl-weiter" />
        <path :d="`M${s.grund[0][0] * feld.k} ${s.grund[0][1] * feld.k}L${s.grund[1][0] * feld.k} ${s.grund[1][1] * feld.k}`" class="fl-grund" />
        <path v-if="rechts" :d="rechts" class="fl-winkel" />
        <g v-for="(l, i) in linien" :key="i" class="fl-linie" :class="{ 'fl-linie--an': wert === String(i) }"><path :d="l.d" /><circle :cx="l.nr[0]" :cy="l.nr[1]" r="13" /><text :x="l.nr[0]" :y="l.nr[1] + 6">{{ i + 1 }}</text></g>
      </template>

      <template v-else>
        <path :d="netz" class="fl-netz" />
        <polygon v-if="c" :points="eck([s.A, s.B, c])" class="fl-innen" />
        <path :d="`M${s.A[0] * M} ${s.A[1] * M}L${s.B[0] * M} ${s.B[1] * M}`" class="fl-grund" />
        <circle v-for="n in namen" :key="n.t" :cx="n.p[0] * M" :cy="n.p[1] * M" :r="n.t === 'C' ? 11 : 6" class="fl-punkt" :class="{ 'fl-punkt--c': n.t === 'C' }" />
        <text v-for="n in namen" :key="`t${n.t}`" :x="n.x" :y="n.y" class="fl-name">{{ n.t }}</text>
      </template>
    </svg>
  </div>
  <p class="fl-klein" :class="{ 'fl-unsichtbar': gesperrt }">{{ s.art === 'fTrapez' ? 'Ziehe das rosa Trapez. Ein Kästchen ist 1 cm lang und 1 cm breit.' : s.art === 'fSchieben' ? 'Ziehe das rosa Dreieck. Ein Kästchen ist 1 cm lang und 1 cm breit.' : s.art === 'fLinie' ? 'Du kannst die Linie oder ihre Nummer antippen.' : 'Tippe einen Punkt an oder ziehe die Ecke C.' }}</p>
</template>

<style scoped>
.fl { box-sizing: border-box; width: 100%; max-width: 480px; padding: var(--abstand-1); border: var(--linie-mittel) solid transparent; border-radius: var(--radius-klein); }
.fl:focus { outline: none; }
.fl:focus-visible { outline: var(--linie-aktiv) solid var(--aufg-gold-1); }
.fl-bild { display: block; width: min(100%, calc(var(--b) * 1px)); height: auto; margin: 0 auto; user-select: none; -webkit-user-select: none; }
.fl-lebt { touch-action: none; cursor: pointer; }
.fl--fLinie .fl-lebt { touch-action: manipulation; }
.fl-klein { margin: 0; text-align: center; font-size: var(--text-normal); color: var(--aufg-text-klein); }
.fl-unsichtbar { visibility: hidden; }
.fl-netz { fill: none; stroke: var(--aufg-trenner); stroke-width: 1.5; }
.fl-innen { fill: var(--aufg-bild-blau); fill-opacity: 0.45; stroke: var(--aufg-bild-blau); stroke-width: 3; stroke-linejoin: round; }
.fl-luecke { fill: none; stroke: var(--aufg-text-klein); stroke-width: 2; stroke-dasharray: 6 6; }
.fl-stueck polygon { fill: var(--aufg-bild-rosa); fill-opacity: 0.75; stroke: var(--aufg-bild-rosa); stroke-width: 3; stroke-linejoin: round; }
.fl-stueck--frei { transition: transform 0.15s ease-out; }
.fl-grund { fill: none; stroke: var(--aufg-bild-orange); stroke-width: 7; stroke-linecap: round; }
.fl-weiter { fill: none; stroke: var(--aufg-bild-orange); stroke-width: 3; stroke-dasharray: 8 7; }
.fl-winkel { fill: none; stroke: var(--aufg-frage-text); stroke-width: 3; }
.fl-linie path { fill: none; stroke: var(--aufg-frage-text); stroke-width: 4; stroke-linecap: round; }
.fl-linie circle { fill: var(--aufg-karte); stroke: var(--aufg-frage-text); stroke-width: 2; }
.fl-linie text { fill: var(--aufg-frage-text); font-size: 17px; font-weight: 700; text-anchor: middle; }
.fl-linie--an path { stroke: var(--aufg-bild-rosa); stroke-width: 7; }
.fl-linie--an circle { fill: var(--aufg-bild-rosa); stroke: var(--aufg-bild-rosa); }
.fl-linie--an text { fill: var(--aufg-karte); }
.fl-punkt { fill: var(--aufg-bild-orange); }
.fl-punkt--c { fill: var(--aufg-bild-rosa); stroke: var(--aufg-frage-text); stroke-width: 2.5; }
.fl-name { fill: var(--aufg-frage-text); stroke: var(--aufg-karte); stroke-width: 4; paint-order: stroke; font-size: 20px; font-weight: 700; text-anchor: middle; }
.fl-richtig { border-color: var(--aufg-richtig); }
.fl-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.fl-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
@media (prefers-reduced-motion: reduce) { .fl-stueck--frei { transition: none; } }
</style>
