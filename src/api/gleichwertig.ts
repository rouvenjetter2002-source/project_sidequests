import { termWert } from './termWert'

/* Bausteine für Level 4: Terme der Form an+b in verschiedenen Schreibweisen (Lernziele tv-4-1 und tv-4-2).
   Alle Aufgaben entstehen aus diesen Funktionen. Die Tests rechnen jede Aufgabe aus den Termen neu nach. */

export const koef = (k: number) => (k === 1 ? '' : String(k))
const nT = (k: number) => `${koef(k)}n`
/** Der Term an+b als Text: lin(3, 4) = «3n+4», lin(1, 0) = «n» */
export const lin = (a: number, b: number) => `${nT(a)}${b > 0 ? `+${b}` : b < 0 ? `−${-b}` : ''}`

/** Gute Ausgangspaare (a, b) für an+b */
export const BASIS: [number, number][] = [
  [2, 3], [3, 1], [3, 4], [4, 2], [2, 5], [5, 3], [4, 1], [3, 2], [2, 7], [5, 1], [6, 2], [4, 5],
  [3, 6], [2, 4], [5, 4], [6, 5], [4, 3], [3, 8], [2, 6], [5, 2], [6, 1], [4, 7], [3, 5], [2, 9],
]

/** Gleichwertige Schreibweisen von an+b. Stufe 1: umgestellt. Stufe 2: aufgeteilt. Stufe 3: mit Minus. */
export function formen(a: number, b: number, s: 1 | 2 | 3): string[] {
  if (s === 1) return b > 0 ? [lin(a, b), `${b}+${nT(a)}`] : [lin(a, b)]
  if (s === 2) {
    const l: string[] = []
    if (a >= 2) l.push(`n+${nT(a - 1)}+${b}`, `${b}+n+${nT(a - 1)}`)
    if (a >= 3) l.push(`${nT(a - 1)}+n+${b}`)
    if (b >= 2) l.push(`${nT(a)}+1+${b - 1}`, `1+${nT(a)}+${b - 1}`)
    if (a >= 2 && b >= 2) l.push(`${nT(a - 1)}+${b - 1}+n+1`)
    return l.length ? l : formen(a, b, 1)
  }
  return [`${nT(a + 1)}−n+${b}`, `${nT(a + 2)}−2n+${b}`, `${nT(a)}+${b + 2}−2`, `${nT(a + 1)}+${b}−n`, `${b + 3}+${nT(a)}−3`, `${nT(a + 3)}−3n+${b}`]
}
export const formAus = (a: number, b: number, s: 1 | 2 | 3, i: number) => { const l = formen(a, b, s); return l[i % l.length] }

/** Zwei verschiedene Schreibweisen desselben Terms (immer gleich) */
export function gleichPaar(a: number, b: number, s: 1 | 2 | 3, i: number): [string, string] {
  if (s === 1) { const f = formen(a, b, 1); return [f[0], f[1]] }
  if (s === 2) return [i % 2 ? `${b}+${nT(a)}` : lin(a, b), formAus(a, b, 2, i)]
  return [formAus(a, b, 2, i), formAus(a, b, 3, i)]
}

/** Zweiter Term cn+d, der mit an+b genau bei n = t gleich ist (sonst nie) */
export function partner(a: number, b: number, t: number): [number, number] | null {
  for (const c of [a + 1, a - 1, a + 2, a - 2, a + 3]) {
    if (c < 1 || c === a) continue
    const d = b + (a - c) * t
    if (d >= 0 && d <= 20) return [c, d]
  }
  return null
}

/** Zwei Terme, die nur bei n = t gleich sind. Stufe 1 einfach, 2 mit Aufteilung, 3 mit Minus. */
export function stellenPaar(a: number, b: number, t: number, s: 1 | 2 | 3, i: number): [string, string, number, number] | null {
  const p = partner(a, b, t)
  if (!p) return null
  const [c, d] = p
  const links = s === 1 ? lin(a, b) : formAus(a, b, s, i)
  const rechts = s === 3 || d === 0 || c < 2 ? lin(c, d) : formAus(c, d, 2, i + 1)
  return i % 2 ? [rechts, links, c, d] : [links, rechts, c, d]
}

/** Tabelle für Aufgaben als SVG: n | linker Term | rechter Term. Gleiche Zeilen grün, verschiedene rot. */
export function gleichTabelleSvg(l: string, r: string, ns: number[]): string {
  const zeile = (n: number, i: number) => {
    const a = termWert(l, n), b = termWert(r, n)
    const y = 34 + i * 30
    const text = (x: number, t: string | number) => `<text x="${x}" y="${y + 20}" font-size="17" font-weight="700" text-anchor="middle" fill="#2b3550" font-family="sans-serif">${t}</text>`
    return `<rect x="6" y="${y}" width="268" height="28" rx="6" fill="${a === b ? '#d6f5df' : '#ffe0e0'}"/>${text(40, n)}${text(125, a)}${text(220, b)}`
  }
  const kopf = (x: number, t: string) => `<text x="${x}" y="22" font-size="15" font-weight="700" text-anchor="middle" fill="#5a6680" font-family="sans-serif">${t}</text>`
  const H = 40 + ns.length * 30
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 ${H}" width="280" height="${H}">${kopf(40, 'n')}${kopf(125, l)}${kopf(220, r)}${ns.map(zeile).join('')}</svg>`
}

/* ───────── Lernziel tv-4-2: Bausteine zusammenfassen ───────── */
export interface Teil { k: number; n: boolean }
export interface Zusammen { text: string; teile: Teil[]; a: number; b: number }

/** Baut einen Term aus Bausteinen (k mit Vorzeichen). Das erste Teil ist immer positiv. */
export function zusammen(teile: Teil[]): Zusammen {
  const text = teile.map((t, i) => {
    const betrag = Math.abs(t.k)
    const s = t.n ? nT(betrag) : String(betrag)
    return i === 0 ? s : `${t.k < 0 ? '−' : '+'}${s}`
  }).join('')
  const a = teile.filter((t) => t.n).reduce((x, t) => x + t.k, 0)
  const b = teile.filter((t) => !t.n).reduce((x, t) => x + t.k, 0)
  return { text, teile, a, b }
}
export const nB = (k: number): Teil => ({ k, n: true })
export const zB = (k: number): Teil => ({ k, n: false })

export interface Baustein { text: string; n: boolean }
/** Bausteine als farbige Kärtchen (Bausteine mit n blau, Zahlen orange) */
export function bausteineSvg(teile: Baustein[]): string {
  const breite = (t: string) => 22 + t.length * 14
  let x = 8
  const karten = teile.map((t, i) => {
    const w = breite(t.text)
    const k = `<rect x="${x}" y="8" width="${w}" height="44" rx="12" fill="${t.n ? '#4fd6e6' : '#ffbd5a'}" stroke="#5a6680" stroke-width="1.5"/><text x="${x + w / 2}" y="38" font-size="22" font-weight="800" text-anchor="middle" fill="#1f2a44" font-family="sans-serif">${t.text}</text>`
    x += w + (i < teile.length - 1 ? 22 : 0)
    return k + (i < teile.length - 1 ? `<text x="${x - 11}" y="38" font-size="22" font-weight="800" text-anchor="middle" fill="#5a6680" font-family="sans-serif">+</text>` : '')
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${x + 8} 60" width="${x + 8}" height="60">${karten.join('')}</svg>`
}
