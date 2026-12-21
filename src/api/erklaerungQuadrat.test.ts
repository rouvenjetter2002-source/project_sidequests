import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { erklaerungFuer, hatMitmachErklaerung } from './erklaerungAufgabe'
import { QUADRAT_VORLAGEN } from './erklaerungQuadrat'

const alle = aufgabenPool.filter((a) => QUADRAT_VORLAGEN.includes(a.vorlage ?? ''))

describe('Mitmach-Erklärungen zu Lektion «Quadratische Muster»', () => {
  it('jede Aufgabe hat eine Erklärung, keine Lücken und keine Malzeichen bei Buchstaben', () => {
    expect(alle.length).toBeGreaterThan(150)
    for (const a of alle) {
      expect(hatMitmachErklaerung(a), a.id).toBe(true)
      for (const k of erklaerungFuer(a)!.karten) for (const t of [k.titel, k.auftrag, k.tipp, k.loesung, k.lob, ...(k.wahl ?? [])]) {
        expect(t, `${a.id} ${k.titel}`).not.toMatch(/NaN|undefined|Infinity/)
        expect(t, `${a.id} «${t}»`).not.toMatch(/\d\s*[·*⋅]\s*n\b|\bn\s*[·*⋅]\s*\d/)
      }
    }
  })
})
