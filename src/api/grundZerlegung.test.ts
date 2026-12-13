import { describe, expect, it } from 'vitest'
import { dummyApi } from './dummy'
import { grundMalZerlegen, grundTeilenZerlegen, zerlegungsAuswahl, zerlegungsRechnung } from './grundZerlegung'
import { lernzielVon } from './lernziele'
import { rechnungStimmt } from './termEingabe'
import type { GrundZerlegung } from './types'

describe('Grundoperationen Level 3', () => {
  const vorlagen = ['grund-mal-zerlegen', 'grund-teilen-zerlegen']
  const aufgaben = [...grundMalZerlegen(), ...grundTeilenZerlegen()]

  it('zeigt 480 Aufgaben mit je 80 pro Vorlage und Schwierigkeit auf der Prüfseite', async () => {
    const pool = (await Promise.all(vorlagen.map(v => dummyApi.getAufgabenZurPruefung(v)))).flat()
    expect(pool).toHaveLength(480)
    expect(new Set(pool.map(a => a.id)).size).toBe(480)
    expect(new Set(pool.map(a => a.frage)).size).toBe(480)
    for (const vorlage of vorlagen) {
      expect(lernzielVon(vorlage)).toMatchObject({ themaId: 'm1', stufe: 3 })
      const dazu = pool.filter(a => a.vorlage === vorlage)
      for (const grad of [1, 2, 3]) expect(dazu.filter(a => a.schwierigkeit === grad)).toHaveLength(80)
      expect(dazu.filter(a => a.strahl?.skala)).toHaveLength(60)
      expect(dazu.filter(a => a.zahl?.rechnung)).toHaveLength(60)
      expect(dazu.filter(a => a.zahl?.term?.teilrechnungen)).toHaveLength(60)
    }
  })

  it('prüft alle Zerlegungen, Lücken, Zahlenstrahlen und Termlösungen nach', () => {
    for (const a of aufgaben) {
      const d = a.erklaerung.zerlegungMitmach!
      const { zahl, faktor, ersterTeil, art } = d
      const zweiterTeil = zahl - ersterTeil
      const mal = art === 'mal'
      const ergebnis = mal ? zahl * faktor : zahl / faktor
      expect(zweiterTeil, a.id).toBeGreaterThan(0)
      expect(Number.isInteger(ergebnis), a.id).toBe(true)
      const z = zerlegungsRechnung(d)
      expect(z.ergebnis, a.id).toBe(ergebnis)
      expect(z.zweiterWert).toBe(mal ? zweiterTeil * faktor : zweiterTeil / faktor)
      const zerlegungen = zerlegungsAuswahl(d).map(o => o.text.split(' + ').map(Number))
      expect(zerlegungen).toHaveLength(4)
      const passt = ([x, y]: number[]) => x > 0 && y > 0 && x + y === zahl && (mal ? x % 10 === 0 && y < 10 : x % faktor === 0 && y % faktor === 0)
      expect(zerlegungen.map(passt), a.id).toEqual([true, false, false, false])
      if (a.strahl) {
        const { start, schritt } = a.strahl.skala!
        expect(start + schritt * a.strahl.z).toBe(a.schwierigkeit === 1 ? z.ersterWert : ergebnis)
        expect(a.strahl.z).toBeGreaterThanOrEqual(0)
        expect(a.strahl.z).toBeLessThanOrEqual(a.strahl.n)
      } else if (a.zahl?.rechnung) {
        const vor = a.zahl.rechnung.vor
        if (vor) expect(z.ersterWert + a.zahl.wert, a.id).toBe(ergebnis)
        else expect(mal ? a.zahl.wert * faktor : a.zahl.wert / faktor, a.id).toBe(ergebnis)
      } else if (a.zahl?.term) {
        const { richtig, teilrechnungen } = a.zahl.term
        expect(rechnungStimmt(richtig, z.zusammen, teilrechnungen)).toBe(true)
        expect(rechnungStimmt(String(ergebnis), richtig, teilrechnungen)).toBe(false)
        expect(rechnungStimmt(z.rechnung, richtig, teilrechnungen)).toBe(false)
      } else {
        expect(a.antworten).toHaveLength(4)
        expect(new Set(a.antworten.map(o => o.text)).size).toBe(4)
      }
      if (a.schwierigkeit === 3) expect(a.zahl).toBeDefined()
    }
  })

  it('akzeptiert gültige andere Zerlegungen und prüft die zwei Teilrechnungen', () => {
    const geteilt: GrundZerlegung = { art: 'geteilt', zahl: 156, ersterTeil: 120, faktor: 12 }
    const teilen = (s: string) => rechnungStimmt(s, '120 : 12 + 36 : 12', geteilt)
    for (const s of ['96/12+60/12', '36÷12 + 120÷12', '144 : 12 + 12 : 12']) expect(teilen(s)).toBe(true)
    for (const s of ['13', '156:12', '121:12+35:12', '156:12+0:12', '96:12+60:6', '96:12-60:12']) expect(teilen(s)).toBe(false)
    const mal: GrundZerlegung = { art: 'mal', zahl: 38, ersterTeil: 30, faktor: 7 }
    const malRechnen = (s: string) => rechnungStimmt(s, '30 · 7 + 8 · 7', mal)
    for (const s of ['8*7 + 7*30', '30x7+7×8']) expect(malRechnen(s)).toBe(true)
    for (const s of ['266', '20*7+18*7', '30*7+8', '30*8+8*7']) expect(malRechnen(s)).toBe(false)
  })

  it('mischt Malrechnen und Teilen und prüft mindestens vier schwere Aufgaben', async () => {
    const r = await dummyApi.startRunde('1', 'mathe', 'm1', undefined, 3)
    expect(r?.aufgaben).toHaveLength(10)
    expect(r?.aufgaben.filter(a => a.rechenart === 'mal')).toHaveLength(5)
    expect(r?.aufgaben.filter(a => a.rechenart === 'geteilt')).toHaveLength(5)
    expect(r?.aufgaben.filter(a => a.schwierigkeit === 3).length).toBeGreaterThanOrEqual(4)
    expect(r?.aufgaben.every(a => a.stufe === 3)).toBe(true)
    expect(r?.nurUebung).toBe(false)
  })
})
