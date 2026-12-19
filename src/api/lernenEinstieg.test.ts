import { describe, expect, it } from 'vitest'
import { regelStation } from './lernenL1'

/** Der Einstieg in Schritt 2 zeigt eine Beispielreihe mit anderen Zahlen. Sie muss stimmen und darf die Aufgabe nicht verraten. */
describe('Einstieg mit Beispielreihe (Schritt 2)', () => {
  for (const niveau of ['mittel', 'schwer'] as const) {
    for (const nr of [1, 2, 3, 4, 5, 6, 7] as const) {
      it(`c${nr} ${niveau}: Reihe stimmt, Zuwachs ist neu, Sätze passen`, () => {
        const zuwachs = new Set<number>()
        for (let k = 0; k < 40; k++) {
          const d = regelStation(nr, `kind${k % 6}`, 1 + k * 31, niveau)
          const ei = d.einstieg
          expect(ei, 'Einstieg fehlt').toBeTruthy()
          if (!ei) continue
          expect(ei.saetze.length).toBe(3)
          ei.reihe.forEach((z, i) => expect(z).toBe(ei.reihe[0] + ei.e * i))
          if (ei.reihe2 && ei.e2) ei.reihe2.forEach((z, i) => expect(z).toBe(ei.reihe2![0] + ei.e2! * i))
          /* Der Zuwachs des Beispiels kommt in der Aufgabe nicht vor */
          const belegt = new Set<number>()
          if (d.bild.art === 'plaettchen') belegt.add(d.bild.k)
          if (d.bild.art === 'zahlen') for (const re of d.bild.reihen) for (let i = 0; i + 1 < re.zahlen.length; i++) { const a = re.zahlen[i]; const b = re.zahlen[i + 1]; if (a !== null && b !== null) belegt.add(b - a) }
          expect(belegt.has(ei.e), `Zuwachs ${ei.e} kommt in der Aufgabe vor`).toBe(false)
          if (ei.e2) expect(ei.e2).not.toBe(ei.e)
          for (const t of ei.saetze) {
            expect(t).not.toMatch(/\b(mal|plus|minus)\b|⋅|·|\*/i)
            expect(t.length).toBeGreaterThan(10)
          }
          zuwachs.add(ei.reihe[0] * 100 + ei.e)
        }
        expect(zuwachs.size, 'zu wenig verschiedene Beispiele').toBeGreaterThan(5)
      })
    }
  }
  it('leicht und c8 haben keinen Einstieg mit Beispielreihe', () => {
    expect(regelStation(1, 'kind1', 1, 'leicht').einstieg).toBeUndefined()
    expect(regelStation(8, 'kind1', 1, 'mittel').einstieg).toBeUndefined()
  })
})

import { einsetzenStation, termStation } from './lernenL1'

describe('Einstieg mit Plättchen-Bild und Rechnung (Schritt 3 und 4)', () => {
  const faelle: ['d' | 'e', number][] = [[ 'd', 1 ], ['d', 2], ['d', 3], ['d', 4], ['d', 5], ['d', 6], ['e', 3], ['e', 4], ['e', 5]]
  for (const niveau of ['mittel', 'schwer'] as const) for (const [ort, nr] of faelle) {
    it(`${ort}${nr} ${niveau}: Rechnungen stimmen, Zuwachs und Startstück sind neu, Sätze passen`, () => {
      const beispiele = new Set<string>()
      for (let k = 0; k < 40; k++) {
        const d = ort === 'd' ? termStation(nr as 1, `kind${k % 6}`, 1 + k * 31, niveau) : einsetzenStation(nr as 3, `kind${k % 6}`, 1 + k * 31, niveau)
        const ei = d.einstieg!
        expect(ei, 'Einstieg fehlt').toBeTruthy()
        const dm = ei.demo!
        expect(dm, 'Plättchen-Einstieg fehlt').toBeTruthy()
        expect(dm.schritte).toHaveLength(ei.saetze.length)
        expect(ei.saetze.length).toBeGreaterThanOrEqual(4)
        /* Das Beispiel hat andere Zahlen als die Aufgabe */
        if (d.bild.art === 'plaettchen') { expect(d.bild.k).not.toBe(dm.k); expect(d.bild.s).not.toBe(dm.s) }
        expect(ei.e).toBe(dm.k)
        expect(ei.reihe[0] - ei.e).toBe(dm.s)
        /* Schritte bauen aufeinander auf, die leuchtende Figur ist im Bild (nur e3 zeigt bewusst Figur 20 ausserhalb) */
        let vorher = 0
        for (const st of dm.schritte) {
          expect(st.teile).toBeGreaterThanOrEqual(vorher)
          expect(st.teile).toBeLessThanOrEqual(dm.teile.length)
          vorher = st.teile
          if (st.fig !== undefined && !(ort === 'e' && nr === 3)) expect(dm.figuren).toContain(st.fig)
        }
        expect(dm.schritte[dm.schritte.length - 1].teile).toBe(dm.teile.length)
        /* Sprache: Zeichen statt Wörter, Terme mit Buchstaben ohne Malzeichen */
        const text = [...ei.saetze, ...dm.teile.map((t) => t.t)].join(' | ')
        for (const t of ei.saetze) expect(t).not.toMatch(/\b(mal|plus|minus)\b/i)
        expect(text).not.toMatch(/\d\s*[⋅*·]\s*n\b|\bn\s*[⋅*·]/)
        /* Rechnungen im Text stimmen */
        for (const m of text.matchAll(/(\d+) \+ (\d+) ⋅ (\d+) = (\d+)/g)) expect(Number(m[1]) + Number(m[2]) * Number(m[3])).toBe(Number(m[4]))
        for (const m of text.matchAll(/(\d+) ⋅ (\d+) \+ (\d+) = (\d+)/g)) expect(Number(m[1]) * Number(m[2]) + Number(m[3])).toBe(Number(m[4]))
        for (const m of text.matchAll(/(\d+) − (\d+) = (\d+)/g)) expect(Number(m[1]) - Number(m[2])).toBe(Number(m[3]))
        for (const m of text.matchAll(/(\d+) ÷ (\d+) = (\d+)/g)) expect(Number(m[1]) / Number(m[2])).toBe(Number(m[3]))
        beispiele.add(`${dm.s}|${dm.k}`)
      }
      expect(beispiele.size, 'zu wenig verschiedene Beispiele').toBeGreaterThan(5)
    })
  }
  it('leicht, e1 und e2 haben keinen Einstieg mit Beispielreihe', () => {
    expect(termStation(1, 'kind1', 1, 'leicht').einstieg).toBeUndefined()
    expect(einsetzenStation(1, 'kind1', 1, 'mittel').einstieg).toBeUndefined()
    expect(einsetzenStation(2, 'kind1', 1, 'schwer').einstieg).toBeUndefined()
  })
})
