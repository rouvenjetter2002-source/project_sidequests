import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'

describe('Mitmach-Erklärung «Bruch einer Menge»', () => {
  it('alle Aufgaben haben sie, mit gültigen Zahlen (n durch d teilbar, andere Mini-Frage)', () => {
    const alle = aufgabenPool.filter((a) => a.vorlage === 'bruch-menge')
    expect(alle.length).toBeGreaterThan(0)
    for (const a of alle) {
      const m = a.erklaerung.mengeMitmach
      expect(m).toBeDefined()
      expect(m!.n % m!.d).toBe(0)
      expect(m!.frage.n % m!.frage.d).toBe(0)
      expect(m!.frage.d).not.toBe(m!.d)
      expect(m!.frage.n).not.toBe(m!.n)
      expect(m!.frage.art).not.toBe(m!.art)
      expect(m!.frage.n).toBeLessThanOrEqual(12)
    }
  })
})
