import { describe, expect, it } from 'vitest'
import { dummyApi } from './dummy'
import type { LektionLauf } from './types'

const lauf = (neu: Partial<LektionLauf>): LektionLauf => ({ schuelerId: '3', lektionId: 'm6-3-summen-klammern', niveau: 'mittel', checkin: 'offen', checkinErgebnis: {}, gesehen: [], prozent: 60, erledigt: false, ...neu })
const stand = async (id: string) => (await dummyApi.getLektionLaeufe('3')).find((x) => x.lektionId === id && x.niveau === 'mittel')

describe('Lektion 4: Stand der früheren Seite', () => {
  it('zählt nicht mehr, der neue Stand und die anderen Lektionen bleiben', async () => {
    const id = 'm6-3-summen-klammern'
    for (const alt of [{ checkin: 'fertig' as const }, { ort: { ansicht: 'start', frage: 0, grundlage: '' } }, { gesehen: ['checkin-start'] }]) {
      await dummyApi.speichereLektionLauf(lauf(alt))
      expect(await stand(id)).toBeUndefined()
    }
    await dummyApi.speichereLektionLauf(lauf({ gesehen: ['st-l1'] }))
    expect((await stand(id))?.prozent).toBe(60)
    await dummyApi.speichereLektionLauf(lauf({ lektionId: 'm6-4-produkte-teilbarkeit', checkin: 'fertig' }))
    expect((await stand('m6-4-produkte-teilbarkeit'))?.prozent).toBe(60)
  })
})
