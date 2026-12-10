import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'

describe('Mitmach-Erklärung zum Addieren und Subtrahieren', () => {
  const vorlagen = ['addieren-bild', 'addieren-eingabe', 'subtrahieren-bild', 'subtrahieren-eingabe']
  it('alle Aufgaben dieser Vorlagen haben sie, mit kleinen gültigen Zahlen', () => {
    for (const v of vorlagen) {
      const alle = aufgabenPool.filter((a) => a.vorlage === v)
      expect(alle.length, v).toBeGreaterThan(0)
      for (const a of alle) {
        const m = a.erklaerung.rechnenMitmach
        expect(m, a.id).toBeDefined()
        expect(m!.op).toBe(v.startsWith('subtrahieren') ? 'minus' : 'plus')
        for (const x of [m!, m!.frage]) {
          expect(x.n).toBeGreaterThanOrEqual(3)
          expect(x.n).toBeLessThanOrEqual(8)
          expect(x.a).toBeGreaterThanOrEqual(1)
          expect(x.b).toBeGreaterThanOrEqual(1)
          if (m!.op === 'plus') expect(x.a + x.b).toBeLessThan(x.n)
          else expect(x.a).toBeGreaterThan(x.b)
          expect(x.a).toBeLessThan(x.n)
        }
        expect(m!.frage.n === m!.n && m!.frage.a === m!.a && m!.frage.b === m!.b).toBe(false)
      }
    }
  })
})
