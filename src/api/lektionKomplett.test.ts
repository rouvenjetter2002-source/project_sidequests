import { describe, expect, it } from 'vitest'
import { LEKTIONEN } from './lektionen'
import { aufgabenPool } from './dummyAufgaben'
import { lernzielVon } from './lernziele'
import { antwortDer, erklaerungFuer } from './erklaerungAufgabe'
import { ICH_KANN } from './lernenKontrolle'
import { PLAKAT_ZIELE } from './plakatZiele'
import { lektionKontrolle, lektionSchritte } from './lektionSchritte'

/* Die Abnahme einer Lektion. Eine neue fertige Lektion kommt in diese Liste; ist etwas vergessen, wird der Test rot.
   Die Regeln stehen in docs/ABNAHME-LEKTION.md. */
const FERTIG = ['m6-1-figurenfolgen-terme', 'm6-2-wachsende-muster']
const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const

for (const id of FERTIG) {
  const lektion = LEKTIONEN.find((l) => l.id === id)!
  describe(`Abnahme: ${lektion.name}`, () => {
    for (const niveau of NIVEAUS) {
      const schritte = lektionSchritte(id, niveau, 'abnahme', 1, undefined, undefined, {})
      const ziele = [...new Set(schritte.map((s) => s.lernziel))]
      it(`${niveau}: jedes Lernziel hat Aufgaben, Erklärung, Plakat, «Ich kann»-Satz und kommt in der Lernkontrolle vor`, () => {
        const kontrolle = new Set(lektionKontrolle(id, niveau, 'abnahme', 1, undefined, undefined).map((k) => k.lernziel))
        for (const z of ziele) {
          const aufgaben = aufgabenPool.filter((a) => lernzielVon(a.vorlage)?.id === z)
          expect(aufgaben.length, `${z}: Übungsaufgaben`).toBeGreaterThan(0)
          for (const s of [1, 2, 3]) expect(aufgaben.filter((a) => a.schwierigkeit === s).length, `${z}: Schwierigkeit ${s}`).toBeGreaterThanOrEqual(12)
          expect(aufgaben.some((a) => a.zahl), `${z}: Eingabe-Aufgaben`).toBe(true)
          expect(PLAKAT_ZIELE, `${z}: Plakat`).toContain(z)
          expect(ICH_KANN[z], `${z}: Ich kann`).toBeTruthy()
          expect(kontrolle.has(z), `${z}: Lernkontrolle`).toBe(true)
        }
      })
      it(`${niveau}: jede Übungsaufgabe hat eine Erklärung, die ihre Frage beantwortet`, () => {
        for (const z of ziele) for (const a of aufgabenPool.filter((x) => lernzielVon(x.vorlage)?.id === z)) {
          const e = erklaerungFuer(a)
          expect(e, `${a.id}: Erklärung fehlt`).not.toBeNull()
          expect(e!.karten[e!.karten.length - 2].richtig, a.id).toBe(antwortDer(a).richtig)
        }
      })
      it(`${niveau}: Wer von Figuren einer Folge liest, sieht sie oder alle ihre Zahlen`, () => {
        for (const z of ziele) for (const a of aufgabenPool.filter((x) => lernzielVon(x.vorlage)?.id === z)) {
          if (!/Figur|Folge/.test(a.frage)) continue
          const sichtbar = !!(a.folge || a.legen || a.plaettchenFolge || a.zahl?.reihe || a.tabelle)
          const alleZahlen = (a.frage.match(/\d+/g) ?? []).length >= 2 || a.antworten.length >= 4
          expect(sichtbar || alleZahlen, `${a.id}: ${a.frage}`).toBe(true)
          if (a.vorlage?.startsWith('quadrat-') && a.vorlage !== 'quadrat-fliesen' && !/^Bei welcher Folge/.test(a.frage)) expect(a.plaettchenFolge, a.id).toBeDefined()
        }
      })
    }
  })
}
