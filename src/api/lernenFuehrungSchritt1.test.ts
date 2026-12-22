import { describe, expect, it } from 'vitest'
import { lektion1Niveau } from './lernenL1'

const stationen = (niveau: 'leicht' | 'mittel' | 'schwer', kind: string, b: number) =>
  lektion1Niveau(niveau, kind, 1, undefined, undefined, { b1: b, b2: b, b3: b, b4: b, b5: b, b6: b, b7: b, b8: b, b9: b }).filter((s) => s.lernziel === 'tv-1-1').flatMap((s) => s.stationen)

describe('Schritt 1: Führung der Lehrperson', () => {
  it('leicht: keine Führung', () => {
    for (const st of stationen('leicht', 'k1', 1)) {
      expect(st.bauen?.fuehrung).toBeUndefined()
      expect(st.zuwachs?.fuehrung).toBeUndefined()
    }
  })

  it('mittel: Bauen «zeigen» mit Beispiel, Zuwachs «zusammen»; das Beispiel ist nachgerechnet und verrät die Aufgabe nicht', () => {
    for (let k = 0; k < 60; k++) {
      const st = stationen('mittel', `kind${k}`, 1 + k)
      const bau = st.find((x) => x.id === 'b2')!.bauen!
      expect(bau.fuehrung).toBe('zeigen')
      expect(bau.beispiel).toMatch(/^Beispiel mit einer anderen Reihe: Figur 3 hat (\d+) Hölzchen, Figur 4 hat (\d+)\. Das sind (\d+) mehr\./)
      const m = bau.beispiel!.match(/hat (\d+) Hölzchen, Figur 4 hat (\d+)\. Das sind (\d+) mehr/)!
      expect(Number(m[2]) - Number(m[1])).toBe(Number(m[3]))
      expect(bau.beispiel).not.toContain(`Figur ${bau.n} `)
      expect(st.find((x) => x.id === 'b3')!.zuwachs!.fuehrung).toBe('zusammen')
    }
  })

  it('schwer: Bauen gleich allein, ohne Beispiel', () => {
    const bau = stationen('schwer', 'k2', 1).find((x) => x.id === 'b2')!.bauen!
    expect(bau.fuehrung).toBe('allein')
    expect(bau.beispiel).toBeUndefined()
  })
})
