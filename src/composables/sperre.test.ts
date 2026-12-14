import { describe, expect, it } from 'vitest'
import { OFFEN, sperreGilt, sperreText } from '../api/hubSperre'
import { bereichVonPfad } from './sperre'

describe('Sperre', () => {
  const jetzt = new Date('2027-05-14T10:00:00').getTime()
  it('offen gilt nie', () => expect(sperreGilt(OFFEN, jetzt)).toBe(false))
  it('«bis ich öffne» gilt immer', () => expect(sperreGilt({ gesperrt: true, bis: null }, jetzt)).toBe(true))
  it('mit Zeit gilt nur bis dahin', () => {
    const bis = '2027-05-14T14:00:00'
    expect(sperreGilt({ gesperrt: false, bis }, jetzt)).toBe(true)
    expect(sperreGilt({ gesperrt: false, bis }, new Date('2027-05-14T14:00:01').getTime())).toBe(false)
  })
  it('Text am selben Tag nennt die Uhrzeit', () => {
    expect(sperreText({ gesperrt: false, bis: '2027-05-14T14:00:00' }, jetzt)).toBe('Gesperrt bis 14:00 Uhr')
    expect(sperreText({ gesperrt: true, bis: null }, jetzt)).toBe('Gesperrt')
  })
  it('Text an einem anderen Tag nennt den Tag', () => {
    expect(sperreText({ gesperrt: false, bis: '2027-05-17T08:30:00' }, jetzt)).toMatch(/^Gesperrt bis .*17\.05.*, 08:30 Uhr$/)
  })
  it('Pfade gehören zum richtigen Bereich', () => {
    expect(bereichVonPfad('/schueler')).toBeNull()
    expect(bereichVonPfad('/schueler/quiz/abc')).toBeNull()
    expect(bereichVonPfad('/schueler/lernen')).toBe('lernen')
    expect(bereichVonPfad('/schueler/lernen/m6-1/leicht')).toBe('lernen')
    expect(bereichVonPfad('/schueler/lektionen/mathe/m6')).toBe('lernen')
    expect(bereichVonPfad('/schueler/lektion/x/leicht')).toBe('lernen')
    expect(bereichVonPfad('/schueler/sidequests')).toBe('sidequests')
    expect(bereichVonPfad('/schueler/kurse')).toBe('sidequests')
    expect(bereichVonPfad('/schueler/aufgabe/mathe/m6')).toBe('sidequests')
    expect(bereichVonPfad('/schueler/shop')).toBe('sidequests')
  })
})
