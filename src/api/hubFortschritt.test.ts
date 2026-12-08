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
