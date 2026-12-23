import { describe, expect, it } from 'vitest'
import { chatZeit, neuerAbschnitt } from './chatZeit'

const jetzt = new Date(2026, 11, 23, 15, 0)
const am = (tag: number, h = 14, m = 5) => new Date(2026, 11, tag, h, m).toISOString()
describe('Zeiten im Chat', () => {
  it('Liste: Uhrzeit, Gestern, Wochentag, Datum', () => {
    expect(chatZeit(am(23), jetzt)).toBe('14:05')
    expect(chatZeit(am(22), jetzt)).toBe('Gestern')
    expect(chatZeit(am(20), jetzt)).toBe('Sonntag')
    expect(chatZeit(am(7), jetzt)).toBe('7.12.')
  })
  it('Tag und Uhrzeit nur über einem neuen Abschnitt', () => {
    const n = (tag: number, h: number, m: number) => ({ zeit: am(tag, h, m) })
    expect(neuerAbschnitt(n(23, 14, 1))).toBe(true)
    expect(neuerAbschnitt(n(23, 14, 20), n(23, 14, 1))).toBe(false)
    expect(neuerAbschnitt(n(23, 14, 40), n(23, 14, 1))).toBe(true)
    expect(neuerAbschnitt(n(23, 0, 5), n(22, 23, 55))).toBe(true)
  })
})
