/* Bausteine für Lernziel tv-6-2: Binomische Formeln mit Flächen erklären und beim Rechnen nutzen.
   (L+b)² = L²+2bL+b², (L−b)² = L²−2bL+b², (L+b)(L−b) = L²−b². Die Tests rechnen alles aus dem Text nach. */
import { L5, waehle5 } from './klammer'

export { L5, waehle5 }
export interface Bild { svg: string; alt: string }
/** Term L²+pL+q, zum Beispiel «n²+6n+9», «a²−6a+9» oder «x²−49» */
export function poly(L: string, p: number, q: number): string {
  const mitte = p === 0 ? '' : p > 0 ? `+${p === 1 ? '' : p}${L}` : `−${p === -1 ? '' : -p}${L}`
  const ende = q === 0 ? '' : q > 0 ? `+${q}` : `−${-q}`
  return `${L}²${mitte}${ende}`
}
/** Entwickelte Form von (L+b)², (L−b)² oder (L+b)(L−b) */
export const plusQuadrat = (L: string, b: number) => poly(L, 2 * b, b * b)
export const minusQuadrat = (L: string, b: number) => poly(L, -2 * b, b * b)
export const dritte = (L: string, b: number) => poly(L, 0, -b * b)

const BLAU = '#4fd6e6'
const ORANGE = '#ffbd5a'
const ROSA = '#c9a5ff'
/** Quadrat mit der Seite L+b, in vier Teile geteilt (Seite L ist nicht massstabsgetreu) */
export function teileBild(L: string, b: number): Bild {
  const nW = 100
  const bW = Math.min(100, 12 * b)
  const x0 = 40
  const y0 = 24
  const t = (x: number, y: number, s: string, f = 22) => `<text x="${x}" y="${y}" font-size="${f}" font-weight="800" text-anchor="middle" fill="#1f2a44" font-family="sans-serif">${s}</text>`
  const r = (x: number, y: number, w: number, h: number, f: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" fill-opacity="0.9" stroke="#5a6680" stroke-width="2.5"/>`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 ${y0 + nW + bW + 14}" width="280" height="${y0 + nW + bW + 14}">${r(x0, y0, nW, nW, BLAU)}${r(x0 + nW, y0, bW, nW, ORANGE)}${r(x0, y0 + nW, nW, bW, ORANGE)}${r(x0 + nW, y0 + nW, bW, bW, ROSA)}${t(x0 + nW / 2, y0 - 8, L)}${t(x0 + nW + bW / 2, y0 - 8, String(b))}${t(x0 - 16, y0 + nW / 2 + 8, L)}${t(x0 - 16, y0 + nW + bW / 2 + 8, String(b))}${t(x0 + nW / 2, y0 + nW / 2 + 8, `${L}²`, 26)}</svg>`
  return { alt: `Quadrat mit der Seite ${L}+${b}. Es besteht aus einem grossen Quadrat mit der Seite ${L}, zwei Rechtecken und einem kleinen Quadrat mit der Seite ${b}.`, svg }
}
