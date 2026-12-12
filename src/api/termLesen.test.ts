import { describe, it, expect } from 'vitest'
import { termLesenAufgaben } from './vorlagen'
import { lernzielVon } from './lernziele'

describe('Term lesen', () => {
  const liste = termLesenAufgaben('m6', 2)
  it('gehört zu Lernziel tv-2-2 und hat Aufgaben in allen drei Stufen', () => {
    expect(lernzielVon('term-lesen')?.id).toBe('tv-2-2')
    for (const s of [1, 2, 3]) expect(liste.filter((a) => a.schwierigkeit === s).length).toBeGreaterThanOrEqual(12)
  })
  it('eindeutige Nummern, 5 verschiedene Antworten, genau eine richtige, 3 Hinweise, Erklärung', () => {
    expect(new Set(liste.map((a) => a.id)).size).toBe(liste.length)
    for (const a of liste) {
      expect(a.antworten.length, a.id).toBe(5)
      expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(5)
      expect(a.hinweise.length, a.id).toBe(3)
      expect(a.erklaerung?.termMitmach, a.id).toBeTruthy()
      for (const x of a.antworten) expect(x.feedback.length, a.id).toBeGreaterThan(5)
    }
  })
  it('keine Malzeichen in Termen mit Buchstaben', () => {
    for (const a of liste) for (const x of a.antworten) expect(/[·⋅*]/.test(x.text), x.text).toBe(false)
  })
  it('die richtige Antwort passt zum Bild', () => {
    for (const a of liste.filter((x) => (x.schwierigkeit ?? 0) < 3)) {
      const k = a.schachtelBild!.anzahl
      const r = a.schachtelBild!.lose ?? 0
      expect(a.antworten[a.richtig].text, a.id).toBe(r ? `${k}n+${r}` : `${k}n`)
    }
  })
})
