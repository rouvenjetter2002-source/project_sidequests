import { describe, expect, it } from 'vitest'
import { EIGENE_KURSFARBEN, GRUNDKURSE, kursnameBereinigen, kursnameFehler, kurseSortieren } from './hubKurse'

describe('Kursname', () => {
  it('nimmt normale Namen an', () => {
    expect(kursnameFehler('Geografie')).toBeNull()
    expect(kursnameFehler('x'.repeat(30))).toBeNull()
  })

  it('lehnt leere und zu lange Namen ab', () => {
    expect(kursnameFehler('   ')).toBe('Bitte gib einen Namen ein.')
    expect(kursnameFehler('x'.repeat(31))).toContain('höchstens 30')
  })

  it('verbietet die Namen der Grundkurse', () => {
    expect(kursnameFehler('mathe')).toContain('Grundkurs')
    expect(kursnameFehler(' Französisch ')).toContain('Grundkurs')
  })

  it('räumt Leerzeichen auf', () => {
    expect(kursnameBereinigen('  Natur   und Technik ')).toBe('Natur und Technik')
  })
})

describe('Kurse', () => {
  it('es gibt 4 Grundkurse und 6 Farben für eigene Kurse', () => {
    expect(GRUNDKURSE.map((g) => g.id)).toEqual(['mathe', 'deutsch', 'englisch', 'franzoesisch'])
    expect(EIGENE_KURSFARBEN).toHaveLength(6)
  })

  it('sortiert alphabetisch', () => {
    expect(kurseSortieren([{ name: 'Musik' }, { name: 'Geografie' }, { name: 'ärger' }]).map((k) => k.name)).toEqual([
      'ärger',
      'Geografie',
      'Musik',
    ])
  })
})
