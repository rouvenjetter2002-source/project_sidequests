import { describe, expect, it } from 'vitest'
import {
  aufLinealKante,
  ausschnitt,
  kameraMitAnker,
  linealKante,
  startKamera,
  kameraFuerAlles,
  teilung,
  winkelEinrasten,
  winkelText,
  blattNameBereinigen,
  glaettung,
  klemmen,
  leererVerlauf,
  merken,
  neuerBlattName,
  rueckgaengig,
  teileAus,
  wiederholen,
  type TafelTeil,
} from './whiteboard'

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
      {
        art: 'text',
        id: 'b',
        farbe: 'blau',
        dicke: 1,
        x: 5,
        y: 6,
        text: 'Hallo',
      },
      { art: 'bild', id: 'c' },
      { art: 'strich', id: 'd', farbe: 'lila', dicke: 2, punkte: [1, 2] },
      null,
    ])
    expect(teile.map((t) => t.id)).toEqual(['a', 'b'])
    expect(teileAus('kaputt')).toEqual([])
  })
  it('macht rückgängig und wiederholt', () => {
    const a: TafelTeil[] = []
    const b: TafelTeil[] = [
      {
        art: 'text',
        id: 'x',
        farbe: 'schwarz',
        dicke: 1,
        x: 0,
        y: 0,
        text: 'A',
      },
    ]
    let v = merken(leererVerlauf(), a)
    const r = rueckgaengig(v, b)!
    expect(r.teile).toEqual(a)
    v = r.v
    expect(wiederholen(v, r.teile)!.teile).toEqual(b)
  })

  it('behält Textmarker beim Laden', () => {
    const [t] = teileAus([
      {
        art: 'strich',
        id: 'm',
        farbe: 'gelb',
        dicke: 3,
        punkte: [0, 0, 10, 0],
        marker: true,
      },
    ])
    expect(t).toMatchObject({ marker: true, farbe: 'gelb' })
  })
  it('zeigt am Anfang genau das Blatt 1600 × 900', () => {
    const a = ausschnitt(startKamera(), 1200, 675)
    expect(a.x).toBeCloseTo(0)
    expect(a.y).toBeCloseTo(0)
    expect(a.w).toBeCloseTo(1600)
    expect(a.h).toBeCloseTo(900)
  })
  it('holt beim Nachlesen alles ins Bild, wenn etwas abgeschnitten wäre', () => {
    const strich = (punkte: number[]) => ({ art: 'strich' as const, id: 's', farbe: 'blau' as const, dicke: 1 as const, punkte })
    const innen = [strich([100, 100, 400, 300])]
    expect(kameraFuerAlles(startKamera(), innen, 390, 700)).toEqual(startKamera())
    const nah = kameraFuerAlles(startKamera(), innen, 390, 700, 0, true)
    expect(nah.zoom).toBeGreaterThan(1)
    expect(nah.zoom).toBeLessThanOrEqual(2)
    const aussen = [strich([-140, 100, 1500, 300])]
    const k = kameraFuerAlles(startKamera(), aussen, 390, 700)
    const a = ausschnitt(k, 390, 700)
    expect(a.x).toBeLessThan(-140)
    expect(a.x + a.w).toBeGreaterThan(1500)
    /* Herangezoomt: Die Lehrperson wollte genau diese Stelle zeigen */
    expect(kameraFuerAlles({ ...startKamera(), zoom: 2 }, aussen, 390, 700).zoom).toBe(2)
  })
  it('hält beim Zoomen den Punkt unter dem Finger fest', () => {
    const k = kameraMitAnker([400, 300], 100, 50, 2, 1600, 900)
    const a = ausschnitt(k, 1600, 900)
    expect(a.x + 100 / a.s).toBeCloseTo(400)
    expect(a.y + 50 / a.s).toBeCloseTo(300)
    expect(kameraMitAnker([0, 0], 0, 0, 99, 1600, 900).zoom).toBe(4)
  })
  it('wählt eine lesbare Teilung für Beschriftungen', () => {
    expect(teilung(50, 30)).toBe(1)
    expect(teilung(10, 30)).toBe(5)
    expect(teilung(4, 30)).toBe(10)
  })
  it('rastet das Lineal bei 45°-Schritten ein und zeigt den Winkel', () => {
    expect(winkelEinrasten(88)).toBe(90)
    expect(winkelEinrasten(-1)).toBe(0)
    expect(winkelEinrasten(30)).toBe(30)
    expect(winkelText(330)).toBe('30°')
    expect(winkelText(0)).toBe('0°')
  })
  it('legt Striche an die Lineal-Kante', () => {
    const l = { x: 500, y: 300, winkel: 0, laenge: 800, hoehe: 80 }
    expect(linealKante(l, 500, 250)).toBe('oben')
    expect(linealKante(l, 500, 350)).toBe('unten')
    expect(linealKante(l, 500, 150)).toBeNull()
    const [x, y] = aufLinealKante(l, 'oben', 520, 245, 3)
    expect(x).toBeCloseTo(520)
    expect(y).toBeCloseTo(257)
  })
  it('glättet das Zittern des Stifts, ohne einer schnellen Bewegung nachzuhinken', () => {
    /* Langsam nach rechts, mit einem Pixel Zittern nach oben und unten */
    const langsam = glaettung(0, 0)
    const y = Array.from({ length: 60 }, (_, i) => langsam.dazu(i * 0.5, i % 2 ? 1 : -1, 1000 + i * 8)[1])
    expect(Math.max(...y.slice(10).map(Math.abs))).toBeLessThan(0.5)
    /* Schnell: 5 Pixel pro Millisekunde */
    const schnell = glaettung(0, 0)
    let x = 0
    for (let i = 1; i <= 30; i++) x = schnell.dazu(i * 40, 0, 1000 + i * 8)[0]
    expect(30 * 40 - x).toBeLessThan(5)
  })
  it('behält herangezoomt Zehntel, sonst ganze Zahlen', () => {
    expect(klemmen(1.26, 2.74)).toEqual([1, 3])
    expect(klemmen(1.26, 2.74, 10)).toEqual([1.3, 2.7])
    const [s] = teileAus([{ art: 'strich', id: 'a', farbe: 'rot', dicke: 2, punkte: [1.26, 2, 3.5, 4] }])
    expect(s).toMatchObject({ punkte: [1.3, 2, 3.5, 4] })
  })
})
