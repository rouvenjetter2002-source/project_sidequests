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
  it('Zahlenreihe: die Lösung passt zur Reihe', () => {
    for (const a of alle.zahlenreihe) {
      const zahlen = a.frage.split('? ')[1].split(', ').map((x) => (x === '☐' ? NaN : Number(x)))
      const i = zahlen.findIndex(Number.isNaN)
      const z = zahlen[0 === i ? 1 : 1] - zahlen[0]
      const nachbar = i > 0 ? zahlen[i - 1] + (Number.isNaN(zahlen[1]) ? NaN : z) : NaN
      if (i > 1) expect(a.zahl!.wert, a.id).toBe(zahlen[i - 1] + (zahlen[1] - zahlen[0]))
      void nachbar
    }
  })
  it('Folgen vergleichen: B liegt bei der Antwort zum ersten Mal vorne', () => {
    for (const a of alle['folgen-vergleichen']) {
      const m = a.frage.match(/Folge A: Figur 1 hat (\d+).*?kommen (\d+) dazu\. Folge B: Figur 1 hat (\d+).*?kommen (\d+) dazu/)!
      const [a0, za, b0, zb] = m.slice(1).map(Number)
      const n = a.zahl!.wert
      expect(b0 + (n - 1) * zb, a.id).toBeGreaterThan(a0 + (n - 1) * za)
      expect(b0 + (n - 2) * zb, a.id).toBeLessThanOrEqual(a0 + (n - 2) * za)
    }
  })
})
