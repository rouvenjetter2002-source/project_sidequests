import { describe, expect, it } from 'vitest'
import { dummyApi } from './dummy'
import { lernzielVon } from './lernziele'

/* Vertiefen (aus einer Lektion): nur Aufgaben des gewählten Lernziels, Schwierigkeit nach Niveau der Lektion */
const ZIELE = ['tv-1-1', 'tv-1-2', 'tv-3-2', 'tv-2-4']
const schnitt = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length

describe('Vertiefen: Aufgaben nach Niveau', () => {
  for (const ziel of ZIELE) {
    it(`${ziel}: nur dieses Lernziel, 10 Aufgaben, mit Vorrat, und leicht < mittel < schwer`, async () => {
      const mittel: Record<string, number[]> = { leicht: [], mittel: [], schwer: [] }
      for (const niveau of ['leicht', 'mittel', 'schwer'] as const) {
        for (let i = 0; i < 30; i++) {
          const r = await dummyApi.startRunde('1', 'mathe', 'm6', undefined, undefined, [ziel], undefined, niveau)
          expect(r?.aufgaben.length).toBe(10)
          expect(r!.vorrat.length).toBeGreaterThan(5)
          for (const a of [...r!.aufgaben, ...r!.vorrat]) expect(lernzielVon(a.vorlage)?.id).toBe(ziel)
          const art = r!.aufgaben.map((a) => a.vorlage)
          if (new Set(art).size > 1) for (let k = 2; k < art.length; k++) expect(art[k] === art[k - 1] && art[k] === art[k - 2], `drei gleiche hintereinander: ${art.join(',')}`).toBe(false)
          mittel[niveau].push(schnitt(r!.aufgaben.map((a) => a.schwierigkeit ?? 2)))
        }
      }
      expect(schnitt(mittel.leicht)).toBeLessThan(schnitt(mittel.mittel))
      expect(schnitt(mittel.mittel)).toBeLessThan(schnitt(mittel.schwer))
      expect(schnitt(mittel.leicht)).toBeLessThan(1.8)
      expect(schnitt(mittel.schwer)).toBeGreaterThan(2.5)
    })
  }

  it('alle Lernziele gemischt: jedes Lernziel kommt vor, keines dominiert', async () => {
    for (const niveau of ['leicht', 'mittel', 'schwer'] as const) {
      for (let i = 0; i < 20; i++) {
        const r = await dummyApi.startRunde('1', 'mathe', 'm6', undefined, undefined, ZIELE, undefined, niveau)
        expect(r?.aufgaben.length).toBe(10)
        const zahl: Record<string, number> = {}
        for (const a of r!.aufgaben) { const id = lernzielVon(a.vorlage)?.id ?? '?'; zahl[id] = (zahl[id] ?? 0) + 1 }
        for (const z of ZIELE) expect(zahl[z] ?? 0, `${niveau}: ${JSON.stringify(zahl)}`).toBeGreaterThanOrEqual(1)
        expect(Math.max(...Object.values(zahl)) - Math.min(...ZIELE.map((z) => zahl[z] ?? 0)), JSON.stringify(zahl)).toBeLessThanOrEqual(2)
      }
    }
  })
})
