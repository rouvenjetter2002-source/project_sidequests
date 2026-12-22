import { describe, expect, it } from 'vitest'
import { einsetzenStation, lektion1Niveau, regelStation, termStation } from './lernenL1'

describe('Schritt 2: genug verschiedene Aufgaben je Station und Niveau', () => {
  it('Pool-Grösse (Ausgabe)', () => {
    const zeilen: string[] = []
    for (const nr of [1, 2, 3, 4, 5, 6, 7, 8] as const) for (const n of ['leicht', 'mittel', 'schwer'] as const) {
      const set = new Set<string>()
      for (let k = 0; k < 600; k++) {
        const d = regelStation(nr, `kind${k}`, 1 + k * 37, n)
        set.add(JSON.stringify([d.rede, d.aufgaben.map((a) => [a.teile, a.luecken.map((l) => l.richtig)])]))
      }
      zeilen.push(`c${nr} ${n}: ${set.size}`)
    }
    console.log(zeilen.join('\n'))
    expect(zeilen.filter((z) => Number(z.split(': ')[1]) < 12)).toEqual([])
  })

  it('Schritt 3: d1 bis d6 haben in jedem Niveau mindestens 12 verschiedene Aufgaben', () => {
    const zu: string[] = []
    for (const nr of [1, 2, 3, 4, 5, 6] as const) for (const n of ['leicht', 'mittel', 'schwer'] as const) {
      const set = new Set<string>()
      for (let k = 0; k < 600; k++) {
        const d = termStation(nr, `kind${k}`, 1 + k * 37, n)
        set.add(JSON.stringify([d.rede, d.aufgaben.map((a) => [a.teile, a.luecken.map((l) => l.richtig)])]))
      }
      if (set.size < 12) zu.push(`d${nr} ${n}: ${set.size}`)
    }
    expect(zu).toEqual([])
  })

  it('Schritt 4: e1 bis e5 haben in mittel und schwer mindestens 12 verschiedene Aufgaben', () => {
    const zu: string[] = []
    for (const nr of [1, 2, 3, 4, 5] as const) for (const n of ['mittel', 'schwer'] as const) {
      const set = new Set<string>()
      for (let k = 0; k < 600; k++) {
        const d = einsetzenStation(nr, `kind${k}`, 1 + k * 37, n)
        set.add(JSON.stringify([d.rede, d.aufgaben.map((a) => [a.teile, a.luecken.map((l) => l.richtig)])]))
      }
      if (set.size < 12) zu.push(`e${nr} ${n}: ${set.size}`)
    }
    expect(zu).toEqual([])
  })

  it('Schritt 1: b1 bis b9 haben in jedem Niveau mindestens 12 verschiedene Aufgaben', () => {
    const ids = ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8', 'b9']
    const zu: string[] = []
    for (const n of ['leicht', 'mittel', 'schwer'] as const) for (const id of ids) {
      const set = new Set<string>()
      for (let k = 0; k < 400; k++) {
        const seeds: Record<string, number> = {}
        for (const i of ids) seeds[i] = 1 + k * 37
        set.add(JSON.stringify(lektion1Niveau(n, `kind${k}`, 1, undefined, undefined, seeds).flatMap((x) => x.stationen).find((x) => x.id === id)))
      }
      if (set.size < 12) zu.push(`${id} ${n}: ${set.size}`)
    }
    expect(zu).toEqual([])
  }, 30_000)
})
