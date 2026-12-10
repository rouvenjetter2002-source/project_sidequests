import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'

describe('Mitmach-Erklärung zum Zahlenstrahl', () => {
  it('gilt für «Zahlenstrahl ablesen» und «Zahlenstrahl setzen» mit gültigen Zahlen', () => {
    for (const v of ['zahlenstrahl-ablesen', 'zahlenstrahl-setzen']) {
      const alle = aufgabenPool.filter((a) => a.vorlage === v)
      expect(alle.length).toBeGreaterThan(0)
      for (const a of alle) {
        const m = a.erklaerung.strahlMitmach
        expect(m).toBeDefined()
        expect(m!.z).toBeGreaterThanOrEqual(1)
        expect(m!.z).toBeLessThan(m!.n)
        expect(m!.frage.z).toBeGreaterThanOrEqual(1)
        expect(m!.frage.z).toBeLessThan(m!.frage.n)
        expect(m!.frage.n).not.toBe(m!.n)
        expect(m!.n).toBeLessThanOrEqual(12)
      }
    }
  })
})
