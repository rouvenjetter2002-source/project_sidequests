import { describe, it, expect } from 'vitest'
import { schachtelAufgaben } from './vorlagen'
import { lernzielVon } from './lernziele'

describe('Schachtel mit n Stiften', () => {
  const liste = schachtelAufgaben('m6', 2)
  it('gehört zu Lernziel tv-2-1 und hat Aufgaben in allen drei Stufen', () => {
    expect(lernzielVon('schachtel')?.id).toBe('tv-2-1')
    for (const s of [1, 2, 3]) expect(liste.filter((a) => a.schwierigkeit === s).length).toBeGreaterThanOrEqual(20)
  })
  it('eindeutige Nummern, richtige Antwort 2 bis 9, Fehlerantworten verschieden, 3 Hinweise', () => {
    expect(new Set(liste.map((a) => a.id)).size).toBe(liste.length)
    for (const a of liste) {
      const z = a.zahl!
      expect(z.wert, a.id).toBeGreaterThanOrEqual(2)
      expect(z.wert, a.id).toBeLessThanOrEqual(9)
      const f = z.fehler!.map((x) => x.wert)
      expect(new Set(f).size, a.id).toBe(f.length)
      expect(f.includes(z.wert), a.id).toBe(false)
      expect(a.hinweise.length, a.id).toBe(3)
      expect(a.stufe).toBe(2)
      expect(a.erklaerung?.schachtelMitmach, a.id).toBeTruthy()
      expect(z.schachtel, a.id).toBeTruthy()
    }
  })
  it('schwer: Gesamtzahl höchstens 30 und gleich Schachteln mal n', () => {
    for (const a of liste.filter((x) => x.schwierigkeit === 3)) {
      const m = a.frage.match(/stehen (\d+) Schachteln.*Zusammen sind es (\d+) Stifte/)!
      expect(Number(m[1]) * a.zahl!.wert, a.id).toBe(Number(m[2]))
      expect(Number(m[2])).toBeLessThanOrEqual(30)
    }
  })
})
