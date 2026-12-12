import { describe, expect, it } from 'vitest'
import { zweiAngabenAufgaben, zahlenreiheAufgaben, miaFehlerAufgaben, folgenVergleichenAufgaben } from './vorlagen'
import { lernzielVon } from './lernziele'

const alle = {
  'zwei-angaben': zweiAngabenAufgaben('m6', 1),
  zahlenreihe: zahlenreiheAufgaben('m6', 1),
  'mia-fehler': miaFehlerAufgaben('m6', 1),
  'folgen-vergleichen': folgenVergleichenAufgaben('m6', 1),
}
describe('Schwere Aufgaben Level 1', () => {
  for (const [name, liste] of Object.entries(alle)) {
    it(`${name}: genug Aufgaben, alle schwer oder mittel, Lernziel, Rückmeldungen ohne die richtige Zahl, ≤ 50`, () => {
      expect(liste.length, name).toBeGreaterThanOrEqual(18)
      const ids = new Set(liste.map((a) => a.id))
      expect(ids.size, name).toBe(liste.length)
      for (const a of liste) {
        expect(lernzielVon(a.vorlage)?.id, a.id).toMatch(/^tv-1-/)
        expect(a.zahl!.wert, a.id).toBeGreaterThan(0)
        expect(a.zahl!.wert, a.id).toBeLessThanOrEqual(50)
        const werte = a.zahl!.fehler!.map((f) => f.wert)
        expect(new Set(werte).size, a.id).toBe(werte.length)
        expect(werte, a.id).not.toContain(a.zahl!.wert)
        expect(a.hinweise!.length, a.id).toBe(3)
        expect(a.schwierigkeit, a.id).toBeGreaterThanOrEqual(2)
      }
    })
  }
  it('Zahlenreihe: die Reihe hat gleiche Sprünge und die Lösung steht an der Lücke', () => {
    for (const a of alle.zahlenreihe) {
      const r = a.zahl!.reihe!
      r.zahlen.slice(1).forEach((x, i) => expect(x - r.zahlen[i], a.id).toBe(r.sprung))
      expect(a.zahl!.wert, a.id).toBe(r.zahlen[r.luecke])
      expect(r.luecke, a.id).toBeGreaterThan(0)
    }
  })
  it('Folgen vergleichen: B liegt bei der Antwort zum ersten Mal vorne', () => {
    for (const a of alle['folgen-vergleichen']) {
      const v = a.zahl!.vergleich!
      const n = a.zahl!.wert
      expect(v.antwort, a.id).toBe(n)
      expect(v.b[n - 1], a.id).toBeGreaterThan(v.a[n - 1])
      expect(v.b[n - 2], a.id).toBeLessThanOrEqual(v.a[n - 2])
    }
  })
})
