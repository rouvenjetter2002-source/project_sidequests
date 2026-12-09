import { describe, expect, it } from 'vitest'
import { liesZahl, toleranzFehler, zahlFeldFehler, zahlMitEinheit, zahlStimmt, zahlText } from './zahlEingabe'

describe('Zahl lesen', () => {
  it('Punkt und Komma gelten beide', () => {
    expect(liesZahl('0.75')).toBe(0.75)
    expect(liesZahl('0,75')).toBe(0.75)
    expect(liesZahl('12')).toBe(12)
    expect(liesZahl('-3')).toBe(-3)
  })

  it('Leerzeichen vorne und hinten werden ignoriert', () => {
    expect(liesZahl('  7 ')).toBe(7)
  })

  it('alles andere ist keine Zahl', () => {
    for (const t of ['', ' ', 'abc', '1.2.3', '1,2,3', '5-', '--5', '1 000', "1'000", '.5', '5.', '1e3', '+4']) {
      expect(liesZahl(t), t).toBeNull()
    }
  })

  it('Anzeige immer mit Punkt', () => {
    expect(zahlText(liesZahl('0,5') as number)).toBe('0.5')
    expect(zahlMitEinheit(12, 'cm')).toBe('12 cm')
    expect(zahlMitEinheit(12, ' ')).toBe('12')
  })
})

describe('Zahl prüfen', () => {
  it('genau: nur die richtige Zahl', () => {
    expect(zahlStimmt(12, 12, 0)).toBe(true)
    expect(zahlStimmt(11, 12, 0)).toBe(false)
  })

  it('«ungefähr reicht»: bis zur Toleranz, Rand zählt mit', () => {
    expect(zahlStimmt(95, 100, 5)).toBe(true)
    expect(zahlStimmt(105, 100, 5)).toBe(true)
    expect(zahlStimmt(106, 100, 5)).toBe(false)
  })

  it('Dezimalzahlen: 0.1 + 0.2 gilt als 0.3', () => {
    expect(zahlStimmt(0.1 + 0.2, 0.3, 0)).toBe(true)
  })
})

describe('Eingabe der Lehrperson', () => {
  it('gültige Zahlen', () => {
    for (const t of ['12', '-3', '0.75', '0,75', '1000000', '-1000000', '0.125']) expect(zahlFeldFehler(t), t).toBeUndefined()
  })

  it('Fehlertexte', () => {
    expect(zahlFeldFehler('')).toContain('Bitte')
    expect(zahlFeldFehler('abc')).toContain('keine Zahl')
    expect(zahlFeldFehler('0.1234')).toContain('3 Stellen')
    expect(zahlFeldFehler('1000001')).toContain('1000000')
  })

  it('«ungefähr reicht» darf leer sein, aber nicht negativ', () => {
    expect(toleranzFehler('')).toBeUndefined()
    expect(toleranzFehler('5')).toBeUndefined()
    expect(toleranzFehler('-1')).toContain('ab 0')
    expect(toleranzFehler('x')).toContain('keine Zahl')
  })
})
