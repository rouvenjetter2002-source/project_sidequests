/* Klammer mal Klammer: Ein Rechteck ist L+p lang und L+q breit. Zwei Linien teilen es in vier Felder: L², pL, qL und p⋅q.
   Bei einem Minus (p oder q kleiner als 0) werden die Felder dieses Teils abgezogen. Gebraucht von den Übungsaufgaben, ihren Erklärungen und der Lektion «Klammern und binomische Formeln». */
import { poly, type Bild } from './binom'

export interface FelderBild {
  art: 'felder'
  L: string
  /** Seite kL+p statt L+p, zum Beispiel 2n+3. Nur bei Quadraten */
  k?: number
  p: number
  q: number
  /** Zahl für L: Das Bild wird damit massstäblich gezeichnet und zeigt Zahlen am Rand */
  n?: number
  /** Text in den Feldern: L mal L, p mal L, L mal q, p mal q. «?» = gesucht, leer = noch nichts */
  felder?: [string, string, string, string]
  /** Diese Felder leuchten, die anderen treten zurück */
  hell?: number[]
  /** Diese Seitenlänge ist gesucht */
  ohneZahl?: 'p' | 'q'
  /** Seiten, die (noch) nicht angeschrieben sind, zeigen ein «?» */
  ohneSeiten?: boolean
  term?: string
  wert?: string
}
const zeichen = (x: number) => (x < 0 ? `−${-x}` : `+${x}`)
/** «n+3», «n−2» */
export const seite = (L: string, x: number) => `${L}${zeichen(x)}`
/** «(n+3)(n−2)» */
export const malText = (L: string, p: number, q: number) => `(${seite(L, p)})(${seite(L, q)})`
/** «n²+5n+6» */
export const flaechenTerm = (L: string, p: number, q: number) => poly(L, p + q, p * q)
/** Ein Teil mit seinem Zeichen: «3n», «−2n», «n», «−6» */
export const stueck = (k: number, L = '') => (L && Math.abs(k) === 1 ? `${k < 0 ? '−' : ''}${L}` : `${String(k).replace('-', '−')}${L}`)
/** Die vier Felder als Text */
export const vierTeile = (L: string, p: number, q: number): [string, string, string, string] => [`${L}²`, stueck(p, L), stueck(q, L), stueck(p * q)]
/** «n²+3n+2n+6» */
export const langeSumme = (L: string, p: number, q: number) => vierTeile(L, p, q).map((t, i) => (i === 0 || t.startsWith('−') ? t : `+${t}`)).join('')

const FARBEN = ['#4fd6e6', '#ffbd5a', '#ffbd5a', '#c9a5ff']
/** Das Rechteck als Bild einer Übungsaufgabe. frage: In diesem Feld steht ein Fragezeichen */
export function felderSvg(L: string, p: number, q: number, frage?: number): Bild {
  const g = 104, x0 = 46, y0 = 30, b = 36 + 8 * p, h = 36 + 8 * q
  const t = (x: number, y: number, s: string, f = 24) => `<text x="${x}" y="${y}" font-size="${f}" font-weight="800" text-anchor="middle" fill="#1f2a44" font-family="sans-serif">${s}</text>`
  const r = (x: number, y: number, w: number, hoch: number, f: string) => `<rect x="${x}" y="${y}" width="${w}" height="${hoch}" fill="${f}" fill-opacity="0.9" stroke="#5a6680" stroke-width="2.5"/>`
  const orte = [[x0, y0, g, g], [x0 + g, y0, b, g], [x0, y0 + g, g, h], [x0 + g, y0 + g, b, h]]
  const f = frage === undefined ? null : orte[frage]
  const breite = x0 + g + b + 14, hoehe = y0 + g + h + 10
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${breite} ${hoehe}" width="${breite}" height="${hoehe}">${orte.map(([x, y, w, hoch], i) => r(x, y, w, hoch, FARBEN[i])).join('')}${t(x0 + g / 2, y0 - 9, L)}${t(x0 + g + b / 2, y0 - 9, String(p))}${t(x0 - 18, y0 + g / 2 + 8, L)}${t(x0 - 18, y0 + g + h / 2 + 8, String(q))}${f ? t(f[0] + f[2] / 2, f[1] + f[3] / 2 + 10, '?', 30) : ''}</svg>`
  return { svg, alt: `Rechteck, ${L}+${p} lang und ${L}+${q} breit. Zwei Linien teilen es in vier Felder.${frage === undefined ? '' : ` Das Fragezeichen steht im Feld, das ${frage % 2 ? p : L} lang und ${frage > 1 ? q : L} breit ist.`}` }
}
