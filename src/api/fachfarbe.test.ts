import { describe, expect, it } from 'vitest'
import { farbenAusHex, farbKlasse, farbPunkt, farbStil, hexBereinigen, istHexFarbe } from './fachfarbe'

describe('Fachfarben', () => {
  it('bereinigt Eingaben zu sauberen HEX-Codes', () => {
    expect(hexBereinigen('f54927')).toBe('#F54927')
    expect(hexBereinigen(' #f52 ')).toBe('#FF5522')
    expect(hexBereinigen('xyz')).toBeNull()
    expect(hexBereinigen('#12345')).toBeNull()
  })
  it('erkennt HEX-Farben', () => {
    expect(istHexFarbe('#F54927')).toBe(true)
    expect(istHexFarbe('#f54927')).toBe(false)
    expect(istHexFarbe('mathe')).toBe(false)
  })
  it('Namen-Farben bleiben wie bisher', () => {
    expect(farbKlasse('mathe')).toBe('farbe-mathe')
    expect(farbStil('mathe')).toBeUndefined()
    expect(farbPunkt('rosa')).toBe('var(--kurs-rosa-2)')
  })
  it('HEX-Farben bekommen die eigene Klasse und vier Werte', () => {
    expect(farbKlasse('#F54927')).toBe('farbe-eigen')
    expect(Object.keys(farbStil('#F54927') ?? {})).toEqual(['--k1', '--k2', '--k3', '--kg'])
  })
  it('die Abstufungen gehen von hell nach dunkel, auch bei sehr hellen und sehr dunklen Farben', () => {
    const hell = (h: string) => parseInt(h.slice(1, 3), 16) + parseInt(h.slice(3, 5), 16) + parseInt(h.slice(5, 7), 16)
    for (const f of ['#F54927', '#FFFFFF', '#000000', '#2FB8A8', '#FFEE00']) {
      const w = farbenAusHex(f)
      expect(hell(w.k1)).toBeGreaterThan(hell(w.k2))
      expect(hell(w.k2)).toBeGreaterThan(hell(w.k3))
      expect(hell(w.k2)).toBeLessThan(560) // weisse Schrift bleibt lesbar
    }
  })
})
