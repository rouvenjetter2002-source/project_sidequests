/* Bausteine für Lernziel tv-7-3: Folgen mit n² oder n³ untersuchen und Terme dazu finden. */
import { waehle5 } from './klammer'
import type { Bild } from './beweis'

export { waehle5 }
export type { Bild }
/** Koeffizienten von n³, n², n, 1 */
export type Koef = [number, number, number, number]
export const wertK = (c: Koef, n: number) => c[0] * n ** 3 + c[1] * n ** 2 + c[2] * n + c[3]
/** Term als Text: [1,0,-1,0] mit L → «n³−n» */
export function polyT(c: Koef, L: string): string {
  const pot = [`${L}³`, `${L}²`, L, '']
  let s = ''
  c.forEach((k, i) => {
    if (k === 0) return
    const a = Math.abs(k)
    const teil = i === 3 ? String(a) : (a === 1 ? '' : String(a)) + pot[i]
    s += (k < 0 ? '−' : s === '' ? '' : '+') + teil
  })
  return s === '' ? '0' : s
}
export const folgeWerte = (c: Koef, n = 4) => Array.from({ length: n }, (_, i) => wertK(c, i + 1))

const FARBE = ['#4fd6e6', '#7be0a8', '#ffbd5a']
const RAND = '#5a6680'
/** Die ersten drei Würfel einer Folge mit ihren Namen, alle Kleinwürfel gleich gross */
export function wuerfelReihe(): Bild {
  const s = 34
  let x = 8, g = ''
  for (const k of [1, 2, 3]) {
    const w = k * s, d = Math.round(w * 0.4), y = 156 - w
    const linie = (x1: number, y1: number, x2: number, y2: number) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#4d5a78" stroke-width="1.5"/>`
    const flaeche = (punkte: number[][], f: string) => `<polygon points="${punkte.map((q) => q.join(',')).join(' ')}" fill="${f}" stroke="${RAND}" stroke-width="2.5"/>`
    g += flaeche([[x, y], [x + w, y], [x + w, y + w], [x, y + w]], FARBE[0]) + flaeche([[x, y], [x + d, y - d], [x + w + d, y - d], [x + w, y]], FARBE[1]) + flaeche([[x + w, y], [x + w + d, y - d], [x + w + d, y + w - d], [x + w, y + w]], FARBE[2])
    for (let i = 1; i < k; i++) {
      const p = i * s, q = Math.round((i * d) / k)
      g += linie(x + p, y, x + p, y + w) + linie(x, y + p, x + w, y + p) + linie(x + p, y, x + p + d, y - d) + linie(x + w, y + p, x + w + d, y + p - d) + linie(x + q, y - q, x + w + q, y - q) + linie(x + w + q, y - q, x + w + q, y + w - q)
    }
    g += `<text x="${x + Math.max(w / 2, 26)}" y="182" font-size="17" font-weight="700" text-anchor="middle" fill="#26324a">Figur ${k}</text>`
    x += Math.max(w + d, 60) + 26
  }
  return { alt: 'Die ersten drei Würfel der Folge. Figur 1 hat 1, Figur 2 hat 2 und Figur 3 hat 3 Kleinwürfel an jeder Kante.', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${x - 14} 190" width="${x - 14}" height="190">${g}</svg>` }
}
/** Würfel aus k mal k mal k Kleinwürfeln (schräge Ansicht mit Gitter) */
export function wuerfelBild(k: number): Bild {
  const s = Math.floor(120 / k)
  const w = k * s
  const d = Math.round(w * 0.4)
  const x0 = 12
  const y0 = d + 8
  const B = w + d + 24
  const H = w + d + 16
  let g = `<polygon points="${x0},${y0} ${x0 + w},${y0} ${x0 + w},${y0 + w} ${x0},${y0 + w}" fill="${FARBE[0]}" stroke="${RAND}" stroke-width="2.5"/>`
  g += `<polygon points="${x0},${y0} ${x0 + d},${y0 - d} ${x0 + w + d},${y0 - d} ${x0 + w},${y0}" fill="${FARBE[1]}" stroke="${RAND}" stroke-width="2.5"/>`
  g += `<polygon points="${x0 + w},${y0} ${x0 + w + d},${y0 - d} ${x0 + w + d},${y0 + w - d} ${x0 + w},${y0 + w}" fill="${FARBE[2]}" stroke="${RAND}" stroke-width="2.5"/>`
  for (let i = 1; i < k; i++) {
    const p = i * s
    const q = Math.round((i * d) / k)
    g += `<line x1="${x0 + p}" y1="${y0}" x2="${x0 + p}" y2="${y0 + w}" stroke="${RAND}" stroke-width="1.5"/>`
    g += `<line x1="${x0}" y1="${y0 + p}" x2="${x0 + w}" y2="${y0 + p}" stroke="${RAND}" stroke-width="1.5"/>`
    g += `<line x1="${x0 + p}" y1="${y0}" x2="${x0 + p + d}" y2="${y0 - d}" stroke="${RAND}" stroke-width="1.5"/>`
    g += `<line x1="${x0 + w}" y1="${y0 + p}" x2="${x0 + w + d}" y2="${y0 + p - d}" stroke="${RAND}" stroke-width="1.5"/>`
    g += `<line x1="${x0 + q}" y1="${y0 - q}" x2="${x0 + w + q}" y2="${y0 - q}" stroke="${RAND}" stroke-width="1.5"/>`
    g += `<line x1="${x0 + w + q}" y1="${y0 - q}" x2="${x0 + w + q}" y2="${y0 + w - q}" stroke="${RAND}" stroke-width="1.5"/>`
  }
  return { alt: `Würfel aus Kleinwürfeln, ${k} Kleinwürfel an jeder Kante.`, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${B} ${H}" width="${B}" height="${H}">${g}</svg>` }
}
