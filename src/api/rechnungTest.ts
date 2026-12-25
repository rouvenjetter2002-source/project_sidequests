import { expect } from 'vitest'

/** Nur für Tests: rechnet jede Rechnung «a ⋅ b + c = d» in einem Text nach (auch −, ÷ und Klammern) */
export function rechnungenStimmen(text: string): number {
  let n = 0
  for (const m of text.matchAll(/(?<![\dn²+−^(] ?|[⋅÷+−] )(\(?\d+(?: [⋅÷+−] \(?\d+\)?)+) = (\d+)(?![\dn²³⁴⁵⁶]| ⋅)/g)) {
    const [, links, rechts] = m
    /* Nur Ziffern, Klammern und Rechenzeichen: Punkt vor Strich von Hand */
    const punkt = (t: string) => t.split(' + ').reduce((s, p) => s + p.split(' − ').map(malDurch).reduce((a, b) => a - b), 0)
    const malDurch = (t: string) => { const [erst, ...rest] = t.split(/ (?=[⋅÷])/); return rest.reduce((a, r) => (r[0] === '⋅' ? a * Number(r.slice(2)) : a / Number(r.slice(2))), Number(erst)) }
    const ohneKlammer = links.replace(/\(([^)]+)\)/g, (_, i: string) => String(punkt(i)))
    expect(punkt(ohneKlammer), m[0]).toBe(Number(rechts))
    n++
  }
  return n
}
