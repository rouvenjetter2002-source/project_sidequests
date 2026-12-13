/* Bausteine für Lernziel tv-6-3: Gemeinsame Faktoren aus einem Term herausziehen.
   Ein Term An±B hat den gemeinsamen Faktor g, wenn A = g·a und B = g·b ist (a und b ohne gemeinsamen Teiler). Die Tests rechnen alles aus dem Text nach. */
import { L5, lin5, waehle5 } from './klammer'

export { L5, lin5, waehle5 }
export interface Bild { svg: string; alt: string }
export const ggt = (a: number, b: number): number => (b === 0 ? a : ggt(b, a % b))
export interface FPar { g: number; a: number; b: number }
/** Alle (g, a, b) mit g von 2 bis 9, a und b von 1 bis 6 ohne gemeinsamen Teiler und höchstens zweistelligen Zahlen im Term */
export function faktorParameter(minAB = 1): FPar[] {
  const l: FPar[] = []
  for (let g = 2; g <= 9; g++) for (let a = minAB; a <= 6; a++) for (let b = minAB; b <= 6; b++) if (ggt(a, b) === 1 && g * a <= 45 && g * b <= 45) l.push({ g, a, b })
  return l
}
/** Kleinster Primteiler von g (nur wenn g nicht selbst eine Primzahl ist), sonst g+1: eine verlockende falsche Antwort */
export const falscherTeiler = (g: number): number => {
  for (let d = 2; d * d <= g; d++) if (g % d === 0) return d
  return g + 1
}
const FARBE_L = '#4fd6e6'
const FARBE_Z = '#ffbd5a'
/** Zwei Flächen nebeneinander: der gemeinsame Faktor steckt in beiden, ist aber nicht angeschrieben */
export function flaechenBild(A: string, B: string): Bild {
  const t = (x: number, s: string) => `<text x="${x}" y="82" font-size="30" font-weight="800" text-anchor="middle" fill="#1f2a44" font-family="sans-serif">${s}</text>`
  return {
    alt: `Zwei Flächen: ${A} und ${B}.`,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 130" width="300" height="130"><rect x="20" y="20" width="170" height="90" fill="${FARBE_L}" fill-opacity="0.9" stroke="#5a6680" stroke-width="2.5"/><rect x="190" y="20" width="90" height="90" fill="${FARBE_Z}" fill-opacity="0.9" stroke="#5a6680" stroke-width="2.5"/>${t(105, A)}${t(235, B)}</svg>`,
  }
}
