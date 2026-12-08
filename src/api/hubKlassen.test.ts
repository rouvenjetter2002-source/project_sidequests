import { describe, expect, it } from 'vitest'
import { klassennameBereinigen, klassennameFehler, klassenSortieren } from './hubKlassen'

describe('Klassenname', () => {
  it('nimmt kurze und längere Namen an', () => {
    expect(klassennameFehler('5b')).toBeNull()
    expect(klassennameFehler('Sek 2 Mathe')).toBeNull()
    expect(klassennameFehler('x'.repeat(20))).toBeNull()
  })

  it('lehnt leere und zu lange Namen ab', () => {
    expect(klassennameFehler('')).toBe('Bitte gib einen Namen ein.')
    expect(klassennameFehler('    ')).toBe('Bitte gib einen Namen ein.')
    expect(klassennameFehler('x'.repeat(21))).toContain('höchstens 20')
  })

  it('räumt Leerzeichen auf', () => {
    expect(klassennameBereinigen('  Sek   2  Mathe ')).toBe('Sek 2 Mathe')
  })
})

describe('Reihenfolge der Klassen', () => {
  it('sortiert alphabetisch und Zahlen der Grösse nach', () => {
    const namen = klassenSortieren([{ name: '10a' }, { name: '5b' }, { name: '4b' }, { name: '5a' }, { name: 'Kanti 1' }]).map(
      (k) => k.name,
    )
    expect(namen).toEqual(['4b', '5a', '5b', '10a', 'Kanti 1'])
  })
})
