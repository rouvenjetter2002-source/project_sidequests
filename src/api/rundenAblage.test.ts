import { beforeEach, describe, expect, it, vi } from 'vitest'
import { offeneRundenVon, rundeAblegen, rundenSenden, type OffeneRunde, type SendeAntwort } from './rundenAblage'

const runde = (kennung: string, mehr: Partial<OffeneRunde> = {}): OffeneRunde => ({
  kennung, kind: 'anna', seit: Date.now(), fach: 'mathe', thema: 'm1', richtig: 10, gesamt: 10, hinweise: 0, nachtraeglich: 0, fehler: [], sterneVorher: 0, coins: 0, ...mehr,
})
const kennungen = (kind = 'anna') => offeneRundenVon(kind).map((r) => r.kennung)

beforeEach(() => {
  const speicher = new Map<string, string>()
  vi.stubGlobal('localStorage', { getItem: (k: string) => speicher.get(k) ?? null, setItem: (k: string, v: string) => speicher.set(k, v), removeItem: (k: string) => speicher.delete(k) })
})

describe('Runden aufheben, wenn das Internet weg ist', () => {
  it('behält alles in der Reihenfolge, solange das Senden nicht klappt', async () => {
    rundeAblegen(runde('a')); rundeAblegen(runde('b'))
    const senden = vi.fn(async (): Promise<SendeAntwort<number>> => ({ art: 'spaeter' }))
    await rundenSenden('anna', senden, () => undefined)
    expect(senden).toHaveBeenCalledTimes(1)
    expect(kennungen()).toEqual(['a', 'b'])
  })
  it('behält die Runde auch, wenn das Senden abstürzt', async () => {
    rundeAblegen(runde('a'))
    await rundenSenden('anna', () => Promise.reject(new Error('weg')), () => undefined)
    expect(kennungen()).toEqual(['a'])
  })
  it('schickt später alles der Reihe nach und räumt auf', async () => {
    rundeAblegen(runde('a')); rundeAblegen(runde('b'))
    const fertig: string[] = []
    await rundenSenden('anna', async (r) => ({ art: 'gespeichert', zeile: r.kennung }), (_r, z, offen) => fertig.push(`${z}:${offen.length}`))
    expect(fertig).toEqual(['a:1', 'b:0'])
    expect(kennungen()).toEqual([])
  })
  it('schickt nur die Runden des angemeldeten Kindes', async () => {
    rundeAblegen(runde('a')); rundeAblegen(runde('x', { kind: 'ben' }))
    await rundenSenden('anna', async () => ({ art: 'gespeichert', zeile: 1 }), () => undefined)
    expect([kennungen(), kennungen('ben')]).toEqual([[], ['x']])
  })
  it('lässt eine ungültige Runde weg, damit sie die anderen nicht aufhält', async () => {
    rundeAblegen(runde('a')); rundeAblegen(runde('b'))
    const fertig = vi.fn()
    await rundenSenden('anna', async (r) => (r.kennung === 'a' ? { art: 'weg' } : { art: 'gespeichert', zeile: 1 }), fertig)
    expect(fertig).toHaveBeenCalledTimes(1)
    expect(kennungen()).toEqual([])
  })
  it('schickt dieselbe Runde nicht zweimal gleichzeitig', async () => {
    rundeAblegen(runde('a'))
    const senden = vi.fn(async (): Promise<SendeAntwort<number>> => { await new Promise((r) => setTimeout(r, 5)); return { art: 'gespeichert', zeile: 1 } })
    await Promise.all([rundenSenden('anna', senden, () => undefined), rundenSenden('anna', senden, () => undefined), rundenSenden('anna', senden, () => undefined)])
    expect(senden).toHaveBeenCalledTimes(1)
  })
})
