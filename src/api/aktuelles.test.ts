import { describe, expect, it } from 'vitest'
import { aktuellesTextBereinigen, aktuellesTextFehler, terminAbstandText, terminDatumFehler, terminDatumText, termineSortieren, beitragFehler, beitragStand, beitraegeSortieren, auftragBisText, auftragPfad, auftragTitel, pruefungsZiele, type AktuellesEintrag, type Auftrag } from './hubAktuelles'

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

describe('Aufträge', () => {
  const heute = new Date(2026, 11, 15)
  const sq: Auftrag = { bereich: 'sidequests', fach: 'mathe', thema: 'm4', name: 'Brüche', stufe: 2 }
  const le: Auftrag = { bereich: 'lernen', lektion: 'l1', name: 'Muster' }
  it('Titel und Weg: Sidequests und Lernen bleiben getrennt', () => {
    expect([auftragTitel(sq), auftragPfad(sq)]).toEqual(['Brüche, Level 2', '/schueler/aufgabe/mathe/m4'])
    expect([auftragTitel(le), auftragPfad(le)]).toEqual(['Muster', '/schueler/lektion/l1'])
    expect(auftragPfad({ bereich: 'lernen', material: 'x1', fach: 'mathe', thema: 'm6', name: 'Blatt' })).toBe('/schueler/lektionen/mathe/m6?material=x1')
  })
  it('bleibt nach dem Datum stehen, bis er beendet wird', () => {
    const e = { art: 'auftrag', datum: '2026-12-10', sichtbarAb: null, sichtbarBis: null } as const
    expect(beitragStand(e, heute)).toBe('sichtbar')
    expect(beitragStand({ ...e, sichtbarBis: '2026-12-14' }, heute)).toBe('archiv')
    expect(['2026-12-10', '2026-12-15', '2026-12-16', '2026-12-18'].map((d) => auftragBisText(d, heute))).toEqual(['war bis Do, 10.12.', 'bis heute', 'bis morgen', 'bis Fr, 18.12.'])
  })
  it('braucht eine Aufgabe und ein Datum', () => {
    expect(beitragFehler({ art: 'auftrag', text: '', datum: '2026-12-18', auftrag: null })).not.toBeNull()
    expect(beitragFehler({ art: 'auftrag', text: '', datum: '', auftrag: sq })).not.toBeNull()
    expect(beitragFehler({ art: 'auftrag', text: '', datum: '2026-12-18', auftrag: le })).toBeNull()
  })
  it('Prüfung: ein Ziel pro Level, ohne «bis» keines', () => {
    const t = { fach: 'mathe', thema: 'm4', name: 'Brüche' }
    expect(pruefungsZiele([{ ...t, bis: 3 }, t]).map((z) => z.stufe)).toEqual([1, 2, 3])
  })
})
