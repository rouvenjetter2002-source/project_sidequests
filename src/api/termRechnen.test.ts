import { describe, expect, it } from 'vitest'
import { termRechnenAufgaben } from './vorlagen'
import { lernzielVon } from './lernziele'

describe('Mit dem Term rechnen (tv-3-3)', () => {
  const liste = termRechnenAufgaben('m6', 3)
  it('gehört zum Lernziel 3.3 und hat genug Aufgaben je Stufe', () => {
    expect(lernzielVon('term-rechnen')?.id).toBe('tv-3-3')
    expect(liste.filter((a) => a.schwierigkeit === 1).length).toBeGreaterThanOrEqual(20)
    expect(liste.filter((a) => a.schwierigkeit === 2).length).toBeGreaterThanOrEqual(40)
    expect(liste.filter((a) => a.schwierigkeit === 3).length).toBeGreaterThanOrEqual(40)
    expect(new Set(liste.map((a) => a.id)).size).toBe(liste.length)
  })
  it('Fragen kurz, Ergebnis höchstens 99, kein «Hier», Terme ohne Malzeichen', () => {
    for (const a of liste) {
      expect(a.frage.length, a.id).toBeLessThanOrEqual(90)
      expect(a.frage, a.id).not.toMatch(/^Hier|Heute gilt|Jetzt gilt/)
      expect(a.frage, a.id).not.toMatch(/\d\s?[·*⋅]\s?n/)
      if (a.zahl) expect(a.zahl.wert, a.id).toBeLessThanOrEqual(99)
    }
  })
  it('Eingabe: Fehlerwerte sind anders als die Lösung', () => {
    for (const a of liste) if (a.zahl) expect((a.zahl.fehler ?? []).every((f) => f.wert !== a.zahl!.wert), a.id).toBe(true)
  })
  it('Auswahl: 5 verschiedene Antworten, die richtige steht drin', () => {
    for (const a of liste) {
      if (a.zahl) continue
      expect(a.antworten.length, a.id).toBe(5)
      expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(5)
      expect(a.richtig, a.id).toBeGreaterThanOrEqual(0)
    }
  })
})
