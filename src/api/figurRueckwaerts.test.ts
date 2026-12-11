import { describe, expect, it } from 'vitest'
import { figurRueckwaertsAufgaben } from './vorlagen'

describe('Welche Figur? (figur-rueckwaerts)', () => {
  const liste = figurRueckwaertsAufgaben('m6', 1)
  it('hat 40 Aufgaben zum Eintippen, höchstens Figur 10 und 50 Hölzchen', () => {
    expect(liste).toHaveLength(40)
    for (const a of liste) {
      expect(a.zahl, a.id).toBeDefined()
      expect(a.zahl!.wert, a.id).toBeLessThanOrEqual(10)
      for (const t of a.frage.match(/\d+(?= Hölzchen)/g) ?? []) expect(Number(t), a.id).toBeLessThanOrEqual(50)
      expect(a.ohneLevel, a.id).toBeUndefined()
    }
  })
  it('Rückmeldungen zu falschen Zahlen: nie die richtige Zahl, jede nur einmal', () => {
    for (const a of liste) {
      const werte = a.zahl!.fehler!.map((f) => f.wert)
      expect(new Set(werte).size, a.id).toBe(werte.length)
      expect(werte, a.id).not.toContain(a.zahl!.wert)
    }
  })
  it('Erklärungskarten: richtige Antwort ist unter 4 verschiedenen Optionen', () => {
    for (const a of liste) {
      for (const k of a.erklaerung.wahlMitmach!.karten) {
        expect(k.richtig, a.id).toBeGreaterThanOrEqual(0)
        expect(new Set(k.optionen).size, a.id).toBe(4)
      }
    }
  })
})
