import { describe, expect, it } from 'vitest'
import { aufgabenAusText } from './hubEinfuegen'
import { haeufigeFehler, statistikZusammenfassen, themenAusRunden, umsetzen, type KindRunde } from './hubKursExtras'
import { freierName, kursDateiLesen } from './hubKursDatei'
import { api } from './index'
import { grundkursVorlagen, quizGrundkursThemen } from './hubQuizGrund'
import { entwurfGueltig } from './hubAufgaben'

describe('viele Aufgaben einfügen', () => {
  it('liest Spalten aus Excel und überspringt die Kopfzeile', () => {
    const g = aufgabenAusText('Frage\tRichtig\tFalsch\r\nHauptstadt der Schweiz?\tBern\tZürich\tBasel\r\n3 + 4?\t7', 2)
    expect(g.map((x) => x.entwurf?.art)).toEqual(['auswahl', 'zahl'])
    expect(g[0]?.entwurf?.antworten).toEqual(['Bern', 'Zürich', 'Basel'])
    expect(g[0]?.entwurf?.stufe).toBe(2)
    expect(g[0]?.entwurf?.erklaerung).toBe('Richtig ist: Bern')
  })

  it('liest Blöcke aus Word mit Stern, Erklärung und «stimmt»', () => {
    const g = aufgabenAusText('Wie viel ist 3 + 4?\n- 6\n*7\n8\nErklärung: 3 und 4 sind 7.\n\nDie Erde ist eine Kugel.\nstimmt', 1)
    expect(g[0]?.entwurf?.antworten).toEqual(['7', '6', '8'])
    expect(g[0]?.entwurf?.erklaerung).toBe('3 und 4 sind 7.')
    expect(g[1]?.entwurf?.art).toBe('stimmt')
  })

  it('sagt, was fehlt', () => {
    expect(aufgabenAusText('Frage ohne Antwort', 1)[0]?.entwurf).toBeNull()
    expect(aufgabenAusText('Welche?\na\nb', 1)[0]?.fehler).toContain('*')
    expect(aufgabenAusText('Welche?\tBern', 1)[0]?.fehler).toContain('falsche Antwort')
    expect(aufgabenAusText('  ', 1)).toEqual([])
  })
})

describe('Kurs-Datei', () => {
  it('lehnt fremde Dateien ab', () => {
    expect(() => kursDateiLesen('kein json')).toThrow()
    expect(() => kursDateiLesen('{"format":"anderes"}')).toThrow()
    expect(kursDateiLesen('{"format":"sidequests-kurs","version":1,"name":"Bio","farbe":"x","themen":[]}').name).toBe('Bio')
  })

  it('findet einen freien Namen', () => {
    expect(freierName('Bio', [])).toBe('Bio')
    expect(freierName('Bio', ['bio', 'Bio 2'])).toBe('Bio 3')
    expect(freierName('x'.repeat(40), ['x'.repeat(40)])).toHaveLength(40)
  })
})

describe('Sortieren und Auswerten', () => {
  const runde = (thema: string, stern: boolean, fragen: string[]): KindRunde => ({
    fach: 'mathe', thema, richtig: 1, gesamt: 2, stern, fehler: fragen.map((frage) => ({ frage })), zeit: '2026-12-01T10:00:00Z',
  })

  it('setzt einen Eintrag an eine andere Stelle', () => {
    expect(umsetzen([1, 2, 3], 0, 2)).toEqual([2, 3, 1])
    expect(umsetzen([1, 2, 3], 2, 0)).toEqual([3, 1, 2])
  })

  it('zählt Sterne und Fehler eines Kindes', () => {
    const runden = [runde('a', true, ['F1']), runde('a', false, ['F1', 'F2']), runde('b', false, [])]
    expect(themenAusRunden(runden).map((t) => [t.thema, t.runden, t.sterne])).toEqual([['a', 2, 1], ['b', 1, 0]])
    expect(haeufigeFehler(runden)).toEqual([{ frage: 'F1', mal: 2 }, { frage: 'F2', mal: 1 }])
  })

  it('fasst die Aufgaben-Statistik zusammen', () => {
    const s = statistikZusammenfassen([{ aufgabe_id: 'x', zuletzt_richtig: true }, { aufgabe_id: 'x', zuletzt_richtig: false }])
    expect(s.get('x')).toEqual({ kinder: 2, richtig: 1 })
  })
})

describe('Vorlagen aus den Grundkursen', () => {
  it('sind als eigene Aufgaben gültig', async () => {
    expect(api).toBeDefined()
    const themen = await quizGrundkursThemen('mathe')
    const alle = themen.flatMap((t) => grundkursVorlagen(t.id, 10))
    expect(alle.length).toBeGreaterThan(0)
    expect(alle.every(entwurfGueltig)).toBe(true)
  })
})
