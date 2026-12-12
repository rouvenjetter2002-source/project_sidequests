import { describe, expect, it } from 'vitest'
import { figurZahlAufgaben } from './vorlagen'

describe('Wie viele Hölzchen? (figur-zahl)', () => {
  const liste = figurZahlAufgaben('m6', 1)
  it('hat 40 Aufgaben zum Eintippen, höchstens Figur 10 und 50 Hölzchen', () => {
    expect(liste.length).toBeGreaterThanOrEqual(40)
    for (const a of liste) {
      expect(a.zahl, a.id).toBeDefined()
      expect(a.zahl!.wert, a.id).toBeLessThanOrEqual(50)
      expect(a.folge ? a.folge.n : 10, a.id).toBeLessThanOrEqual(10)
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
  it('Erklärung zum Mitmachen: andere Form für «Jetzt du!», keine Auswahlkarten', () => {
    for (const a of liste) {
      const m = a.erklaerung.hoelzchenWeiterMitmach!
      expect(m.frage.form, a.id).not.toBe(m.form)
      expect(a.erklaerung.wahlMitmach, a.id).toBeUndefined()
    }
  })
})
