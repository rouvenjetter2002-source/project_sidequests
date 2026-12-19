import { describe, expect, it } from 'vitest'
import { lektionZusammenfassung, stationenStand } from './hubLernen'
import type { LektionLauf } from './types'

const lauf = (extra: Partial<LektionLauf>): LektionLauf => ({
  schuelerId: 'k1', lektionId: 'm6-1-figurenfolgen-terme', niveau: 'mittel', checkin: 'offen', checkinErgebnis: {}, gesehen: [], prozent: 0, erledigt: false, ...extra,
})

describe('Lernstand pro Station für die Lehrperson', () => {
  it('fertig, schwierig und geübt werden richtig zusammengefasst', () => {
    const s = stationenStand(lauf({ stationOk: { b1: true, c1: false, c2: true }, stationSchwer: { c2: true }, stationUebungen: { c1: 2, c2: 1, d1: 1 } }))
    expect(s.b1).toEqual({ fertig: true, schwer: false, ueben: 0 })
    expect(s.c1).toEqual({ fertig: true, schwer: true, ueben: 2 })
    /* Nach dem Üben klappt es, «schwierig» bleibt aber stehen */
    expect(s.c2).toEqual({ fertig: true, schwer: true, ueben: 1 })
    /* Geübt, aber noch nicht fertig */
    expect(s.d1).toEqual({ fertig: false, schwer: false, ueben: 1 })
  })
  it('ohne Angaben ist die Liste leer und wird mitgeschickt', () => {
    expect(stationenStand(lauf({}))).toEqual({})
    expect(lektionZusammenfassung(lauf({ stationOk: { b1: true } })).p_stationen).toEqual({ b1: { fertig: true, schwer: false, ueben: 0 } })
  })
  it('ungültige Nummern und zu hohe Zahlen werden nicht gesendet', () => {
    const s = stationenStand(lauf({ stationUebungen: { 'Böse!': 1, c1: 999 } }))
    expect(Object.keys(s)).toEqual(['c1'])
    expect(s.c1.ueben).toBe(50)
  })
})
