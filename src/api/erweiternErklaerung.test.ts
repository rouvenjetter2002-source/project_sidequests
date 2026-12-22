import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'

/* Die Aufgaben mit «-neu-» haben nur die neuen Erklärungen (geprüft in erklaerungHeft.test.ts und bruchDazu.test.ts) */
const alte = aufgabenPool.filter((a) => !a.id.includes('-neu-'))

describe('Mitmach-Erklärung zum Erweitern und Kürzen', () => {
  const vorlagen = ['erweitern-bild', 'erweitern-zahlen', 'erweitern-ergaenzen', 'erweitern-eingabe', 'kuerzen-bild', 'kuerzen-zahlen', 'kuerzen-eingabe', 'kuerzen-maximal', 'gleichwertig']
  it('alle Aufgaben dieser Vorlagen haben sie, mit kleinen gültigen Zahlen', () => {
    for (const v of vorlagen) {
      const alle = alte.filter((a) => a.vorlage === v)
      expect(alle.length, v).toBeGreaterThan(0)
      for (const a of alle) {
        const m = a.erklaerung.erweiternMitmach
        expect(m, a.id).toBeDefined()
        for (const x of [m!, m!.frage]) {
          expect(x.k).toBeGreaterThanOrEqual(1)
          expect(x.k).toBeLessThan(x.n)
          expect(x.f).toBeGreaterThanOrEqual(2)
          expect(x.n * x.f).toBeLessThanOrEqual(12)
        }
        expect(m!.frage.f).not.toBe(m!.f)
        expect(m!.art).toBe(v.startsWith('kuerzen') ? 'kuerzen' : 'erweitern')
      }
    }
  })
})
