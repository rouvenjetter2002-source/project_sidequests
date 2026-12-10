import { describe, expect, it } from 'vitest'
import { checkInFragen } from './checkin'

describe('Check-In leicht: 3 Fragen pro Lernziel', () => {
  it('hat 6 Fragen, Antworten sind verschieden und alle Zahlen höchstens 20', () => {
    for (let samen = 1; samen <= 300; samen++) {
      const f = checkInFragen('m6-1-figurenfolgen-terme', 'leicht', samen)
      expect(f.map((x) => x.lernziel)).toEqual(['tv-figurenfolgen-weiter', 'tv-figurenfolgen-weiter', 'tv-figurenfolgen-weiter', 'tv-figurenfolgen-term', 'tv-figurenfolgen-term', 'tv-figurenfolgen-term'])
      for (const x of f) {
        if (!x.wahl) continue
        expect(new Set(x.wahl.antworten).size).toBe(4)
        if (x.id === 'l5') expect(Math.max(...x.wahl.antworten.map(Number))).toBeLessThanOrEqual(20)
      }
    }
  })
})
