import { describe, expect, it } from 'vitest'
import { regelWaehlenAufgaben } from './vorlagen'

describe('Regel auswählen (regel-waehlen)', () => {
  const liste = regelWaehlenAufgaben('m6', 1)
  it('hat 40 Aufgaben mit 5 verschiedenen Antworten und genau einer richtigen', () => {
    expect(liste).toHaveLength(40)
    for (const a of liste) {
      expect(a.antworten, a.id).toHaveLength(5)
      expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(5)
      expect(a.antworten[a.richtig].text, a.id).toMatch(/kommen \d+ Hölzchen dazu/)
      expect(a.ohneLevel, a.id).toBeUndefined()
    }
  })
  it('Erklärungskarten haben 4 verschiedene Antworten', () => {
    for (const a of liste) {
      for (const k of a.erklaerung.wahlMitmach!.karten) {
        expect(k.richtig, a.id).toBeGreaterThanOrEqual(0)
        expect(new Set(k.optionen).size, a.id).toBe(4)
      }
    }
  })
})
