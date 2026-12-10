import { describe, expect, it } from 'vitest'
import { formenFuer } from './formen'
import { bruchSchreibenAufgaben } from './vorlagen'

describe('Bruch schreiben: Erklärung zum Mitmachen', () => {
  const aufgaben = bruchSchreibenAufgaben('m1', 1)

  it('jede Aufgabe hat Bild und Mini-Frage in der Erklärung', () => {
    expect(aufgaben.length).toBe(66)
    for (const a of aufgaben) expect(a.erklaerung.bruchSchreiben).toBeTruthy()
  })

  it('die Mini-Frage ist gültig und anders als die Aufgabe', () => {
    for (const a of aufgaben) {
      const d = a.erklaerung.bruchSchreiben!
      const f = d.frage
      expect(f.n).toBeGreaterThanOrEqual(2)
      expect(f.n).toBeLessThanOrEqual(12)
      expect(f.k).toBeGreaterThanOrEqual(1)
      expect(f.k).toBeLessThan(f.n)
      expect(formenFuer(f.n)).toContain(f.form)
      expect(f.n).not.toBe(d.n)
    }
  })
})
