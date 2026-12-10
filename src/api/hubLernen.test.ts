import { describe, expect, it } from 'vitest'
import { grundlagenStand, lernenStandText, lernzielStufe, lektionZusammenfassung, neuesteZeile, type LernenZeile } from './hubLernen'
import { LEKTIONEN } from './lektionen'
import type { LektionLauf } from './types'

const zeile = (extra: Partial<LernenZeile> = {}): LernenZeile => ({
  schuelerId: 'a', lektion: 'l1', niveau: 'mittel', checkin: 'offen', checkinErgebnis: {}, kontrolleErgebnis: {}, prozent: 0, erledigt: false, aktualisiert: '2026-12-01T10:00:00Z', grundlagen: {}, kontrolleZahlen: {}, ...extra,
})

describe('Lernstand', () => {
  it('Stand in Worten', () => {
    expect(lernenStandText(undefined)).toBe('Noch nicht begonnen')
    expect(lernenStandText(zeile())).toBe('Noch nicht begonnen')
    expect(lernenStandText(zeile({ checkin: 'fertig' }))).toBe('Check-In gemacht')
    expect(lernenStandText(zeile({ checkin: 'uebersprungen' }))).toBe('Check-In übersprungen')
    expect(lernenStandText(zeile({ checkin: 'fertig', prozent: 40 }))).toBe('In der Lektion (40 %)')
    expect(lernenStandText(zeile({ kontrolleErgebnis: { x: 'gut' }, prozent: 90 }))).toBe('Lernkontrolle gemacht')
    expect(lernenStandText(zeile({ erledigt: true }))).toBe('Lektion abgeschlossen')
  })

  it('Lernziel: Lernkontrolle zählt vor dem Check-In', () => {
    const z = zeile({ checkinErgebnis: { x: { richtig: 0, gesamt: 2 } }, kontrolleErgebnis: { x: 'gut' } })
    expect(lernzielStufe(z, 'x')).toBe('gut')
  })

  it('Lernziel aus dem Check-In', () => {
    const z = zeile({ checkinErgebnis: { a: { richtig: 2, gesamt: 2 }, b: { richtig: 1, gesamt: 2 }, c: { richtig: 0, gesamt: 2 } } })
    expect([lernzielStufe(z, 'a'), lernzielStufe(z, 'b'), lernzielStufe(z, 'c'), lernzielStufe(z, 'd')]).toEqual(['gut', 'fast', 'noch', null])
  })

  it('neueste Zeile pro Kind und Lektion', () => {
    const liste = [zeile({ niveau: 'leicht', aktualisiert: '2026-12-01T10:00:00Z' }), zeile({ niveau: 'schwer', aktualisiert: '2026-12-03T10:00:00Z' })]
    expect(neuesteZeile(liste, 'a', 'l1')?.niveau).toBe('schwer')
    expect(neuesteZeile(liste, 'b', 'l1')).toBeUndefined()
  })

  it('Zusammenfassung für die Datenbank', () => {
    const lauf = { schuelerId: 's', lektionId: 'l1', niveau: 'leicht', checkin: 'fertig', checkinErgebnis: {}, gesehen: [], prozent: 130.4, erledigt: false } as LektionLauf
    const z = lektionZusammenfassung(lauf)
    expect(z.p_prozent).toBe(100)
    expect(z.p_lektion).toBe('l1')
  })

  it('Grundlagen: Schritt, Anzahl Schritte, fertig (nur begonnene)', () => {
    const lektion = LEKTIONEN[0]
    const [a, b] = lektion.niveaus.leicht.lernziele
    const c = lektion.niveaus.mittel.lernziele[2]
    const lauf = { schuelerId: 's', lektionId: lektion.id, niveau: 'leicht', checkin: 'fertig', checkinErgebnis: {}, gesehen: [`grundlage-${b}`], prozent: 0, erledigt: false, grundlagen: { [a]: { i: 3, a: {}, n: 2 } } } as LektionLauf
    const stand = grundlagenStand(lauf)
    expect(stand[a]).toMatchObject({ schritt: 2, fertig: false })
    expect(stand[a].gesamt).toBeGreaterThan(1)
    expect(stand[b]).toMatchObject({ fertig: true })
    expect(stand[b].schritt).toBe(stand[b].gesamt)
    /* Lernziel ohne Grundlage in diesem Niveau: kein Eintrag */
    expect(stand[c]).toBeUndefined()
  })
})
