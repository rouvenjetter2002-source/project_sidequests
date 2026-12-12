import { describe, expect, it } from 'vitest'
import { satzTermAufgaben } from './vorlagen'
import { LERNZIELE_TERME } from './lernziele'

describe('Satz zu Term (tv-2-3)', () => {
  it('gehört zum Lernziel 2.3', () => {
    expect(LERNZIELE_TERME.find((l) => l.id === 'tv-2-3')?.vorlagen).toContain('satz-term')
  })
  for (const stufe of [2] as const) {
    const liste = satzTermAufgaben('m6', stufe)
    it('hat genug verschiedene Aufgaben je Schwierigkeit', () => {
      for (const s of [1, 2, 3]) expect(liste.filter((x) => x.schwierigkeit === s).length).toBeGreaterThanOrEqual(12)
      expect(new Set(liste.map((x) => x.id)).size).toBe(liste.length)
    })
    it('hat 5 verschiedene Antworten, 3 Hinweise, Erklärung und Rückmeldungen', () => {
      for (const a of liste) {
        const texte = (a.antworten ?? []).map((x) => x.text)
        expect(texte.length).toBe(5)
        expect(new Set(texte).size).toBe(5)
        expect(a.hinweise?.length).toBe(3)
        expect(a.erklaerung?.satzTermMitmach).toBeTruthy()
        for (const x of a.antworten ?? []) expect(x.feedback?.length).toBeGreaterThan(5)
        expect(a.antworten?.[a.richtig as number]).toBeTruthy()
      }
    })
    it('schreibt Terme ohne Malzeichen und mit richtiger Einzahl/Mehrzahl', () => {
      for (const a of liste) for (const x of a.antworten ?? []) {
        expect(x.text).not.toMatch(/[·⋅*]/)
        expect(x.text + x.feedback).not.toMatch(/\b1 Stifte\b|\b1 Schachteln\b|-\d/)
      }
    })
  }
})
