import { describe, expect, it } from 'vitest'
import { aktuellesTextBereinigen, aktuellesTextFehler, terminAbstandText, terminDatumFehler, terminDatumText, termineSortieren, type AktuellesEintrag } from './hubAktuelles'

describe('Aktuelles', () => {
  it('Text: 1 bis 1000 Zeichen, Zeilenumbrüche bleiben', () => {
    expect(aktuellesTextFehler('Morgen Heft mitbringen')).toBeNull()
    expect(aktuellesTextFehler('   ')).not.toBeNull()
    expect(aktuellesTextFehler('x'.repeat(1001))).not.toBeNull()
    expect(aktuellesTextFehler('x'.repeat(1000))).toBeNull()
    expect(aktuellesTextBereinigen('  Zirkel   mitbringen \n\n\n Danke ')).toBe('Zirkel mitbringen\n\nDanke')
  })
  it('kommende Termine stehen vor vergangenen', () => {
    const e = (datum: string) => ({ datum, erstelltAm: '' }) as AktuellesEintrag
    const liste = [e('2026-12-01'), e('2026-12-20'), e('2026-12-10'), e('2026-12-15')]
    expect(termineSortieren(liste, new Date(2026, 11, 15)).map((x) => x.datum)).toEqual(['2026-12-15', '2026-12-20', '2026-12-10', '2026-12-01'])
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
