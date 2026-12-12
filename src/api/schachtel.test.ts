import { describe, it, expect } from 'vitest'
import { schachtelAufgaben } from './vorlagen'
import { lernzielVon } from './lernziele'

describe('Schachtel mit n Stiften', () => {
  const liste = schachtelAufgaben('m6', 2)
  it('gehört zu Lernziel tv-2-1 und hat Aufgaben in allen drei Stufen', () => {
    expect(lernzielVon('schachtel')?.id).toBe('tv-2-1')
    for (const s of [1, 2, 3]) expect(liste.filter((a) => a.schwierigkeit === s).length).toBeGreaterThanOrEqual(24)
  })
  it('eindeutige Nummern, Fehlerantworten verschieden und falsch, 3 Hinweise, Bild und Erklärung vorhanden', () => {
    expect(new Set(liste.map((a) => a.id)).size).toBe(liste.length)
    for (const a of liste) {
      const z = a.zahl!
      expect(z.wert, a.id).toBeGreaterThanOrEqual(2)
      expect(z.wert, a.id).toBeLessThanOrEqual(40)
      const f = z.fehler!.map((x) => x.wert)
      expect(new Set(f).size, a.id).toBe(f.length)
      expect(f.includes(z.wert), a.id).toBe(false)
      expect(a.hinweise.length, a.id).toBe(3)
      expect(a.stufe).toBe(2)
      expect(a.erklaerung?.schachtelMitmach, a.id).toBeTruthy()
      expect(z.schachtel, a.id).toBeTruthy()
    }
  })
  it('die Rechnung zum Fragetext stimmt', () => {
    for (const a of liste) {
      const k = Number(a.frage.match(/(?:stehen|steht) (\d+) Schachtel/)![1])
      const r = Number(a.frage.match(/und (\d+) einzelne/)?.[1] ?? 0)
      const n = a.zahl!.wert
      if (a.zahl!.etikett === 'n =') {
        const gesamt = Number(a.frage.match(/Zusammen sind es (\d+) Stifte/)![1])
        expect(k * n + r, a.id).toBe(gesamt)
      } else {
        expect(Number(a.frage.match(/n = (\d+)/)![1]) * k + r, a.id).toBe(n)
      }
      expect(a.zahl!.schachtel!.anzahl, a.id).toBe(k)
    }
  })
})
