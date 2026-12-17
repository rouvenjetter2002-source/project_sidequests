import { describe, expect, it } from 'vitest'
import { ranglistenEintraege, type RanglistenRohZeile } from './hubRangliste'

const zeile = (id: string, vorname: string, sterne: number, coins?: number, serie?: number): RanglistenRohZeile => ({
  id, vorname, initial: 'X', ausruestung: {}, stand: [], sterne, coins, serie,
})

describe('Rangliste: Flamme und Coins', () => {
  it('übernimmt Serie und Coins jedes Kindes', () => {
    const e = ranglistenEintraege([zeile('a', 'Anna', 5, 120, 4), zeile('b', 'Ben', 9, 30, 0)])
    expect(e[0]).toMatchObject({ spielername: expect.stringContaining('Ben'), coins: 30, serie: 0 })
    expect(e[1]).toMatchObject({ coins: 120, serie: 4 })
  })

  it('fehlende Werte zählen als 0', () => {
    expect(ranglistenEintraege([zeile('a', 'Anna', 1)])[0]).toMatchObject({ coins: 0, serie: 0 })
  })
})
