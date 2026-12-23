import { afterEach, describe, expect, it } from 'vitest'
import { ausgeblendetSetzen, dummyApi, ECHTES_KIND_ID } from './dummy'
import { festerInhalt, spaltenKnopf, themaKlassenFehler, type ThemaWahl } from './hubThemenwahl'

const ids = async (bereich?: 'lernen' | 'sidequests') => (await dummyApi.getSchuelerFach(ECHTES_KIND_ID, 'mathe', bereich))!.themen.map((t) => t.themaId)
const setzen = (sidequests: string[], lernen: string[]) => ausgeblendetSetzen(new Set(sidequests), new Set(), undefined, undefined, new Set(lernen))

describe('Themen getrennt für «Lernen» und «Sidequests»', () => {
  afterEach(() => setzen([], []))

  it('Sidequests aus: bei Lernen bleibt das Thema, und Vertiefen geht weiter', async () => {
    setzen(['m6'], [])
    expect(await ids()).not.toContain('m6')
    expect(await ids('lernen')).toContain('m6')
    expect(await dummyApi.startRunde(ECHTES_KIND_ID, 'mathe', 'm6')).toBeNull()
    const runde = await dummyApi.startRunde(ECHTES_KIND_ID, 'mathe', 'm6', undefined, undefined, ['tv-2-4'], undefined, 'mittel')
    expect(runde!.aufgaben.length).toBeGreaterThan(0)
  })
  it('Lernen aus: Sidequests bleibt, Vertiefen ist zu', async () => {
    setzen([], ['m6'])
    expect(await ids()).toContain('m6')
    expect(await ids('lernen')).not.toContain('m6')
    expect((await dummyApi.startRunde(ECHTES_KIND_ID, 'mathe', 'm6'))!.aufgaben.length).toBeGreaterThan(0)
    expect(await dummyApi.startRunde(ECHTES_KIND_ID, 'mathe', 'm6', undefined, undefined, ['tv-2-4'], undefined, 'mittel')).toBeNull()
  })
  it('«Weitermachen» zeigt nichts Ausgeschaltetes', async () => {
    const eintrag = (id: string) => ({ id, titel: 'x', unter: '', farbe: 'mathe' as const, pfad: '/' })
    await dummyApi.merkeZuletzt(ECHTES_KIND_ID, eintrag('ueben:mathe:m6'))
    await dummyApi.merkeZuletzt(ECHTES_KIND_ID, eintrag('lektion:folgen-terme'))
    const da = async () => (await dummyApi.getZuletzt(ECHTES_KIND_ID)).map((z) => z.id)
    const vorher = await da()
    setzen(['m6'], [])
    expect(await da()).toEqual(vorher.filter((x) => x !== 'ueben:mathe:m6'))
  })
  it('Schalter nur, wo es Inhalt gibt', () => {
    expect(festerInhalt('m6')).toEqual({ lernen: true, sidequests: true })
    expect(festerInhalt('m21')).toEqual({ lernen: false, sidequests: true })
    expect(festerInhalt('m21', new Set(['m21'])).lernen).toBe(true)
  })
  it('Auftrag: nennt die Klassen, die das Thema nicht sehen', () => {
    const k = [{ id: '1', name: '1a' }, { id: '2', name: '2b' }]
    expect(themaKlassenFehler(k, new Set(), 'lernen')).toBeNull()
    expect(themaKlassenFehler(k, new Set(['2']), 'lernen')).toBe('2b sieht dieses Thema bei «Lernen» nicht. Schalte es dort zuerst unter «Kurse» ein.')
  })
  it('«Alle an» und «Alle aus» betreffen nur Themen mit Inhalt', () => {
    const t = (id: string, sidequests: boolean): ThemaWahl => ({ id, name: id, eigenes: false, inhalt: { lernen: false, sidequests } })
    const liste = [t('a', true), t('b', true), t('c', false)]
    expect(spaltenKnopf(liste, 'sidequests', new Set())).toEqual({ text: 'Alle aus', ausblenden: true, ids: ['a', 'b'] })
    expect(spaltenKnopf(liste, 'sidequests', new Set(['a']))).toEqual({ text: 'Alle an', ausblenden: false, ids: ['a'] })
    expect(spaltenKnopf(liste, 'lernen', new Set())).toBeNull()
  })
})
