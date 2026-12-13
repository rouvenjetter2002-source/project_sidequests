import { describe, expect, it } from 'vitest'
import { station1Beobachten } from './lernenL1'
import { hoelzchenAnzahl } from './hoelzchen'

describe('Station «Genau hinschauen»', () => {
  it('hat vier Aussagen, genau zwei stimmen, und die Zahlen im Text stimmen', () => {
    for (let k = 0; k < 60; k++) {
      const b = station1Beobachten(`kind${k}`, 1 + (k % 3))
      const an = (n: number) => hoelzchenAnzahl(b.form, n)
      expect(an(1) < an(2) && an(2) < an(3)).toBe(true)
      expect(b.aussagen).toHaveLength(4)
      expect(b.aussagen.filter((a) => a.richtig)).toHaveLength(2)
      expect(new Set(b.aussagen.map((a) => a.text)).size).toBe(4)
      for (const a of b.aussagen) if (!a.richtig) expect(a.warum).toContain(String(an(1)))
    }
  })
})
