import { describe, expect, it } from 'vitest'
import { benutzernameBereinigen, codeBereinigen, kinderPasswortFehler, namenVorschlaege, type KlassenKind } from './schuelerKonto'

describe('Klassen-Code eingeben', () => {
  it('macht Grossbuchstaben und entfernt Leer- und Sonderzeichen', () => {
    expect(codeBereinigen('k7f3qa')).toBe('K7F3QA')
    expect(codeBereinigen(' K7F 3QA ')).toBe('K7F3QA')
    expect(codeBereinigen('K7F-3QA')).toBe('K7F3QA')
  })
})

describe('Benutzername eingeben', () => {
  it('macht Kleinbuchstaben und entfernt Leerzeichen', () => {
    expect(benutzernameBereinigen(' Simon.P ')).toBe('simon.p')
    expect(benutzernameBereinigen('simon. p2')).toBe('simon.p2')
  })
})

describe('Passwort eines Kindes', () => {
  it('braucht mindestens 6 Zeichen, sonst nichts', () => {
    expect(kinderPasswortFehler('hund12')).toBeNull()
    expect(kinderPasswortFehler('pizzaisstlecker')).toBeNull()
    expect(kinderPasswortFehler('kurz')).toContain('mindestens 6')
    expect(kinderPasswortFehler('')).toContain('mindestens 6')
  })

  it('darf nicht riesig lang sein', () => {
    expect(kinderPasswortFehler('a'.repeat(51))).toContain('höchstens 50')
  })
})

describe('Namen vorschlagen bei der Anmeldung', () => {
  const kind = (vorname: string, initial: string): KlassenKind => ({ vorname, initial, benutzername: `${vorname}.${initial}`.toLowerCase() })
  const klasse = [kind('Simon', 'Pi'), kind('Lisa', 'K'), kind('Simon', 'P'), kind('Léa', 'M'), kind('Sina', 'B')]
  const namen = (eingabe: string, max?: number) => namenVorschlaege(klasse, eingabe, max).map((k) => `${k.vorname} ${k.initial}`)

  it('zeigt ohne Eingabe nichts', () => {
    expect(namen('')).toEqual([])
    expect(namen('   ')).toEqual([])
  })

  it('findet Namen, die so anfangen, alphabetisch', () => {
    expect(namen('si')).toEqual(['Simon P', 'Simon Pi', 'Sina B'])
    expect(namen('Si')).toEqual(namen('si'))
  })

  it('findet nichts mitten im Wort', () => {
    expect(namen('is')).toEqual([])
  })

  it('beachtet den Nachnamen-Buchstaben', () => {
    expect(namen('simon pi')).toEqual(['Simon Pi'])
    expect(namen('simon p.')).toEqual(['Simon P', 'Simon Pi'])
  })

  it('ignoriert Akzente', () => {
    expect(namen('lea')).toEqual(['Léa M'])
  })

  it('zeigt höchstens die erlaubte Anzahl', () => {
    expect(namen('s', 2)).toHaveLength(2)
  })
})
