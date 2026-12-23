/*
  Figuren aus Kästchen zu «Flächen und Umfang»: ganze und halbe Kästchen auf einem Gitter, Umfang, Fläche und Rand.
  Auf der Kinderseite zeichnet FlaechenFigur.vue, für Antwortbilder, Live-Quiz und Wandtafel macht kaestchenSvg() ein fertiges Bild daraus.
  x nach rechts, y nach unten, ein Kästchen ist 1 lang.
*/
export type Z = [number, number]
/** Halbes Kästchen: «e» ist die Ecke, in der es liegt (0 oben links, 1 oben rechts, 2 unten rechts, 3 unten links) */
export interface Halb { x: number; y: number; e: 0 | 1 | 2 | 3 }
export interface FFigur { ganz: Z[]; halb?: Halb[] }
export interface FTeppich { x: number; y: number; b: number; h: number }
/** Ein gerades Stück des Rands */
export interface FSeite { a: Z; b: Z; n: number }

const NEBEN: Z[] = [[1, 0], [-1, 0], [0, 1], [0, -1]]
const k = (x: number, y: number) => `${x},${y}`
export const rechteck = (b: number, h: number, ohne: (x: number, y: number) => boolean = () => false): Z[] =>
  Array.from({ length: b * h }, (_, i): Z => [i % b, Math.floor(i / b)]).filter(([x, y]) => !ohne(x, y))

export const flaeche = (f: FFigur) => f.ganz.length + (f.halb?.length ?? 0) / 2
/** Umfang einer Figur aus ganzen Kästchen */
export function umfang(l: Z[]): number {
  const da = new Set(l.map(([x, y]) => k(x, y)))
  return l.reduce((s, [x, y]) => s + NEBEN.filter(([a, b]) => !da.has(k(x + a, y + b))).length, 0)
}
/** So viele Seiten berühren sich */
export const beruehrungen = (l: Z[]) => (4 * l.length - umfang(l)) / 2
const alleZellen = (f: FFigur): Z[] => [...f.ganz, ...(f.halb ?? []).map((q): Z => [q.x, q.y])]
export function masse(f: FFigur): { x: number; y: number; b: number; h: number } {
  const l = alleZellen(f), xs = l.map((p) => p[0]), ys = l.map((p) => p[1]), x = Math.min(...xs), y = Math.min(...ys)
  return { x, y, b: Math.max(...xs) - x + 1, h: Math.max(...ys) - y + 1 }
}
/** Hängen alle Kästchen über ganze Seiten zusammen? */
export function verbunden(l: Z[], schraeg = false): boolean {
  if (!l.length) return false
  const offen = new Set(l.map(([x, y]) => k(x, y))), stapel = [l[0]]
  offen.delete(k(...l[0]))
  const nachbarn: Z[] = schraeg ? [...NEBEN, [1, 1], [1, -1], [-1, 1], [-1, -1]] : NEBEN
  while (stapel.length) { const [x, y] = stapel.pop()!; for (const [a, b] of nachbarn) if (offen.delete(k(x + a, y + b))) stapel.push([x + a, y + b]) }
  return !offen.size
}
export function hatLoch(l: Z[]): boolean {
  const { x, y, b, h } = masse({ ganz: l }), da = new Set(l.map((p) => k(...p)))
  /* Ist alles Leere (mit einem Rand darum herum) verbunden, gibt es kein Loch */
  const leer = rechteck(b + 2, h + 2).map(([p, q]): Z => [p + x - 1, q + y - 1]).filter((p) => !da.has(k(...p)))
  return !verbunden(leer, true)
}
/** Die geraden Stücke des Rands, im Uhrzeigersinn, Beginn oben links */
export function seiten(l: Z[]): FSeite[] {
  const da = new Set(l.map((p) => k(...p))), von = new Map<string, Z>()
  for (const [x, y] of l) {
    if (!da.has(k(x, y - 1))) von.set(k(x, y), [x + 1, y])
    if (!da.has(k(x + 1, y))) von.set(k(x + 1, y), [x + 1, y + 1])
    if (!da.has(k(x, y + 1))) von.set(k(x + 1, y + 1), [x, y + 1])
    if (!da.has(k(x - 1, y))) von.set(k(x, y + 1), [x, y])
  }
  const start = [...l].sort((p, q) => p[1] - q[1] || p[0] - q[0])[0], r: FSeite[] = []
  let p: Z = start
  do {
    const n = von.get(k(...p))!, s = r[r.length - 1]
    if (s && Math.sign(s.b[0] - s.a[0]) === n[0] - p[0] && Math.sign(s.b[1] - s.a[1]) === n[1] - p[1]) { s.b = n; s.n++ } else r.push({ a: p, b: n, n: 1 })
    p = n
  } while (k(...p) !== k(...start) && r.length < 200)
  return r
}
/** Nummern der Seiten, die an einer Ecke nach innen liegen (Ecke der L-Figur, Einschnitt der U-Figur) */
export function innen(s: FSeite[]): number[] {
  const r = new Set<number>()
  s.forEach((x, i) => {
    const j = (i + 1) % s.length, y = s[j]
    if ((x.b[0] - x.a[0]) * (y.b[1] - y.a[1]) - (x.b[1] - x.a[1]) * (y.b[0] - y.a[0]) < 0) { r.add(i); r.add(j) }
  })
  return [...r].sort((a, b) => a - b)
}
/** Alle einzelnen Kästchenseiten am Rand */
export const randStuecke = (l: Z[]): [Z, Z][] => {
  const da = new Set(l.map((p) => k(...p)))
  return l.flatMap(([x, y]): [Z, Z][] => ([[[x, y], [x + 1, y], 0, -1], [[x + 1, y], [x + 1, y + 1], 1, 0], [[x + 1, y + 1], [x, y + 1], 0, 1], [[x, y + 1], [x, y], -1, 0]] as [Z, Z, number, number][]).filter(([, , a, b]) => !da.has(k(x + a, y + b))).map(([p, q]): [Z, Z] => [p, q]))
}
/** Gleiche Figur, egal wie gedreht oder gespiegelt */
export function formSchluessel(f: FFigur): string {
  const punkte = [...f.ganz.map(([x, y]) => [x * 4 + 2, y * 4 + 2, 0]), ...(f.halb ?? []).map((q) => [q.x * 4 + (q.e === 1 || q.e === 2 ? 3 : 1), q.y * 4 + (q.e >= 2 ? 3 : 1), 1])]
  const lagen = [0, 1, 2, 3, 4, 5, 6, 7].map((d) => {
    const l = punkte.map(([x, y, a]) => { if (d & 1) x = -x; if (d & 2) y = -y; return d & 4 ? [y, x, a] : [x, y, a] })
    const x0 = Math.floor((Math.min(...l.map((p) => p[0])) + 400) / 4) * 4 - 400, y0 = Math.floor((Math.min(...l.map((p) => p[1])) + 400) / 4) * 4 - 400
    return l.map(([x, y, a]) => `${x - x0}.${y - y0}.${a}`).sort().join()
  })
  return lagen.sort()[0]
}
const ECKEN: Record<Halb['e'], Z[]> = { 0: [[0, 0], [1, 0], [0, 1]], 1: [[0, 0], [1, 0], [1, 1]], 2: [[1, 0], [1, 1], [0, 1]], 3: [[0, 0], [1, 1], [0, 1]] }
/** Die drei Ecken eines halben Kästchens */
export const halbEcken = (q: Halb): Z[] => ECKEN[q.e].map(([a, b]): Z => [q.x + a, q.y + b])

/* ---------- Text und Liste: So merkt sich das Spiel gefärbte Kästchen («2,1;3,1;0,2h») ---------- */
export const alsText = (f: FFigur) => [...f.ganz.map((p) => k(...p)), ...(f.halb ?? []).map((q) => `${q.x},${q.y}h`)].join(';')
export function ausText(t: string | undefined): FFigur {
  const l = (t ?? '').split(';').map((x) => /^(\d+),(\d+)(h?)$/.exec(x)).filter((m) => !!m)
  return { ganz: l.filter((m) => !m[3]).map((m): Z => [Number(m[1]), Number(m[2])]), halb: l.filter((m) => m[3]).map((m): Halb => ({ x: Number(m[1]), y: Number(m[2]), e: 3 })) }
}

/* ---------- Fertiges Bild ---------- */
const M = 30
/** Dunkler Grund, damit die Kästchen auf farbigen Antwort-Knöpfen und auf Weiss gut zu sehen sind */
export function kaestchenSvg(f: FFigur, x: { b?: number; h?: number; teppich?: FTeppich } = {}): string {
  const m = masse(f), b = Math.max(x.b ?? 0, m.b), h = Math.max(x.h ?? 0, m.h), dx = (b - m.b) / 2 - m.x + 0.4, dy = (h - m.h) / 2 - m.y + 0.4
  const o = (v: number) => Math.round(v * M * 10) / 10, w = o(b + 0.8), t = o(h + 0.8)
  const r = f.ganz.map(([p, q]) => `<rect x="${o(p + dx)}" y="${o(q + dy)}" width="${M}" height="${M}" fill="#4fb3ff" stroke="#1c2946" stroke-width="2"/>`)
  const d = (f.halb ?? []).map((q) => `<polygon points="${halbEcken(q).map(([p, s]) => `${o(p + dx)},${o(s + dy)}`).join(' ')}" fill="#4fb3ff" stroke="#1c2946" stroke-width="2"/>`)
  const c = x.teppich ? `<rect x="${o(x.teppich.x + dx)}" y="${o(x.teppich.y + dy)}" width="${o(x.teppich.b)}" height="${o(x.teppich.h)}" rx="4" fill="#ff7fb0" stroke="#1c2946" stroke-width="2"/>` : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${t}" width="${w * 2}" height="${t * 2}"><rect x="0" y="0" width="${w}" height="${t}" rx="10" fill="#1c2946"/>${r.join('')}${d.join('')}${c}</svg>`
}
