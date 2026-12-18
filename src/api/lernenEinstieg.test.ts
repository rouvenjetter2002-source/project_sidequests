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
