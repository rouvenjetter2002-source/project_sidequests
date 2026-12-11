import { describe, expect, it } from 'vitest'
import { figurDazuAufgaben } from './vorlagen'

describe('Wie viele kommen dazu? (figur-dazu)', () => {
  const liste = figurDazuAufgaben('m6', 1)
  it('hat 40 Aufgaben zum Eintippen, die Lösung ist der Zuwachs', () => {
    expect(liste).toHaveLength(40)
    for (const a of liste) {
      expect(a.zahl, a.id).toBeDefined()
      expect([2, 3], a.id).toContain(a.zahl!.wert)
      expect(a.antworten[0].text).toBe(String(a.zahl!.wert))
    }
  })
  it('Rückmeldungen zu falschen Zahlen: nie die richtige Zahl, jede nur einmal', () => {
    for (const a of liste) {
      const werte = a.zahl!.fehler!.map((f) => f.wert)
      expect(new Set(werte).size, a.id).toBe(werte.length)
      expect(werte, a.id).not.toContain(a.zahl!.wert)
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
  it('Figur höchstens 10, Hölzchen höchstens 50', () => {
    for (const a of liste) {
      const max = a.folge ? Math.max(...a.folge.zeige) : 10
      expect(max).toBeLessThanOrEqual(10)
      for (const t of a.frage.match(/\d+(?= Hölzchen)/g) ?? []) expect(Number(t)).toBeLessThanOrEqual(50)
    }
  })
})
