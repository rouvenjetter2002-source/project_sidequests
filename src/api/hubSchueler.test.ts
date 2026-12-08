import { describe, expect, it } from 'vitest'
import { anzeigename, gleicherName, initialBereinigen, initialFehler, mehrBuchstabenErlaubt, passtZurSuche, vornameFehler } from './hubSchueler'

describe('Name eines Kindes', () => {
  it('zeigt Vorname und Anfangsbuchstaben mit Punkt', () => {
    expect(anzeigename({ vorname: 'Simon', initial: 'P' })).toBe('Simon P.')
  })

  it('nimmt normale Vornamen an', () => {
    expect(vornameFehler('Simon')).toBeNull()
    expect(vornameFehler('Ann-Sophie')).toBeNull()
    expect(vornameFehler('Zoë')).toBeNull()
    expect(vornameFehler('Anna Lena')).toBeNull()
  })

  it('lehnt leere, zu lange oder seltsame Vornamen ab', () => {
    expect(vornameFehler('  ')).toBe('Bitte gib den Vornamen ein.')
    expect(vornameFehler('x'.repeat(31))).toContain('höchstens 30')
    expect(vornameFehler('Simon2')).toContain('nur Buchstaben')
    expect(vornameFehler('-Simon')).toContain('nur Buchstaben')
  })

  it('verlangt normal genau einen Buchstaben für den Nachnamen (Punkt erlaubt)', () => {
    expect(initialFehler('P')).toBeNull()
    expect(initialFehler('p.')).toBeNull()
    expect(initialFehler('Ö')).toBeNull()
    expect(initialFehler('')).not.toBeNull()
    expect(initialFehler('Pi')).not.toBeNull()
    expect(initialFehler('3')).not.toBeNull()
  })

  it('erlaubt bis 3 Buchstaben, wenn es den Namen schon gibt', () => {
    expect(initialFehler('Pi', true)).toBeNull()
    expect(initialFehler('Pic', true)).toBeNull()
    expect(initialFehler('Pich', true)).not.toBeNull()
    expect(initialFehler('P3', true)).not.toBeNull()
  })

  it('schreibt den Nachnamen-Anfang richtig gross', () => {
    expect(initialBereinigen('pi.')).toBe('Pi')
    expect(initialBereinigen(' PI ')).toBe('Pi')
    expect(initialBereinigen('ö')).toBe('Ö')
  })
})

describe('Suche nach Kindern', () => {
  const text = 'Zoë M. zoe.m 5a, 6b'

  it('findet Teile von Name, Benutzername und Klasse', () => {
    expect(passtZurSuche(text, 'zo')).toBe(true)
    expect(passtZurSuche(text, 'ZOË')).toBe(true)
    expect(passtZurSuche(text, 'zoe 6b')).toBe(true)
    expect(passtZurSuche(text, '')).toBe(true)
  })

  it('findet nichts, wenn ein Wort nicht passt', () => {
    expect(passtZurSuche(text, 'zoe 4c')).toBe(false)
    expect(passtZurSuche(text, 'simon')).toBe(false)
  })
})

describe('Mehr Buchstaben beim Nachnamen', () => {
  const klasse = [{ vorname: 'Simon', initial: 'P' }]

  it('sind erlaubt, wenn es Vorname und 1. Buchstaben schon gibt', () => {
    expect(mehrBuchstabenErlaubt(klasse, 'Simon', 'P')).toBe(true)
    expect(mehrBuchstabenErlaubt(klasse, 'simon', 'pi')).toBe(true)
  })

  it('sind nicht erlaubt bei anderem Namen', () => {
    expect(mehrBuchstabenErlaubt(klasse, 'Simon', 'K')).toBe(false)
    expect(mehrBuchstabenErlaubt(klasse, 'Sina', 'P')).toBe(false)
    expect(mehrBuchstabenErlaubt(klasse, '', 'P')).toBe(false)
  })

  it('«Simon Pi.» ist nicht gleich wie «Simon P.»', () => {
    expect(gleicherName(klasse, 'Simon', 'Pi')).toBe(false)
  })
})

describe('Warnung bei gleichem Namen', () => {
  const klasse = [
    { vorname: 'Simon', initial: 'P' },
    { vorname: 'Anna', initial: 'M' },
  ]

  it('erkennt den gleichen Namen, auch mit anderer Schreibweise', () => {
    expect(gleicherName(klasse, 'Simon', 'P')).toBe(true)
    expect(gleicherName(klasse, ' simon ', 'p.')).toBe(true)
  })

  it('meldet nichts bei anderem Namen', () => {
    expect(gleicherName(klasse, 'Simon', 'K')).toBe(false)
    expect(gleicherName(klasse, 'Lena', 'M')).toBe(false)
  })
})
