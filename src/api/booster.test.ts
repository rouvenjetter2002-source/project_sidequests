/* Coin-Booster der Beispiel-Kinder; die Datenbank prüft supabase/tests/booster_zugriff.sql mit denselben Regeln */
import { beforeEach, describe, expect, it } from 'vitest'
import { boosterAusDb, boosterGeben, boosterNutzen, boosterStarten, keinBooster } from './booster'
import { dummyApi as api } from './dummy'

describe('Coin-Booster', () => {
  it('höchstens 3 liegen bereit', () => {
    const b = keinBooster()
    expect([3, 2, 2, 2].map((f) => boosterGeben(b, f as 2 | 3))).toEqual([true, true, true, false])
    expect(b.bereit).toEqual([2, 2, 3])
  })
  it('gilt für 30 Aufgaben, und es läuft nur einer', () => {
    const b = keinBooster()
    boosterGeben(b, 2)
    boosterGeben(b, 3)
    expect(boosterNutzen(b)).toBe(1)
    boosterStarten(b, 3)
    boosterStarten(b, 2)
    expect(b).toEqual({ aktiv: { faktor: 3, rest: 30 }, bereit: [2] })
    expect(Array.from({ length: 31 }, () => boosterNutzen(b)).filter((f) => f === 3)).toHaveLength(30)
    expect(b.aktiv).toBeNull()
  })
  it('liest den Stand der Datenbank vorsichtig', () => {
    expect(boosterAusDb({ aktiv: { faktor: 2, rest: 7 }, bereit: [2, 9, 3] })).toEqual({ aktiv: { faktor: 2, rest: 7 }, bereit: [2, 3] })
    expect(boosterAusDb(null)).toEqual(keinBooster())
    expect(boosterAusDb({ aktiv: { faktor: 2, rest: 0 } })).toEqual(keinBooster())
  })
})
describe('Coin-Booster beim Üben (Test-Kind)', () => {
  beforeEach(async () => { await api.setzeKindZurueck('8') })
  it('kommt mit der schweren Quest und verdoppelt nur Aufgaben', async () => {
    for (let i = 0; i < 30; i++) await api.aufgabeBeantwortet('8', 'gibt-es-nicht', 0, true)
    for (let i = 0; i < 2; i++) await api.beendeRunde('8', 'mathe', 'm1', 5, 5, 0, 0, 0)
    expect(await api.getBooster('8')).toEqual({ aktiv: null, bereit: [2] })
    const vorher = (await api.getSchuelerStart('8'))!.schueler.coins
    expect(await api.aufgabeBeantwortet('8', 'x', 3, true)).toBe(vorher + 3)
    expect((await api.starteBooster('8', 2)).aktiv).toEqual({ faktor: 2, rest: 30 })
    expect(await api.aufgabeBeantwortet('8', 'x', 3, true)).toBe(vorher + 9)
    expect(await api.aufgabeBeantwortet('8', 'x', 0, false)).toBe(vorher + 9)
    expect((await api.getBooster('8')).aktiv?.rest).toBe(29)
  })
})
