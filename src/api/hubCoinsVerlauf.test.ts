import { describe, expect, it } from 'vitest'
import { aktivStufe, buchungText } from './hubCoins'

describe('Coins-Verlauf', () => {
  it('beschreibt Buchungen verständlich', () => {
    expect(buchungText({ betrag: 20, grund: 'lehrperson' })).toBe('Von dir bekommen')
    expect(buchungText({ betrag: -20, grund: 'lehrperson' })).toBe('Von dir abgezogen')
    expect(buchungText({ betrag: -50, grund: 'duell' })).toBe('Duell verloren')
  })
  it('teilt die letzte Aktivität ein', () => {
    const jetzt = new Date('2026-12-10T12:00:00Z')
    expect(aktivStufe(null, jetzt)).toBe('nie')
    expect(aktivStufe('2026-12-09T12:00:00Z', jetzt)).toBe('frisch')
    expect(aktivStufe('2026-12-01T12:00:00Z', jetzt)).toBe('alt')
  })
})
