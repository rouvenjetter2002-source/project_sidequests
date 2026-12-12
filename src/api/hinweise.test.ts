import { describe, expect, it } from 'vitest'
import { weitFigurAufgaben, schachtelAufgaben, termLesenAufgaben, satzTermAufgaben, einsetzenAufgaben } from './vorlagen'
import type { Aufgabe } from './types'

/** Regel: Hinweis 1 verrät nie die Lösung; kein Hinweis nennt die Lösung selbst. */
const pools: [string, Aufgabe[]][] = [
  ['schachtel', schachtelAufgaben('m6', 2)],
  ['term-lesen', termLesenAufgaben('m6', 2)],
  ['satz-term', satzTermAufgaben('m6', 2)],
  ['einsetzen', einsetzenAufgaben('m6', 2)],
  ['weit-figur', weitFigurAufgaben('m6', 3)],
]

describe('Hinweise verraten die Lösung nicht', () => {
  for (const [name, liste] of pools) {
    it(name, () => {
      const schlecht: string[] = []
      for (const a of liste) {
        const h = (a as { hinweise?: string[] }).hinweise ?? []
        if (h.length === 0) continue
        if (/\d/.test(h[0].replace(/\d+n/g, ''))) schlecht.push(`${a.id}: Hinweis 1 mit Zahl: ${h[0]}`)
        const z = a as { wert?: number; term?: { richtig: string } }
        for (const t of h) {
          if (z.term && normalize(t).includes(normalize(z.term.richtig))) schlecht.push(`${a.id}: Term verraten: ${t}`)
          if (typeof z.wert === 'number' && z.wert > 0 && new RegExp(`(^|[^\\d])=\\s*${z.wert}([^\\d]|$)`).test(t)) schlecht.push(`${a.id}: Ergebnis verraten: ${t}`)
        }
      }
      expect(schlecht.slice(0, 10)).toEqual([])
    })
  }
})
function normalize(s: string) { return s.toLowerCase().replace(/[\s·⋅*]/g, '') }
