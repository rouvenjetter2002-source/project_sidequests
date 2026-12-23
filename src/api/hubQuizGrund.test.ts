import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { fuersQuizGeeignet, quizAufgabenVon } from './hubQuizGrund'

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
})
