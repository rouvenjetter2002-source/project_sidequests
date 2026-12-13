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
  it('das Feld nimmt nur Ziffern, Buchstaben, + und − an', () => {
    expect(bereinigeTermFeld('6a+4!?ä')).toBe('6a+4')
    expect(bereinigeTermFeld('123456789012345')).toHaveLength(10)
  })
})

describe('Term eintippen mit anderen Buchstaben', () => {
  it('der Buchstabe muss stimmen, die Schreibweise nicht', () => {
    expect(termStimmt('2a+3', '2a+3')).toBe(true)
    expect(termStimmt('3+2a', '2a+3')).toBe(true)
    expect(termStimmt('2x+3', '2a+3')).toBe(false)
    expect(termStimmt('2n+3', '2a+3')).toBe(false)
  })
})

describe('Term eintippen mit negativem Buchstaben-Anteil', () => {
  it('8−n und −n+8 sind gleich, 8+n nicht', () => {
    expect(termStimmt('8-n', '8−n')).toBe(true)
    expect(termStimmt('−n+8', '8−n')).toBe(true)
    expect(termStimmt('8+n', '8−n')).toBe(false)
    expect(termStimmt('n−8', '8−n')).toBe(false)
    expect(termStimmt('10−2n', '10−2n')).toBe(true)
    expect(termStimmt('3+2n', '2n+3')).toBe(true)
  })
})
