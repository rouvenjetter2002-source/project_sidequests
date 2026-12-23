import { describe, expect, it } from 'vitest'
import { rasterThema, zelleVon, type RasterDaten } from './hubRaster'
import { LEKTIONEN } from './lektionen'
import type { LernenZeile } from './hubLernen'

const lektion = LEKTIONEN[0]
const thema = { id: lektion.themaId, fachId: lektion.fachId, name: 'Terme' }
const raster = rasterThema(thema)
const spalten = raster.lektionen[0].spalten
const spalte = (art: string) => spalten.find((s) => s.art === art)!
const [lzA, lzB] = lektion.niveaus.leicht.lernziele

const zeile = (extra: Partial<LernenZeile> = {}): LernenZeile => ({
  schuelerId: 'k1', lektion: lektion.id, niveau: 'leicht', checkin: 'fertig', checkinErgebnis: {}, kontrolleErgebnis: {}, prozent: 0, erledigt: false,
  aktualisiert: new Date().toISOString(), grundlagen: {}, kontrolleZahlen: {}, ...extra,
})
const daten = (lernen: LernenZeile[] = [], solo: RasterDaten['solo'] = []): RasterDaten => ({ lernen, solo })

describe('Fortschritt-Raster', () => {
  it('Spalten: Niveau, Grundlagen, Lernkontrolle, dann Solo (kein Check-In mehr)', () => {
    expect(spalten[0].art).toBe('niveau')
    expect(spalten.some((s) => (s.art as string) === 'checkin')).toBe(false)
    expect(spalten.at(-1)?.art).toBe('kontrolle')
    expect(spalten.filter((s) => s.art === 'grundlage').length).toBeGreaterThan(0)
    expect(raster.solo.art).toBe('solo')
  })

  it('Noch nichts gemacht: leer', () => {
    expect(zelleVon(spalte('kontrolle'), 'k1', 'Lena', daten()).art).toBe('leer')
    expect(zelleVon(raster.solo, 'k1', 'Lena', daten()).satz).toContain('noch nicht gespielt')
  })

  it('Das Niveau ist neutral', () => {
    const d = daten([zeile()])
    expect(zelleVon(spalte('niveau'), 'k1', 'Lena', d)).toMatchObject({ art: 'neutral', haupt: 'L' })
  })

  it('Grundlagen: Schritt, fertig, gehört nicht zum Niveau', () => {
    const gA = spalten.find((s) => s.art === 'grundlage' && s.lernziel === lzA)!
    const gB = spalten.find((s) => s.art === 'grundlage' && s.lernziel === lzB)!
    const d = daten([zeile({ grundlagen: { [lzA]: { schritt: 2, gesamt: 5, fertig: false }, [lzB]: { schritt: 4, gesamt: 4, fertig: true } } })])
    expect(zelleVon(gA, 'k1', 'Lena', d)).toMatchObject({ haupt: '2 von 5', oben: 'Schritt' })
    expect(zelleVon(gB, 'k1', 'Lena', d).haupt).toBe('✓')
    expect(zelleVon(gA, 'k1', 'Lena', daten([zeile({ niveau: 'schwer' })])).art).toBe('nichtDabei')
  })

  it('Lernkontrolle: unter 50 % braucht Hilfe', () => {
    expect(zelleVon(spalte('kontrolle'), 'k1', 'Lena', daten([zeile({ kontrolleZahlen: { a: { richtig: 2, gesamt: 5 } } })]))).toMatchObject({ art: 'hilfe', haupt: '2/5' })
    expect(zelleVon(spalte('kontrolle'), 'k1', 'Lena', daten([zeile({ kontrolleZahlen: { a: { richtig: 3, gesamt: 6 } } })])).art).toBe('mittel')
    expect(zelleVon(spalte('kontrolle'), 'k1', 'Lena', daten([zeile({ kontrolleZahlen: { a: { richtig: 6, gesamt: 6 } } })])).art).toBe('gut')
  })

  it('Solo: Stufe und letzte Runde, nach Aufstieg die Sterne', () => {
    const jetzt = new Date().toISOString()
    const runde = { schuelerId: 'k1', thema: thema.id, sterne: 2, richtig: 4, gesamt: 10, stern: false, zuletzt: jetzt }
    expect(zelleVon(raster.solo, 'k1', 'Lena', daten([], [runde]))).toMatchObject({ art: 'hilfe', haupt: '★ 2' })
    expect(zelleVon(raster.solo, 'k1', 'Lena', daten([], [{ ...runde, sterne: 3, richtig: 10, stern: true }]))).toMatchObject({ art: 'gut', haupt: '★ 3' })
    expect(zelleVon({ art: 'lektion', lektion: raster.lektionen[0]!.lektion }, 'k1', 'Lena', daten()).art).toBe('leer')
    expect(zelleVon({ art: 'lektion', lektion: raster.lektionen[0]!.lektion }, 'k1', 'Lena', daten([zeile({ prozent: 40 })]))).toMatchObject({ art: 'neutral', haupt: '40%' })
    expect(zelleVon({ art: 'lektion', lektion: raster.lektionen[0]!.lektion }, 'k1', 'Lena', daten([zeile({ kontrolleZahlen: { a: { richtig: 2, gesamt: 5 } } })]))).toMatchObject({ art: 'hilfe', haupt: '2/5' })
  })
})
