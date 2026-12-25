import { describe, expect, it } from 'vitest'
import { hatBruch, mitBruchstrich } from './bruchstrich'

describe('Brüche mit Buchstaben bekommen einen Bruchstrich', () => {
  it('schreibt Terme um', () => {
    expect(mitBruchstrich('Wie viel ist 2n/3 für n = 6?')).toBe('Wie viel ist {2n|3} für n = 6?')
    expect(mitBruchstrich('(n+4)/2 und 12/(4n), n/2 + n/4.')).toBe('{n+4|2} und {12|4n}, {n|2} + {n|4}.')
    expect(mitBruchstrich('(3n/4)')).toBe('({3n|4})')
  })
  it('lässt alles andere in Ruhe', () => {
    for (const t of ['80 km/h', '1/2 und 3/4', 'und/oder', '/lehrperson/x/y', 'Kinder/Jugendliche', 'n : 3']) expect(hatBruch(t), t).toBe(false)
  })
})
