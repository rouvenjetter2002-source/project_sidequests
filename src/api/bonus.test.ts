import { describe, expect, it } from 'vitest'
import { bonusAufgaben, bonusTage, bonusText, heuteSchweiz, tagPlus } from './bonus'
import { ECHTES_KIND_ID, dummyApi, echtenThemaStandNachRunde, echtenThemaStandSetzen } from './dummy'

const ID = ECHTES_KIND_ID
const stand = async () => (await dummyApi.getSchuelerFach(ID, 'mathe'))!
const thema = async (id: string) => (await stand()).themen.find((t) => t.themaId === id)!

describe('Bonusstern: Tage und Texte', () => {
  it('rechnet in Schweizer Tagen', () => {
    expect(heuteSchweiz(new Date('2026-12-22T22:59:00Z'))).toBe('2026-12-22')
    expect(heuteSchweiz(new Date('2026-12-22T23:01:00Z'))).toBe('2026-12-23')
    /* über die Zeitumstellung und den Jahreswechsel */
    expect(tagPlus('2027-03-25', 7)).toBe('2027-04-01')
    expect(tagPlus('2026-12-28', 7)).toBe('2027-01-04')
  })
  it('zählt die Tage bis zum nächsten Bonusstern', () => {
    expect(bonusTage({ sterne: 7, bonusAb: '2026-12-26' }, '2026-12-22')).toBe(4)
    expect(bonusTage({ sterne: 7, bonusAb: '2026-12-22' }, '2026-12-22')).toBe(0)
    expect(bonusTage({ sterne: 7, bonusAb: '2026-11-01' }, '2026-12-22')).toBe(0)
    expect(bonusTage({ sterne: 6, bonusAb: '2026-11-01' }, '2026-12-22')).toBeNull()
    expect(bonusTage({ sterne: 7 }, '2026-12-22')).toBeNull()
    expect([1, 4].map(bonusText)).toEqual(['Bonus morgen', 'Bonus in 4 Tagen'])
  })
})

describe('Bonusrunde', () => {
  it('hat 10 verschiedene Aufgaben aus allen Levels des Themas', async () => {
    for (const id of ['m1', 'm6']) {
      echtenThemaStandSetzen(id, 7, 100, 0, heuteSchweiz())
      for (let i = 0; i < 5; i++) {
        const r = (await dummyApi.startRunde(ID, 'mathe', id))!
        expect(r.istBonus).toBe(true)
        expect(r.nurUebung).toBe(false)
        expect(new Set(r.aufgaben.map((a) => a.id)).size).toBe(10)
        const stufen = r.aufgaben.map((a) => a.stufe)
        expect(stufen).toEqual([...stufen].sort((a, b) => a - b))
        expect(r.vorrat).toEqual([])
        expect(new Set(stufen).size).toBe(7)
      }
    }
  })
  it('nimmt aus jedem Level mindestens eine und zuerst neue Aufgaben', () => {
    const pool = [1, 2, 3, 4, 5, 6, 7].flatMap((s) => [1, 2, 3, 4].map((n) => ({ id: `${s}-${n}`, stufe: s, vorlage: `v${s}-${n % 2}` }))) as never[]
    const gesehen = new Set([1, 2, 3, 4, 5, 6, 7].flatMap((s) => [`${s}-1`, `${s}-2`]))
    const a = bonusAufgaben(pool, gesehen, 10)
    expect(a).toHaveLength(10)
    expect(new Set(a.map((x) => x.stufe)).size).toBe(7)
    expect(a.some((x) => gesehen.has(x.id))).toBe(false)
  })
  it('ein Fehler verliert nichts, eine fehlerfreie Runde gibt den Bonusstern, dann beginnt die Woche neu', async () => {
    echtenThemaStandSetzen('m2', 7, 100, 0, heuteSchweiz())
    const vorher = await stand()
    const daneben = await dummyApi.beendeRunde(ID, 'mathe', 'm2', 9, 10, 5, 0, 0)
    expect(daneben.stern).toBe(false)
    expect(bonusTage(await thema('m2'))).toBe(0)
    const geholt = await dummyApi.beendeRunde(ID, 'mathe', 'm2', 10, 10, 5, 1, 0)
    expect([geholt.stern, geholt.bonus, geholt.neueStufe, geholt.neuerRang]).toEqual([true, true, null, null])
    const t = await thema('m2')
    expect([t.sterne, t.bonus, bonusTage(t)]).toEqual([7, 1, 7])
    const nachher = await stand()
    /* Der Rang und die normalen Sterne ändern sich nicht */
    expect([nachher.rang, nachher.sterne, nachher.bonus]).toEqual([vorher.rang, vorher.sterne, vorher.bonus + 1])
    /* In der Wartezeit: normale Runde, kein Bonusstern */
    const r = (await dummyApi.startRunde(ID, 'mathe', 'm2'))!
    expect([r.istBonus, r.bonusIn]).toEqual([false, 7])
    expect((await dummyApi.beendeRunde(ID, 'mathe', 'm2', 10, 10, 5, 0, 0)).stern).toBe(false)
  })
  it('übernimmt nach der Runde den Stand der Datenbank auch in die Gesamtzahl', async () => {
    const sterne = async () => (await dummyApi.getSchuelerStart(ID))!.schueler.sterne
    echtenThemaStandSetzen('m3', 7, 100, 2, heuteSchweiz())
    const vorher = await sterne()
    await dummyApi.beendeRunde(ID, 'mathe', 'm3', 10, 10, 5, 0, 0)
    expect(await sterne()).toBe(vorher + 1)
    echtenThemaStandNachRunde('m3', 7, 100, 2, tagPlus(heuteSchweiz(), 1))
    expect(await sterne()).toBe(vorher)
  })
})
