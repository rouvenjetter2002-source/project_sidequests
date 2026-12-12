import { describe, it, expect } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'

/** Das Schachtelbild zeigt höchstens 6 Schachteln. Mehr würden falsch gezeichnet. */
describe('Schachtelbild', () => {
  it('keine Aufgabe verlangt mehr als 6 gezeichnete Schachteln', () => {
    for (const a of aufgabenPool) {
      if (a.schachtelBild) expect(a.schachtelBild.anzahl, a.id).toBeLessThanOrEqual(6)
      if (a.zahl?.schachtel) expect(a.zahl.schachtel.anzahl, a.id).toBeLessThanOrEqual(6)
    }
  })
  it('das Bild zeigt genau so viele Schachteln, wie die richtige Antwort nennt (Term lesen, leicht)', () => {
    for (const a of aufgabenPool.filter((x) => x.vorlage === 'term-lesen' && x.schachtelBild)) {
      const antwort = a.antworten[a.richtig].text
      expect(antwort, a.id).toMatch(new RegExp(`^${a.schachtelBild!.anzahl}n\\+${a.schachtelBild!.lose}$`))
    }
  })
})
