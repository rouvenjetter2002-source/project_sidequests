import { describe, expect, it } from 'vitest'
import { dossierUebungen } from './dossier'
import { lektionSchritte } from './lektionSchritte'

const FERTIG = ['m6-1-figurenfolgen-terme', 'm6-2-wachsende-muster', 'm6-5-terme-alltag', 'm6-3-summen-klammern']

describe('Übungsseiten im Dossier', () => {
  for (const id of FERTIG) for (const niveau of ['leicht', 'mittel', 'schwer'] as const) {
    it(`${id} ${niveau}: 6 Aufgaben pro Schritt, 2 pro Schwierigkeit, alle auf Papier lösbar`, () => {
      const ziele = lektionSchritte(id, niveau, '7', 1, undefined, undefined, {}).map((s) => s.lernziel)
      const alle = new Set<string>()
      for (let k = 0; k < 6; k++) {
        const seiten = dossierUebungen(ziele, `kind-${k}-${id}`)
        expect(seiten.length).toBe(ziele.length)
        for (const [i, seite] of seiten.entries()) {
          expect(seite.map((d) => d.stufe), ziele[i]).toEqual([1, 1, 2, 2, 3, 3])
          for (const d of seite) {
            expect(d.frage).not.toMatch(/Tippe|Lege |Wische|Färbe|blau|orange/)
            expect(`${d.frage} ${d.loesung} ${d.weg ?? ''}`).not.toMatch(/undefined|NaN|null/)
            expect(d.loesung.length, d.frage).toBeGreaterThan(0)
            /* Jede Aufgabe hat einen Platz für die Antwort */
            expect(!!(d.etikett || d.optionen || d.gitter || d.aussagen || d.zeichnen), d.frage).toBe(true)
            if (d.optionen) expect(d.optionen['ABCDEF'.indexOf(d.loesung[0])]).toBe(d.loesung.slice(3))
          }
        }
        const ids = seiten.flat().map((d) => d.id)
        expect(new Set(ids).size, 'keine Aufgabe doppelt').toBe(ids.length)
        alle.add(ids.join())
      }
      expect(alle.size, 'jedes Kind hat andere Aufgaben').toBe(6)
    })
  }
  it('gleicher Samen: gleiche Aufgaben', () => {
    expect(dossierUebungen(['tv-4-2', 'tv-5-1'], 'x')).toEqual(dossierUebungen(['tv-4-2', 'tv-5-1'], 'x'))
  })
})
