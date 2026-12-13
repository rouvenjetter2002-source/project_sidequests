import { describe, expect, it } from 'vitest'
import { aktuellesTextBereinigen, aktuellesTextFehler, terminAbstandText, terminDatumFehler, terminDatumText, termineSortieren, beitragFehler, beitragStand, beitraegeSortieren, type AktuellesEintrag } from './hubAktuelles'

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

describe('Beiträge', () => {
  const heute = new Date(2026, 11, 15)
  const b = (o: Partial<AktuellesEintrag>) => ({ datum: null, sichtbarAb: null, sichtbarBis: null, angeheftet: false, erstelltAm: '2026-12-01T10:00:00Z', ...o }) as AktuellesEintrag
  it('Sichtbar, Geplant, Archiv', () => {
    expect(beitragStand(b({}), heute)).toBe('sichtbar')
    expect(beitragStand(b({ sichtbarAb: '2026-12-16' }), heute)).toBe('geplant')
    expect(beitragStand(b({ sichtbarBis: '2026-12-14' }), heute)).toBe('archiv')
    expect(beitragStand(b({ datum: '2026-12-14' }), heute)).toBe('archiv')
    expect(beitragStand(b({ datum: '2026-12-15' }), heute)).toBe('sichtbar')
  })
  it('Angeheftete zuerst, dann die nächste Prüfung, dann das Neuste', () => {
    const liste = [b({ erstelltAm: '2026-12-02' }), b({ datum: '2026-12-20' }), b({ erstelltAm: '2026-12-09' }), b({ datum: '2026-12-17' }), b({ angeheftet: true })]
    expect(beitraegeSortieren(liste, 'sichtbar').map((x) => (x.angeheftet ? 'pin' : (x.datum ?? x.erstelltAm)))).toEqual(['pin', '2026-12-17', '2026-12-20', '2026-12-09', '2026-12-02'])
  })
  it('Prüfen der Eingabe', () => {
    expect(beitragFehler({ art: 'umfrage', text: 'Wohin?', optionen: ['Zoo', ' '] })).toMatch('mindestens 2')
    expect(beitragFehler({ art: 'umfrage', text: 'Wohin?', optionen: ['Zoo', 'Wald'] })).toBeNull()
    expect(beitragFehler({ art: 'pruefung', text: 'Brüche', datum: '' })).not.toBeNull()
    expect(beitragFehler({ art: 'mitteilung', text: 'x', sichtbarAb: '2026-12-10', sichtbarBis: '2026-12-09' })).not.toBeNull()
    expect(beitragFehler({ art: 'mitteilung', text: 'x', empfaenger: [] })).not.toBeNull()
  })
})
