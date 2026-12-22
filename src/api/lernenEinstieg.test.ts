import { describe, expect, it } from 'vitest'
import { einsetzenStation, regelStation, termStation, type Regel } from './lernenL1'
import { rechnungenStimmen } from './rechnungTest'

/** Der Einstieg einer Station zeigt das neue Vorgehen an der EIGENEN Reihe. Eine fremde Beispielreihe gibt es nicht mehr (der obere Kasten bleibt gleich). */
const faelle: [string, (k: string, s: number, n: 'mittel' | 'schwer') => Regel][] = [
  ['c5', (k, s, n) => regelStation(5, k, s, n)], ['d4', (k, s, n) => termStation(4, k, s, n)], ['e4', (k, s, n) => einsetzenStation(4, k, s, n)],
]
describe('Einstieg an der eigenen Reihe', () => {
  for (const [id, bau] of faelle) for (const niveau of ['mittel', 'schwer'] as const) it(`${id} ${niveau}: Sätze und Tafel passen zur Reihe im Bild`, () => {
    for (let k = 0; k < 60; k++) {
      const d = bau(`kind${k % 6}`, 1 + k * 31, niveau)
      const e = d.einstieg!
      expect(e.saetze).toHaveLength(2)
      expect(e.tafel.every((t) => t.ab < e.saetze.length)).toBe(true)
      rechnungenStimmen([...e.saetze, ...e.tafel.map((t) => t.t)].join(' | '))
      const b = d.bild
      const z = b.art === 'plaettchen' ? [b.s + b.k, b.s + 2 * b.k, b.s + 3 * b.k] : b.art === 'zahlen' ? b.reihen[0].zahlen : []
      /* Mindestens eine Zahl des Einstiegs steht im eigenen Bild */
      const zahlen = e.saetze.join(' ').match(/\d+/g)!.map(Number)
      expect(zahlen.some((x) => z.includes(x)), `${e.saetze} zu ${z}`).toBe(true)
    }
  })
})
