/* Bausteine für Lernziel tv-5-5: Formeln lesen und Zahlen einsetzen.
   Jede Formel kennt ihren Wert, die Rechnung (für die Rückmeldung) und typische falsche Werte. Die Tests rechnen alles aus dem Text neu nach. */
import { L5, waehle5 } from './klammer'

export { L5, waehle5 }
export interface Fo {
  /** Buchstabe links vom Gleichheitszeichen */
  links: string
  rechts: string
  vars: string[]
  f: (v: number[]) => number
  weg: (v: number[]) => string
  fehler: { text: string; f: (v: number[]) => number }[]
}
const F = (links: string, rechts: string, vars: string[], f: Fo['f'], weg: Fo['weg'], fehler: Fo['fehler']): Fo => ({ links, rechts, vars, f, weg, fehler })
export const FORMELN: Record<string, Fo> = {
  A: F('A', 'ab', ['a', 'b'], ([a, b]) => a * b, ([a, b]) => `${a} ⋅ ${b} = ${a * b}`, [
    { text: 'Die Zahlen wurden zusammengezählt statt malgenommen.', f: ([a, b]) => a + b },
    { text: 'Die Zahlen wurden nebeneinander geschrieben statt malgenommen.', f: ([a, b]) => 10 * a + b },
    { text: 'Es wurde der Umfang statt der Fläche gerechnet.', f: ([a, b]) => 2 * a + 2 * b },
  ]),
  U: F('U', '2a+2b', ['a', 'b'], ([a, b]) => 2 * a + 2 * b, ([a, b]) => `2 ⋅ ${a} + 2 ⋅ ${b} = ${2 * a} + ${2 * b} = ${2 * a + 2 * b}`, [
    { text: 'Die zweite Seite wurde nur einmal gezählt.', f: ([a, b]) => 2 * a + b },
    { text: 'Die 2 wurde bei beiden Seiten vergessen.', f: ([a, b]) => a + b },
    { text: 'Alles wurde malgenommen statt zusammengezählt.', f: ([a, b]) => 2 * a * b },
  ]),
  S: F('s', 'vt', ['v', 't'], ([v, t]) => v * t, ([v, t]) => `${v} ⋅ ${t} = ${v * t}`, [
    { text: 'Die Zahlen wurden zusammengezählt statt malgenommen.', f: ([v, t]) => v + t },
    { text: 'Die Zahlen wurden nebeneinander geschrieben statt malgenommen.', f: ([v, t]) => 10 * v + t },
    { text: 'Die Zeit wurde einmal zu oft dazugezählt.', f: ([v, t]) => v * t + t },
  ]),
  V: F('V', 'abc', ['a', 'b', 'c'], ([a, b, c]) => a * b * c, ([a, b, c]) => `${a} ⋅ ${b} ⋅ ${c} = ${a * b} ⋅ ${c} = ${a * b * c}`, [
    { text: 'Die Zahlen wurden zusammengezählt statt malgenommen.', f: ([a, b, c]) => a + b + c },
    { text: 'Nur zwei Zahlen wurden malgenommen, die dritte wurde dazugezählt.', f: ([a, b, c]) => a * b + c },
    { text: 'Die Zahlen wurden nebeneinander geschrieben statt malgenommen.', f: ([a, b, c]) => 100 * a + 10 * b + c },
  ]),
  U2: F('U', '2(a+b)', ['a', 'b'], ([a, b]) => 2 * (a + b), ([a, b]) => `2 ⋅ (${a} + ${b}) = 2 ⋅ ${a + b} = ${2 * (a + b)}`, [
    { text: 'Die Zahl vor der Klammer gilt nur für die erste Zahl.', f: ([a, b]) => 2 * a + b },
    { text: 'Die Zahl vor der Klammer wurde vergessen.', f: ([a, b]) => a + b },
    { text: 'Die Zahl vor der Klammer wurde dazugezählt statt malgenommen.', f: ([a, b]) => 2 + a + b },
  ]),
  AA: F('A', 'ab+cd', ['a', 'b', 'c', 'd'], ([a, b, c, d]) => a * b + c * d, ([a, b, c, d]) => `${a} ⋅ ${b} + ${c} ⋅ ${d} = ${a * b} + ${c * d} = ${a * b + c * d}`, [
    { text: 'Es wurde von links nach rechts gerechnet.', f: ([a, b, c, d]) => (a * b + c) * d },
    { text: 'Alle Zahlen wurden malgenommen.', f: ([a, b, c, d]) => a * b * c * d },
    { text: 'Alle Zahlen wurden zusammengezählt.', f: ([a, b, c, d]) => a + b + c + d },
  ]),
}
/** Alle Zahlenkombinationen von lo bis hi, bei denen der Wert ≤ 300 ist und alle falschen Werte verschieden und nicht negativ sind */
export function werte(key: string, lo: number, hi: number): number[][] {
  const fo = FORMELN[key]
  const l: number[][] = []
  const rec = (acc: number[]) => {
    if (acc.length === fo.vars.length) {
      const w = fo.f(acc)
      const f = fo.fehler.map((x) => x.f(acc))
      if (w <= 300 && f.every((x) => x !== w && x >= 0 && x <= 999) && new Set(f).size === f.length) l.push(acc)
      return
    }
    for (let x = lo; x <= hi; x++) rec([...acc, x])
  }
  rec([])
  return l
}
export const einsetzText = (vars: string[], v: number[]) => {
  const t = vars.map((x, i) => `${x} = ${v[i]}`)
  return t.length === 2 ? t.join(' und ') : `${t.slice(0, -1).join(', ')} und ${t[t.length - 1]}`
}
