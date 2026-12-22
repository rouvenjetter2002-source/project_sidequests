import { describe, expect, it } from 'vitest'
import { KEINE_ZEITEN, zeitenFehler, zeitenText, zeitenVorschlag, zeitJetzt } from './hubZeiten'

const z = zeitenVorschlag()
/* Der 1. März 2027 ist ein Montag */
const um = (tag: string, zeit: string) => new Date(`${tag}T${zeit}:00`)

describe('Übungszeiten', () => {
  it('beschreibt die Zeiten', () => {
    expect(zeitenText(KEINE_ZEITEN)).toBe('Keine. Sidequests und Lernen sind den ganzen Tag offen.')
    expect(zeitenText({ sidequests: z, lernen: null })).toBe('Sidequests: Montag bis Freitag 7.00 bis 20.00 Uhr, Wochenende 9.00 bis 20.00 Uhr. Lernen: immer offen.')
    expect(zeitenText({ sidequests: null, lernen: { woche: z.woche, frei: z.woche } })).toContain('Lernen: jeden Tag 7.00 bis 20.00 Uhr.')
  })
  it('sagt, was gerade gilt', () => {
    expect(zeitJetzt(z, [], um('2027-03-01', '12:00'))).toEqual({ offen: true, text: 'Die Kinder können es öffnen, heute bis 20.00 Uhr.' })
    expect(zeitJetzt(z, [], um('2027-03-01', '06:59')).text).toContain('Heute um 7.00 Uhr')
    expect(zeitJetzt(z, [], um('2027-03-05', '20:00'))).toEqual({ offen: false, text: 'Jetzt ist keine Übungszeit. Morgen um 9.00 Uhr geht es wieder auf.' })
    expect(zeitJetzt(z, [], um('2027-03-07', '21:00')).text).toContain('Morgen um 7.00 Uhr')
  })
  it('Ferien zählen wie das Wochenende', () => {
    expect(zeitJetzt(z, [{ von: '2027-03-01', bis: '2027-03-05' }], um('2027-03-01', '08:00')).offen).toBe(false)
  })
  it('findet falsche Eingaben', () => {
    expect(zeitenFehler({ sidequests: z, lernen: null })).toBe('')
    expect(zeitenFehler({ sidequests: null, lernen: { woche: { von: '20:00', bis: '07:00' }, frei: z.frei } })).toContain('Lernen')
    expect(zeitenFehler({ sidequests: { woche: { von: '', bis: '07:00' }, frei: z.frei }, lernen: null })).toContain('alle Zeiten')
  })
})
