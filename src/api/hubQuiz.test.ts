import { describe, expect, it } from 'vitest'
import { nachPunkten, quizFehlerText, quizHilfeText, restSekunden, zeitAnteil, type QuizFrage } from './hubQuiz'

const frage = (f: Partial<QuizFrage>): QuizFrage => ({ frage: 'x', art: 'mehrfach', antworten: ['a', 'b'], anzahlRichtig: null, bild: null, ...f })

describe('Live-Quiz Hilfen', () => {
  it('Hinweis bei Mehrfachauswahl', () => {
    expect(quizHilfeText(frage({ anzahlRichtig: 2 }))).toBe('Wähle 2 Antworten.')
    expect(quizHilfeText(frage({ anzahlRichtig: 1 }))).toBe('Wähle 1 Antwort.')
    expect(quizHilfeText(frage({ anzahlRichtig: null }))).toBe('Wähle alle richtigen Antworten.')
    expect(quizHilfeText(frage({ art: 'auswahl' }))).toBe('')
  })

  it('Countdown und Balken', () => {
    expect(restSekunden(null)).toBe(0)
    expect(restSekunden(0.2)).toBe(1)
    expect(restSekunden(12)).toBe(12)
    expect(zeitAnteil(10, 20)).toBe(0.5)
    expect(zeitAnteil(30, 20)).toBe(1)
    expect(zeitAnteil(null, 20)).toBe(0)
  })

  it('Rangliste: viele Punkte zuerst, dann nach Namen', () => {
    const l = nachPunkten([
      { name: 'Zoe M.', punkte: 500 },
      { name: 'Ali K.', punkte: 500 },
      { name: 'Eva S.', punkte: 900 },
    ])
    expect(l.map((x) => x.name)).toEqual(['Eva S.', 'Ali K.', 'Zoe M.'])
  })

  it('Fehlertexte', () => {
    expect(quizFehlerText(new Error('keine_aufgaben'))).toContain('keine passenden Aufgaben')
    expect(quizFehlerText({ message: 'frage_vorbei' })).toContain('vorbei')
    expect(quizFehlerText(new Error('quiz_unbekannt'))).toContain('nicht mehr')
  })
})
