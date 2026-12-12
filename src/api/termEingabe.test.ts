import { describe, it, expect } from 'vitest'
import { termStimmt, normiereTerm, bereinigeTermFeld } from './termEingabe'

describe('Term eintippen', () => {
  it('Leerzeichen, grosses N und der Strich zählen als richtig', () => {
    expect(termStimmt('6n+4', '6n+4')).toBe(true)
    expect(termStimmt('6 n + 4', '6n+4')).toBe(true)
    expect(termStimmt('6N+4', '6n+4')).toBe(true)
    expect(termStimmt('7n-3', '7n−3')).toBe(true)
    expect(termStimmt('7n–3', '7n−3')).toBe(true)
  })
  it('andere Terme zählen nicht', () => {
    expect(termStimmt('4n+6', '6n+4')).toBe(false)
    expect(termStimmt('10n', '6n+4')).toBe(false)
    expect(termStimmt('6n−4', '6n+4')).toBe(false)
    expect(termStimmt('', '6n+4')).toBe(false)
  })
  it('ein Malzeichen wird weggelassen (Terme mit Buchstaben stehen ohne Malzeichen)', () => {
    expect(normiereTerm('6*n+4')).toBe('6n+4')
  })
  it('das Feld nimmt nur Ziffern, n, + und − an', () => {
    expect(bereinigeTermFeld('6n+4abc!')).toBe('6n+4')
    expect(bereinigeTermFeld('123456789012345')).toHaveLength(10)
  })
})
