import { describe, expect, it } from 'vitest'
import { ausgeblendetMengen } from './hubAusblenden'

describe('ausgeblendetMengen', () => {
  it('trennt Themen und Aufgaben', () => {
    const m = ausgeblendetMengen([
      { art: 'lernen', objekt: 'a' },
      { art: 'aufgabe', objekt: 'b' },
      { art: 'sidequests', objekt: 'c' },
      { art: 'thema', objekt: 'd' },
    ])
    expect([...m.lernen]).toEqual(['a', 'd'])
    expect([...m.sidequests]).toEqual(['c', 'd'])
    expect([...m.aufgaben]).toEqual(['b'])
  })
  it('leer bleibt leer', () => {
    const m = ausgeblendetMengen([])
    expect(m.lernen.size + m.sidequests.size + m.aufgaben.size).toBe(0)
  })
})
