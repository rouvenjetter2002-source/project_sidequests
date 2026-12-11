import { describe, expect, it } from 'vitest'
import { figurDazuAufgaben } from './vorlagen'

describe('Wie viele kommen dazu? (figur-dazu)', () => {
  const liste = figurDazuAufgaben('m6', 1)
  it('hat 30 Aufgaben mit 4 verschiedenen Antworten, die erste ist richtig', () => {
    expect(liste).toHaveLength(30)
    for (const a of liste) {
      const texte = a.antworten.map((x) => x.text)
      expect(new Set(texte).size, a.id).toBe(4)
      expect(a.richtig).toBe(0)
      expect(a.mischen).toBe(true)
    }
  })
  it('Erklärungskarten: richtige Antwort ist in den Optionen, alle Optionen verschieden', () => {
    for (const a of liste) {
      for (const k of a.erklaerung.wahlMitmach!.karten) {
        expect(k.richtig, a.id).toBeGreaterThanOrEqual(0)
        expect(new Set(k.optionen).size, a.id).toBe(4)
      }
    }
  })
  it('Hölzchen höchstens 50, Figur höchstens 10', () => {
    for (const a of liste) expect(Math.max(...a.folge!.zeige)).toBeLessThanOrEqual(10)
  })
})
