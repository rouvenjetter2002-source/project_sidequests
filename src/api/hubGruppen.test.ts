import { describe, expect, it } from 'vitest'
import { anzahlGruppen, gruppeWechseln, gruppenAnpassen, neuEinteilen } from './hubGruppen'

describe('Klassenwerkzeuge', () => {
  it('verteilt den Rest gleichmässig und lässt bei Paaren niemanden allein', () => {
    for (let n = 2; n <= 60; n++) {
      const ids = Array.from({ length: n }, (_, i) => String(i))
      for (const ziel of [2, 3, 4, 5, 6]) {
        const plan = neuEinteilen(ids, anzahlGruppen(n, 'groesse', ziel))
        const groessen = plan.map(g => g.length)
        expect(plan.flat().sort()).toEqual([...ids].sort())
        expect(Math.min(...groessen)).toBeGreaterThanOrEqual(2)
        expect(Math.max(...groessen) - Math.min(...groessen)).toBeLessThanOrEqual(1)
        if (!(n % ziel)) expect(plan).toHaveLength(n / ziel)
      }
    }
  })
  it('unterstützt eine feste Anzahl Gruppen und leere Klassen', () => {
    expect(anzahlGruppen(17, 'anzahl', 4)).toBe(4)
    expect(anzahlGruppen(2, 'anzahl', 4)).toBe(2)
    expect(anzahlGruppen(0, 'anzahl', 4)).toBe(0)
    expect(neuEinteilen([], 3)).toEqual([])
    expect(neuEinteilen(['a'], 3)).toEqual([['a']])
  })
  it('erhält gespeicherte Gruppen und ergänzt neu Anwesende', () => {
    const plan = [['a', 'b'], ['c', 'd'], ['e']]
    expect(gruppenAnpassen(plan, ['a', 'b', 'd', 'f'])).toEqual([['a', 'b'], ['d', 'f']])
    expect(gruppenAnpassen(plan, [])).toEqual([])
    expect(plan).toEqual([['a', 'b'], ['c', 'd'], ['e']])
  })
  it('verschiebt Namen genau einmal und entfernt leere Gruppen', () => {
    const plan = [['a'], ['b', 'c']]
    expect(gruppeWechseln(plan, 'a', 1)).toEqual([['b', 'c', 'a']])
    expect(gruppeWechseln(plan, 'a', 2)).toBe(plan)
    expect(gruppeWechseln(plan, 'fremd', 0)).toBe(plan)
  })
})
