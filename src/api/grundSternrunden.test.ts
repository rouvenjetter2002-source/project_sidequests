/* Regeln für Sternrunden: genug schwere Aufgaben, nie Aufgaben aus einem tieferen Level. */
import { describe, expect, it } from 'vitest'
import { grundStufe2, GRUND2_VORLAGEN } from './grundStufe2'
import { grundStufe7, GRUND7_VORLAGEN } from './grundStufe7'
import { ausgeblendetSetzen, dummyApi, ECHTES_KIND_ID, echtenThemaStandSetzen } from './dummy'

describe('Sternrunden in Grundoperationen', () => {
  it('plant auch für unsichere Kinder in beiden Levels mindestens vier schwere Aufgaben ein', async () => {
    const id = '1'
    const aufgabe = grundStufe2('grund2-gleich')[0].id
    for (let i = 0; i < 6; i++) await dummyApi.aufgabeBeantwortet(id, aufgabe, 0, false)
    for (const stufe of [1, 2] as const) {
      const r = await dummyApi.startRunde(id, 'mathe', 'm1', undefined, stufe)
      expect(r?.sicherheit).toBe('unsicher')
      expect(r?.aufgaben).toHaveLength(10)
      expect(r?.aufgaben.every(a => a.stufe === stufe)).toBe(true)
      expect(r?.aufgaben.filter(a => a.schwierigkeit === 3).length).toBeGreaterThanOrEqual(4)
      expect(r?.nurUebung).toBe(false)
    }
  })

  it('nimmt bei zu wenigen schweren Aufgaben keine leichteren Aufgaben für einen Stern', async () => {
    const id = ECHTES_KIND_ID
    echtenThemaStandSetzen('m1', 1, 0)
    ausgeblendetSetzen(new Set(), new Set(GRUND2_VORLAGEN.flatMap(v => grundStufe2(v)).filter(a => a.schwierigkeit === 3).map(a => a.id)))
    try {
      const r = await dummyApi.startRunde(id, 'mathe', 'm1')
      expect(r?.aufgaben).toHaveLength(10)
      expect(r?.nurUebung).toBe(true)
    } finally {
      ausgeblendetSetzen(new Set(), new Set())
      echtenThemaStandSetzen('m1', 0, 0)
    }
  })

  it('holt bei einem ganz ausgeblendeten Level keine Aufgaben aus einem tieferen Level', async () => {
    echtenThemaStandSetzen('m1', 6, 0)
    const ausgeblendet = new Set(GRUND7_VORLAGEN.flatMap(grundStufe7).map(a => a.id))
    ausgeblendetSetzen(new Set(), ausgeblendet)
    try {
      const r = await dummyApi.startRunde(ECHTES_KIND_ID, 'mathe', 'm1')
      expect(r?.stufe).toBe(7)
      expect(r?.aufgaben).toHaveLength(0)
    } finally {
      ausgeblendetSetzen(new Set(), new Set())
      echtenThemaStandSetzen('m1', 0, 0)
    }
  })
})
