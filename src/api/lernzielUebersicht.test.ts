import { describe, expect, it } from 'vitest'
import { dummyApi } from './dummy'
import { aufgabenPool } from './dummyAufgaben'
import { LERNZIELE, lernzielVon } from './lernziele'

describe('Fortschritt in einem Thema (Schüler)', () => {
  it('zeigt jedes Lernziel mit Aufgaben, in der Reihenfolge der Lernziele, und das schnell', async () => {
    const start = performance.now()
    const mathe = (await dummyApi.getLernzielUebersicht('7', 'mathe'))!
    /* Früher mehrere Sekunden, weil der ganze Aufgaben-Vorrat pro Lernziel neu durchsucht wurde */
    expect(performance.now() - start).toBeLessThan(1000)
    for (const themaId of ['m2', 'm6']) {
      const da = new Set(aufgabenPool.filter((a) => a.themaId === themaId && !a.ohneLevel).map((a) => lernzielVon(a.vorlage)?.id))
      const ziele = mathe.themen.find((t) => t.themaId === themaId)!.ziele
      expect(ziele.length).toBeGreaterThan(0)
      expect(ziele).toEqual(LERNZIELE.filter((z) => da.has(z.id)).map((z) => ({ id: z.id, name: z.name })))
    }
  })
})
