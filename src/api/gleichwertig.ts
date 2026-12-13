/* Daten zum Lernziel tv-4-1 («Gleichwertige Terme erkennen und falsche Behauptungen widerlegen»). */
import { termWert } from './zaehlweise'

/** Paare, die immer gleich sind (gleichwertig) */
export const GLEICHWERTIG: [string, string][] = [
  ['2n+3', '3+2n'], ['3n+1', '1+3n'], ['2n+2n', '4n'], ['n+n+3', '2n+3'], ['3n+2n', '5n'],
  ['4n+1+2', '4n+3'], ['2n+n+1', '3n+1'], ['5+n+n', '2n+5'], ['n+4+2n', '3n+4'], ['6+3n', '3n+6'],
]

/** Paare an+b und cn+d, die nur bei einem n gleich sind: [a, b, c, d]. Das n steht in «stelle». */
export const UNGLEICH: [number, number, number, number][] = [
  [2, 3, 3, 2], [3, 1, 1, 5], [2, 4, 4, 0], [3, 1, 1, 7], [2, 6, 4, 0], [3, 2, 2, 5], [2, 1, 1, 4],
  [4, 2, 2, 6], [5, 0, 2, 9], [3, 1, 2, 5], [1, 8, 3, 0], [4, 1, 1, 10], [3, 3, 1, 7], [5, 2, 2, 8], [3, 4, 1, 8], [4, 3, 1, 9],
]

export const lin = (a: number, b: number) => `${a === 1 ? '' : a}n${b > 0 ? `+${b}` : ''}`
/** Stelle, an der an+b und cn+d gleich sind */
export const stelle = (p: [number, number, number, number]) => (p[3] - p[1]) / (p[0] - p[2])

export const wertLinks = (p: [number, number, number, number], n: number) => p[0] * n + p[1]
export const wertRechts = (p: [number, number, number, number], n: number) => p[2] * n + p[3]

/** Tabelle für Aufgaben als SVG: n | linker Term | rechter Term. Gleiche Zeilen grün, verschiedene rot. */
export function gleichTabelleSvg(l: string, r: string, ns: number[]): string {
  const zeile = (n: number, i: number) => {
    const a = termWert(l, n), b = termWert(r, n)
    const gleich = a === b
    const y = 34 + i * 30
    return `<rect x="6" y="${y}" width="268" height="28" rx="6" fill="${gleich ? '#d6f5df' : '#ffe0e0'}"/>`
      + `<text x="40" y="${y + 20}" font-size="17" font-weight="700" text-anchor="middle" fill="#2b3550" font-family="sans-serif">${n}</text>`
      + `<text x="125" y="${y + 20}" font-size="17" font-weight="700" text-anchor="middle" fill="#2b3550" font-family="sans-serif">${a}</text>`
      + `<text x="220" y="${y + 20}" font-size="17" font-weight="700" text-anchor="middle" fill="#2b3550" font-family="sans-serif">${b}</text>`
  }
  const kopf = (x: number, t: string) => `<text x="${x}" y="22" font-size="15" font-weight="700" text-anchor="middle" fill="#5a6680" font-family="sans-serif">${t}</text>`
  const H = 40 + ns.length * 30
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 ${H}" width="280" height="${H}">${kopf(40, 'n')}${kopf(125, l)}${kopf(220, r)}${ns.map(zeile).join('')}</svg>`
}

/* ───────── Lernziel tv-4-2: Gleichartige Bausteine zusammenfassen ───────── */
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

/** Typische falsche Ergebnisse beim Zusammenfassen von an+b+cn (b = Summe aller einzelnen Zahlen) */
export function zusammenFalsch(a: number, b: number, c: number): { text: string; feedback: string }[] {
  const s = a + c
  return [
    { text: `${a + b + c}n`, feedback: 'Eine Zahl ohne n kann man nicht zu den n dazuzählen.' },
    { text: `${s}n`, feedback: 'Hier fehlt die Zahl ohne n.' },
    { text: `${b === 1 ? '' : b}n+${s}`, feedback: 'Die Zahl vor dem n und die einzelne Zahl sind vertauscht.' },
  ]
}
