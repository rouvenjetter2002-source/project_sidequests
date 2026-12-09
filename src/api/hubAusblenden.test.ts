import { describe, expect, it } from 'vitest'
import { ausgeblendetMengen } from './hubAusblenden'

describe('ausgeblendetMengen', () => {
  it('trennt Themen und Aufgaben', () => {
    const m = ausgeblendetMengen([
      { art: 'thema', objekt: 'a' },
      { art: 'aufgabe', objekt: 'b' },
      { art: 'thema', objekt: 'c' },
    ])
    expect([...m.themen]).toEqual(['a', 'c'])
    expect([...m.aufgaben]).toEqual(['b'])
  })
  it('leer bleibt leer', () => {
    const m = ausgeblendetMengen([])
    expect(m.themen.size + m.aufgaben.size).toBe(0)
  })
})
