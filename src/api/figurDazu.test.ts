import { describe, expect, it } from 'vitest'
import { figurDazuAufgaben } from './vorlagen'

describe('Wie viele kommen dazu? (figur-dazu)', () => {
  const liste = figurDazuAufgaben('m6', 1)
  it('hat 40 Aufgaben zum Eintippen, die Lösung ist der Zuwachs', () => {
    expect(liste.length).toBeGreaterThanOrEqual(40)
    for (const a of liste) {
      expect(a.zahl, a.id).toBeDefined()
      expect([2, 3, 5], a.id).toContain(a.zahl!.wert)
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
  it('Erklärung zum Mitmachen: andere Form für «Jetzt du!», keine Auswahlkarten', () => {
    for (const a of liste) {
      const m = a.erklaerung.hoelzchenDazuMitmach!
      expect(m.frage.form, a.id).not.toBe(m.form)
      expect(a.erklaerung.wahlMitmach, a.id).toBeUndefined()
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
