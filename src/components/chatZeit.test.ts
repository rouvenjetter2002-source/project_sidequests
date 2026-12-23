import { describe, expect, it } from 'vitest'
import { chatZeit, trenntZeit } from './chatZeit'

const jetzt = new Date(2026, 11, 23, 15, 0)
const am = (tag: number, h = 14, m = 5) => new Date(2026, 11, tag, h, m).toISOString()
describe('Zeiten im Chat', () => {
  it('Liste: Uhrzeit, Gestern, Wochentag, Datum', () => {
    expect(chatZeit(am(23), jetzt)).toBe('14:05')
    expect(chatZeit(am(22), jetzt)).toBe('Gestern')
    expect(chatZeit(am(20), jetzt)).toBe('Sonntag')
    expect(chatZeit(am(7), jetzt)).toBe('7.12.')
  })
  it('Uhrzeit nur am Ende einer Gruppe', () => {
    const n = (m: number, lehrer = false) => ({ zeit: am(23, 14, m), lehrer })
    expect(trenntZeit(n(1), n(3))).toBe(false)
    expect(trenntZeit(n(1), n(9))).toBe(true)
    expect(trenntZeit(n(1), n(2, true))).toBe(true)
    expect(trenntZeit(n(1))).toBe(true)
  })
})
