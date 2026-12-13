/* Bausteine für Lernziel tv-5-3: Terme mit Zahlen berechnen und die Reihenfolge der Rechenschritte beachten.
   Jeder Term kennt seinen Wert und die typischen falschen Werte. Die Tests rechnen alles aus dem Text neu nach. */
import { L5, waehle5 } from './klammer'

export { L5, waehle5 }
export type Art = 'A' | 'B' | 'C' | 'D' | 'E' | 'F'
export type Kind = 'links' | 'nurN' | 'plus' | 'weg' | 'ohneB' | 'minus' | 'zweite' | 'nurN2'
export interface Par { a: number; b: number; c: number; d: number; e: number }
export interface Rt { art: Art; text: string; f: (n: number) => number; fehler: { kind: Kind; f: (n: number) => number }[] }
export const BES: Record<Kind, string> = {
  links: 'Es wurde von links nach rechts gerechnet.',
  nurN: 'Die Zahl vor der Klammer wurde nur mit dem Buchstaben malgenommen.',
  plus: 'Die Zahl vor der Klammer wurde dazugezählt statt malgenommen.',
  weg: 'Die Zahl vor dem Buchstaben wurde nicht malgenommen.',
  ohneB: 'Die Zahl vor der Klammer wurde vergessen.',
  minus: 'Das Minus vor der Klammer wurde nur auf einen Teil bezogen.',
  zweite: 'Die zweite Klammer wurde ohne die Zahl davor gerechnet.',
  nurN2: 'Die Zahl vor der zweiten Klammer wurde nur mit dem Buchstaben malgenommen.',
}

export function rt(art: Art, p: Par, L: string): Rt {
  const { a, b, c, d, e } = p
  switch (art) {
    case 'A': return { art, text: `${a}+${b}(${L}+${c})`, f: (n) => a + b * (n + c), fehler: [{ kind: 'links', f: (n) => (a + b) * (n + c) }, { kind: 'nurN', f: (n) => a + b * n + c }, { kind: 'plus', f: (n) => a + b + n + c }] }
    case 'B': return { art, text: `${a}+${b}${L}`, f: (n) => a + b * n, fehler: [{ kind: 'links', f: (n) => (a + b) * n }, { kind: 'plus', f: (n) => a + b + n }, { kind: 'weg', f: (n) => a + n }] }
    case 'C': return { art, text: `${b}(${L}+${c})−${a}`, f: (n) => b * (n + c) - a, fehler: [{ kind: 'nurN', f: (n) => b * n + c - a }, { kind: 'plus', f: (n) => b + n + c - a }, { kind: 'ohneB', f: (n) => n + c - a }] }
    case 'D': return { art, text: `${b}${L}+${c}(${L}+${d})`, f: (n) => b * n + c * (n + d), fehler: [{ kind: 'nurN', f: (n) => b * n + c * n + d }, { kind: 'plus', f: (n) => b * n + c + n + d }, { kind: 'ohneB', f: (n) => b * n + n + d }] }
    case 'E': return { art, text: `${b}(${L}+${c})+${d}(${L}+${e})`, f: (n) => b * (n + c) + d * (n + e), fehler: [{ kind: 'nurN', f: (n) => b * n + c + d * (n + e) }, { kind: 'nurN2', f: (n) => b * (n + c) + d * n + e }, { kind: 'zweite', f: (n) => b * (n + c) + n + e }] }
    default: return { art, text: `${b}(${L}+${c})−${d}(${L}−${e})`, f: (n) => b * (n + c) - d * (n - e), fehler: [{ kind: 'minus', f: (n) => b * (n + c) - d * n - e * d }, { kind: 'nurN2', f: (n) => b * (n + c) - d * n + e }, { kind: 'nurN', f: (n) => b * n + c - d * (n - e) }] }
  }
}
/** Taugt der Term für diese Zahl: Ergebnis nicht negativ, falsche Werte verschieden vom richtigen und voneinander */
export function taugt(t: Rt, n: number): boolean {
  const w = t.f(n)
  if (w < 0 || w > 99) return false
  const f = t.fehler.map((x) => x.f(n))
  return f.every((x) => x !== w && x >= 0) && new Set(f).size === f.length
}
export function parameter(art: Art): { p: Par; n: number }[] {
  const l: { p: Par; n: number }[] = []
  const P = (a: number, b: number, c: number, d: number, e: number) => ({ a, b, c, d, e })
  const probe = (p: Par, ns: number[]) => ns.forEach((n) => { if (taugt(rt(art, p, 'n'), n)) l.push({ p, n }) })
  if (art === 'A') for (const a of [2, 3, 4, 5, 6, 7, 8, 9]) for (const b of [2, 3, 4, 5]) for (const c of [1, 2, 3, 4, 5]) probe(P(a, b, c, 0, 0), [2, 3, 4, 5, 6, 7, 8])
  if (art === 'B') for (const a of [2, 3, 4, 5, 6, 7, 8, 9]) for (const b of [2, 3, 4, 5, 6]) probe(P(a, b, 0, 0, 0), [2, 3, 4, 5, 6, 7, 8, 9])
  if (art === 'C') for (const a of [2, 3, 4, 5, 6, 7, 8, 9]) for (const b of [2, 3, 4, 5]) for (const c of [1, 2, 3, 4]) probe(P(a, b, c, 0, 0), [2, 3, 4, 5, 6, 7])
  if (art === 'D') for (const b of [2, 3, 4, 5]) for (const c of [2, 3, 4]) for (const d of [1, 2, 3, 4]) probe(P(0, b, c, d, 0), [2, 3, 4, 5, 6])
  if (art === 'E') for (const b of [2, 3, 4]) for (const c of [1, 2, 3]) for (const d of [2, 3, 4]) for (const e of [1, 2, 3]) probe(P(0, b, c, d, e), [2, 3, 4, 5, 6])
  if (art === 'F') for (const b of [3, 4, 5]) for (const c of [1, 2, 3]) for (const d of [2, 3]) for (const e of [1, 2, 3]) if (b > d) probe(P(0, b, c, d, e), [3, 4, 5, 6, 7, 8])
  return l
}
