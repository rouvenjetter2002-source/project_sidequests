import { describe, expect, it } from 'vitest'
import { dauerText, entwicklung, fehlerNachLernziel, imZeitraum, OHNE_LERNZIEL, rundenGruppieren, trefferquote, type KindRundeVoll } from './hubKindSeite'
import type { ProtokollEintrag } from './protokoll'

const runde = (o: Partial<KindRundeVoll>): KindRundeVoll => ({ fach: 'mathe', thema: 't', richtig: 5, gesamt: 10, stern: false, fehler: [], zeit: '2026-12-10T10:00:00', stufe: 1, sekunden: 60, ...o })

describe('Seite eines Schülers', () => {
  const jetzt = new Date('2026-12-13T12:00:00')

  it('Zeitraum in Kalendertagen', () => {
    expect(imZeitraum('2026-12-13T00:10:00', 'heute', jetzt)).toBe(true)
    expect(imZeitraum('2026-12-12T23:50:00', 'heute', jetzt)).toBe(false)
    expect(imZeitraum('2026-12-07T08:00:00', 'woche', jetzt)).toBe(true)
    expect(imZeitraum('2026-12-06T08:00:00', 'woche', jetzt)).toBe(false)
    expect(imZeitraum('2020-01-01T08:00:00', 'alles', jetzt)).toBe(true)
  })

  it('Trefferquote und Dauer', () => {
    expect(trefferquote([])).toBeNull()
    expect(trefferquote([runde({}), runde({ richtig: 10 })])).toBe(75)
    expect(dauerText(45)).toBe('45 Sek.')
    expect(dauerText(720)).toBe('12 Min.')
    expect(dauerText(7500)).toBe('2 Std. 5 Min.')
  })

  it('Entwicklung vergleicht neuere mit älteren Runden', () => {
    expect(entwicklung([1, 1, 1])).toBeNull()
    expect(entwicklung([0, 1, 3, 2])).toBe('besser')
    expect(entwicklung([3, 3, 0, 0])).toBe('schlechter')
    expect(entwicklung([1, 1, 9, 1, 1])).toBe('gleich')
  })

  it('Fehler pro Lernziel und Thema, ohne nur mit Hinweis gelöste Aufgaben', () => {
    const p = (ergebnis: ProtokollEintrag['ergebnis'], vorlage = '') => ({ id: ergebnis + vorlage, fach: 'mathe', thema: 't', vorlage, ergebnis }) as ProtokollEintrag
    const f = fehlerNachLernziel([runde({ fehler: [{ frage: 'a' }, { frage: 'b' }] })], [p('falsch'), p('hinweis')])
    expect(f).toHaveLength(1)
    expect(f[0]).toMatchObject({ name: OHNE_LERNZIEL, fehler: 2, runden: 1, entwicklung: null })
    expect(f[0]!.aufgaben).toHaveLength(1)
  })

  it('Gleiche Runden am selben Tag werden zusammengefasst', () => {
    const g = rundenGruppieren([
      runde({ zeit: '2026-12-10T10:00:00', stern: true }),
      runde({ zeit: '2026-12-10T10:05:00' }),
      runde({ zeit: '2026-12-10T11:00:00', stufe: 2 }),
      runde({ zeit: '2026-12-11T10:00:00', stufe: 2 }),
    ])
    expect(g.map((x) => x.runden.length)).toEqual([1, 1, 2])
    expect(g[2]).toMatchObject({ richtig: 10, gesamt: 20, sekunden: 120, sterne: 1 })
  })
})
