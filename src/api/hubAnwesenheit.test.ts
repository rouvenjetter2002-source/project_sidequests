import { describe, expect, it } from 'vitest'
import { anwesenheit, aufgabenZurRunde, proSchueler, zeitraumGrenzen, type ZeitraumEintrag } from './hubAnwesenheit'

const jetzt = new Date(2026, 11, 10, 12, 0)
const vor = (min: number) => new Date(jetzt.getTime() - min * 60_000).toISOString()

describe('Online, Inaktiv, Offline', () => {
  const f = (o: object) => ({ onlineAm: vor(0.5), interaktionAm: vor(0.5), sichtbar: true, abgemeldet: false, ...o })
  it('online nur mit sichtbarer Seite und frischer Eingabe', () => {
    expect(anwesenheit(f({}), jetzt)).toBe('online')
    expect(anwesenheit(f({ interaktionAm: vor(4) }), jetzt)).toBe('inaktiv')
    expect(anwesenheit(f({ sichtbar: false }), jetzt)).toBe('inaktiv')
  })
  it('offline: lange nichts, Seite zu oder abgemeldet', () => {
    expect(anwesenheit(f({ interaktionAm: vor(11) }), jetzt)).toBe('offline')
    expect(anwesenheit(f({ onlineAm: vor(3) }), jetzt)).toBe('offline')
    expect(anwesenheit(f({ abgemeldet: true }), jetzt)).toBe('offline')
    expect(anwesenheit(undefined, jetzt)).toBe('offline')
  })
})

describe('Zeitraum', () => {
  it('45 Minuten, Heute, 7 Tage, eigener', () => {
    expect(zeitraumGrenzen('jetzt45', jetzt)!.von).toEqual(new Date(2026, 11, 10, 11, 15))
    expect(zeitraumGrenzen('heute', jetzt)!.von).toEqual(new Date(2026, 11, 10))
    expect(zeitraumGrenzen('woche', jetzt)!.von).toEqual(new Date(2026, 11, 4))
    expect(zeitraumGrenzen('eigen', jetzt, '2026-12-01', '2026-12-02')).toEqual({ von: new Date(2026, 11, 1), bis: new Date(2026, 11, 3) })
    expect(zeitraumGrenzen('eigen', jetzt, '2026-12-05', '2026-12-02')).toBeNull()
    expect(zeitraumGrenzen('eigen', jetzt)).toBeNull()
  })
  it('pro Schüler: letzte Übung und Anzahl Runden', () => {
    const e = (schuelerId: string, art: string, zeit: string) => ({ schuelerId, art, zeit }) as ZeitraumEintrag
    const m = proSchueler([e('a', 'duell', vor(1)), e('a', 'solo', vor(2)), e('a', 'solo', vor(3))])
    expect(m.get('a')).toMatchObject({ runden: 2, letzte: { art: 'duell' } })
  })
  it('Aufgaben werden der richtigen Runde zugeordnet', () => {
    const runden = [{ art: 'solo', thema: 't', lektion: null, zeit: vor(10), sekunden: 200 }, { art: 'solo', thema: 't', lektion: null, zeit: vor(30), sekunden: 200 }]
    const p = [{ art: 'solo', thema: 't', zeit: vor(11) }, { art: 'solo', thema: 't', zeit: vor(31) }, { art: 'solo', thema: 'x', zeit: vor(11) }, { art: 'solo', thema: 't', zeit: vor(20) }]
    expect(aufgabenZurRunde(p, runden[0]!, runden)).toEqual([p[0]])
    expect(aufgabenZurRunde(p, runden[1]!, runden)).toEqual([p[1]])
  })
})
