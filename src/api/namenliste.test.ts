import { describe, expect, it } from 'vitest'
import { namenListeLesen } from './hubSchueler'

describe('namenListeLesen', () => {
  it('liest «Vorname Nachname» und speichert 3 Buchstaben', () => {
    const [a] = namenListeLesen('Julian Wenkler')
    expect(a).toMatchObject({ vorname: 'Julian', initial: 'Wen', fehler: null })
  })
  it('liest «Nachname, Vorname»', () => {
    const [a] = namenListeLesen('Wiederhofer, Julian')
    expect(a).toMatchObject({ vorname: 'Julian', initial: 'Wie', fehler: null })
  })
  it('nimmt bei zwei Vornamen das letzte Wort als Nachname', () => {
    const [a] = namenListeLesen('Anna Maria Meier')
    expect(a).toMatchObject({ vorname: 'Anna Maria', initial: 'Mei', fehler: null })
  })
  it('kurzer Nachname bleibt kurz', () => {
    expect(namenListeLesen('Mia Bo')[0]).toMatchObject({ initial: 'Bo', fehler: null })
    expect(namenListeLesen('Leon R')[0]).toMatchObject({ initial: 'R', fehler: null })
  })
  it('überspringt Leerzeilen und Nummern', () => {
    const liste = namenListeLesen('1. Mia Berger\n\n  2) Leon Roth  \n')
    expect(liste.map((x) => `${x.vorname} ${x.initial}`)).toEqual(['Mia Ber', 'Leon Rot'])
  })
  it('meldet fehlenden Nachnamen und ungültige Vornamen', () => {
    expect(namenListeLesen('Mia')[0]?.fehler).toBe('Der Nachname fehlt.')
    expect(namenListeLesen('M1a Berger')[0]?.fehler).toContain('Buchstaben')
  })
  it('Umlaute gehen', () => {
    expect(namenListeLesen('Zoë Müller')[0]).toMatchObject({ vorname: 'Zoë', initial: 'Mül', fehler: null })
  })
})
