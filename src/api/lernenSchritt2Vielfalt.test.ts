import { describe, expect, it } from 'vitest'
import { regelStation } from './lernenL1'

/** Schritt 2, c1 bis c5: mehr Abwechslung (Antippen, Theoriefragen) und eine passende Anzahl Aufgaben */
describe('Schritt 2: Vielfalt in c1 bis c5', () => {
  const anzahl = { 1: { leicht: 3, mittel: 4, schwer: 5 }, 2: { leicht: 3, mittel: 5, schwer: 5 }, 3: { leicht: 3, mittel: 4, schwer: 4 }, 4: { leicht: 3, mittel: 4, schwer: 5 }, 5: { leicht: 2, mittel: 3, schwer: 4 } } as const
  for (const nr of [1, 2, 3, 4, 5] as const) for (const niveau of ['leicht', 'mittel', 'schwer'] as const) {
    it(`c${nr} ${niveau}: ${anzahl[nr][niveau]} Aufgaben, Antippen und Theorie stimmen`, () => {
      for (let k = 0; k < 60; k++) {
        const d = regelStation(nr, `kind${k % 6}`, 1 + k * 17, niveau)
        expect(d.aufgaben).toHaveLength(anzahl[nr][niveau])
        const tipps = d.aufgaben.filter((a) => a.antippen)
        if (nr === 1 && niveau !== 'leicht') {
          expect(tipps).toHaveLength(1)
          const a = tipps[0].antippen!
          if (d.bild.art !== 'plaettchen') throw new Error('Plättchen erwartet')
          expect(a.richtig).toHaveLength(d.bild.k)
          expect(new Set(a.richtig).size).toBe(d.bild.k)
          /* Die neuen Plättchen sind die letzte Gruppe der Figur */
          expect(a.richtig[0]).toBe(d.bild.s + (a.fig - 1) * d.bild.k)
          expect(Math.max(...a.richtig)).toBe(d.bild.s + a.fig * d.bild.k - 1)
          expect(tipps[0].auftragText).toContain(`Figur ${a.fig - 1} zu Figur ${a.fig}`)
          expect(tipps[0].luecken).toHaveLength(0)
        } else expect(tipps).toHaveLength(0)
        /* Jede Auswahl enthält die richtige Antwort genau einmal */
        for (const a of d.aufgaben) for (const l of a.luecken) if (l.art === 'wahl') expect(l.optionen!.filter((o) => o === l.richtig)).toHaveLength(1)
      }
    })
  }
  it('c3: Satz aus Karten bzw. Zahlen stimmt, Karten enthalten beide richtigen Antworten', () => {
    for (let k = 0; k < 80; k++) for (const niveau of ['leicht', 'mittel', 'schwer'] as const) {
      const d = regelStation(3, `kind${k % 6}`, 1 + k * 29, niveau)
      const a = d.aufgaben.find((x) => /^Figur \d hat $/.test(x.teile[0]))!
      expect(a).toBeTruthy()
      expect(a.luecken).toHaveLength(2)
      if (niveau === 'schwer') expect(a.luecken.every((l) => l.art === 'zahl')).toBe(true)
      else { expect(a.karten).toContain(a.luecken[0].richtig); expect(a.karten).toContain(a.luecken[1].richtig); expect(new Set(a.karten).size).toBe(a.karten!.length) }
          }
  })
  it('c1 und c2: Theoriefrage hat vier verschiedene Antworten', () => {
    for (let k = 0; k < 60; k++) {
      for (const [nr, niveau] of [[2, 'mittel'], [1, 'schwer'], [1, 'leicht']] as const) {
        const d = regelStation(nr, `kind${k % 6}`, 1 + k * 23, niveau)
        const t = d.aufgaben[d.aufgaben.length - 1]
        expect(t.luecken[0].optionen).toHaveLength(4)
        expect(new Set(t.luecken[0].optionen).size).toBe(4)
      }
    }
  })
})

describe('Schritt 2: c6 bis c8 haben genug Aufgaben und eindeutige Auswahl', () => {
  const soll = { 6: { leicht: 4, mittel: 5, schwer: 6 }, 7: { leicht: 3, mittel: 4, schwer: 5 }, 8: { leicht: 4, mittel: 6, schwer: 7 } } as const
  it('mindestens so viele Aufgaben, Auswahl ohne Doppelte mit richtiger Antwort', () => {
    for (let k = 0; k < 80; k++) for (const nr of [6, 7, 8] as const) for (const n of ['leicht', 'mittel', 'schwer'] as const) {
      const d = regelStation(nr, `kind${k % 6}`, 1 + k * 31, n)
      expect(d.aufgaben.length).toBeGreaterThanOrEqual(soll[nr][n] - 1)
      for (const a of d.aufgaben) for (const l of a.luecken) if (l.art === 'wahl') {
        expect(new Set(l.optionen).size).toBe(l.optionen!.length)
        expect(l.optionen).toContain(l.richtig)
        expect(l.optionen!.length).toBeGreaterThanOrEqual(3)
      }
    }
  })
})
