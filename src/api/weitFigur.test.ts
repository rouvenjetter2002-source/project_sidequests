import { describe, expect, it } from 'vitest'
import { weitFigurAufgaben } from './vorlagen'
import { lernzielVon } from './lernziele'
import { hoelzchenAnzahl } from './hoelzchen'

describe('Weit entfernte Figur (tv-3-1)', () => {
  const liste = weitFigurAufgaben('m6', 3)
  it('gehört zum Lernziel 3.1 und hat genug Aufgaben je Stufe', () => {
    expect(lernzielVon('weit-figur')?.id).toBe('tv-3-1')
    expect(liste.filter((a) => a.schwierigkeit === 1).length).toBeGreaterThanOrEqual(24)
    expect(liste.filter((a) => a.schwierigkeit === 2).length).toBeGreaterThanOrEqual(40)
    expect(liste.filter((a) => a.schwierigkeit === 3).length).toBeGreaterThanOrEqual(40)
    expect(new Set(liste.map((a) => a.id)).size).toBe(liste.length)
  })
  it('Fragen kurz (höchstens 90 Zeichen), Ergebnis höchstens 99, kein «Hier»', () => {
    for (const a of liste) {
      expect(a.frage.length, a.id).toBeLessThanOrEqual(90)
      expect(a.frage, a.id).not.toMatch(/^Hier|Heute gilt|Jetzt gilt/)
      if (a.zahl) expect(a.zahl.wert, a.id).toBeLessThanOrEqual(99)
    }
  })
  it('Eingabe: Wert stimmt mit der Folge, Fehlerwerte sind anders', () => {
    for (const a of liste) {
      if (!a.zahl) continue
      expect((a.zahl.fehler ?? []).every((f) => f.wert !== a.zahl!.wert), a.id).toBe(true)
      if (a.folge) expect(a.zahl.wert, a.id).toBe(hoelzchenAnzahl(a.folge.form, a.folge.n))
    }
  })
  it('Auswahl: genau 5 verschiedene Antworten, eine richtige', () => {
    for (const a of liste) {
      if (a.zahl) continue
      expect(a.antworten.length, a.id).toBe(5)
      expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(5)
      expect(a.richtig, a.id).toBeGreaterThanOrEqual(0)
    }
  })
})
