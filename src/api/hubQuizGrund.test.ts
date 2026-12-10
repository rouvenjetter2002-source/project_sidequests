import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { fuersQuizGeeignet, grundkursFragen, quizAufgabenVon } from './hubQuizGrund'

describe('Live-Quiz mit Grundkurs-Aufgaben', () => {
  it('es gibt geeignete Aufgaben in den Grundkursen', () => {
    const themen = [...new Set(aufgabenPool.map((a) => a.themaId))]
    const mit = themen.filter((t) => quizAufgabenVon(t).length > 0)
    expect(mit.length).toBeGreaterThan(0)
  })

  it('geeignete Aufgaben haben nur Text-Antworten und keine Spezialfelder', () => {
    for (const a of aufgabenPool.filter(fuersQuizGeeignet)) {
      expect(a.antworten.every((x) => !x.svg && x.text.trim())).toBe(true)
      expect(a.eingabe || a.zahl || a.strahl || a.ordnen || a.faerben || a.legen).toBeFalsy()
    }
  })

  it('Fragen: richtige Antwort bleibt richtig, auch nach dem Mischen', () => {
    const thema = [...new Set(aufgabenPool.map((a) => a.themaId))].find((t) => quizAufgabenVon(t).length >= 3) as string
    for (let i = 0; i < 20; i++) {
      const fragen = grundkursFragen(thema, 3)
      expect(fragen.length).toBeGreaterThan(0)
      for (const f of fragen) {
        expect(f.richtig).toBeGreaterThanOrEqual(0)
        expect(f.richtig).toBeLessThan(f.antworten.length)
        const orig = aufgabenPool.find((a) => a.themaId === thema && a.frage.trim() === f.frage && a.antworten.some((x) => x.text.trim() === f.antworten[f.richtig]))
        expect(orig).toBeDefined()
      }
    }
  })

  it('höchstens so viele wie gewünscht, ohne doppelte', () => {
    const thema = [...new Set(aufgabenPool.map((a) => a.themaId))].find((t) => quizAufgabenVon(t).length >= 3) as string
    const fragen = grundkursFragen(thema, 2)
    expect(fragen.length).toBeLessThanOrEqual(2)
    expect(new Set(fragen.map((f) => f.frage + f.antworten[f.richtig])).size).toBe(fragen.length)
  })

  it('unbekanntes Thema gibt keine Fragen', () => {
    expect(grundkursFragen('gibt-es-nicht', 5)).toEqual([])
  })

  it('Brüche: jede Frage hat eine Erklärung, auch wenn sie nur aus dem Merksatz besteht', () => {
    for (const stufe of [1, 2, 3]) {
      const fragen = grundkursFragen('m2', 500, stufe)
      expect(fragen.length).toBeGreaterThan(0)
      expect(fragen.filter((f) => !f.erklaerung)).toEqual([])
    }
  })
})
