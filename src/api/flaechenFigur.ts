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

/* ---------- Umriss mit beschrifteten Seiten ---------- */
/** Ecken im Uhrzeigersinn. «lab»: Schrift an der Seite, die bei dieser Ecke beginnt */
export interface FSkizze { ecken: Z[]; lab: [number, string][]; /** Bei dieser Ecke steht das Zeichen für den rechten Winkel */ recht?: number; /** Linien im Innern mit ihrer Länge, zum Beispiel die Diagonalen */ staebe?: { a: Z; b: Z; t: string }[] }
export const ecken = (l: Z[]): Z[] => seiten(l).map((s) => s.a)
/** Nummer der Seite, die ganz unten, links oder rechts liegt */
export function aussen(e: Z[], wo: 'unten' | 'links' | 'rechts'): number {
  const a = wo === 'unten' ? 1 : 0, w = (wo === 'links' ? Math.min : Math.max)(...e.map((p) => p[a]))
  return e.findIndex((p, i) => p[a] === w && e[(i + 1) % e.length][a] === w)
}
/** Mitte der Schrift neben einer Seite, immer ausserhalb der Figur. «k»: Pixel pro Einheit */
export function schriftOrt(e: Z[], i: number, k: number): Z {
  const a = e[i], b = e[(i + 1) % e.length], n = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / n, dy = (b[1] - a[1]) / n
  return [((a[0] + b[0]) / 2) * k + dy * 31, ((a[1] + b[1]) / 2) * k - dx * 17]
}

/* ---------- Schnitte: «h,y,von,bis» waagrecht, «v,x,von,bis» senkrecht, immer von Rand zu Rand ---------- */
const ausSchnitt = (t: string) => { const [r, ...z] = t.split(','); return { r: r as 'h' | 'v', p: Number(z[0]), von: Number(z[1]), bis: Number(z[2]) } }
export const schnitte = (t: string | undefined) => (t ?? '').split(';').filter(Boolean).map(ausSchnitt)
/** Der Schnitt auf der Linie p, der an der Stelle q durch die Figur geht */
export function schnittBei(l: Z[], r: 'h' | 'v', p: number, q: number): string | null {
  const da = new Set(l.map((z) => k(...z))), innen = (i: number) => (r === 'h' ? da.has(k(i, p - 1)) && da.has(k(i, p)) : da.has(k(p - 1, i)) && da.has(k(p, i)))
  let von = Math.floor(q), bis = von + 1
  if (!innen(von)) return null
  while (innen(von - 1)) von--
  while (innen(bis)) bis++
  return [r, p, von, bis].join()
}
/** Die Stücke, in die die Schnitte eine Figur teilen */
export function stuecke(l: Z[], t: string | undefined): Z[][] {
  const s = schnitte(t), zu = (r: 'h' | 'v', p: number, q: number) => s.some((x) => x.r === r && x.p === p && x.von <= q && q < x.bis)
  const offen = new Map(l.map((z) => [k(...z), z])), alle: Z[][] = []
  while (offen.size) {
    const [erster] = offen.values(), stapel = [erster], teil: Z[] = []
    offen.delete(k(...erster))
    while (stapel.length) {
      const [x, y] = stapel.pop()!
      teil.push([x, y])
      for (const [a, b] of NEBEN) {
        const n = offen.get(k(x + a, y + b))
        if (n && !(a ? zu('v', Math.max(x, x + a), y) : zu('h', Math.max(y, y + b), x))) { offen.delete(k(...n)); stapel.push(n) }
      }
    }
    alle.push(teil)
  }
  return alle
}
export const istRechteck = (l: Z[]) => { const m = masse({ ganz: l }); return m.b * m.h === l.length }

/* ---------- Dreiecke auf Gitterpunkten ---------- */
export const dreieck = (a: Z, b: Z, c: Z) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2
/** Der Punkt auf der Geraden ab, der p am nächsten liegt (Fusspunkt der Höhe) */
export function fusspunkt(p: Z, a: Z, b: Z): Z {
  const dx = b[0] - a[0], dy = b[1] - a[1], t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)
  return [a[0] + dx * t, a[1] + dy * t]
}
/** Zeichen für den rechten Winkel bei p, zwischen den Richtungen nach a und nach b («g»: Seitenlänge) */
export function rechterWinkel(p: Z, a: Z, b: Z, g: number): string {
  const r = (q: Z): Z => { const n = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [((q[0] - p[0]) / n) * g, ((q[1] - p[1]) / n) * g] }, u = r(a), v = r(b)
  return `M${p[0] + u[0]} ${p[1] + u[1]}L${p[0] + u[0] + v[0]} ${p[1] + u[1] + v[1]}L${p[0] + v[0]} ${p[1] + v[1]}`
}

/** Die drei Dreiecke zwischen dem Dreieck und dem Rechteck rundherum, wenn eine Ecke des Dreiecks in einer Ecke des Rechtecks liegt */
export function eckenRundherum(d: Z[]): { b: number; h: number; teile: Z[][] } | null {
  const xs = d.map((p) => p[0]), ys = d.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
  for (let i = 0; i < 3; i++) {
    const p = d[i], [q, r] = [d[(i + 1) % 3], d[(i + 2) % 3]]
    if ((p[0] !== x0 && p[0] !== x1) || (p[1] !== y0 && p[1] !== y1)) continue
    const gx = p[0] === x0 ? x1 : x0, gy = p[1] === y0 ? y1 : y0
    for (const [s, t] of [[q, r], [r, q]]) if (s[0] === gx && t[1] === gy) {
      const teile: Z[][] = [[p, [gx, p[1]], s], [s, [gx, gy], t], [t, [p[0], gy], p]]
      if (teile.every(([a, b, c]) => dreieck(a, b, c) > 0)) return { b: x1 - x0, h: y1 - y0, teile }
    }
  }
  return null
}

/* ---------- Vielecke und krumme Ränder ---------- */
/** Fläche eines Vielecks aus seinen Ecken */
export const vieleck = (e: Z[]) => Math.abs(e.reduce((n, p, i) => { const q = e[(i + 1) % e.length]; return n + p[0] * q[1] - p[1] * q[0] }, 0)) / 2
/** So viel vom Kästchen (x, y) liegt im Vieleck: 0 bis 1 */
export function anteil(rand: Z[], x: number, y: number): number {
  let l = rand
  for (const [i, grenze, s] of [[0, x, 1], [0, x + 1, -1], [1, y, 1], [1, y + 1, -1]] as const) {
    const neu: Z[] = []
    l.forEach((p, n) => {
      const q = l[(n + 1) % l.length], dp = (p[i] - grenze) * s, dq = (q[i] - grenze) * s
      if (dp >= 0) neu.push(p)
      if (dp >= 0 !== dq >= 0) { const t = dp / (dp - dq); neu.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]) }
    })
    l = neu
    if (!l.length) return 0
  }
  return vieleck(l)
}

/* ---------- Kreise ---------- */
/** Die Kinder rechnen mit 3.14 */
export const PI = 3.14
/** Räumt winzige Rechenfehler des Computers weg */
export const glatt = (x: number) => Math.round(x * 1e6) / 1e6
/** Bilder zum Kreis (KreisBild.vue). In einer Erklärung bewegt sich alles erst, wenn die Karte gelöst ist */
export type FKreis =
  /** Ein Rad mit Durchmesser d rollt von «von» bis «bis» (1: einmal ganz). Unter der Spur liegen Durchmesser («danach»: Sie kommen erst dann) */
  | { art: 'rad'; d: string; von: number; bis: number; stuecke: 'da' | 'danach' }
  /** Aus dem Radius wird der Durchmesser oder umgekehrt */
  | { art: 'radius'; von: 'Radius' | 'Durchmesser'; lab: string; dann: string }
  /** Ein Kreis aus n Stücken (0: noch ganz, mit Radius). Sie legen sich zu einem Streifen («da»: Sie liegen schon). r: Höhe, halb: Länge */
  | { art: 'streifen'; n: number; r: string; halb?: string; da?: boolean }
  /** Halbkreise mit Durchmesser d und Geraden der Länge l. Danach wird daraus «zu» */
  | { art: 'bogen'; form: FBogen; zu?: FBogen; d: string; l?: string }
  /** Zwei runde Pizzas im gleichen Massstab. «innen»: Die kleine ist der Belag der grossen und fällt danach heraus */
  | { art: 'pizzas'; r: number; R: number; lab: [string, string]; durch?: boolean; innen?: boolean }
export type FBogen = 'kurve' | 'ganz' | 'beet' | 'bahn'

/* ---------- Zusammenhänge zwischen Seiten, Umfang und Fläche ---------- */
/** Bilder zu Level 7 (ZusammenhangBild.vue). In einer Erklärung bewegt sich alles erst, wenn die Karte gelöst ist */
export type FZusammen =
  /** Gehege b mal h (Meter). «vor»: So sah es auf der Karte davor aus, daraus wächst es beim Öffnen. «platz»: grösste Breite und Höhe, die vorkommen. «mauer»: oben braucht es keinen Zaun. «zaeune»: Zäune im Innern.
      «tab»: Rechnungen, die schon dastehen, «neu»: kommt danach dazu */
  | { art: 'gehege'; b: number; h: number; vor?: Z; platz: Z; mauer?: boolean; zaeune?: number; tab?: string[]; neu?: string }
  /** Kleines und grosses Rechteck (Seiten f-mal so lang) auf dem gleichen Gitter */
  | { art: 'paar'; b: number; h: number; f: number }
  /** Kopien des Rechtecks b mal h: zuerst von[0] nebeneinander und von[1] untereinander, danach «bis». lab: Länge oben und links, vorher und nachher */
  | { art: 'wachsen'; b: number; h: number; von: Z; bis: Z; feld: Z; lab?: [string, string]; dann?: [string, string] }
  /** Gefärbtes Dreieck im Rechteck, zwei Dreiecke zu einem Punkt, der Rest neben vier Viertelkreisen oder neben einem Halbkreis.
      «zeigt»: Danach drehen sich gleich grosse Stücke in die Lücken, oder die Viertelkreise werden ein ganzer Kreis. «seitlich»: Die gefärbten Dreiecke liegen links und rechts */
  | { art: 'schatten'; form: 'dreieck' | 'punkt' | 'viertel' | 'halbkreis'; b: number; h: number; x?: number; y?: number; seitlich?: boolean; zeigt?: boolean; lab: [string, string] }
  /** Zwei Rechtecke (oder Dreiecke) im gleichen Massstab. «t»: steht darunter, beim hellen erst danach */
  | { art: 'zwei'; l: { b: number; h: number; t: string }[]; hell: number; dreieck?: boolean }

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
/** Umriss mit Längen als fertiges Bild */
export function skizzeSvg(s: FSkizze): string {
  const xs = s.ecken.map((p) => p[0]), ys = s.ecken.map((p) => p[1]), f = Math.min(30, 300 / Math.max(...xs), 200 / Math.max(...ys)), w = Math.max(...xs) * f + 130, h = Math.max(...ys) * f + 70
  const o = (v: number) => Math.round(v * 10) / 10
  const text = s.lab.map(([i, t]) => { const [x, y] = schriftOrt(s.ecken, i, f); return `<text x="${o(x + 65)}" y="${o(y + 41)}" fill="#ffffff" font-family="sans-serif" font-size="18" font-weight="700" text-anchor="middle">${t}</text>` }).join('')
  const staebe = (s.staebe ?? []).map(({ a, b, t }) => { const quer = a[1] === b[1], x = (n: number) => o(n * f + 65), y = (n: number) => o(n * f + 35); return `<path d="M${x(a[0])} ${y(a[1])}L${x(b[0])} ${y(b[1])}" stroke="#ff7ab8" stroke-width="4"/><text x="${quer ? x(b[0]) + 34 : x(a[0])}" y="${quer ? y(a[1]) + 6 : y(a[1]) - 10}" fill="#ffffff" font-family="sans-serif" font-size="18" font-weight="700" text-anchor="middle">${t}</text>` }).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${o(w)} ${o(h)}" width="${o(w * 1.5)}" height="${o(h * 1.5)}"><rect x="0" y="0" width="${o(w)}" height="${o(h)}" rx="10" fill="#1c2946"/><polygon points="${s.ecken.map(([x, y]) => `${o(x * f + 65)},${o(y * f + 35)}`).join(' ')}" fill="#2f6f9f" stroke="#ffb347" stroke-width="4" stroke-linejoin="round"/>${staebe}${text}</svg>`
}
/** Zwei Figuren nebeneinander, links vorher und rechts nachher */
export function vergleichSvg(a: Z[], b: Z[]): string {
  const m = masse({ ganz: [...a, ...b] }), f = Math.min(26, 150 / m.b), w = m.b * f, h = m.h * f
  const figur = (l: Z[], dx: number) => l.map(([x, y]) => `<rect x="${dx + (x - m.x) * f}" y="${40 + (y - m.y) * f}" width="${f}" height="${f}" fill="#4fb3ff" stroke="#1c2946" stroke-width="2"/>`).join('')
  const name = (t: string, x: number) => `<text x="${x}" y="28" fill="#ffffff" font-family="sans-serif" font-size="18" font-weight="700" text-anchor="middle">${t}</text>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${2 * w + 80} ${h + 60}" width="${3 * w + 120}" height="${1.5 * h + 90}"><rect x="0" y="0" width="${2 * w + 80}" height="${h + 60}" rx="10" fill="#1c2946"/>${name('vorher', 20 + w / 2)}${name('nachher', 60 + w * 1.5)}${figur(a, 20)}${figur(b, 60 + w)}</svg>`
}
