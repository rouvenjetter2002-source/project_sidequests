import { afterEach, describe, expect, it } from 'vitest'
import { ALLES_OFFEN, OFFEN, WETTBEWERB_AN, sperreGilt, sperreText } from '../api/hubSperre'
import { bereichVonPfad, darfFertigMachen, lernenAn, ortAus, ortGesperrt, sperreStand, wettbewerb } from './sperre'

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
    expect(bereichVonPfad('/schueler/aufgabe/mathe/m6', { vertiefen: '1' })).toBe('lernen')
  })
  afterEach(() => { sperreStand.value = ALLES_OFFEN; wettbewerb.value = WETTBEWERB_AN; lernenAn.value = true })
  it('Rangliste und Duelle gibt es nur, wenn sie an sind; ein laufendes Duell geht weiter', () => {
    const aus = () => ['/schueler/rangliste', '/schueler/duell/mathe/m1', '/schueler/aufgabe/mathe/m1', '/schueler/shop'].map((path) => ortAus({ path }))
    expect(aus()).toEqual([false, false, false, false])
    wettbewerb.value = { rangliste: false, duelle: false }
    expect(aus()).toEqual([true, true, false, false])
  })
  it('Ohne «Lernen» gibt es weder Lektionen noch Vertiefen, Sidequests bleibt', () => {
    const aus = () => [ortAus({ path: '/schueler/lernen' }), ortAus({ path: '/schueler/lektionen/mathe/m6' }), ortAus({ path: '/schueler/aufgabe/mathe/m6', query: { vertiefen: '1' } }), ortAus({ path: '/schueler/aufgabe/mathe/m6' }), ortAus({ path: '/schueler' })]
    expect(aus()).toEqual([false, false, false, false, false])
    lernenAn.value = false
    expect(aus()).toEqual([true, true, true, false, false])
  })
  it('Ist nur die Übungszeit vorbei, darf man die Runde fertig machen, sonst nicht', () => {
    const ort = (path: string) => ({ path, query: {} })
    const zu = (zeit: boolean) => { sperreStand.value = { ...ALLES_OFFEN, sidequests: { gesperrt: false, bis: '2999-01-01T07:00:00Z', zeit } } }
    zu(true)
    expect([ortGesperrt(ort('/schueler/aufgabe/mathe/m6')), darfFertigMachen(ort('/schueler/aufgabe/mathe/m6')), darfFertigMachen(ort('/schueler/shop'))]).toEqual([true, true, false])
    zu(false)
    expect(darfFertigMachen(ort('/schueler/aufgabe/mathe/m6'))).toBe(false)
  })
})
