import { describe, expect, it } from 'vitest'
import { blattNameBereinigen, leererVerlauf, merken, neuerBlattName, rueckgaengig, teileAus, wiederholen, type TafelTeil } from './whiteboard'

describe('Whiteboard', () => {
  it('schlägt den nächsten freien Blattnamen vor', () => {
    expect(neuerBlattName([])).toBe('Blatt 1')
    expect(neuerBlattName(['Blatt 2', 'Brüche'])).toBe('Blatt 3')
    expect(neuerBlattName(['Blatt 2', 'Blatt 3'])).toBe('Blatt 4')
  })
  it('bereinigt Namen', () => {
    expect(blattNameBereinigen('  Brüche   Fehler ')).toBe('Brüche Fehler')
    expect(blattNameBereinigen('   ')).toBe('Blatt')
    expect(blattNameBereinigen('x'.repeat(80)).length).toBe(60)
  })
  it('lässt nur gültige Teile aus der Datenbank durch', () => {
    const teile = teileAus([
      { art: 'strich', id: 'a', farbe: 'rot', dicke: 2, punkte: [1, 2, 3, 4] },
      { art: 'text', id: 'b', farbe: 'blau', dicke: 1, x: 5, y: 6, text: 'Hallo' },
      { art: 'bild', id: 'c' },
      { art: 'strich', id: 'd', farbe: 'pink', dicke: 2, punkte: [1, 2] },
      null,
    ])
    expect(teile.map((t) => t.id)).toEqual(['a', 'b'])
    expect(teileAus('kaputt')).toEqual([])
  })
  it('macht rückgängig und wiederholt', () => {
    const a: TafelTeil[] = []
    const b: TafelTeil[] = [{ art: 'text', id: 'x', farbe: 'schwarz', dicke: 1, x: 0, y: 0, text: 'A' }]
    let v = merken(leererVerlauf(), a)
    const r = rueckgaengig(v, b)!
    expect(r.teile).toEqual(a)
    v = r.v
    expect(wiederholen(v, r.teile)!.teile).toEqual(b)
  })
})
