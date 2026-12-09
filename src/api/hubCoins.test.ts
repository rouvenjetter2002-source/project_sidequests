import { describe, expect, it } from 'vitest'
import { coinsBetrag } from './hubCoins'

describe('coinsBetrag', () => {
  it('nimmt ganze Zahlen, auch mit Tausender-Zeichen und Minus', () => {
    expect(coinsBetrag('5000')).toBe(5000)
    expect(coinsBetrag("5'000")).toBe(5000)
    expect(coinsBetrag(' 5 000 ')).toBe(5000)
    expect(coinsBetrag('-20')).toBe(-20)
    expect(coinsBetrag('+15')).toBe(15)
  })
  it('lehnt 0, Kommazahlen, Text und zu grosse Beträge ab', () => {
    expect(typeof coinsBetrag('0')).toBe('string')
    expect(typeof coinsBetrag('2.5')).toBe('string')
    expect(typeof coinsBetrag('viele')).toBe('string')
    expect(typeof coinsBetrag('')).toBe('string')
    expect(typeof coinsBetrag('100001')).toBe('string')
  })
})
