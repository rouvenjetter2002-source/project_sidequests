import { describe, expect, it } from 'vitest'
import { lektion1Niveau, vorschauSchritt1 } from './lernenL1'

/** Rechnungen stehen mit Zeichen (⋅ + − ÷), nie in Worten. Erlaubt: «jedes Mal», «Malzeichen». */
const VERBOTEN = /(?<!jedes )(?<!Jedes )\bMal\b(?!zeichen)|\bmal\b|\bplus\b|\bPlus\b|\bminus\b|\bMinus\b|geteilt durch|Mal-Aufgabe|Malnehmen|malgenommen/

describe('Zeichen statt Wörter in allen Lektions-Texten', () => {
  it('kein «mal», «plus», «minus» als Rechenwort', () => {
    for (const niveau of ['leicht', 'mittel', 'schwer'] as const) for (let k = 0; k < 40; k++) {
      const seeds: Record<string, number> = {}
      for (const id of ['b', 'c', 'd', 'e']) for (let i = 1; i <= 9; i++) seeds[`${id}${i}`] = 1 + k * 7
      for (const s of [...lektion1Niveau(niveau, `kind${k}`, 1, undefined, undefined, seeds), ...vorschauSchritt1(`kind${k}`, niveau, seeds)]) {
        const text = JSON.stringify(s)
        const treffer = VERBOTEN.exec(text)
        expect(treffer, `${niveau} ${s.id}: …${treffer ? text.slice(Math.max(0, treffer.index - 60), treffer.index + 40) : ''}…`).toBeNull()
      }
    }
  })
})
