import { describe, expect, it } from 'vitest'
import { tausender } from './zahlAnzeige'

describe('Tausenderzeichen', () => {
  it('bis 999 ohne Apostroph, ab 1000 mit Apostroph', () => {
    expect(tausender(0)).toBe('0')
    expect(tausender(999)).toBe('999')
    expect(tausender(1000)).toBe("1'000")
    expect(tausender(9030)).toBe("9'030")
    expect(tausender(12480)).toBe("12'480")
    expect(tausender(1234567)).toBe("1'234'567")
    expect(tausender(-4500)).toBe("−4'500")
  })
})
