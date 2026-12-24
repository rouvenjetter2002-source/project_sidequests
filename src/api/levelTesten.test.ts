import { describe, expect, it } from 'vitest'
import { ECHTES_KIND_ID, dummyApi, echtenThemaStandSetzen } from './dummy'
import type { Stufe } from './types'

const ID = ECHTES_KIND_ID
const thema = async () => (await dummyApi.getSchuelerFach(ID, 'deutsch'))!.themen.find((t) => t.themaId === 'd1')!
const fehlerfrei = (testStufe?: Stufe) => dummyApi.beendeRunde(ID, 'deutsch', 'd1', 10, 10, 5, 0, 0, [], testStufe)

describe('Ein Level als Kind lösen', () => {
  it('nach Level 1 kommt Level 2, auch wenn das Testkind schon weiter ist', async () => {
    echtenThemaStandSetzen('d1', 1, 0)
    const e = await fehlerfrei(1)
    expect([e.stern, e.neueStufe, e.nurTest]).toEqual([true, 2, true])
    /* Der Stand des Kindes bleibt */
    expect([(await thema()).sterne, (await thema()).stufe]).toEqual([1, 2])
  })
  it('nach Level 5 kommt Level 6, auch wenn das Testkind noch nicht so weit ist', async () => {
    echtenThemaStandSetzen('d1', 0, 0)
    expect((await fehlerfrei(5)).neueStufe).toBe(6)
    expect((await thema()).sterne).toBe(0)
  })
  it('im eigenen Level und beim normalen Üben zählt der Stern wie immer', async () => {
    echtenThemaStandSetzen('d1', 0, 0)
    const eigenes = await fehlerfrei(1)
    expect([eigenes.neueStufe, eigenes.nurTest]).toEqual([2, undefined])
    expect((await thema()).sterne).toBe(1)
    expect((await fehlerfrei()).neueStufe).toBe(3)
    expect((await thema()).sterne).toBe(2)
  })
  it('mit einem Fehler gibt es kein neues Level', async () => {
    echtenThemaStandSetzen('d1', 1, 0)
    const e = await dummyApi.beendeRunde(ID, 'deutsch', 'd1', 9, 10, 5, 0, 1, [], 1)
    expect([e.stern, e.neueStufe]).toEqual([false, null])
  })
})
