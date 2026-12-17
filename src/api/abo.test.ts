import { describe, expect, it } from 'vitest'
import { ABO_PLAN, jahresErsparnis, naechsteVerlaengerung, preisText } from './abo'

describe('Abo (Vorschau)', () => {
  it('kostet 20 Franken im Monat und 200 im Jahr', () => {
    expect(ABO_PLAN.preis).toEqual({ monat: 20, jahr: 200 })
  })
  it('im Jahr spart man 40 Franken', () => {
    expect(jahresErsparnis()).toBe(40)
  })
  it('schreibt Preise mit CHF', () => {
    expect(preisText(20)).toBe('CHF 20.–')
  })
  it('berechnet die nächste Verlängerung', () => {
    const start = new Date(2027, 0, 15)
    expect(naechsteVerlaengerung(start, 'monat')).toEqual(new Date(2027, 1, 15))
    expect(naechsteVerlaengerung(start, 'jahr')).toEqual(new Date(2028, 0, 15))
  })
})
