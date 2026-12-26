import { describe, expect, it } from 'vitest'
import { api } from './index'
import { rangFuerRangliste } from './dummy'

describe('Rang nur aus Themen mit Aufgaben', async () => {
  const fach = (await api.getSchuelerFach('8', 'mathe'))!
  const voll = fach.themen.filter((t) => !t.leer).map((t) => ({ thema: t.themaId, sterne: 1 }))
  it('kennt leere und volle Themen', () => {
    expect(voll.map((x) => x.thema)).toEqual(expect.arrayContaining(['m1', 'm2', 'm3', 'm6', 'm7', 'm9', 'm12', 'm13', 'm14', 'm15']))
    expect(fach.themen.some((t) => t.leer)).toBe(true)
    expect(fach.sterneMax).toBe(voll.length * 7)
  })
  it('gibt Bronze, wenn jedes Thema mit Aufgaben einen Stern hat', () => {
    expect(rangFuerRangliste({}, voll)?.rang).toBe('Bronze')
    expect(rangFuerRangliste({}, voll.slice(1))).toBeNull()
  })
  it('zeigt ein gewähltes Schild nicht mehr, wenn der Rang weg ist', () => {
    expect(rangFuerRangliste({ rang: 'rang-mathe-1' }, voll)?.rang).toBe('Bronze')
    expect(rangFuerRangliste({ rang: 'rang-mathe-1' }, voll.slice(1))).toBeNull()
  })
  it('gibt einem Fach ohne Aufgaben keinen Rang', async () => {
    const f = (await api.getSchuelerFach('7', 'englisch'))!
    expect([f.rang, f.sterneMax, f.themen.every((t) => t.leer)]).toEqual([null, 0, true])
  })
})
