import { describe, expect, it } from 'vitest'
import { anzeigename, gleicherName, initialFehler, vornameFehler } from './hubSchueler'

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

  it('verlangt genau einen Buchstaben für den Nachnamen (Punkt erlaubt)', () => {
    expect(initialFehler('P')).toBeNull()
    expect(initialFehler('p.')).toBeNull()
    expect(initialFehler('Ö')).toBeNull()
    expect(initialFehler('')).not.toBeNull()
    expect(initialFehler('Pi')).not.toBeNull()
    expect(initialFehler('3')).not.toBeNull()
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
