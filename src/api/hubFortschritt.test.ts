import { describe, expect, it } from 'vitest'
import { hilfeProKlasse, hilfeText, standVon, type ThemenStandZeile } from './hubFortschritt'

describe('Stand eines Kindes in einem Thema', () => {
  const zeilen: ThemenStandZeile[] = [
    { schuelerId: 'a', thema: 'm2', sterne: 2, prozent: 40 },
    { schuelerId: 'a', thema: 'm3', sterne: 7, prozent: 100 },
  ]

  it('Stufe = Sterne + 1', () => {
    expect(standVon(zeilen, 'a', 'm2')).toEqual({ stufe: 3, prozent: 40 })
  })

  it('höchstens Stufe 7', () => {
    expect(standVon(zeilen, 'a', 'm3').stufe).toBe(7)
  })

  it('fertiges Thema eines eigenen Kurses (nur 2 Stufen): Stufe 2, 100 %', () => {
    expect(standVon([{ schuelerId: 'a', thema: 'x', sterne: 2, prozent: 100 }], 'a', 'x')).toEqual({ stufe: 2, prozent: 100 })
  })

  it('noch nicht geübt: Stufe 1, 0 %', () => {
    expect(standVon(zeilen, 'a', 'm9')).toEqual({ stufe: 1, prozent: 0 })
    expect(standVon(zeilen, 'b', 'm2')).toEqual({ stufe: 1, prozent: 0 })
  })
})

describe('Wer braucht Hilfe', () => {
  it('zählt pro Klasse', () => {
    const anzahl = hilfeProKlasse([
      { klasseId: '5b', schuelerId: 'a', gruende: ['runden'] },
      { klasseId: '5b', schuelerId: 'b', gruende: ['inaktiv'] },
      { klasseId: '6a', schuelerId: 'a', gruende: ['runden'] },
    ])
    expect(anzahl.get('5b')).toBe(2)
    expect(anzahl.get('6a')).toBe(1)
    expect(anzahl.get('7c')).toBeUndefined()
  })

  it('Text passt zur Anzahl', () => {
    expect(hilfeText(0)).toBe('Alles in Ordnung')
    expect(hilfeText(1)).toBe('1 braucht Hilfe')
    expect(hilfeText(3)).toBe('3 brauchen Hilfe')
  })
})

import { letzteAktivitaet, ranglisteAus, schuelerStatus, statusGewicht, vorTagenText, zuletztText } from './hubFortschritt'

describe('Rangliste und Aktivität', () => {
  const kinder = [
    { id: 'a', name: 'Anna' },
    { id: 'b', name: 'Ben' },
    { id: 'c', name: 'Cara' },
    { id: 'd', name: 'Dino' },
  ]
  const z = (schuelerId: string, thema: string, sterne: number, zuletzt: string | null = null) => ({ schuelerId, thema, sterne, prozent: 0, zuletzt })

  it('zählt Sterne aller Themen zusammen und ordnet absteigend', () => {
    const r = ranglisteAus(kinder, [z('a', 'm1', 2), z('a', 'm2', 1), z('b', 'm1', 5), z('c', 'm1', 1)])
    expect(r.map((x) => [x.id, x.sterne])).toEqual([['b', 5], ['a', 3], ['c', 1], ['d', 0]])
    expect(r.map((x) => x.rang)).toEqual([1, 2, 3, 4])
  })

  it('gleich viele Sterne = gleicher Rang, danach springt die Zählung', () => {
    const r = ranglisteAus(kinder, [z('a', 'm1', 3), z('b', 'm1', 3), z('c', 'm1', 1)])
    expect(r.map((x) => x.rang)).toEqual([1, 1, 3, 4])
  })

  it('letzte Aktivität ist die jüngste Runde', () => {
    expect(letzteAktivitaet([z('a', 'm1', 1, '2026-12-01T10:00:00Z'), z('a', 'm2', 1, '2026-12-05T10:00:00Z')], 'a')).toBe('2026-12-05T10:00:00Z')
    expect(letzteAktivitaet([], 'a')).toBeNull()
  })

  it('Text für die letzte Aktivität', () => {
    const jetzt = new Date('2026-12-10T12:00:00Z')
    expect(vorTagenText(null, jetzt)).toBe('noch nie')
    expect(vorTagenText('2026-12-10T08:00:00Z', jetzt)).toBe('heute')
    expect(vorTagenText('2026-12-09T08:00:00Z', jetzt)).toBe('gestern')
    expect(vorTagenText('2026-12-05T08:00:00Z', jetzt)).toBe('vor 5 Tagen')
    /* gestern Abend ist heute Morgen «gestern», auch wenn keine 24 Stunden vorbei sind */
    expect(vorTagenText(new Date(2026, 11, 9, 20).toISOString(), new Date(2026, 11, 10, 8))).toBe('gestern')
  })
})

import { trefferProzent } from './hubFortschritt'

describe('trefferProzent', () => {
  it('rechnet den Anteil richtiger Antworten', () => {
    expect(trefferProzent({ richtig: 3, gesamt: 4 })).toBe(75)
    expect(trefferProzent({ richtig: 0, gesamt: 0 })).toBe(0)
  })
})

describe('Schüler-Liste', () => {
  const jetzt = new Date(2026, 11, 10, 12, 0)
  const am = (tag: number, h: number, m = 0) => new Date(2026, 11, tag, h, m).toISOString()
  it('Zuletzt aktiv', () => {
    expect(zuletztText(null, jetzt)).toBe('noch nie')
    expect(zuletztText(am(10, 11, 55), jetzt)).toBe('vor 5 Min.')
    expect(zuletztText(am(10, 9, 32), jetzt)).toBe('heute 09:32')
    expect(zuletztText(am(9, 14, 20), jetzt)).toBe('gestern 14:20')
    expect(zuletztText(new Date(2026, 10, 28, 9).toISOString(), jetzt)).toBe('vor 12 Tagen')
  })
  it('Status: erst ab 3 Runden und ab 5 Tagen', () => {
    expect(schuelerStatus([{ thema: 'brueche', runden: 2 }], am(6, 8), jetzt)).toEqual({ ohneStern: [], inaktivTage: null })
    const s = schuelerStatus([{ thema: 'a', runden: 3 }, { thema: 'b', runden: 5 }], am(5, 20), jetzt)
    expect(s.ohneStern.map((t) => t.thema)).toEqual(['b', 'a'])
    expect(s.inaktivTage).toBe(5)
    expect(schuelerStatus([], null, jetzt).inaktivTage).toBeNull()
    expect(statusGewicht(s)).toBeGreaterThan(statusGewicht(schuelerStatus([], am(1, 8), jetzt)))
  })
})
