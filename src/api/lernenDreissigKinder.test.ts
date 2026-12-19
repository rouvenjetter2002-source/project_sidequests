import { describe, expect, it } from 'vitest'
import { klassenKind, lektion1Niveau, seedsFuerPlatz } from './lernenL1'

/** Jedes Kind andere Zahlen: 30 Kinder einer Klasse bekommen in derselben Station nie dieselbe Aufgabe (alle Schritte, alle Niveaus). */
const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const

describe('Lektion «Muster und Terme»: 30 Kinder, keine zwei gleich', () => {
  for (const niveau of NIVEAUS) {
    for (const klasse of ['1a', '3c']) {
      it(`${niveau}, Klasse ${klasse}: jede Station hat für 30 Kinder 30 verschiedene Aufgaben`, () => {
        const proKind = Array.from({ length: 30 }, (_, platz) => lektion1Niveau(niveau, klassenKind(klasse), 1, platz, klasse, seedsFuerPlatz(niveau, klasse, platz)))
        const doppelt: string[] = []
        proKind[0].forEach((schritt, si) => {
          schritt.stationen.forEach((st, ti) => {
            const gesehen = new Set<string>()
            for (const schritte of proKind) {
              const schluessel = JSON.stringify({ ...schritte[si].stationen[ti], erklaerung: undefined })
              if (gesehen.has(schluessel)) { doppelt.push(`${schritt.id} ${st.id}`); break }
              gesehen.add(schluessel)
            }
          })
        })
        expect(doppelt).toEqual([])
      })
    }
  }
  it('dasselbe Kind bekommt jedes Mal dieselben Aufgaben', () => {
    expect(seedsFuerPlatz('mittel', '1a', 7)).toEqual(seedsFuerPlatz('mittel', '1a', 7))
  })
})
