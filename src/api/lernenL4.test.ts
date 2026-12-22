import { describe, expect, it } from 'vitest'
import { kurzeVon, langeVon, latteBreite, latteTerm, lektion4Niveau, seedsFuerPlatzL4 } from './lernenL4'
import { termGleich, termWert } from './termPruefen'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
describe('Lektion 4: Bretter legen', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen stimmen, alles hat Platz auf der Werkbank, Hinweise verraten nichts`, () => {
      for (let i = 0; i < 400; i++) {
        const l = lektion4Niveau(niveau, `kind${i}`)[0].stationen[0].latte!
        expect(l.aufgaben).toHaveLength(niveau === 'leicht' ? 3 : 4)
        const [bauen, term, besser, eigene] = l.aufgaben
        for (const a of [bauen, term, besser]) {
          expect(a.kurz!).toBeLessThanOrEqual(14); expect(a.lang!).toBeGreaterThan(0)
          /* Mit den Stücken im Vorrat lässt sich die Länge wirklich legen, und sie hat Platz */
          const [x, y = 0] = l.stuecke
          expect([0, 1, 2, 3, 4].some((j) => a.kurz! - j * y >= 0 && (a.kurz! - j * y) % x === 0)).toBe(true)
          expect(latteBreite([...Array.from({ length: a.lang! }, () => 0), a.kurz!])).toBeLessThanOrEqual(100)
          expect(latteBreite(a.start)).toBeLessThanOrEqual(100)
          const t = latteTerm(a.lang!, a.kurz!)
          expect(termWert(t, 7)).toBe(a.lang! * 7 + a.kurz!)
          expect(a.danach).toContain(t); expect(a.hinweise.join(' ')).not.toContain(t)
        }
        expect(langeVon(term.start)).toBe(term.lang); expect(kurzeVon(term.start)).toBe(term.kurz)
        expect(termGleich(term.start.map((x) => x || 'n').join('+'), latteTerm(term.lang!, term.kurz!))).toBe(true)
        expect(langeVon(besser.start) === besser.lang && kurzeVon(besser.start) === besser.kurz).toBe(false)
        expect(!!eigene).toBe(niveau !== 'leicht')
      }
    })
    it(`${niveau}: 36 Kinder einer Klasse haben verschiedene Aufgaben`, () => {
      const alle = new Set(Array.from({ length: 36 }, (_, p) => JSON.stringify(lektion4Niveau(niveau, 'k', seedsFuerPlatzL4(niveau, 'klasse', p))[0].stationen[0])))
      expect(alle.size).toBe(36)
    })
  }
})
