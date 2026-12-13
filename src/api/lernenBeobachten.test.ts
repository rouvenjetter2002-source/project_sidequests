import { describe, expect, it } from 'vitest'
import { station1Beobachten } from './lernenL1'
import { hoelzchenAnzahl, hoelzchenZuwachs } from './hoelzchen'

describe('Station «Genau hinschauen»', () => {
  it('hat genau zwei richtige Aussagen, die stimmen, und falsche, die nicht stimmen', () => {
    for (let k = 0; k < 60; k++) {
      const b = station1Beobachten(`kind${k}`, 1 + (k % 3))
      expect(b.aussagen).toHaveLength(5)
      expect(b.aussagen.filter((a) => a.richtig)).toHaveLength(2)
      const z = hoelzchenZuwachs(b.form)
      const ff = (t: string) => Number(/Figur (\d+) hat (\d+) /.exec(t)?.[2])
      for (const a of b.aussagen) {
        const m = /Figur (\d+) hat (\d+) Hölzchen\./.exec(a.text)
        if (m) expect(Number(m[2]) === hoelzchenAnzahl(b.form, Number(m[1]))).toBe(a.richtig)
        const d = /kommen (\d+) Hölzchen dazu/.exec(a.text)
        if (d) expect(Number(d[1]) === z).toBe(a.richtig)
        if (/doppelt|dreimal/.test(a.text)) {
          const f = /doppelt/.test(a.text) ? 2 : 3
          expect(hoelzchenAnzahl(b.form, 3) === f * hoelzchenAnzahl(b.form, 1)).toBe(a.richtig)
        }
      }
      void ff
      expect(new Set(b.aussagen.map((a) => a.text)).size).toBe(5)
    }
  })
})
