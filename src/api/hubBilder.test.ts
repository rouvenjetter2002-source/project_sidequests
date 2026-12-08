import { describe, expect, it } from 'vitest'
import { bildAltFehler, bildDateiFehler, zielGroesse } from './hubBilder'

describe('Bild verkleinern', () => {
  it('grosses Foto: längste Seite 1200, Seitenverhältnis bleibt', () => {
    expect(zielGroesse(4000, 3000)).toEqual({ breite: 1200, hoehe: 900 })
    expect(zielGroesse(1000, 3000)).toEqual({ breite: 400, hoehe: 1200 })
  })

  it('kleine Bilder werden nicht vergrössert', () => {
    expect(zielGroesse(640, 480)).toEqual({ breite: 640, hoehe: 480 })
  })
})

describe('Bild prüfen', () => {
  it('nur JPG, PNG und WebP, höchstens 20 MB', () => {
    expect(bildDateiFehler({ type: 'image/jpeg', size: 3_000_000 })).toBeNull()
    expect(bildDateiFehler({ type: 'image/png', size: 100 })).toBeNull()
    expect(bildDateiFehler({ type: 'application/pdf', size: 100 })).toContain('JPG')
    expect(bildDateiFehler({ type: 'image/svg+xml', size: 100 })).toContain('JPG')
    expect(bildDateiFehler({ type: 'image/jpeg', size: 30_000_000 })).toContain('20 MB')
  })

  it('Beschreibung: Pflicht, höchstens 150 Zeichen', () => {
    expect(bildAltFehler('Ein Fluss')).toBeUndefined()
    expect(bildAltFehler('   ')).toContain('Beschreibe')
    expect(bildAltFehler('x'.repeat(151))).toContain('150')
  })
})
