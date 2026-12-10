<script setup lang="ts">
import { bewegungAus } from '../../composables/bewegung'
/* Das Bild einer Erklärungs-Karte beim Rechnen mit Brüchen (Level 6): grosse Zahlen, die sich bewegen.
   ganze: Eine Zahl wird zum Bruch ({3|1}).
   kehr: Zähler und Nenner tauschen den Platz, aus «:» wird «·».
   mal: Oben mal oben, unten mal unten. Pfeile zeigen, woher die Zahlen kommen.
   Die Animation startet, sobald die Karte neu gezeigt wird (die Elternkomponente setzt dafür einen neuen :key). */
import { computed } from 'vue'
import type { ErklaerungsRechnen } from '../../api'

const props = defineProps<{ rechnen: ErklaerungsRechnen }>()

type Farbe = 'n' | 'a' | 'b' | 'g'
interface Teil {
  art: 'text' | 'linie' | 'pfad' | 'pille' | 'kachel'
  x: number
  y: number
  x2?: number
  text?: string
  pfad?: string
  farbe: Farbe
  /** Zeit, ab der der Teil da ist */
  ein: number
  /** Er färbt sich zu dieser Zeit von «von» (Standard: weiss) in «farbe» */
  wechsel?: number
  von?: Farbe
  /** Er hüpft beim Färben ein wenig */
  puls?: boolean
  /** Er verschwindet zu dieser Zeit */
  aus?: number
  /** Er taucht mit einem Hüpfer auf */
  pop?: boolean
  /** Er wandert zu dieser Zeit um dx, dy */
  tausch?: { zeit: number; dx: number; dy: number }
  /** Er kommt von links hergeschoben */
  schieben?: { zeit: number; dx: number }
  /** Eine Kopie der Zahl fliegt in einem Bogen zum Ziel (dx, dy) */
  flug?: { zeit: number; dx: number; dy: number; bogen: number }
  /** Grösse einer Kachel (Leuchtfläche hinter einer Zahl) */
  kw?: number
  kh?: number
  /** Volle (nicht durchscheinende) Kachel, zum Beispiel ein Ganzes */
  voll?: boolean
  klein?: boolean
  gleich?: boolean
  gross?: boolean
  matt?: boolean
  marker?: boolean
  doppelt?: boolean
  /** Bleibt auch im Endbild (ohne Animation) */
  bleibt?: boolean
}

const ruhig = computed(() => {
  if (props.rechnen.ruhig) return true
  try {
    return bewegungAus()
  } catch {
    return false
  }
})

const W = 340
const H = 196
const ZY = 88
const LY = 100
const NY = 142

const zahlen = computed(() => {
  const r = props.rechnen
  const alle: number[] = []
  for (const f of [r.a, r.b, r.kuerzen]) if (f) alle.push(f.z, f.n)
  if ((r.szene === 'mal' || r.szene === 'plus' || r.szene === 'minus') && r.a && r.b) alle.push(r.a.z * r.b.z, r.a.z + r.b.z, r.a.n * r.b.n)
  if (r.ganz !== undefined) alle.push(r.ganz)
  return alle
})
const FS = computed(() => (Math.max(...zahlen.value.map((z) => String(z).length)) >= 3 ? 33 : 40))
const halb = (z: number, n: number) => Math.max(String(z).length, String(n).length) * (FS.value * 0.33) + 10

const teile = computed<Teil[]>(() => {
  const r = props.rechnen
  const t: Teil[] = []
  const bruch = (cx: number, z: number | string, n: number | string, o: { zf?: Farbe; nf?: Farbe; ein?: number; zWechsel?: number; nWechsel?: number; puls?: boolean; zTausch?: Teil['tausch']; nTausch?: Teil['tausch']; aus?: number; pop?: number; matt?: boolean } = {}) => {
    const hw = halb(Number(z) || 0, Number(n) || 0) + (String(z) === '?' ? 6 : 0)
    const ein = o.ein ?? 0.1
    t.push({ art: 'text', x: cx, y: ZY, text: String(z), farbe: o.zf ?? 'n', ein: o.pop !== undefined ? o.pop : ein, pop: o.pop !== undefined, wechsel: o.zWechsel, puls: o.puls, tausch: o.zTausch, aus: o.aus, matt: o.matt })
    t.push({ art: 'linie', x: cx - hw, x2: cx + hw, y: LY, farbe: 'n', ein, aus: o.aus, matt: o.matt })
    t.push({ art: 'text', x: cx, y: NY, text: String(n), farbe: o.nf ?? 'n', ein: o.pop !== undefined ? o.pop : ein, pop: o.pop !== undefined, wechsel: o.nWechsel, puls: o.puls, tausch: o.nTausch, aus: o.aus, matt: o.matt })
  }
  const zeichen = (x: number, s: string, ein: number, o: { aus?: number; farbe?: Farbe; pop?: boolean } = {}) =>
    t.push({ art: 'text', x, y: LY + 14, text: s, farbe: o.farbe ?? 'n', ein, aus: o.aus, pop: o.pop, gross: true })

  if (r.szene === 'fehlt') {
    /* Gleichung mit einer fehlenden Zahl: [a] Zeichen [b] = [c]. Der fehlende Bruch ist ein «?». */
    /* Mit Zeichen «=» gibt es nur zwei Teile: [ganz] [a] = [c] (zum Beispiel Umwandeln oder Kürzen) */
    const einzel = r.zeichen === '='
    const xs = einzel ? [r.ganz ? 112 : 100, 0, 244] : [52, 168, 288]
    const teileGl = einzel ? [r.a, undefined, r.c] : [r.a, r.b, r.c]
    const mk = r.markiere
    teileGl.forEach((q, i) => {
      if (einzel && i === 1) return
      const wo = (['a', 'b', 'c'] as const)[i]
      const gold = mk === wo
      if (q) bruch(xs[i], q.z, q.n, { ein: 0.1 + i * 0.15, zf: gold ? 'g' : undefined, nf: gold ? 'g' : undefined })
      else {
        bruch(xs[i], '?', '?', { zf: 'g', nf: 'g', pop: 0.9 })
        t.push({ art: 'pille', x: xs[i], y: 184, text: 'fehlt', farbe: 'g', ein: 1.3 })
      }
      if (gold && q) t.push({ art: 'pille', x: xs[i], y: 184, text: 'Fehler', farbe: 'g', ein: 0.9 })
    })
    if (einzel && r.ganz) zeichen(62, String(r.ganz), 0.1)
    if (!einzel) zeichen(110, r.zeichen ?? '+', 0.1)
    zeichen(einzel ? 172 : 226, '=', 0.1)
    return t
  }

  if (r.szene === 'ausdruck' && r.ausdruck) {
    const { brueche, zeichen: ops, klammer, zuerst } = r.ausdruck
    type El = { art: 'f' | 'op' | 'k'; i: number; w: number; text?: string }
    const els: El[] = []
    const fw = brueche.map((q) => 2 * halb(q.z, q.n))
    const offen = klammer ? zuerst : -1
    brueche.forEach((_, i) => {
      if (i === offen) els.push({ art: 'k', i, w: 18, text: '(' })
      els.push({ art: 'f', i, w: fw[i] })
      if (klammer && i === zuerst + 1) els.push({ art: 'k', i, w: 18, text: ')' })
      if (i < ops.length) els.push({ art: 'op', i, w: 32, text: ops[i] })
    })
    const gesamt = els.reduce((u, e) => u + e.w + 10, -10)
    let x = Math.max(4, (W - gesamt) / 2)
    const mitte: number[] = []
    let spanVon = 0
    let spanBis = 0
    for (const e of els) {
      const cx = x + e.w / 2
      if (e.art === 'f') {
        mitte[e.i] = cx
        if (e.i === zuerst) spanVon = x - (klammer ? 22 : 8)
        if (e.i === zuerst + 1) spanBis = x + e.w + (klammer ? 22 : 8)
      }
      x += e.w + 10
    }
    els.forEach((e) => {
      const cx = (mitte[e.i] ?? 0)
      if (e.art === 'f') bruch(cx, brueche[e.i].z, brueche[e.i].n, { ein: 0.1 })
      else {
        const el = els.indexOf(e)
        let ex = 0
        let acc = Math.max(4, (W - gesamt) / 2)
        for (let k = 0; k < el; k++) acc += els[k].w + 10
        ex = acc + e.w / 2
        t.push({ art: 'text', x: ex, y: LY + 16, text: e.text, farbe: 'n', ein: 0.1, gross: true })
      }
    })
    t.push({ art: 'kachel', x: spanVon, y: ZY - 44, kw: spanBis - spanVon, kh: 108, farbe: 'g', ein: 0.9 })
    t.push({ art: 'pille', x: (spanVon + spanBis) / 2, y: 184, text: 'zuerst', farbe: 'g', ein: 1.2 })
    return t
  }

  if (r.szene === 'umwandeln' && r.gemischt && r.gemischt.length === 2) {
    const [m1, m2] = r.gemischt
    const xs = [84, 256]
    ;[m1, m2].forEach((m, i) => {
      const cx = xs[i]
      const hw = halb(m.z, m.n)
      // gemischte Zahl (verschwindet)
      t.push({ art: 'text', x: cx - 34, y: LY + 14, text: String(m.g), farbe: 'a', ein: 0.1, aus: 1.2, gross: true })
      t.push({ art: 'text', x: cx + 22, y: ZY, text: String(m.z), farbe: 'n', ein: 0.1, aus: 1.2 })
      t.push({ art: 'linie', x: cx + 22 - hw, x2: cx + 22 + hw, y: LY, farbe: 'n', ein: 0.1, aus: 1.2 })
      t.push({ art: 'text', x: cx + 22, y: NY, text: String(m.n), farbe: 'n', ein: 0.1, aus: 1.2 })
      // unechter Bruch (erscheint)
      const uz = m.g * m.n + m.z
      const uhw = halb(uz, m.n)
      t.push({ art: 'text', x: cx, y: ZY, text: String(uz), farbe: 'a', ein: 1.8, pop: true })
      t.push({ art: 'linie', x: cx - uhw, x2: cx + uhw, y: LY, farbe: 'n', ein: 1.8 })
      t.push({ art: 'text', x: cx, y: NY, text: String(m.n), farbe: 'b', ein: 1.8, pop: true })
    })
    zeichen(170, r.zeichen ?? '+', 0.1)
    t.push({ art: 'pille', x: 170, y: 184, text: 'umwandeln', farbe: 'g', ein: 0.9 })
    return t
  }

  if (r.szene === 'gruppen' && r.a) {
    const { z, n } = r.a
    const g = Math.floor(z / n)
    const rest = z - g * n
    const anz = g + 1
    const w = Math.min(46, (W - 30 - (anz - 1) * 8) / anz)
    const gesamt = anz * w + (anz - 1) * 8
    const x0 = (W - gesamt) / 2
    for (let i = 0; i < g; i++) {
      const ein = 0.5 + i * 0.4
      t.push({ art: 'kachel', x: x0 + i * (w + 8), y: 20, kw: w, kh: 52, farbe: 'a', ein, voll: true })
      t.push({ art: 'text', x: x0 + i * (w + 8) + w / 2, y: 55, text: String(n), farbe: 'n', ein: ein + 0.05, pop: true, klein: true })
    }
    const ER = 0.5 + g * 0.4 + 0.2
    t.push({ art: 'kachel', x: x0 + g * (w + 8), y: 20, kw: w, kh: 52, farbe: 'b', ein: ER, voll: true })
    t.push({ art: 'text', x: x0 + g * (w + 8) + w / 2, y: 55, text: String(rest), farbe: 'n', ein: ER + 0.05, pop: true, klein: true })
    // Rechnung: z : n = g Rest r
    const teilenText: [string, Farbe, number][] = [[String(z), 'n', 0.2], [':', 'n', 0.2], [String(n), 'n', 0.2], ['=', 'n', 0.2], [String(g), 'a', ER + 0.5], ['Rest', 'n', ER + 0.5], [String(rest), 'b', ER + 1.1]]
    const breiten = teilenText.map(([x]) => (x === 'Rest' ? 84 : x.length * 22 + 6))
    const total = breiten.reduce((u, v) => u + v + 8, -8)
    let cx = (W - total) / 2
    teilenText.forEach(([x, f, ein], i) => {
      const istRest = x === 'Rest'
      t.push({ art: 'text', x: cx + breiten[i] / 2, y: 150, text: x, farbe: f, ein, pop: ein > 0.3, klein: istRest, gleich: !istRest })
      cx += breiten[i] + 8
    })
    return t
  }

  if (r.szene === 'prozent' && r.a) {
    /* 100 Punkte: die ersten p leuchten. Rechts steht das Prozent und die Dezimalzahl. */
    const p = r.a.z
    const komma = String(p / 100)
    for (let i = 0; i < 100; i++) {
      const gefuellt = i < p
      t.push({ art: 'kachel', x: 22 + (i % 10) * 15, y: 24 + Math.floor(i / 10) * 15, kw: 12, kh: 12, farbe: gefuellt ? 'g' : 'n', voll: gefuellt, bleibt: true, ein: gefuellt ? 0.2 + i * 0.012 : 0.1 })
    }
    const fertig = 0.5 + p * 0.012
    t.push({ art: 'text', x: 262, y: 80, text: `${p} %`, farbe: 'g', ein: fertig, pop: true, gross: true })
    t.push({ art: 'text', x: 262, y: 142, text: `= ${komma}`, farbe: 'a', ein: fertig + 0.9, pop: true, gross: true })
    return t
  }

  if (r.szene === 'gemischt' && r.a) {
    const { z, n } = r.a
    const g = Math.floor(z / n)
    const rest = z - g * n
    bruch(62, z, n, { zf: 'n', nf: 'n' })
    zeichen(128, '=', 0.6)
    t.push({ art: 'text', x: 196, y: LY + 22, text: String(g), farbe: 'a', ein: 1.2, pop: true, gross: true })
    bruch(272, rest, n, { zf: 'b', nf: 'n', pop: 2.0 })
    return t
  }

  if (r.szene === 'umrechnen' && r.ganz !== undefined && r.b) {
    const g = r.ganz
    t.push({ art: 'text', x: 78, y: LY + 22, text: String(g), farbe: 'n', ein: 0.1, gross: true })
    zeichen(152, '=', 0.8)
    const cx = 248
    const hw = halb(r.b.z, r.b.n)
    t.push({ art: 'linie', x: cx - hw, x2: cx + hw, y: LY, farbe: 'n', ein: 1.3 })
    t.push({ art: 'text', x: cx, y: NY, text: String(r.b.n), farbe: 'b', ein: 1.4, pop: true })
    t.push({ art: 'pille', x: 248, y: 184, text: `${g} · ${r.b.n}`, farbe: 'g', ein: 2.2 })
    t.push({ art: 'text', x: cx, y: ZY, text: String(r.b.z), farbe: 'a', ein: 2.7, pop: true, wechsel: 2.7, von: 'n', puls: true })
    return t
  }

  if (r.szene === 'woerter' && r.liste) {
    const y0 = Math.round((196 - (r.liste.length - 1) * 46) / 2)
    r.liste.forEach((e, i) => {
      const y = y0 + i * 46
      const ein = 0.2 + i * 0.6
      t.push({ art: 'pille', x: 100, y, text: e.wort, farbe: 'g', ein, bleibt: true, pop: true })
      t.push({ art: 'pfad', x: 0, y: 0, pfad: `M 186 ${y} L 232 ${y}`, farbe: 'g', ein: ein + 0.3, marker: true, bleibt: true })
      t.push({ art: 'text', x: 284, y: y + 12, text: e.zeichen, farbe: 'g', ein: ein + 0.6, pop: true, gleich: true, bleibt: true })
    })
    return t
  }

  if (r.szene === 'wort' && r.wort && r.zeichen) {
    t.push({ art: 'pille', x: 100, y: 92, text: r.wort, farbe: 'g', ein: 0.2, bleibt: true })
    t.push({ art: 'pfad', x: 0, y: 0, pfad: 'M 176 92 L 226 92', farbe: 'g', ein: 1.0, marker: true, bleibt: true })
    t.push({ art: 'text', x: 280, y: 110, text: r.zeichen, farbe: 'g', ein: 1.5, pop: true, gross: true, wechsel: 1.5, von: 'n', puls: true })
    return t
  }

  if (r.szene === 'ganze' && r.ganz !== undefined) {
    const g = r.ganz
    t.push({ art: 'text', x: 78, y: LY + 22, text: String(g), farbe: 'n', ein: 0.1, gross: true })
    zeichen(152, '=', 0.8)
    const cx = 248
    const hw = halb(g, 1)
    t.push({ art: 'linie', x: cx - hw, x2: cx + hw, y: LY, farbe: 'n', ein: 1.3 })
    t.push({ art: 'text', x: cx, y: ZY, text: String(g), farbe: 'a', ein: 1.3, schieben: { zeit: 1.3, dx: -170 } })
    t.push({ art: 'text', x: cx, y: NY, text: '1', farbe: 'b', ein: 2.2, pop: true, wechsel: 2.2, puls: true })
    return t
  }

  if (r.szene === 'kehr' && r.b && !r.a && r.ruhig) {
    /* Endbild (Merke-Karte): der Bruch, ein Pfeil und sein Kehrbruch */
    bruch(70, r.b.z, r.b.n, { zf: 'a', nf: 'b' })
    t.push({ art: 'pfad', x: 0, y: 0, pfad: `M 126 ${LY} L 206 ${LY}`, farbe: 'g', ein: 0, marker: true, bleibt: true })
    t.push({ art: 'pille', x: 166, y: LY - 22, text: 'tauschen', farbe: 'g', ein: 0, bleibt: true })
    bruch(272, r.b.n, r.b.z, { zf: 'b', nf: 'a' })
    return t
  }

  if (r.szene === 'kehr' && r.b) {
    const mitA = !!r.a
    const bx = mitA ? 214 : 170
    const dy = NY - ZY
    const zT = { zeit: 1.4, dx: -38, dy }
    const nT = { zeit: 1.4, dx: 38, dy: -dy }
    if (r.a) {
      bruch(66, r.a.z, r.a.n)
      zeichen(136, ':', 0.1, { aus: 1.5 })
      zeichen(136, '·', 1.7, { farbe: 'g', pop: true })
    }
    // vorher: Zähler oben (blau), Nenner unten (rosa). Nachher: getauscht.
    bruch(bx, r.b.z, r.b.n, { zf: 'a', nf: 'b', zWechsel: 0.9, nWechsel: 0.9, zTausch: zT, nTausch: nT })
    const hw = halb(r.b.z, r.b.n)
    t.push({ art: 'pfad', x: 0, y: 0, pfad: `M ${bx + hw + 14} ${ZY - 14} C ${bx + hw + 44} ${ZY + 4}, ${bx + hw + 44} ${NY - 24}, ${bx + hw + 14} ${NY - 6}`, farbe: 'g', ein: 1.0, marker: true, doppelt: true })
    t.push({ art: 'pille', x: bx, y: 184, text: 'Kehrbruch', farbe: 'g', ein: 2.7 })
    return t
  }

  if ((r.szene === 'mal' || r.szene === 'plus' || r.szene === 'minus') && r.a && r.b) {
    const { a, b } = r
    const gleichN = r.szene !== 'mal'
    const z = r.szene === 'mal' ? a.z * b.z : r.szene === 'plus' ? a.z + b.z : a.z - b.z
    const n = gleichN ? a.n : a.n * b.n
    const ax = 52
    const bx = 168
    const rx = 288
    bruch(ax, a.z, a.n, { zf: 'a', nf: 'b', zWechsel: 1.0, nWechsel: gleichN ? undefined : 2.6, puls: true })
    zeichen(110, r.szene === 'plus' ? '+' : r.szene === 'minus' ? '−' : '·', 0.1)
    bruch(bx, b.z, b.n, { zf: 'a', nf: 'b', zWechsel: 1.0, nWechsel: gleichN ? undefined : 2.6, puls: true })
    zeichen(226, '=', 0.1)
    const rz = String(z)
    const rn = String(n)
    const kuerzen = r.kuerzen
    const rhw = halb(z, n)
    const rAus = kuerzen ? 5.0 : undefined
    const pfAus = kuerzen ? 4.4 : undefined
    // Platzhalter «?»
    t.push({ art: 'text', x: rx, y: ZY, text: '?', farbe: 'n', ein: 0.4, aus: 1.6, matt: true })
    t.push({ art: 'text', x: rx, y: NY, text: '?', farbe: 'n', ein: 0.4, aus: gleichN ? 2.2 : 3.2, matt: true })
    t.push({ art: 'linie', x: rx - rhw, x2: rx + rhw, y: LY, farbe: 'n', ein: 0.4, aus: rAus })
    t.push({ art: 'text', x: rx, y: ZY, text: rz, farbe: kuerzen ? 'a' : 'g', von: 'a', ein: 1.6, pop: true, aus: rAus, wechsel: kuerzen ? undefined : 4.1, puls: true })
    t.push({ art: 'text', x: rx, y: NY, text: rn, farbe: kuerzen ? 'b' : 'g', von: 'b', ein: gleichN ? 2.2 : 3.2, pop: true, aus: rAus, wechsel: kuerzen ? undefined : gleichN ? 2.6 : 4.1, puls: true })
    // Pfeile (oben für den Zähler, unten für den Nenner)
    const pf = (x: number, ziel: number, oben: boolean, ein: number, farbe: Farbe) =>
      t.push({ art: 'pfad', x: 0, y: 0, farbe, ein, aus: pfAus, marker: true, pfad: oben ? `M ${x} 52 C ${x} 2, ${ziel} 2, ${ziel} 48` : `M ${x} 152 C ${x} 200, ${ziel} 200, ${ziel} 156` })
    pf(ax, rx - 9, true, 1.0, 'a')
    pf(bx, rx + 9, true, 1.2, 'a')
    if (gleichN) {
      if (!kuerzen) t.push({ art: 'pille', x: rx, y: 184, text: 'Nenner bleibt', farbe: 'g', ein: 3.0 })
    } else {
      pf(ax, rx - 9, false, 2.6, 'b')
      pf(bx, rx + 9, false, 2.8, 'b')
    }
    if (kuerzen) {
      const kz = String(kuerzen.z)
      const kn = String(kuerzen.n)
      const ganz = kuerzen.n === 1
      t.push({ art: 'pille', x: rx, y: 184, text: 'kürzen', farbe: 'g', ein: 4.5 })
      if (ganz) {
        t.push({ art: 'text', x: rx, y: LY + 22, text: kz, farbe: 'g', ein: 5.0, pop: true, puls: true, wechsel: 5.0, von: 'n', gross: true })
      } else {
        const hw = halb(kuerzen.z, kuerzen.n)
        t.push({ art: 'text', x: rx, y: ZY, text: kz, farbe: 'g', ein: 5.0, pop: true, wechsel: 5.0, puls: true })
        t.push({ art: 'linie', x: rx - hw, x2: rx + hw, y: LY, farbe: 'n', ein: 5.0 })
        t.push({ art: 'text', x: rx, y: NY, text: kn, farbe: 'g', ein: 5.0, pop: true, wechsel: 5.0, puls: true })
      }
    }
    return t
  }
  return t
})

/** Schriftgrösse eines Textteils */
const schrift = (x: Teil) => (x.gross ? FS.value + 12 : x.klein ? 26 : x.gleich ? 36 : FS.value)

const TEMPO = 0.75

function bauStil(x: Teil): Record<string, string> {
  const s: Record<string, string> = {}
  const farbe = x.wechsel !== undefined && !ruhig.value ? (x.von ?? 'n') : x.farbe
  s['--c'] = `var(--rb-${farbe})`
  const anim: string[] = []
  if (!ruhig.value) {
    if (x.flug) {
      s['--dx'] = `${x.flug.dx}px`
      s['--dy'] = `${x.flug.dy}px`
      s['--bogen'] = `${x.flug.bogen}px`
      anim.push(`flug 0.75s cubic-bezier(0.45, 0, 0.25, 1) ${x.flug.zeit}s both`)
    } else if (x.art === 'kachel') anim.push(x.voll ? `pop 0.5s ease-out ${x.ein}s both` : `kachel 0.5s ease-out ${x.ein}s both`)
    else if (x.art === 'pfad') anim.push(`zeichnen 0.55s ease-out ${x.ein}s both`)
    else if (x.pop) anim.push(`pop 0.5s ease-out ${x.ein}s both`)
    else if (x.schieben) anim.push(`schieben 0.8s cubic-bezier(0.3, 0.7, 0.2, 1) ${x.schieben.zeit}s both`)
    else anim.push(`ein 0.4s ease-out ${x.ein}s both`)
    if (x.wechsel !== undefined) {
      s['--von'] = `var(--rb-${x.von ?? 'n'})`
      s['--zu'] = `var(--rb-${x.farbe})`
      anim.push(`${x.puls ? 'faerben-puls' : 'faerben'} 0.6s ease-in-out ${x.wechsel}s forwards`)
    }
    if (x.tausch) {
      s['--dx'] = `${x.tausch.dx}px`
      s['--dy'] = `${x.tausch.dy}px`
      anim.push(`tausch 1.0s ease-in-out ${x.tausch.zeit}s forwards`)
    }
    if (x.aus !== undefined) anim.push(`aus 0.4s ease-in ${x.aus}s forwards`)
  } else if (x.tausch) {
    s.transform = `translateY(${x.tausch.dy}px)`
  }
  /* Alles etwas straffer: weniger Leerlauf zwischen den Schritten */
  if (anim.length) s.animation = anim.join(', ').replace(/(\d+(?:\.\d+)?)s\b/g, (_, n: string) => `${(Number(n) * TEMPO).toFixed(2)}s`)
  return s
}

const pilleX = (x: Teil) => Math.min(x.x, W - 6 - breitePille(x.text) / 2)
const breitePille = (text?: string) => Math.max(60, (text ?? '').length * 10 + 34)

const sichtbarTeile = computed(() => {
  if (!ruhig.value) return teile.value
  const kuerz = !!props.rechnen.kuerzen && props.rechnen.szene === 'mal'
  return teile.value.filter((x) => {
    if (x.art === 'pfad' && !x.bleibt) return false
    if (x.aus !== undefined) return false
    if (x.art === 'pille' && !x.bleibt) return false
    if (x.matt || x.flug || (x.art === 'kachel' && !x.bleibt)) return false
    if (kuerz && x.art !== 'text' && x.art !== 'linie') return false
    return true
  })
})

/** Inhalt waagrecht mittig: Der Endzustand (ohne Teile, die wieder verschwinden) wird in die Bildmitte geschoben. */
const versatz = computed(() => {
  let von = Infinity
  let bis = -Infinity
  for (const x of sichtbarTeile.value) {
    if (x.aus !== undefined || x.flug || x.matt) continue
    let a = x.x
    let b = x.x
    if (x.art === 'text') {
      const w = ((x.text ?? '').length * schrift(x) * 0.6) / 2
      a = x.x - w
      b = x.x + w
    } else if (x.art === 'linie') b = x.x2 ?? x.x
    else if (x.art === 'kachel') b = x.x + (x.kw ?? 0)
    else if (x.art === 'pille') {
      a = pilleX(x) - breitePille(x.text) / 2
      b = pilleX(x) + breitePille(x.text) / 2
    } else if (x.art === 'pfad' && x.pfad) {
      const zahlen = [...x.pfad.matchAll(/[ML]\s*(-?[\d.]+)/g)].map((m) => Number(m[1]))
      if (zahlen.length) {
        a = Math.min(...zahlen)
        b = Math.max(...zahlen)
      }
    }
    von = Math.min(von, a)
    bis = Math.max(bis, b)
  }
  if (!Number.isFinite(von)) return 0
  const v = W / 2 - (von + bis) / 2
  return Math.abs(v) < 6 ? 0 : Math.max(-90, Math.min(90, v))
})

const beschreibung = computed(() => {
  const r = props.rechnen
  const f = (q: { z: number; n: number }) => `${q.z} durch ${q.n}`
  if (r.szene === 'umrechnen' && r.b) return `${r.ganz} Ganze sind ${r.b.z} durch ${r.b.n}.`
  if (r.szene === 'gruppen' && r.a) return `${r.a.z} durch ${r.a.n} ergibt ${Math.floor(r.a.z / r.a.n)} Ganze und Rest ${r.a.z % r.a.n}.`
  if (r.szene === 'gemischt' && r.a) return `${r.a.z} durch ${r.a.n} ist ${Math.floor(r.a.z / r.a.n)} Ganze und ${r.a.z % r.a.n} durch ${r.a.n}.`
  if (r.szene === 'prozent' && r.a) return `${r.a.z} von 100 Punkten leuchten. Das sind ${r.a.z} Prozent.`
  if (r.szene === 'umwandeln') return 'Beide gemischten Zahlen werden zu unechten Brüchen.'
  if (r.szene === 'ausdruck') return 'Eine Rechnung mit drei Brüchen. Ein Teil leuchtet auf: Er kommt zuerst.'
  if (r.szene === 'woerter') return 'Schlüsselwörter und ihre Rechenzeichen.'
  if (r.szene === 'fehlt') return 'Eine Gleichung mit einem fehlenden Bruch.'
  if (r.szene === 'wort') return `Das Wort «${r.wort}» heisst: ${r.zeichen}.`
  if (r.szene === 'ganze') return `${r.ganz} ist dasselbe wie ${r.ganz} durch 1.`
  if (r.szene === 'kehr') return r.a && r.b ? `${f(r.a)} geteilt durch ${f(r.b)}. Beim Kehrbruch tauschen Zähler und Nenner den Platz, aus geteilt wird mal.` : r.b ? `Der Kehrbruch von ${f(r.b)} tauscht Zähler und Nenner.` : ''
  if (r.a && r.b) return `${f(r.a)} mal ${f(r.b)}: Oben mal oben, unten mal unten.`
  return ''
})
</script>

<template>
  <div class="rb" :class="{ 'rb--ruhig': ruhig }" role="img" :aria-label="beschreibung">
    <svg class="rb__svg" :viewBox="`0 0 ${W} ${H}`" aria-hidden="true">
      <defs>
        <marker id="rb-pfeil-a" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="rb__kopf rb__kopf--a" /></marker>
        <marker id="rb-pfeil-b" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="rb__kopf rb__kopf--b" /></marker>
        <marker id="rb-pfeil-g" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="rb__kopf rb__kopf--g" /></marker>
      </defs>
      <g :transform="`translate(${versatz} 0)`">
      <template v-for="(x, i) in sichtbarTeile" :key="i">
        <circle v-if="x.art === 'text' && x.text === '·'" class="rb__zahl" :cx="x.x" :cy="x.y - schrift(x) * 0.33" :r="schrift(x) * 0.13" :style="bauStil(x)" />
        <text v-else-if="x.art === 'text'" class="rb__zahl" :class="{ 'rb__zahl--gross': x.gross, 'rb__zahl--matt': x.matt }" :x="x.x" :y="x.y" text-anchor="middle" :font-size="x.gross ? FS + 12 : x.klein ? 26 : x.gleich ? 36 : FS" :style="bauStil(x)">{{ x.text }}</text>
        <rect v-else-if="x.art === 'kachel'" class="rb__kachel" :class="{ 'rb__kachel--voll': x.voll }" :x="x.x" :y="x.y" :width="x.kw" :height="x.kh" rx="12" :style="bauStil(x)" />
        <line v-else-if="x.art === 'linie'" class="rb__linie" :x1="x.x" :x2="x.x2" :y1="x.y" :y2="x.y" :style="bauStil(x)" />
        <path v-else-if="x.art === 'pfad'" class="rb__pfad" :class="`rb__pfad--${x.farbe}`" :d="x.pfad" pathLength="1" :marker-end="`url(#rb-pfeil-${x.farbe})`" :marker-start="x.doppelt ? `url(#rb-pfeil-${x.farbe})` : undefined" :style="bauStil(x)" />
        <g v-else class="rb__pille" :style="bauStil(x)">
          <rect :x="x.x - 62" :y="x.y - 17" width="124" height="30" rx="15" />
          <text :x="x.x" :y="x.y + 5" text-anchor="middle">{{ x.text }}</text>
        </g>
      </template>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.rb {
  --rb-n: var(--aufg-frage-text);
  --rb-a: var(--aufg-teil-a);
  --rb-b: var(--aufg-teil-b);
  --rb-g: var(--aufg-gold-text);
  display: flex;
  justify-content: center;
  width: 340px;
  max-width: 100%;
  padding: 12px 10px 8px;
  border-radius: var(--radius-gross);
  background: var(--aufg-teil-flaeche-erk);
}
.rb__svg { width: 100%; height: auto; overflow: visible; }
.rb__zahl { fill: var(--c); font-weight: 800; transform-box: fill-box; transform-origin: center; }
.rb__zahl--matt { opacity: 0.45; }
.rb__kachel { fill: var(--c); opacity: 0.2; transform-box: fill-box; transform-origin: center; }
.rb__kachel--voll { opacity: 1; }
.rb__linie { stroke: var(--c); stroke-width: 4; stroke-linecap: round; transform-box: fill-box; transform-origin: center; }
.rb__pfad { fill: none; stroke-width: 4; stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: 0; opacity: 0.95; }
.rb__pfad--a { stroke: var(--rb-a); }
.rb__pfad--b { stroke: var(--rb-b); }
.rb__pfad--g { stroke: var(--rb-g); }
.rb__kopf--a { fill: var(--rb-a); }
.rb__kopf--b { fill: var(--rb-b); }
.rb__kopf--g { fill: var(--rb-g); }
.rb__pille rect { fill: var(--aufg-gold-hinter); stroke: var(--aufg-gold-rand); stroke-width: 1.5; }
.rb__pille text { fill: var(--aufg-gold-text); font-size: 18px; font-weight: 800; }
.rb__pille { transform-box: fill-box; transform-origin: center; }
</style>

<style>
@keyframes ein { from { opacity: 0; } }
@keyframes aus { to { opacity: 0; } }
@keyframes pop { from { opacity: 0; } to { opacity: 1; } }
@keyframes kachel { from { opacity: 0; transform: scale(0.92); } to { opacity: 0.2; transform: scale(1); } }
@keyframes flug { 0% { opacity: 0; transform: translate(0, 0); } 8% { opacity: 1; } 80% { opacity: 1; transform: translate(var(--dx), var(--dy)); } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)); } }
@keyframes zeichnen { from { stroke-dashoffset: 1; opacity: 0; } 10% { opacity: 0.95; } to { stroke-dashoffset: 0; } }
@keyframes faerben { from { fill: var(--von); } to { fill: var(--zu); } }
@keyframes faerben-puls { 0% { fill: var(--von); } 100% { fill: var(--zu); } }
@keyframes tausch { 0% { transform: translate(0, 0); } 50% { transform: translate(var(--dx), calc(var(--dy) * 0.5)); } 100% { transform: translate(0, var(--dy)); } }
@keyframes schieben { from { opacity: 0; transform: translateX(-170px); } 15% { opacity: 1; } to { transform: translateX(0); } }
</style>
