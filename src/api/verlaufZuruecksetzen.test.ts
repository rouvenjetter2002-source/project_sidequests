import { describe, expect, it } from 'vitest'
import { dummyApi } from './dummy'
import type { LektionLauf } from './types'

describe('Aufgaben-Verlauf zurücksetzen (Test-Modus)', () => {
  it('löscht auch die Lektionen, damit sie wieder ganz neu beginnen', async () => {
    const lauf = { schuelerId: '1', lektionId: 'm6-1-figurenfolgen-terme', niveau: 'mittel', checkin: 'fertig', checkinErgebnis: {}, gesehen: ['x'] } as unknown as LektionLauf
    await dummyApi.speichereLektionLauf(lauf)
    expect((await dummyApi.getLektionLaeufe('1')).length).toBeGreaterThan(0)
    await dummyApi.setzeVerlaufZurueck()
    expect(await dummyApi.getLektionLaeufe('1')).toEqual([])
  })
})
