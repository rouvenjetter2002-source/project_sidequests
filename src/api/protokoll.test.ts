import { describe, expect, it } from 'vitest'
import { bildPfadAus, ergebnisText, kontrollEintraege, nachVorlagen, type ProtokollEintrag } from './protokoll'
import type { Aufgabe } from './types'

const eintrag = (schuelerId: string, text: string, rueck = '', ergebnis: ProtokollEintrag['ergebnis'] = 'falsch'): ProtokollEintrag => ({
  id: `${schuelerId}-${text}`,
  schuelerId,
  vorlage: 'v1',
  zeit: '2026-12-12T10:00:00Z',
  art: 'solo',
  fach: 'mathe',
  thema: 't',
  aufgabe: { frage: 'Wie lautet der Term?' } as Aufgabe,
  versuche: [{ text, stand: { rueck } }],
  hinweise: 0,
  sekunden: 20,
  ergebnis,
})

describe('Aufgaben-Protokoll', () => {
  it('fasst gleiche falsche Antworten zusammen, die häufigste zuerst', () => {
    const [v] = nachVorlagen([eintrag('a', '3n'), eintrag('b', '2n'), eintrag('c', '2n'), eintrag('d', '5n', '', 'hinweis')])
    expect(v?.kinder).toEqual(['a', 'b', 'c'])
    expect(v?.arten.map((x) => [x.text, x.kinder.length])).toEqual([['2n', 2], ['3n', 1]])
  })
  it('erkennt denselben Denkfehler trotz anderer Zahlen', () => {
    const [v] = nachVorlagen([eintrag('a', '7', 'Du hast 3 und 4 addiert.'), eintrag('b', '9', 'Du hast 4 und 5 addiert.')])
    expect(v?.arten).toHaveLength(1)
  })
  it('beschreibt das Ergebnis', () => {
    expect(ergebnisText({ art: 'solo', ergebnis: 'spaeter', hinweise: 2, sekunden: 45 })).toBe('2 Hinweise, 45 Sekunden, beim 2. Versuch richtig')
  })
  it('merkt nur falsche Fragen der Lernkontrolle', () => {
    const r = { id: 'q', lernziel: 'lz1', text: 'Frage', deine: '3', richtig: '4', weg: '', antwort: '3', frage: { id: 'q', lernziel: 'lz1', text: 'Frage', zahl: 4, weg: '' } }
    expect(kontrollEintraege('mathe', 'l1', [{ ...r, ok: true }, { ...r, ok: false }])).toHaveLength(1)
  })
  it('liest den Speicherpfad aus einer Bild-Adresse', () => {
    expect(bildPfadAus('https://x.supabase.co/storage/v1/object/sign/aufgaben-bilder/abc/d%20e.png?token=1')).toBe('abc/d e.png')
    expect(bildPfadAus('data:image/png;base64,xx')).toBeNull()
  })
})
