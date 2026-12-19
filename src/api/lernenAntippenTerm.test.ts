import { describe, expect, it } from 'vitest'
import { einsetzenStation, termStation } from './lernenL1'

/** Schritt 3 und 4: Plättchen antippen (d1, d2, e2). Die richtigen Plättchen werden aus dem Bild neu nachgerechnet. */
describe('Plättchen antippen in Schritt 3 und 4', () => {
  for (const niveau of ['mittel', 'schwer'] as const) {
    for (const [name, bau] of [['d1', (k: string, s: number) => termStation(1, k, s, niveau)], ['d2', (k: string, s: number) => termStation(2, k, s, niveau)], ['e2', (k: string, s: number) => einsetzenStation(2, k, s, niveau)]] as const) {
      it(`${name} ${niveau}: genau eine Antipp-Aufgabe, die richtigen Plättchen stimmen mit dem Bild`, () => {
        for (let k = 0; k < 120; k++) {
          const d = bau(`kind${k % 6}`, 1 + k * 29)
          if (d.bild.art !== 'plaettchen') throw new Error('Plättchen-Bild erwartet')
          const { s, k: zu } = d.bild
          const tipps = d.aufgaben.filter((a) => a.antippen)
          expect(tipps).toHaveLength(1)
          const a = tipps[0]
          const q = a.antippen!.fig
          const r = a.antippen!.richtig
          /* Alles liegt in den Gruppen der Figur (nicht im Startstück) und ist lückenlos */
          expect(Math.min(...r)).toBeGreaterThanOrEqual(s)
          expect(Math.max(...r)).toBeLessThan(s + q * zu)
          expect(r.length % zu).toBe(0)
          expect([...r].sort((x, y) => x - y)).toEqual(Array.from({ length: r.length }, (_, i) => Math.min(...r) + i))
          /* Die letzte Gruppe ist dabei (Sprung) oder die erste (alle Gruppen) */
          const t = r.length / zu
          if (name !== 'e2') expect(Math.max(...r)).toBe(s + q * zu - 1)
          else { expect(Math.min(...r)).toBe(s); expect(t).toBe(q) }
          if (name !== 'e2') expect(q - t).toBeGreaterThanOrEqual(1)
          expect(a.antippen!.fertigText).toContain(`${t} Gruppen`)
          expect(a.antippen!.fertigText).toContain(`${zu} Plättchen`)
          expect(a.luecken).toHaveLength(0)
          expect(a.hinweise.length).toBeGreaterThanOrEqual(2)
          /* Der erste Hinweis und der Tipp nennen keine Zahl der Lösung */
          expect(a.hinweise[0]).not.toMatch(/\d/)
          /* Buchstaben ohne Malzeichen */
          expect(a.auftragText ?? '').not.toMatch(/\dn⋅|\d\*n|\d·n/)
        }
      })
    }
  }
  it('leicht hat keine Antipp-Aufgaben in Schritt 3 und 4', () => {
    for (let k = 0; k < 30; k++) for (const nr of [1, 2] as const) expect(termStation(nr, `kind${k}`, 1 + k, 'leicht').aufgaben.some((a) => a.antippen)).toBe(false)
  })
})
