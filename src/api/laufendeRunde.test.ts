import { beforeEach, describe, expect, it, vi } from 'vitest'
import { laufendeRundeSichern, laufendeRundeVergessen, laufendeRundeVon, type LaufendeRunde } from './laufendeRunde'
import type { Aufgabe } from './types'

const runde = (mehr: Partial<LaufendeRunde> = {}): LaufendeRunde => ({
  kind: 'anna', fach: 'mathe', thema: 'm1', seit: Date.now(), stufe: 1, istBonus: false,
  aufgaben: [{ id: 'a' }, { id: 'b' }] as Aufgabe[], nr: 1, phase: 'frage', zahlen: { coins: 4 }, eingaben: {}, versuche: [], ...mehr,
})

let speicher: Map<string, string>
beforeEach(() => {
  speicher = new Map()
  vi.stubGlobal('sessionStorage', { getItem: (k: string) => speicher.get(k) ?? null, setItem: (k: string, v: string) => speicher.set(k, v), removeItem: (k: string) => speicher.delete(k) })
})

describe('Laufende Runde nach dem Neuladen', () => {
  it('kommt mit gleichen Aufgaben und Zahlen zurück', () => {
    laufendeRundeSichern(runde())
    expect(laufendeRundeVon('anna', 'mathe', 'm1')).toMatchObject({ nr: 1, zahlen: { coins: 4 }, aufgaben: [{ id: 'a' }, { id: 'b' }] })
  })
  it('gehört nur diesem Kind und diesem Thema', () => {
    laufendeRundeSichern(runde())
    expect(laufendeRundeVon('ben', 'mathe', 'm1')).toBeNull()
    expect(laufendeRundeVon('anna', 'mathe', 'm2')).toBeNull()
  })
  it('gilt nicht mehr, wenn sie beendet, zu alt oder kaputt ist', () => {
    laufendeRundeSichern(runde()); laufendeRundeVergessen()
    expect(laufendeRundeVon('anna', 'mathe', 'm1')).toBeNull()
    laufendeRundeSichern(runde({ seit: Date.now() - 4 * 3_600_000 }))
    expect(laufendeRundeVon('anna', 'mathe', 'm1')).toBeNull()
    laufendeRundeSichern(runde({ nr: 2 }))
    expect(laufendeRundeVon('anna', 'mathe', 'm1')).toBeNull()
    speicher.set('sidequests-laufende-runde', '{kaputt')
    expect(laufendeRundeVon('anna', 'mathe', 'm1')).toBeNull()
  })
  it('lässt nichts Altes liegen, wenn der Platz nicht reicht', () => {
    laufendeRundeSichern(runde())
    vi.stubGlobal('sessionStorage', { getItem: (k: string) => speicher.get(k) ?? null, setItem: () => { throw new Error('voll') }, removeItem: (k: string) => speicher.delete(k) })
    laufendeRundeSichern(runde({ nr: 0 }))
    expect(laufendeRundeVon('anna', 'mathe', 'm1')).toBeNull()
  })
})
