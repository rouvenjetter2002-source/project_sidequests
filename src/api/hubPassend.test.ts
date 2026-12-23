import sql from '../../supabase/migrations/20270207_passend_zur_klasse.sql?raw'
import { afterEach, describe, expect, it } from 'vitest'
import { ausgeblendetSetzen, dummyApi, ECHTES_KIND_ID, echtenThemaStandSetzen, imShopAusgeblendet } from './dummy'
import { bonusTage } from './bonus'
import { KATALOG } from './garderobe'
import { GRUSELIG, imShopVerborgen, shopText, sterneText, sterneVonThema } from './hubPassend'
import { hoechsterRang, themenGruppen } from './weiter'

const sterne = (...e: [string, number][]) => ausgeblendetSetzen(new Set(), new Set(), new Set(['figur-zombie']), new Map(e))
const fach = async () => (await dummyApi.getSchuelerFach(ECHTES_KIND_ID, 'mathe'))!
afterEach(() => {
  ausgeblendetSetzen(new Set(), new Set())
  for (const id of ['m1', 'm2', 'm6']) echtenThemaStandSetzen(id, 0, 0)
})

describe('Weniger Sterne für eine Klasse', () => {
  it('zählt nur die sichtbaren Sterne und merkt, wann ein Thema fertig ist', async () => {
    const voll = (await fach()).themen.filter((t) => !t.leer).length
    sterne(['*', 2], ['m6', 4])
    echtenThemaStandSetzen('m2', 2, 100, 0, '2020-01-01')
    const f = await fach()
    expect(f.sterneMax).toBe((voll - 1) * 2 + 4)
    const m2 = f.themen.find((t) => t.themaId === 'm2')!
    expect([m2.max, m2.stufe, bonusTage(m2)]).toEqual([2, 2, 0])
    expect(themenGruppen(f.themen, 'mathe', []).geschafft.map((t) => t.themaId)).toEqual(['m2'])
    expect(hoechsterRang(f.themen)).toBe(2)
  })
  it('schon geholte Sterne bleiben', async () => {
    sterne(['*', 2])
    echtenThemaStandSetzen('m2', 5, 100, 0, '2099-01-01')
    expect((await fach()).themen.find((t) => t.themaId === 'm2')).toMatchObject({ sterne: 5, max: 5 })
  })
  it('gibt nie Aufgaben aus höheren Levels', async () => {
    sterne(['*', 2])
    for (const [stand, bonusAb] of [[0, null], [1, null], [2, '2020-01-01'], [2, '2099-01-01']] as const) {
      echtenThemaStandSetzen('m2', stand, 0, 0, bonusAb)
      const r = (await dummyApi.startRunde(ECHTES_KIND_ID, 'mathe', 'm2'))!
      expect([...r.aufgaben, ...r.vorrat].every((a) => a.stufe <= 2)).toBe(true)
      expect(r.aufgaben.length).toBeGreaterThan(0)
    }
  })
})

describe('Shop einer Klasse', () => {
  it('blendet nur für das echte Kind aus', () => {
    sterne()
    expect([imShopAusgeblendet(ECHTES_KIND_ID, 'figur-zombie'), imShopAusgeblendet(ECHTES_KIND_ID, 'figur-katze'), imShopAusgeblendet('1', 'figur-zombie')]).toEqual([true, false, false])
  })
  it('Gruseliges ist im Programm und in der Datenbank dasselbe', () => {
    const ids = KATALOG.filter((g) => g.gruselig).map((g) => g.id)
    expect(sql).toContain(`gruselig = true where gegenstand in (${ids.map((i) => `'${i}'`).join(', ')})`)
    expect(KATALOG.filter((g) => imShopVerborgen(new Set([GRUSELIG]), g)).map((g) => g.id)).toEqual(ids)
  })
  it('Texte', () => {
    expect(shopText(new Set())).toBe('Die Klasse sieht alle Gegenstände.')
    expect(shopText(new Set(['figur-hai']))).toBe('1 Gegenstand ist nicht zu sehen.')
    expect(shopText(new Set([GRUSELIG]))).toBe('Gruseliges ist ausgeblendet. 2 Gegenstände sind nicht zu sehen.')
    expect([1, 2, 3, 7].map(sterneText)).toEqual(['Die Kinder sehen nur Level 1.', 'Die Kinder sehen Level 1 und 2.', 'Die Kinder sehen Level 1 bis 3.', 'Die Kinder sehen alle 7 Level.'])
    expect(sterneVonThema({ klasse: 2, themen: new Map([['m3', 4]]) }, 'm3')).toBe(4)
  })
})
