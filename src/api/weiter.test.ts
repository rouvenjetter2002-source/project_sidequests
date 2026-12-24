import { describe, expect, it } from 'vitest'
import type { ThemaStand } from './types'
import { rangThemen, themenBisRang, themenGruppen, uebungAus } from './weiter'

const t = (themaId: string, sterne: number, prozent = 0): ThemaStand => ({ themaId, name: themaId, stufe: 1, prozent, sterne })
const ids = (l: ThemaStand[]) => l.map((x) => x.themaId)

describe('Wo geht es weiter?', () => {
  it('liest Fach und Thema nur aus Übungen', () => {
    expect(uebungAus({ id: 'ueben:mathe:m1' })).toEqual({ fachId: 'mathe', themaId: 'm1' })
    expect(uebungAus({ id: 'ueben:f:a:b' })?.themaId).toBe('a:b')
    expect(uebungAus({ id: 'duell:mathe:m1' })).toBeNull()
    expect(uebungAus({ id: 'lektion:x' })).toBeNull()
  })
  it('stellt das zuletzt geübte Thema gross hin und zeigt kein Thema doppelt', () => {
    const g = themenGruppen([t('a', 0), t('b', 3), t('c', 7), t('d', 0), t('e', 2)], 'mathe', [{ id: 'ueben:deutsch:a' }, { id: 'ueben:mathe:e' }, { id: 'ueben:mathe:d' }])
    expect(g.haupt?.themaId).toBe('e')
    expect(g.hinweis).toBe('Hier warst du zuletzt')
    expect([ids(g.angefangen), ids(g.geschafft), ids(g.neu)]).toEqual([['b', 'd'], ['c'], ['a']])
  })
  it('überspringt ein geschafftes Thema', () => {
    const g = themenGruppen([t('a', 7), t('b', 1)], 'mathe', [{ id: 'ueben:mathe:a' }])
    expect([g.haupt?.themaId, g.hinweis]).toEqual(['b', 'Mach hier weiter'])
  })
  it('zeigt einem neuen Kind das erste Thema', () => {
    const g = themenGruppen([t('a', 0), t('b', 0)], 'mathe', [])
    expect([g.haupt?.themaId, g.hinweis, ids(g.neu)]).toEqual(['a', 'Starte hier', ['b']])
  })
  it('hat keine grosse Karte, wenn alles geschafft oder das Fach leer ist', () => {
    expect(themenGruppen([t('a', 7)], 'mathe', []).haupt).toBeNull()
    expect(themenGruppen([], 'mathe', []).haupt).toBeNull()
  })
  it('zählt die Themen bis zum nächsten Rang', () => {
    expect(themenBisRang([t('a', 0), t('b', 1), t('c', 2)], 2)).toBe(2)
  })
  it('stellt Themen ohne Aufgaben unter «Kommt bald», auch wenn dort schon geübt wurde', () => {
    const leer = { ...t('a', 0), leer: true }
    const g = themenGruppen([leer, t('b', 0), t('c', 0)], 'mathe', [{ id: 'ueben:mathe:a' }])
    expect([g.haupt?.themaId, ids(g.neu), ids(g.bald)]).toEqual(['b', ['c'], ['a']])
    expect(themenGruppen([leer], 'mathe', []).haupt).toBeNull()
  })
  it('bietet keinen Stern an, wenn das nächste Level noch keine Aufgaben hat', () => {
    const g = themenGruppen([{ ...t('a', 3), levelFehlt: true }, t('b', 0)], 'mathe', [{ id: 'ueben:mathe:a' }])
    expect([g.haupt?.themaId, ids(g.geschafft)]).toEqual(['b', ['a']])
  })
  it('zählt für den Rang nur Themen mit Aufgaben', () => {
    const themen = [{ ...t('a', 0), leer: true }, t('b', 1), t('c', 0)]
    expect(ids(rangThemen(themen))).toEqual(['b', 'c'])
    expect(themenBisRang(themen, 1)).toBe(1)
  })
})
