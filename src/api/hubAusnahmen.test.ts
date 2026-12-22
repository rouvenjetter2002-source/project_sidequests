import { describe, expect, it } from 'vitest'
import { ausnahmeFehler, ausnahmeText } from './hubAusnahmen'

const LEER = { sidequests: null, lernen: null, handy: null, bis: null }
describe('Ausnahmen für einzelne Schüler', () => {
  it('sagt nur, was anders ist', () => {
    expect(ausnahmeText({ ...LEER, sidequests: 'offen' })).toBe('Sidequests ist offen')
    expect(ausnahmeText({ ...LEER, lernen: 'gesperrt', handy: 'sperren', bis: '2027-01-15' })).toBe('Lernen ist gesperrt · Lernen auf dem Handy ist gesperrt, bis Freitag, 15. Januar')
  })
  it('prüft die Eingabe', () => {
    expect(ausnahmeFehler([], { ...LEER, handy: 'sperren' })).toContain('Schüler')
    expect(ausnahmeFehler(['a'], LEER)).toContain('anders')
    expect(ausnahmeFehler(['a'], { ...LEER, handy: 'sperren', bis: '2027-01-14' }, '2027-01-15')).toContain('vorbei')
    expect(ausnahmeFehler(['a'], { ...LEER, handy: 'sperren', bis: '2027-01-15' }, '2027-01-15')).toBe('')
  })
})
