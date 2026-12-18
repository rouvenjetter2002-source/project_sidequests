import { describe, expect, it } from 'vitest'
import { regelStation } from './lernenL1'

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
})
