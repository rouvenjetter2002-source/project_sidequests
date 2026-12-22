import { describe, expect, it } from 'vitest'
import { LEKTIONEN } from './lektionen'
import { lektionSchritte } from './lektionSchritte'

/** «Rechtecke und Beweise» ist noch nicht gebaut und hat keine Theorie. */
/** Einstieg am Beamer: Jeder Schritt jeder fertigen Lektion hat eine Theorie mit Merksatz, und keine Frage verrät ihre Antwort */
describe('Einstieg am Beamer', () => {
  for (const l of LEKTIONEN.filter((x) => !x.inArbeit && x.id !== 'm6-4-produkte-teilbarkeit')) for (const n of ['leicht', 'mittel', 'schwer'] as const) {
    it(`${l.name}, ${n}: jeder Schritt lässt sich zeigen, auch mit anderen Zahlen`, () => {
      for (let samen = 1; samen <= 12; samen++) for (const s of lektionSchritte(l.id, n, 'beamer', samen, undefined, undefined, {})) {
        const t = s.stationen.find((st) => st.theorie)?.theorie
        expect(t, s.titel).toBeTruthy()
        expect(t!.merke.length).toBeGreaterThan(10)
        expect(t!.schritte.some((x) => x.frage), s.titel).toBe(true)
        for (const x of t!.schritte) if (x.frage) expect(x.tafel?.join(' ') ?? '').not.toContain(`${x.frage.vor}${x.frage.richtig}`)
      }
    })
  }
})
