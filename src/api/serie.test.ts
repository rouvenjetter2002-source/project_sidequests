import { beforeEach, describe, expect, it } from 'vitest'
import { dummyApi as api } from './dummy'
import { flammeAusDb, flammeBerechnen, flammenStufe, geschaffteTage, wochentag } from './flamme'
import { ferienFehler } from './hubFerien'

/** «n» geschaffte Tage in der Woche ab diesem Montag */
const woche = (montag: string, n = 3, richtig = 10) => Object.fromEntries(Array.from({ length: n }, (_, i) => {
  const d = new Date(`${montag}T12:00:00`); d.setDate(d.getDate() + i)
  return [`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, richtig]
}))
const wochen = (tage: Record<string, number>, heute: string, ferien: { von: string; bis: string }[] = []) => flammeBerechnen(tage, ferien, new Date(`${heute}T12:00:00`)).wochen
const zehn = Object.assign({}, ...['2026-03-02', '2026-03-09', '2026-03-16', '2026-03-23', '2026-03-30', '2026-04-06', '2026-04-13', '2026-04-20', '2026-04-27', '2026-05-04'].map((m) => woche(m)))

/* Dieselben Fälle wie in supabase/tests/flamme_zugriff.sql */
describe('Flamme mit Wochenziel', () => {
  it('braucht 3 Tage mit je 10 Aufgaben', () => {
    expect(wochen({}, '2026-03-04')).toBe(0)
    expect(wochen(woche('2026-03-02', 2), '2026-03-04')).toBe(0)
    expect(wochen(woche('2026-03-02', 3, 9), '2026-03-04')).toBe(0)
    expect(wochen(woche('2026-03-02'), '2026-03-04')).toBe(1)
  })
  it('die laufende Woche schadet nicht, eine verpasste Woche kostet eine Grösse', () => {
    expect(wochen(woche('2026-03-02'), '2026-03-15')).toBe(1)
    expect(wochen(woche('2026-03-02'), '2026-03-16')).toBe(0)
    expect(wochen(zehn, '2026-05-10')).toBe(10)
    expect(wochen(zehn, '2026-05-18')).toBe(6)
    expect(wochen(zehn, '2026-05-25')).toBe(3)
  })
  it('in den Ferien bleibt sie, zwei freie Tage genügen nicht', () => {
    expect(wochen(zehn, '2026-05-18', [{ von: '2026-05-14', bis: '2026-05-15' }])).toBe(6)
    const ferien = [{ von: '2026-05-09', bis: '2026-05-24' }]
    expect(wochen(zehn, '2026-05-25', ferien)).toBe(10)
    expect(wochen({ ...zehn, ...woche('2026-05-11') }, '2026-05-25', ferien)).toBe(11)
  })
  it('hat die Grössen ab 1, 3, 6 und 10 Wochen', () => {
    expect([0, 1, 2, 3, 5, 6, 9, 10, 40].map(flammenStufe)).toEqual([0, 1, 1, 2, 2, 3, 3, 4, 4])
  })
  it('ein alter Stand aus der Datenbank beginnt die neue Woche leer', () => {
    const alt = { wochen: 4, pause: true, montag: '2026-03-02', tage: [10, 10, 10, 0, 0, 0, 0] }
    expect(flammeAusDb(alt, new Date('2026-03-10T12:00:00'))).toMatchObject({ wochen: 4, pause: false, tage: [0, 0, 0, 0, 0, 0, 0] })
    expect(flammeAusDb(alt, new Date('2026-03-06T12:00:00')).tage[2]).toBe(10)
    expect(flammeAusDb(undefined).wochen).toBe(0)
  })
})

describe('Flamme beim Üben (Test-Kind)', () => {
  beforeEach(async () => { await api.setzeKindZurueck('8') })
  it('zählt nur richtige Antworten und ist ab 10 für heute geschafft', async () => {
    await api.aufgabeBeantwortet('8', 'gibt-es-nicht', 0, false)
    for (let i = 0; i < 9; i++) await api.aufgabeBeantwortet('8', 'gibt-es-nicht', 0, true)
    let f = (await api.getFlamme('8'))!
    expect(f.tage[wochentag(new Date())]).toBe(9)
    expect(geschaffteTage(f)).toBe(0)
    await api.aufgabeBeantwortet('8', 'gibt-es-nicht', 0, true)
    f = (await api.getSchuelerStart('8'))!.flamme
    expect(geschaffteTage(f)).toBe(1)
    expect(f.wochen).toBe(0)
  })
})

describe('Ferien eintragen', () => {
  it('meldet fehlende und falsche Angaben', () => {
    expect(ferienFehler({ name: ' ', von: '2027-02-08', bis: '2027-02-14' })).not.toBe('')
    expect(ferienFehler({ name: 'Sportferien', von: '2027-02-14', bis: '2027-02-08' })).not.toBe('')
    expect(ferienFehler({ name: 'Sportferien', von: '2027-02-08', bis: '2027-02-14' })).toBe('')
  })
})
