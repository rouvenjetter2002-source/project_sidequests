import { describe, expect, it } from 'vitest'
import { aktuellesTextFehler, terminAbstandText, terminDatumFehler, terminDatumText } from './hubAktuelles'

describe('Aktuelles', () => {
  it('Text: 1 bis 200 Zeichen', () => {
    expect(aktuellesTextFehler('Morgen Heft mitbringen')).toBeNull()
    expect(aktuellesTextFehler('   ')).not.toBeNull()
    expect(aktuellesTextFehler('x'.repeat(201))).not.toBeNull()
    expect(aktuellesTextFehler('x'.repeat(200))).toBeNull()
  })
  it('Datum muss es geben', () => {
    expect(terminDatumFehler('2026-12-15')).toBeNull()
    expect(terminDatumFehler('2026-02-30')).not.toBeNull()
    expect(terminDatumFehler('')).not.toBeNull()
  })
  it('Abstand in Worten', () => {
    const heute = new Date(2026, 11, 15, 9, 0)
    expect(terminAbstandText('2026-12-15', heute)).toBe('heute')
    expect(terminAbstandText('2026-12-16', heute)).toBe('morgen')
    expect(terminAbstandText('2026-12-18', heute)).toBe('in 3 Tagen')
    expect(terminAbstandText('2026-12-14', heute)).toBe('gestern')
  })
  it('Datum mit Wochentag', () => {
    expect(terminDatumText('2026-12-15')).toBe('Di, 15.12.')
  })
})
