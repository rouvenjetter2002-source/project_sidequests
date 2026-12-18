import { describe, expect, it } from 'vitest'
import { termGleich, termWert } from './termPruefen'

describe('Term prüfen', () => {
  it('gleiche Terme in anderer Schreibweise sind richtig', () => {
    for (const e of ['3n+1', '1+3n', '3*n+1', '3⋅n+1', ' 3 n + 1 ', '3N+1', '3(n)+1', '2n+n+1']) expect(termGleich(e, '3n+1'), e).toBe(true)
  })
  it('falsche Terme sind falsch', () => {
    for (const e of ['3n', 'n+3', '4n', '3n+2', '1n+3', '13', '3+1', 'n', '', '3n+', '(3n+1', '3n+1)', 'abc']) expect(termGleich(e, '3n+1'), e).toBe(false)
  })
  it('Minus und Klammern', () => {
    expect(termGleich('2(n+1)', '2n+2')).toBe(true)
    expect(termGleich('3n−1', '3n-1')).toBe(true)
    expect(termWert('3n-1', 4)).toBe(11)
    expect(termWert('2(n+1)', 3)).toBe(8)
    expect(termWert('3*', 3)).toBeNull()
  })
})
