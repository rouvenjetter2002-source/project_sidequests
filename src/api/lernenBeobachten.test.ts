import { describe, expect, it } from 'vitest'
import { station1Beobachten } from './lernenL1'
import { hoelzchenAnzahl, hoelzchenZuwachs } from './hoelzchen'

describe('Station «Genau hinschauen»', () => {
  it('hat fünf Aussagen, die Wahrheit stimmt (nachgerechnet) und jede Aufgabe ist neu', () => {
    const gesehen = new Set<string>()
    for (let k = 0; k < 200; k++) {
      const b = station1Beobachten(`kind${k % 7}`, 1 + k)
      const an = (n: number) => hoelzchenAnzahl(b.form, n)
      const z = hoelzchenZuwachs(b.form)
      expect(b.aussagen).toHaveLength(5)
      const wahr = b.aussagen.filter((a) => a.richtig).length
      expect(wahr >= 2 && wahr <= 3).toBe(true)
      expect(new Set(b.aussagen.map((a) => a.text)).size).toBe(5)
      for (const a of b.aussagen) {
        let m = /^Figur (\d+) hat (\d+) Hölzchen\.$/.exec(a.text)
        if (m) expect(Number(m[2]) === an(Number(m[1]))).toBe(a.richtig)
        m = /^Von Figur (\d+) zu Figur (\d+) kommen (\d+) Hölzchen dazu\.$/.exec(a.text)
        if (m) expect(Number(m[3]) === an(Number(m[2])) - an(Number(m[1]))).toBe(a.richtig)
        m = /^Figur 3 hat (\d+) Hölzchen mehr als Figur 1\.$/.exec(a.text)
        if (m) expect(Number(m[1]) === an(3) - an(1)).toBe(a.richtig)
        if (/doppelt so viele/.test(a.text)) expect(an(3) === 2 * an(1)).toBe(a.richtig)
        if (/gleich viele Hölzchen\.$/.test(a.text) && /^Alle/.test(a.text)) expect(a.richtig).toBe(false)
        expect(z > 0).toBe(true)
      }
      gesehen.add(b.aussagen.map((a) => a.text).sort().join('|') + b.form)
    }
    expect(gesehen.size).toBeGreaterThan(60)
  })
})
