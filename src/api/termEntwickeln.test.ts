import { describe, expect, it } from 'vitest'
import { termEntwickelnAufgaben } from './vorlagen'
import { lernzielVon } from './lernziele'
import { leseTerm, termStimmt } from './termEingabe'

describe('Term entwickeln (tv-3-2)', () => {
  const liste = termEntwickelnAufgaben('m6', 3)
  it('gehört zum Lernziel 3.2 und hat genug Aufgaben je Stufe', () => {
    expect(lernzielVon('term-entwickeln')?.id).toBe('tv-3-2')
    expect(liste.filter((a) => a.schwierigkeit === 1).length).toBeGreaterThanOrEqual(12)
    expect(liste.filter((a) => a.schwierigkeit === 2).length).toBeGreaterThanOrEqual(30)
    expect(liste.filter((a) => a.schwierigkeit === 3).length).toBeGreaterThanOrEqual(30)
    expect(new Set(liste.map((a) => a.id)).size).toBe(liste.length)
  })
  it('Fragen kurz, Terme ohne Malzeichen', () => {
    for (const a of liste) {
      expect(a.frage.length, a.id).toBeLessThanOrEqual(90)
      expect(a.frage + a.antworten.map((x) => x.text + x.feedback).join(' '), a.id).not.toMatch(/\dn?\s?[·*]\s?n|\d\s?[·*]\s?\(/)
    }
  })
  it('Auswahl: 4 bis 5 verschiedene Antworten, die richtige steht drin', () => {
    for (const a of liste) {
      if (a.zahl) continue
      expect(a.antworten.length, a.id).toBeGreaterThanOrEqual(4)
      expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(a.antworten.length)
      expect(a.richtig, a.id).toBeGreaterThanOrEqual(0)
    }
  })
  it('Eingabe: Term lesbar, falsche Terme unterscheiden sich vom richtigen', () => {
    for (const a of liste) {
      const t = a.zahl?.term
      if (!t) continue
      expect(leseTerm(t.richtig), a.id).not.toBeNull()
      for (const f of t.fehler) expect(termStimmt(f.term, t.richtig), a.id).toBe(false)
    }
  })
  it('gleichwertige Schreibweisen zählen', () => {
    expect(termStimmt('1+3n', '3n+1')).toBe(true)
    expect(termStimmt('3 n + 1', '3n+1')).toBe(true)
    expect(termStimmt('3n-1', '3n−1')).toBe(true)
    expect(termStimmt('3n+2', '3n+1')).toBe(false)
    expect(termStimmt('1n', 'n')).toBe(true)
  })
})
