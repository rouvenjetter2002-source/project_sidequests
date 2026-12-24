<script setup lang="ts">
/* Bilder der Mitmach-Erklärungen zu Parallelogramm, Dreieck und weiteren Vielecken (Daten: FBild4 in flaechenBau.ts).
   t läuft von 0 bis 1, sobald die Karte gelöst ist. Der Bildausschnitt bleibt dabei immer gleich. */
import { computed } from 'vue'
import type { FBild4 } from '../../api/flaechenBau'
import { eckenRundherum, fusspunkt, rechterWinkel, type Z } from '../../api/flaechenFigur'

const props = defineProps<{ bild: FBild4; t: number }>()
interface Text { x: number; y: number; t: string }
interface Zeichnung { teile: { p: Z[]; art: 'blau' | 'rosa' | 'leer' | 'rand' | 'zelle' | 'halb'; matt?: number }[]; grund?: [Z, Z]; hoehe?: [Z, Z]; strich?: [Z, Z][]; winkel?: [Z, Z, Z]; texte: Text[]; punkte?: { p: Z; t: string }[]; netz?: boolean; /** Kästchen nur in den Teilen, sie wandern mit */ gitter?: boolean }
const um = (p: Z, m: Z, w: number): Z => { const c = Math.cos(w), s = Math.sin(w), x = p[0] - m[0], y = p[1] - m[1]; return [m[0] + x * c - y * s, m[1] + x * s + y * c] }
const mal = (a: number, b: number, t: number) => a + (b - a) * t
const plus = (l: Z[], dx: number, dy = 0) => l.map(([x, y]): Z => [x + dx, y + dy])

/** Die Zeichnung zum Zeitpunkt t, in Einheiten. e: So viele Einheiten sind 40 Bildpunkte (für Abstände der Schrift) */
function zeichne(x: FBild4, t: number, e: number): Zeichnung {
  if (x.art === 'schieben') {
    const v = x.kippt ? mal(x.v, x.kippt, t) : x.v, r = x.da ? 1 : x.kippt ? 0 : t, { g, h } = x, links: Z[] = [[0, h], [v, 0], [v, h]]
    /* Beim Kippen bleibt die Figur ganz. Sonst liegt das Dreieck links oder rechts, dazwischen gleitet es */
    const teile: Zeichnung['teile'] = x.kippt ? [{ p: [[v, 0], [v + g, 0], [g, h], [0, h]], art: 'blau' }] : [{ p: [[v, 0], [v + g, 0], [g, h], [v, h]], art: 'blau' }, { p: plus(links, r * g), art: 'rosa' }]
    const a = r * v
    return { teile, grund: [[a, h], [a + g, h]], hoehe: [[v, 0], [v, h]], winkel: [[v, h], [v, 0], [v + 1, h]], texte: [{ x: a + g / 2, y: h + 0.62 * e, t: x.lab[0] }, { x: v + 0.85 * e, y: h * 0.45, t: x.lab[1] }] }
  }
  if (x.art === 'drehen') {
    const { g, h, v } = x, m: Z = [(g + v) / 2, h / 2], w = Math.atan2(h, v) * t, l = ([[v, 0], [v + g, 0], [g, h], [0, h]] as Z[]).map((p) => um(p, m, w))
    /* Die Schrift steht senkrecht neben der Seite, auf der äusseren Seite */
    const text = (a: Z, b: Z, s: string): Text => { const n = Math.hypot(b[0] - a[0], b[1] - a[1]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, q: Z = [(b[1] - a[1]) / n, (a[0] - b[0]) / n], r = q[0] * (mx - m[0]) + q[1] * (my - m[1]) < 0 ? -1 : 1; return { x: mx + r * q[0] * 0.95 * e, y: my + r * q[1] * 0.62 * e, t: s } }
    return { teile: [{ p: l, art: 'blau' }], grund: t < 1 ? [l[2], l[3]] : [l[1], l[2]], texte: [text(l[2], l[3], x.lab[0]), text(l[1], l[2], x.lab[1])] }
  }
  if (x.art === 'lot') {
    const f = fusspunkt(x.spitze, ...x.grund), p: Z = [mal(x.von[0], f[0], t), mal(x.von[1], f[1], t)], [a, b] = x.grund, nah = Math.hypot(a[0] - f[0], a[1] - f[1]) > Math.hypot(b[0] - f[0], b[1] - f[1]) ? a : b
    return { teile: [{ p: x.ecken, art: 'blau' }], grund: x.grund, strich: x.weiter ? [[x.weiter, a]] : [], hoehe: [x.spitze, p], winkel: t === 1 ? [f, x.spitze, nah] : undefined, texte: [], netz: x.netz }
  }
  if (x.art === 'doppelt') {
    const { g, h, v } = x, A: Z = [0, h], B: Z = [g, h], C: Z = [v, 0], m: Z = [(g + v) / 2, h / 2], w = Math.PI * (x.da ? 1 : t)
    return { teile: [{ p: [A, B, C].map((p) => um(p, m, w)), art: 'rosa', matt: x.da || t ? 1 : 0 }, { p: [A, B, C], art: 'blau' }], grund: [A, B], hoehe: [C, [v, h]], winkel: [[v, h], C, v < g ? B : A], texte: x.lab ? [{ x: g / 2, y: h + 0.62 * e, t: x.lab[0] }, { x: v ? v + 0.85 * e : -0.85 * e, y: h * 0.55, t: x.da && t === 1 ? x.lab[1].replace('?', x.lab[0].replace(/\d+/, String(h))) : x.lab[1] }] : [] }
  }
  if (x.art === 'wandert') {
    const { g, h } = x, v = mal(x.v, x.bis, t)
    return { teile: [{ p: [[0, h], [g, h], [v, 0]], art: 'blau' }], grund: [[0, h], [g, h]], strich: [[[-0.6, 0], [g + 0.6, 0]]], hoehe: [[v, 0], [v, h]], winkel: [[v, h], [v, 0], [v < g ? g : 0, h]], texte: [], punkte: [{ p: [0, h], t: 'A' }, { p: [g, h], t: 'B' }, { p: [v, 0], t: 'C' }] }
  }
  if (x.art === 'trapez') {
    const { a, c, h, v } = x, l: Z[] = [[0, h], [a, h], [v + c, 0], [v, 0]], m: Z = [(a + v + c) / 2, h / 2], w = Math.PI * (x.da ? 1 : t), liegt = x.da || t === 1
    return { teile: [{ p: l.map((p) => um(p, m, w)), art: 'rosa', matt: x.da || t ? 1 : 0 }, { p: l, art: 'blau' }], grund: [[0, h], [a, h]], hoehe: [[v, 0], [v, h]], winkel: [[v, h], [v, 0], [a, h]], texte: [{ x: a / 2, y: h + 0.62 * e, t: x.lab[0] }, { x: v + c / 2, y: -0.5 * e, t: x.lab[1] }, { x: v + 0.85 * e, y: h * 0.5, t: x.lab[2] }, ...(liegt ? [{ x: a + c / 2, y: h + 0.62 * e, t: x.lab[1] }] : [])] }
  }
  if (x.art === 'falten') {
    const { b, h, k } = x, mx = b / 2, d: Z[] = [[mx, 0], [b, k], [mx, h], [0, k]], staebe: [Z, Z][] = [[[0, k], [b, k]], [[mx, 0], [mx, h]]]
    const texte = [{ x: mx, y: h + 0.62 * e, t: x.lab[0] }, { x: b + 0.9 * e, y: h / 2, t: x.lab[1] }]
    if (x.rahmen) return { teile: [...(t ? [{ p: [[0, 0], [b, 0], [b, h], [0, h]] as Z[], art: 'leer' as const, matt: t }] : []), { p: d, art: 'blau' }], strich: staebe, texte }
    /* Jede Ecke dreht sich um die Mitte ihrer Drachenseite und landet genau im Drachen */
    const teile = ([[0, 0], [b, 0], [b, h], [0, h]] as Z[]).map((p, i) => { const s: [Z, Z] = [d[i], d[(i + 3) % 4]], m: Z = [(s[0][0] + s[1][0]) / 2, (s[0][1] + s[1][1]) / 2]; return { p: [p, ...s].map((q) => um(q, m, Math.PI * t)), art: 'rosa' as const } })
    return { teile: [{ p: d, art: 'blau' }, ...teile], strich: staebe, texte }
  }
  if (x.art === 'zerlegt') {
    const alle = x.teile.flat(), m = [0, 1].map((i) => (Math.min(...alle.map((p) => p[i])) + Math.max(...alle.map((p) => p[i]))) / 2), auf = x.auf ? 1 : t
    return { teile: x.teile.map((l, i) => { const c = [0, 1].map((j) => l.reduce((s, p) => s + p[j], 0) / l.length - m[j]), n = Math.hypot(c[0], c[1]), r = n > 0.1 && i ? (0.6 * auf) / n : 0; return { p: plus(l, c[0] * r, c[1] * r), art: i ? 'rosa' as const : 'blau' as const, matt: x.hell < 0 || x.hell === i ? 1 : 0.4 } }), texte: [], gitter: true }
  }
  if (x.art === 'paaren') {
    const r = x.da ? 1 : x.still ? 0 : t, zelle = ([p, q]: Z): Z[] => [[p, q], [p + 1, q], [p + 1, q + 1], [p, q + 1]]
    /* Jedes angeschnittene Kästchen ist halb voll: das erste unten, das zweite oben */
    const halbe = x.teil.map((z, i) => { const [p, q] = z, w = x.teil[i - (i % 2)], dx = i % 2 ? (w[0] - p) * r : 0, dy = i % 2 ? (w[1] - q) * r : 0, o = i % 2 ? 0 : 0.5; return { p: plus([[p, q + o], [p + 1, q + o], [p + 1, q + o + 0.5], [p, q + o + 0.5]], dx, dy), art: 'halb' as const } })
    return { teile: [...x.ganz.map((z) => ({ p: zelle(z), art: 'zelle' as const })), ...halbe, { p: x.rand, art: 'rand', matt: 1 - 0.7 * r }], texte: [], netz: true }
  }
  const xs = x.ecken.map((p) => p[0]), ys = x.ecken.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), b = Math.max(...xs) - x0, h = Math.max(...ys) - y0, d = plus(x.ecken, -x0, -y0), m = [b / 2, h / 2]
  const punkte = x.ohneNamen ? [] : d.map((p, i) => ({ p, t: 'ABC'[i] })), r: Z[] = [[0, 0], [b, 0], [b, h], [0, h]]
  if (!x.weg) return { teile: [...(t ? [{ p: r, art: 'leer' as const, matt: t }] : []), { p: d, art: 'blau' }], texte: [], punkte, netz: true }
  /* Die drei Ecken gleiten nach aussen und verblassen */
  const teile = (eckenRundherum(d)?.teile ?? []).map((l) => { const c = [0, 1].map((i) => l.reduce((s, p) => s + p[i], 0) / 3 - m[i]), n = Math.hypot(c[0], c[1]) || 1; return { p: plus(l, (c[0] / n) * t * 0.9, (c[1] / n) * t * 0.9), art: 'rosa' as const, matt: 1 - 0.75 * t } })
  return { teile: [{ p: d, art: 'blau' }, ...teile], texte: [], punkte, netz: true }
}

/** Ausschnitt: Platz für jeden Zeitpunkt der Bewegung, dazu ein Rand für die Schrift */
const feld = computed(() => {
  const l = Array.from({ length: 13 }, (_, i) => zeichne(props.bild, i / 12, 0)).flatMap((z) => [...z.teile.flatMap((p) => p.p), ...(z.strich ?? []).flat()])
  const x0 = Math.min(...l.map((p) => p[0])), x1 = Math.max(...l.map((p) => p[0])), y0 = Math.min(...l.map((p) => p[1])), y1 = Math.max(...l.map((p) => p[1])), k = Math.min(40, 330 / (x1 - x0), 170 / (y1 - y0))
  return { k, x: x0 * k - 62, y: y0 * k - 32, b: (x1 - x0) * k + 124, h: (y1 - y0) * k + 68, netz: { x0: Math.floor(x0), x1: Math.ceil(x1), y0: Math.floor(y0), y1: Math.ceil(y1) } }
})
const z = computed(() => zeichne(props.bild, props.t, 40 / feld.value.k))
const pkt = (l: Z[]) => l.map((p) => p.map((q) => q * feld.value.k).join()).join(' ')
const linie = ([a, b]: [Z, Z]) => { const k = feld.value.k; return `M${a[0] * k} ${a[1] * k}L${b[0] * k} ${b[1] * k}` }
const winkel = computed(() => { const w = z.value.winkel, k = feld.value.k; return w ? rechterWinkel(...(w.map((p) => [p[0] * k, p[1] * k]) as [Z, Z, Z]), 14) : '' })
const netz = computed(() => { const { netz: n, k } = feld.value; return [...Array.from({ length: n.x1 - n.x0 + 1 }, (_, i) => `M${(n.x0 + i) * k} ${n.y0 * k}V${n.y1 * k}`), ...Array.from({ length: n.y1 - n.y0 + 1 }, (_, i) => `M${n.x0 * k} ${(n.y0 + i) * k}H${n.x1 * k}`)].join('') })
/** Kästchenlinien in einem Teil: waagrecht und senkrecht, von Rand zu Rand (die Teile sind konvex) */
function fugen(l: Z[]): string {
  const k = feld.value.k, r: string[] = []
  for (const i of [0, 1]) {
    const lo = Math.min(...l.map((p) => p[i])), hi = Math.max(...l.map((p) => p[i]))
    for (let g = lo + 1; g < hi - 0.01; g++) {
      const s = l.flatMap((p, n) => { const q = l[(n + 1) % l.length]; return (p[i] - g) * (q[i] - g) <= 0 && p[i] !== q[i] ? [p[1 - i] + ((q[1 - i] - p[1 - i]) * (g - p[i])) / (q[i] - p[i])] : [] }), a = Math.min(...s) * k, b = Math.max(...s) * k
      r.push(i ? `M${a} ${g * k}H${b}` : `M${g * k} ${a}V${b}`)
    }
  }
  return r.join('')
}
/** Buchstaben stehen aussen an der Ecke */
const namen = computed(() => { const l = z.value.punkte ?? [], k = feld.value.k, m = [0, 1].map((i) => l.reduce((s, q) => s + q.p[i], 0) / (l.length || 1)); return l.map(({ p, t }) => { const dx = p[0] - m[0], dy = p[1] - m[1], n = Math.hypot(dx, dy) || 1; return { t, x: p[0] * k + (dx / n) * 20, y: p[1] * k + (dy / n) * 18 + 7 } }) })
</script>

<template>
  <svg class="fv" :viewBox="`${feld.x} ${feld.y} ${feld.b} ${feld.h}`" :style="{ '--b': feld.b }" role="img" aria-label="Bild zur Erklärung">
    <polygon v-for="(p, i) in z.teile" :key="i" :points="pkt(p.p)" :class="`fv-${p.art}`" :opacity="p.matt ?? 1" />
    <path v-for="(d, i) in z.gitter ? z.teile.map((p) => fugen(p.p)) : []" :key="`g${i}`" :d="d" class="fv-fugen" />
    <path v-if="z.netz" :d="netz" class="fv-netz" />
    <path v-for="(l, i) in z.strich" :key="`s${i}`" :d="linie(l)" class="fv-strich" />
    <path v-if="z.grund" :d="linie(z.grund)" class="fv-grund" />
    <path v-if="winkel" :d="winkel" class="fv-winkel" /><path v-if="z.hoehe" :d="linie(z.hoehe)" class="fv-hoehe" />
    <text v-for="(s, i) in z.texte" :key="`t${i}`" :x="s.x * feld.k" :y="s.y * feld.k + 6">{{ s.t }}</text>
    <text v-for="n in namen" :key="n.t" :x="n.x" :y="n.y">{{ n.t }}</text>
  </svg>
</template>

<style scoped>
.fv { display: block; width: min(100%, calc(var(--b) * 1px)); max-height: 250px; }
.fv-blau { fill: var(--aufg-bild-blau); fill-opacity: 0.5; stroke: var(--aufg-bild-blau); stroke-width: 3; stroke-linejoin: round; }
.fv-rosa { fill: var(--aufg-bild-rosa); fill-opacity: 0.6; stroke: var(--aufg-bild-rosa); stroke-width: 3; stroke-linejoin: round; }
.fv-leer { fill: none; stroke: var(--aufg-bild-rosa); stroke-width: 5; stroke-linejoin: round; }
.fv-rand { fill: none; stroke: var(--aufg-bild-orange); stroke-width: 4; stroke-linejoin: round; }
.fv-zelle { fill: var(--aufg-bild-blau); fill-opacity: 0.6; }
.fv-halb { fill: var(--aufg-bild-rosa); fill-opacity: 0.75; }
.fv-fugen { fill: none; stroke: var(--aufg-karte); stroke-width: 1.5; }
.fv-netz { fill: none; stroke: var(--aufg-trenner); stroke-width: 1.5; }
.fv-strich { fill: none; stroke: var(--aufg-bild-orange); stroke-width: 3; stroke-dasharray: 8 7; }
.fv-grund { fill: none; stroke: var(--aufg-bild-orange); stroke-width: 7; stroke-linecap: round; }
.fv-hoehe { fill: none; stroke: var(--aufg-frage-text); stroke-width: 4; stroke-linecap: round; }
.fv-winkel { fill: none; stroke: var(--aufg-frage-text); stroke-width: 2.5; }
text { fill: var(--aufg-frage-text); stroke: var(--aufg-karte); stroke-width: 4; stroke-linejoin: round; paint-order: stroke; font-size: 18px; font-weight: 700; text-anchor: middle; }
</style>
