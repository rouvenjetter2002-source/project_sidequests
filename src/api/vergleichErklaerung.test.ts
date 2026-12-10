import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'

describe('Mitmach-Erklärung zum Vergleichen', () => {
  const mit = aufgabenPool.filter((a) => a.erklaerung.mitmachVergleich)
  it('gilt für Vergleichen (gleicher Nenner / gleicher Zähler) und Ordnen', () => {
    for (const v of ['bruch-vergleichen', 'bruch-vergleichen-zaehler']) {
      const alle = aufgabenPool.filter((a) => a.vorlage === v)
      expect(alle.length).toBeGreaterThan(0)
      expect(alle.every((a) => a.erklaerung.mitmachVergleich)).toBe(true)
    }
    expect(mit.some((a) => a.vorlage === 'bruch-ordnen')).toBe(true)
  })
  it('Zahlen sind gültig: b ist grösser als a, Mini-Frage mit gültigen und verschiedenen Brüchen', () => {
    for (const a of mit) {
      const m = a.erklaerung.mitmachVergleich!
      const wert = (x: { k: number; n: number }) => x.k / x.n
      expect(wert(m.b)).toBeGreaterThan(wert(m.a))
      for (const x of [m.a, m.b, m.frage.a, m.frage.b]) {
        expect(x.k).toBeGreaterThanOrEqual(1)
        expect(x.k).toBeLessThan(x.n)
      }
      expect(wert(m.frage.a)).not.toBe(wert(m.frage.b))
      if (m.art === 'nenner') { expect(m.a.n).toBe(m.b.n); expect(m.frage.a.n).toBe(m.frage.b.n) }
      else { expect(m.a.k).toBe(m.b.k); expect(m.frage.a.k).toBe(m.frage.b.k) }
    }
  })
})
