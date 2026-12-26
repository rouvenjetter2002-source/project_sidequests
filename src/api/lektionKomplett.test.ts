import { describe, expect, it } from 'vitest'
import { LEKTIONEN } from './lektionen'
import { aufgabenPool } from './dummyAufgaben'
import { gehoertZu } from './lernziele'
import { antwortDer, erklaerungFuer } from './erklaerungAufgabe'
import { ICH_KANN } from './lernenKontrolle'
import { PLAKAT_ZIELE } from './plakatZiele'
import { lektionKontrolle, lektionSchritte } from './lektionSchritte'

/* Die Abnahme einer Lektion. Eine neue fertige Lektion kommt in diese Liste; ist etwas vergessen, wird der Test rot.
   Die Regeln stehen in docs/ABNAHME-LEKTION.md. */
const FERTIG = ['m6-1-figurenfolgen-terme', 'm6-2-wachsende-muster', 'm6-5-terme-alltag', 'm6-3-summen-klammern', 'm6-6-rechtecke-zahlentricks', 'm6-7-folgen-darstellen', 'm6-8-besondere-folgen', 'm6-9-mehrere-buchstaben', 'm6-10-flaechen-volumen', 'm6-11-klammern-formeln', 'm6-12-potenzen', 'm6-13-brueche', 'm6-14-formeln-umstellen', 'm6-15-flaechen-koerper', 'm6-16-begruenden', 'd15-1-einfach-zusammengesetzt']
/** Abgenommen, aber noch nicht freigeschaltet: Die Lehrperson entscheidet, wann die Kinder sie sehen */
const WARTET: string[] = ['d15-1-einfach-zusammengesetzt']
/* Spiele, bei denen das Kind Zahlen, Terme, Wörter oder Sätze eintippt */
const EINTIPPEN = ['aSchild', 'aDetektiv', 'aErfinden', 'aKlecks', 'rTerm', 'rTabelle', 'rFinden', 'rKette', 'rLesen', 'rGegen', 'rBeweis', 'sFall', 'sForm']
const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const

for (const id of FERTIG) {
  const lektion = LEKTIONEN.find((l) => l.id === id)!
  describe(`Abnahme: ${lektion.name}`, () => {
    it('Kinder sehen die Lektion, und ihre Lernziele sind pro Niveau genau die der Schritte', () => {
      expect(!!lektion.inArbeit).toBe(WARTET.includes(id))
      /* Lektion 1 zeigt tv-1-2 als Teil von «Muster weiterbauen» */
      if (id !== 'm6-1-figurenfolgen-terme') for (const niveau of NIVEAUS) expect([...lektion.niveaus[niveau].lernziele].sort()).toEqual([...new Set(lektionSchritte(id, niveau, 'abnahme', 1, undefined, undefined, {}).map((s) => s.lernziel))].sort())
    })
    for (const niveau of NIVEAUS) {
      const schritte = lektionSchritte(id, niveau, 'abnahme', 1, undefined, undefined, {})
      const ziele = [...new Set(schritte.map((s) => s.lernziel))]
      it(`${niveau}: jedes Lernziel hat Aufgaben, Erklärung, Plakat, «Ich kann»-Satz und kommt in der Lernkontrolle vor`, () => {
        const kontrolle = new Set(lektionKontrolle(id, niveau, 'abnahme', 1, undefined, undefined).map((k) => k.lernziel))
        for (const z of ziele) {
          const aufgaben = aufgabenPool.filter((a) => gehoertZu(a, z))
          expect(aufgaben.length, `${z}: Übungsaufgaben`).toBeGreaterThan(0)
          for (const s of [1, 2, 3]) expect(aufgaben.filter((a) => a.schwierigkeit === s).length, `${z}: Schwierigkeit ${s}`).toBeGreaterThanOrEqual(12)
          expect(aufgaben.some((a) => a.zahl || a.tabelle || EINTIPPEN.includes(a.spiel?.art ?? '')), `${z}: Eingabe-Aufgaben`).toBe(true)
          expect(PLAKAT_ZIELE, `${z}: Plakat`).toContain(z)
          expect(ICH_KANN[z], `${z}: Ich kann`).toBeTruthy()
          expect(kontrolle.has(z), `${z}: Lernkontrolle`).toBe(true)
        }
      })
      it(`${niveau}: zwei Sätze pro Zusammenfassung, auf schwer schreibt das Kind auch eigene Sätze`, () => {
        for (const s of schritte) expect(s.zusammenfassung, s.titel).toHaveLength(2)
        const eigene = schritte.filter((s) => s.stationen.some((st) => st.regel?.aufgaben.some((a) => a.frei) || st.zettelFehler?.frei || st.schilder?.frei || st.budget?.frei || st.rat?.frei || JSON.stringify(st).includes('"art":"satz"'))).length
        if (niveau === 'schwer') expect(eigene).toBeGreaterThanOrEqual(3)
      })
      it(`${niveau}: jede Frage der Lernkontrolle hat drei verschiedene Hinweise, keiner nennt die Lösung`, () => {
        for (let i = 0; i < 40; i++) for (const k of lektionKontrolle(id, niveau, `kind${i}`, 1, undefined, undefined)) for (const t of k.teile) {
          const h = t.hinweise ?? []
          expect(h.length, `${k.id}: ${t.frage}`).toBe(3)
          expect(new Set(h).size, k.id).toBe(3)
          if (t.art === 'wahl') { for (const x of h) expect(x, k.id).not.toContain(t.antworten![Number(t.richtig)]) }
          /* Der dritte Hinweis endet nie mit dem Ergebnis */
          else for (const x of h) expect(x, `${k.id}: ${t.frage}`).not.toMatch(new RegExp(`= ${t.richtig.replace(/[+²]/g, '\\$&')}(\\D|$)`))
        }
      })
      it(`${niveau}: jede Übungsaufgabe hat eine Erklärung, die ihre Frage beantwortet`, () => {
        for (const z of ziele) for (const a of aufgabenPool.filter((x) => gehoertZu(x, z))) {
          const e = erklaerungFuer(a)
          expect(e, `${a.id}: Erklärung fehlt`).not.toBeNull()
          /* Tabelle ausfüllen: Der Weg endet bei einem der leeren Felder */
          if (a.tabelle) expect(a.tabelle.werte.filter((_, i) => !a.tabelle!.gegeben[i]).map(String), a.id).toContain(e!.karten[e!.karten.length - 2].richtig)
          /* Fehler in der Tabelle: Der Weg endet bei der richtigen Zahl für die falsche Spalte */
          else if (a.tabelleFehler) expect(e!.karten[e!.karten.length - 2].richtig, a.id).toBe(String(a.tabelleFehler.werte[a.tabelleFehler.fehler]))
          else expect(e!.karten[e!.karten.length - 2].richtig, a.id).toBe(a.antworten[a.richtig]?.svg ? `Bild ${'ABCD'[a.richtig]}` : antwortDer(a).richtig)
        }
      })
      it(`${niveau}: Wer von Figuren einer Folge liest, sieht sie oder alle ihre Zahlen`, () => {
        for (const z of ziele) for (const a of aufgabenPool.filter((x) => gehoertZu(x, z))) {
          if (!/Figur|Folge/.test(a.frage)) continue
          const sichtbar = !!(a.folge || a.legen || a.plaettchenFolge || a.zahl?.reihe || a.tabelle || (/^(figur|flaeche)-/.test(a.vorlage ?? '') && a.bild) || /Folge|Figuren/.test(a.bild?.alt ?? ''))
          const alleZahlen = (a.frage.match(/\d+/g) ?? []).length >= 2 || a.antworten.length >= 4
          expect(sichtbar || alleZahlen, `${a.id}: ${a.frage}`).toBe(true)
          if (a.vorlage?.startsWith('quadrat-') && a.vorlage !== 'quadrat-fliesen' && !/^Bei welcher Folge/.test(a.frage)) expect(a.plaettchenFolge, a.id).toBeDefined()
        }
      })
    }
  })
}
