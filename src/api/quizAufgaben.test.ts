import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { quizGrundkursThemen } from './hubQuizGrund'
import { GRUNDKURSE } from './hubKurse'
import { genauGleich } from './gleicheAufgabe'
import { hatSpielZeit, istAuswahl, quizPool, quizSekunden, quizZeitFaktor, quizZusammenstellen } from './quizAufgaben'

const sidequests = aufgabenPool.filter((a) => !a.ohneLevel)

describe('Live-Quiz: dieselben Aufgaben wie bei Sidequests', () => {
  it('jedes Thema mit Aufgaben steht zur Auswahl', async () => {
    const da = (await Promise.all(GRUNDKURSE.map((g) => quizGrundkursThemen(g.id)))).flat().map((x) => x.id)
    for (const id of new Set(sidequests.map((a) => a.themaId))) expect(da, `Thema ${id} fehlt im Live-Quiz`).toContain(id)
  })
  it('jede Aufgabe von Sidequests kann vorkommen', () => {
    for (const id of new Set(sidequests.map((a) => a.themaId))) expect(quizPool(id)).toHaveLength(sidequests.filter((a) => a.themaId === id).length)
  })
  it('jedes Level gibt 20 verschiedene Fragen und zeigt jede Vorlage', () => {
    for (const k of new Set(sidequests.map((a) => `${a.themaId}|${a.stufe}`))) {
      const [id, stufe] = k.split('|')
      const { fragen, erklaerungen } = quizZusammenstellen([id], [Number(stufe)], 20, 20)
      expect(fragen, k).toHaveLength(20)
      expect(erklaerungen, k).toHaveLength(20)
      expect(new Set(fragen.map((f) => genauGleich(f.aufgabe))).size, k).toBe(20)
      const vorlagen = new Set(quizPool(id, [Number(stufe)]).map((a) => a.vorlage))
      expect(new Set(fragen.map((f) => f.aufgabe.vorlage)).size, k).toBe(Math.min(20, vorlagen.size))
    }
  })
  it('gemischte Antworten: die Lösung bleibt die Lösung, nichts verrät sie', () => {
    for (const { aufgabe, wahl } of quizZusammenstellen(['m1', 'm2'], [], 30, 20).fragen) {
      const original = aufgabenPool.find((a) => a.id === aufgabe.id)!
      expect(aufgabe.antworten[aufgabe.richtig]?.text).toBe(original.antworten[original.richtig]?.text)
      expect(wahl).toBe(istAuswahl(original))
      expect(aufgabe.hinweise).toHaveLength(0)
      expect(aufgabe.antworten.every((x) => !x.feedback)).toBe(true)
    }
  })
  it('Brüche: jede Frage hat eine Erklärung für die Tafel', () => {
    for (const stufe of [1, 2, 3]) expect(quizZusammenstellen(['m2'], [stufe], 30, 20).erklaerungen).not.toContain(null)
  })
  it('gemischt: jedes Thema kommt vor, nur gewählte Level, kein leeres Thema wird verschwiegen', () => {
    const { fragen } = quizZusammenstellen(['m1', 'm2'], [1, 2], 2, 20)
    expect(new Set(fragen.map((f) => f.aufgabe.themaId))).toEqual(new Set(['m1', 'm2']))
    expect(fragen.every((f) => f.aufgabe.stufe <= 2)).toBe(true)
    expect(() => quizZusammenstellen(['m2', 'fehlt'], [], 5, 20)).toThrow('Level')
  })
})

describe('Live-Quiz: Zeit pro Aufgabe', () => {
  it('jede Spielart hat eine Zeit', () => {
    for (const art of new Set(aufgabenPool.flatMap((a) => (a.spiel ? [a.spiel.art] : [])))) expect(hatSpielZeit(art), `Spielart ${art} fehlt in SPIEL_ZEIT (quizAufgaben.ts)`).toBe(true)
  })
  it('auswählen 1-mal, eintippen 1.5-mal, ziehen 2-mal, zeichnen 3-mal', () => {
    const mit = (f: (a: (typeof sidequests)[number]) => unknown) => sidequests.find(f)!
    expect(quizSekunden(mit(istAuswahl), 20)).toBe(20)
    expect(quizSekunden(mit((a) => a.zahl), 20)).toBe(30)
    expect(quizSekunden(mit((a) => a.ordnen), 20)).toBe(40)
    expect(quizSekunden(mit((a) => a.legen), 20)).toBe(60)
    expect(quizSekunden(mit((a) => a.legen), 120)).toBe(300)
    expect(new Set(sidequests.map(quizZeitFaktor))).toEqual(new Set([1, 1.5, 2, 3]))
  })
})
