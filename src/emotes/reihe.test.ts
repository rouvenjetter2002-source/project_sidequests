import { describe, expect, it } from 'vitest'
import { KATALOG } from '../api'
import { ABSTAND, einreihen, SCHWEBE_DAUER, type EmoteMeldung, type Schweber } from './reihe'
import { EMOTES } from './zeichnen'

const m = (id: number, emote: EmoteMeldung['emote']): EmoteMeldung => ({ id, emote, name: `Kind ${id}` })

describe('Emotes auf der Tafel', () => {
  it('fasst gleiche Emotes zusammen', () => {
    const l = einreihen(einreihen([], [m(1, 'feuer'), m(2, 'feuer')], 0), [m(3, 'feuer')], 1)
    expect(l).toHaveLength(1)
    expect(l[0].anzahl).toBe(3)
  })
  it('beginnt nach einer Weile ein neues', () => {
    expect(einreihen(einreihen([], [m(1, 'feuer')], 0), [m(2, 'feuer')], 3)).toHaveLength(2)
  })
  it('verteilt auf beide Seiten, mit Abstand und nie mehr als drei pro Seite', () => {
    let l: Schweber[] = []
    let id = 0
    for (let t = 0; t < 20; t += 0.5) {
      l = einreihen(l, EMOTES.map((e) => m(++id, e)), t)
      for (const seite of [0, 1]) {
        const s = l.filter((x) => x.seite === seite).map((x) => x.start).sort((a, b) => a - b)
        s.slice(1).forEach((x, i) => expect(x - s[i]).toBeGreaterThanOrEqual(ABSTAND - 1e-9))
        expect(s.filter((x) => x <= t && t - x < SCHWEBE_DAUER).length).toBeLessThanOrEqual(3)
      }
    }
  })
  it('jedes Emote steht im Katalog', () => {
    expect(KATALOG.filter((g) => g.kategorie === 'emote').map((g) => g.id).sort()).toEqual(EMOTES.map((e) => `emote-${e}`).sort())
  })
})
