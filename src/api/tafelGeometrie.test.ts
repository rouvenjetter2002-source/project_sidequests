import { describe, expect, it } from 'vitest'
import {
  amRaster, figurPfad, figurVerschieben, freierPunktname, trifftFigur, type TafelFigur, type TafelForm,
} from './tafelGeometrie'
import { TAFEL_GRENZE, teileAus, trifft, type TafelTeil } from './whiteboard'

const a = { x: 0, y: 0, name: 'A' }
const b = { x: 100, y: 0, name: 'B' }
const c = { x: 50, y: 100, name: 'C' }
const figur = (form: TafelForm, punkte = [a, b]): TafelFigur =>
  ({ art: 'figur', id: form, form, punkte, dicke: 1, farbe: 'blau' })
const dreieck = figur('dreieck', [a, b, c])
const kreis = figur('kreis')
const blatt: TafelTeil[] = [
  { art: 'text', id: 't', text: 'ABC', x: 15, y: 40, dicke: 1, farbe: 'rot' },
  { art: 'strich', id: 's', punkte: [0, 0, 1, 1], dicke: 2, farbe: 'grau', marker: true },
  figur('punkt', [a]), figur('strecke'), figur('gerade'), dreieck, kreis,
]

describe('Geometrie auf dem Whiteboard', () => {
  it('lädt alte Striche, Text und alle fünf Formen zusammen', () => {
    expect(teileAus(JSON.parse(JSON.stringify(blatt)))).toEqual(blatt)
  })

  it('überspringt defekte Formen und entartete Dreiecke, ohne andere Teile zu verlieren', () => {
    expect(teileAus([
      { ...dreieck, form: 'unbekannt' }, figur('dreieck'), figur('kreis', [a, a]),
      figur('gerade', [a, { ...b, name: 'A' }]), figur('dreieck', [a, b, { ...c, y: 0 }]),
      figur('punkt', [{ ...a, x: NaN }]), figur('punkt', [{ ...a, x: TAFEL_GRENZE + 1 }]), dreieck,
    ])).toEqual([dreieck])
  })

  it('unterscheidet zwischen gerader Linie und begrenzter Strecke, auch beim Radieren', () => {
    expect(trifft(figur('gerade'), -80, 1, 1)).toBe(true)
    expect(trifft(figur('strecke'), -80, 1, 1)).toBe(false)
    expect(trifft(figur('strecke'), 80, 1, 1)).toBe(true)
    expect(trifftFigur(figur('gerade', [a, { ...b, x: 0, y: 5 }]), { x: 0, y: -1234 }, 1)).toBe(true)
    expect(figurPfad('gerade', [a, b], { x: 0, y: 0, w: 300, h: 400 })).toBe('M-500 0L500 0')
  })

  it('erlaubt das Verschieben über das Innere, radiert aber nur am Rand oder an Punkten', () => {
    for (const f of [kreis, dreieck]) {
      const innen = { x: 50, y: 30 }
      expect(trifftFigur(f, innen, 1, true)).toBe(true)
      expect(trifftFigur(f, innen, 1)).toBe(false)
      expect(trifftFigur(f, { x: 110, y: 100 }, 1, true)).toBe(false)
    }
    expect(trifftFigur(kreis, { x: 0, y: -100 }, 1)).toBe(true)
  })

  it('bewegt gemeinsame Punkte in allen Figuren und bewahrt den alten Stand für Rückgängig', () => {
    const neu = figurVerschieben([dreieck, kreis], new Set(['B']), 0, -10, TAFEL_GRENZE)
    const verschoben = { ...b, y: -10 }
    expect(neu).toEqual([figur('dreieck', [a, verschoben, c]), figur('kreis', [a, verschoben])])
    expect(dreieck.punkte[1]?.y).toBe(0)
    expect(figurVerschieben([dreieck], new Set(['C']), 0, -100, TAFEL_GRENZE)).toBeNull()
    expect(figurVerschieben([kreis], new Set(['B']), TAFEL_GRENZE, 0, TAFEL_GRENZE)).toBeNull()
  })

  it('rastet auch bei negativen Werten ein und vergibt nach Z weitere freie Namen', () => {
    expect(amRaster(-42, 50)).toBe(-50)
    expect(amRaster(-42, 0)).toBe(-42)
    expect(freierPunktname([a, c])).toBe('B')
    expect(freierPunktname(Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ', name => ({ ...a, name })))).toBe('A1')
  })
})
