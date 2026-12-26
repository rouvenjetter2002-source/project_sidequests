import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { dossierUebungen, fuerPapier } from './dossier'
import { RECHTECK_VORLAGEN } from './rechteckSpiel'
import { lektionSchritte } from './lektionSchritte'

const FERTIG = ['m6-1-figurenfolgen-terme', 'm6-2-wachsende-muster', 'm6-5-terme-alltag', 'm6-3-summen-klammern', 'm6-6-rechtecke-zahlentricks', 'm6-7-folgen-darstellen', 'm6-8-besondere-folgen', 'm6-9-mehrere-buchstaben', 'm6-10-flaechen-volumen', 'm6-11-klammern-formeln', 'm6-12-potenzen', 'm6-13-brueche', 'm6-14-formeln-umstellen', 'm6-15-flaechen-koerper', 'm6-16-begruenden', 'd15-1-einfach-zusammengesetzt']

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
            expect(!!(d.etikett || d.optionen || d.gitter || d.aussagen || d.zeichnen || d.rechteck?.flat().includes(null) || d.zeilen?.some((z) => z.includes('____'))), d.frage).toBe(true)
            /* Bild-Antworten: Die Lösung nennt nur den Buchstaben, und jede Antwort hat ihr Bild */
            if (d.optionenBild) { expect(d.loesung).toMatch(/^[A-F]$/); for (const o of d.optionen!) expect(d.optionenBild[o]).toContain('<svg') }
            else if (d.optionen) expect(d.optionen['ABCDEF'.indexOf(d.loesung[0])]).toBe(d.loesung.slice(3))
          }
        }
        const ids = seiten.flat().map((d) => d.id)
        expect(new Set(ids).size, 'keine Aufgabe doppelt').toBe(ids.length)
        alle.add(ids.join())
      }
      expect(alle.size, 'jedes Kind hat andere Aufgaben').toBe(6)
    })
  }
  it('Lektion 5: jeder der zwölf Aufgabentypen geht auch auf Papier', () => {
    for (const v of RECHTECK_VORLAGEN) for (const a of aufgabenPool.filter((x) => x.vorlage === v)) {
      const d = fuerPapier(a)
      expect(d, a.id).not.toBeNull()
      expect(d!.frage, a.id).not.toMatch(/Stecke|Schnur|Griff|Lege |Korb|Karte/)
      if (a.spiel?.art === 'rSchnitt') {
        /* Teil links und rechts zusammen sind das ganze Beet */
        const { beet, stelle, seite } = a.spiel
        expect(d!.loesung.startsWith(seite === 'rechts' ? `${beet.kurz - stelle} m` : `${beet.lang > 1 ? beet.lang : ''}n+${stelle} m`) || stelle === 0, d!.loesung).toBe(true)
      }
    }
  })
  it('gleicher Samen: gleiche Aufgaben', () => {
    expect(dossierUebungen(['tv-4-2', 'tv-5-1'], 'x')).toEqual(dossierUebungen(['tv-4-2', 'tv-5-1'], 'x'))
  })
})
