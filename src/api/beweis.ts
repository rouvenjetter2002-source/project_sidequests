/* Bausteine für Lernziel tv-7-1: Mit einem Term zeigen, dass eine Aussage immer stimmt.
   Rechenketten (Zahlenrätsel) werden als Term gerechnet. Die Tests lesen die Kette aus dem Text und rechnen neu nach. */
import { L5, lin5, waehle5 } from './klammer'

export { L5, lin5, waehle5 }
export interface Bild { svg: string; alt: string }
export type Op = { t: 'plus' | 'minus' | 'mal' | 'durch'; k: number }
const erste = (o: Op) => (o.t === 'plus' ? `Addiere ${o.k}` : o.t === 'minus' ? `Ziehe ${o.k} ab` : o.t === 'mal' ? `Rechne mal ${o.k}` : `Teile durch ${o.k}`)
const weitere = (o: Op) => erste(o).replace(/^./, (c) => c.toLowerCase())
/** «Addiere 4, rechne mal 3 und ziehe 12 ab.» */
export function kettenText(ops: Op[]): string {
  const teile = ops.map((o, i) => (i === 0 ? erste(o) : weitere(o)))
  if (teile.length === 1) return `${teile[0]}.`
  return `${teile.slice(0, -1).join(', ')} und ${teile[teile.length - 1]}.`
}
/** Rechnet eine Kette für die Startzahl s */
export function laufe(ops: Op[], s: number): number {
  let w = s
  for (const o of ops) w = o.t === 'plus' ? w + o.k : o.t === 'minus' ? w - o.k : o.t === 'mal' ? w * o.k : w / o.k
  return w
}
/** Die Kette als linearer Term an+b (a und b exakt) */
export function kettenTerm(ops: Op[]): { a: number; b: number } {
  let a = 1
  let b = 0
  for (const o of ops) {
    if (o.t === 'plus') b += o.k
    else if (o.t === 'minus') b -= o.k
    else if (o.t === 'mal') { a *= o.k; b *= o.k } else { a /= o.k; b /= o.k }
  }
  return { a, b }
}
const BLAU = '#4fd6e6'
const ORANGE = '#ffbd5a'
const RAND = '#5a6680'
const TXT = '#1f2a44'
const beschr = (o: Op) => (o.t === 'plus' ? `+${o.k}` : o.t === 'minus' ? `−${o.k}` : o.t === 'mal' ? `⋅${o.k}` : `:${o.k}`)
/** Rechenkette als Kästchen mit Pfeilen */
export function ketteBild(L: string, ops: Op[]): Bild {
  const w = 56
  const g = 26
  const n = ops.length + 1
  const breite = n * w + (n - 1) * g + 20
  let s = `<rect x="10" y="20" width="${w}" height="46" rx="8" fill="${BLAU}" stroke="${RAND}" stroke-width="2.5"/><text x="${10 + w / 2}" y="51" font-size="24" font-weight="800" text-anchor="middle" fill="${TXT}" font-family="sans-serif">${L}</text>`
  ops.forEach((o, i) => {
    const x = 10 + (i + 1) * (w + g)
    s += `<line x1="${x - g + 2}" y1="43" x2="${x - 4}" y2="43" stroke="${RAND}" stroke-width="3"/><polygon points="${x - 4},37 ${x + 2},43 ${x - 4},49" fill="${RAND}"/><rect x="${x}" y="20" width="${w}" height="46" rx="8" fill="${ORANGE}" stroke="${RAND}" stroke-width="2.5"/><text x="${x + w / 2}" y="51" font-size="22" font-weight="800" text-anchor="middle" fill="${TXT}" font-family="sans-serif">${beschr(o)}</text>`
  })
  const alt = `Rechenkette: ${L}, ${ops.map((o) => (o.t === 'plus' ? `plus ${o.k}` : o.t === 'minus' ? `minus ${o.k}` : o.t === 'mal' ? `mal ${o.k}` : `durch ${o.k}`)).join(', ')}.`
  return { alt, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${breite} 86" width="${breite}" height="86">${s}</svg>` }
}
