import { describe, expect, it } from 'vitest'
import { api } from './index'
import { lernzielVon } from './lernziele'

describe('Runde «Terme und Variablen»', () => {
  for (const stufe of [1, 2] as const) {
    it(`Level ${stufe}: Aufgaben werden zwingend schwieriger, jedes Lernziel kommt vor, kein Lernziel doppelt hintereinander`, async () => {
      const ziele = new Set<string>()
      for (let r = 0; r < 60; r++) {
        const runde = await api.startRunde('1', 'mathe', 'm6', undefined, stufe)
        expect(runde).toBeTruthy()
        const l = runde!.aufgaben
        expect(l.length).toBe(10)
        const schw = l.map((a) => a.schwierigkeit ?? 2)
        for (let i = 1; i < schw.length; i++) expect(schw[i], `Platz ${i + 1}: ${schw.join('')}`).toBeGreaterThanOrEqual(schw[i - 1])
        expect(schw[schw.length - 1]).toBe(3)
        expect(schw[0]).toBeLessThan(3)
        const z = l.map((a) => lernzielVon(a.vorlage)?.id)
        for (let i = 1; i < z.length; i++) expect(z[i], z.join(' ')).not.toBe(z[i - 1])
        z.forEach((x) => x && ziele.add(x))
        if (stufe === 2) expect(new Set(z).size, z.join(' ')).toBe(4)
      }
      expect(ziele.size).toBeGreaterThanOrEqual(stufe === 2 ? 4 : 1)
    })
  }
})
