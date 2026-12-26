import { describe, expect, it } from 'vitest'
import {
  abrechnung, anmeldungFehlt, anmeldungPapier, belegeAus, datumLang, franken, freieSaetze, KRITERIEN, KRITERIEN_ANZAHL, KRITERIUM_FEHLT, MOFA_REGELN, naechsterLehrausgang, PLATZ, PRODUKTE, PROJEKTTAGE,
  punkteAnzahl, punkteTotal, rappen, RASTER_MAX, rasterFuerBlatt, satzanfaenge, satzEinfuegen, SEITEN, standortFehlt, vereinbarungFuer, wahlTippen, type ProjektBlatt,
} from './schlussprojekt'
import texte from './schlussprojektTexte.ts?raw'
import migration from '../../supabase/migrations/20270226_schlussprojekt.sql?raw'

const VOLL = { art: 'Möbel', titel: 'Ein Sessel', kurz: 'Ich baue einen Sessel.', ziel: 'Das Möbel steht fest und wackelt nicht.', schritte: 'Plan zeichnen', risiken: 'Hilfe bekomme ich von meiner Tante.', einverstanden: true }
const blatt = (stand: ProjektBlatt['stand'], daten: Record<string, unknown> = VOLL): ProjektBlatt => ({ daten, stand, rueckmeldung: '', kriterium: 'Saubere Nähte' })

describe('Projektanmeldung', () => {
  it('meldet, was fehlt', () => {
    expect(anmeldungFehlt(VOLL)).toBe('')
    expect(anmeldungFehlt({ ...VOLL, ziel: ' ', titel: '' })).toBe('Es fehlt noch: Projekttitel, Projektziel.')
    expect(anmeldungFehlt({ ...VOLL, kurz: 'Ich baue' })).toBe('Schreib den Satz noch fertig: Kurzbeschrieb.')
    expect(anmeldungFehlt({ ...VOLL, einverstanden: false })).toContain('Häkchen')
  })
  it('fügt Satzanfänge auf einer neuen Zeile ein und ersetzt angefangene', () => {
    const s = satzanfaenge('Möbel', 'kurz')
    const eins = satzEinfuegen(s, '', s[0]!)
    expect(eins).toBe('Ich baue ')
    expect(satzEinfuegen(s, eins, s[1]!)).toBe('Dafür brauche ich ')
    expect(satzEinfuegen(s, 'Ich baue einen Sessel.', s[1]!)).toBe('Ich baue einen Sessel.\nDafür brauche ich ')
    expect(freieSaetze(s, 'Ich baue einen Sessel.')).toHaveLength(2)
    for (const p of Object.keys(PRODUKTE)) for (const f of ['kurz', 'ziel', 'risiken'] as const) expect(satzanfaenge(p, f)).toHaveLength(3)
  })
  it('zeigt das Kriterium der Lehrperson erst nach dem Genehmigen', () => {
    expect(anmeldungPapier(blatt('eingereicht')).some((t) => t.text === 'Saubere Nähte')).toBe(false)
    expect(anmeldungPapier(blatt('genehmigt')).some((t) => t.text === 'Saubere Nähte')).toBe(true)
    expect(vereinbarungFuer('Mofa')).toContain(MOFA_REGELN)
    expect(vereinbarungFuer('Film')).toHaveLength(3)
  })
  it('prüft die Standortbestimmung', () => {
    expect(standortFehlt({ getan: 'a', gut: 'b', schwer: 'c', next: 'd' })).toBe('')
    expect(standortFehlt({ getan: 'a', gut: 'b' })).toBe('Es fehlt noch: Das war schwierig, Meine nächsten Schritte.')
  })
})

describe('Beurteilung', () => {
  it('zählt das Produkt doppelt, höchstens 48 Punkte', () => {
    expect([KRITERIEN_ANZAHL, RASTER_MAX]).toEqual([9, 48])
    expect(punkteTotal({ ziel: 3, journal: 2, ausstellung: 0 })).toBe(8)
    expect(punkteAnzahl({ ziel: 3, journal: 2, ausstellung: 0 })).toBe(3)
  })
  it('nimmt die zwei persönlichen Kriterien aus der genehmigten Anmeldung', () => {
    const zeilen = (b?: ProjektBlatt, v?: string) => rasterFuerBlatt(b, v)[0]!.zeilen
    expect(zeilen(blatt('eingereicht')).slice(0, 2).map((z) => z.text)).toEqual([KRITERIUM_FEHLT, KRITERIUM_FEHLT])
    expect(zeilen(blatt('genehmigt')).slice(0, 2).map((z) => z.text)).toEqual([VOLL.ziel, 'Saubere Nähte'])
    expect(zeilen(blatt('genehmigt'), 'Lea')[0]!.titel).toBe('Kriterium von Lea')
  })
  it('kennt dieselben Kriterien wie die Datenbank', () => {
    const liste = /kriterien constant text\[\] := array\[(.*?)\]/.exec(migration)![1]!.split(',').map((x) => x.trim().replace(/'/g, ''))
    expect(liste).toEqual(KRITERIEN.flatMap((g) => g.zeilen).map((z) => z.id))
  })
})

describe('Planungsblatt', () => {
  it('schaltet aus, was nicht zusammen geht', () => {
    expect(wahlTippen(['1 Tisch', 'Wandtafel'], '2 Tische')).toEqual(['Wandtafel', '2 Tische'])
    expect(wahlTippen(['1 Tisch'], '1 Stellwand')).toEqual(['1 Tisch', '1 Stellwand'])
    expect(wahlTippen([PLATZ[0]!, '1 Tisch'], PLATZ[1]!)).toEqual(['1 Tisch', PLATZ[1]])
    expect(wahlTippen(['1 Tisch'], '1 Tisch')).toEqual([])
  })
})

describe('Lehrausgang und Abrechnung', () => {
  it('nimmt immer den nächsten Donnerstag, für den die Frist noch läuft', () => {
    for (const [j, m, t] of PROJEKTTAGE) expect(new Date(j, m - 1, t).getDay()).toBe(4)
    const am = (...d: [number, number, number, number]) => naechsterLehrausgang(new Date(...d))
    expect(datumLang(am(2026, 11, 26, 12)!.tag)).toBe('Donnerstag, 21. Januar')
    expect(datumLang(am(2027, 0, 18, 11)!.tag)).toBe('Donnerstag, 21. Januar')
    expect(datumLang(am(2027, 0, 18, 12)!.tag)).toBe('Donnerstag, 28. Januar')
    expect(datumLang(am(2027, 0, 18, 11)!.frist)).toBe('Montag, 18. Januar')
    expect(am(2027, 5, 10, 8)).toBeNull()
  })
  it('rechnet mit Punkt und Komma', () => {
    expect([rappen('14.90'), rappen('14,9'), rappen(''), rappen('abc'), rappen('1.999')]).toEqual([1490, 1490, 0, null, null])
    const b = belegeAus({ belege: [{ artikel: 'Leim', betrag: '14.90' }, { artikel: 'Holz', betrag: '40,20' }] })
    expect(b).toHaveLength(4)
    expect(abrechnung(b)).toEqual({ summe: 5510, rest: -510 })
    expect(franken(5510)).toBe('55.10')
    expect(abrechnung([{ artikel: '', betrag: 'x' }])).toBeNull()
  })
})

it('schreibt überall nach Schweizer Regeln', () => {
  expect(texte).not.toMatch(/ß|—|–/)
  expect(SEITEN).toHaveLength(9)
})
