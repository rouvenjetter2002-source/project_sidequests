import { describe, expect, it } from 'vitest'
import { fuerPapier } from './dossier'
import { liesGefuege } from './nebensatzSatz'
import { EINFACHE, GRUND, grundSatz, HAUPTSAETZE, MITTE, NEBENSAETZE, PERSONEN, personSatz, UMBAU, VORNAMEN, ZWEITEILIG } from './saetzeBank'
import { planKurz, saetzeAufgaben, SAETZE_VORLAGEN } from './saetze1'
import { pruefeSpielS, spielLoesungS, type SpracheSpiel } from './spracheSpiel'
import { wortartenWeg } from './wortarten'

/** Von Hand gelesen, nicht aus dem Code übernommen: H Hauptsatz, N Nebensatz */
const NEBEN_PLAN = [
  'HN HN HN HN HN HN HN HN HN HN HN HN HN HN HN HN HN HN NH NH NH NH NH NH',
  'NH HN NH HN NH HN NH HN NH HN NH HN NH HN NH HN NH HN NH HN NH HN NH HN',
  'NHN HNN NNH HNN NNH HNN NNH HNN HNN NHN NHN HNN NHN HNN NHN HNN HNN NNH NNH HNN NNH HNN NNH HNN',
]
const HAUPT_PLAN = ['HHN HHN HHN HHN HHN HHN NHH NHH NHH NHH HHH HHH HHH HHH'].map((x) => x.split(' '))[0]
const ANZAHL = [24, 24, 24]

describe('Satzvorrat', () => {
  const alle = [...EINFACHE.flat(), ...NEBENSAETZE.flat(), ...HAUPTSAETZE.flat(), ...MITTE, ...ZWEITEILIG, ...PERSONEN.flatMap((p) => VORNAMEN.map((n) => personSatz(p, n))), ...GRUND.flat().flatMap((g) => [grundSatz(g, 'denn'), grundSatz(g, 'weil')])]
  it('jeder Teilsatz hat genau eine Personalform, im Nebensatz am Schluss, im Hauptsatz an erster bis vierter Stelle', () => {
    for (const g of alle) g.teile.forEach((x, i) => {
      if (x.v < 0) { expect(MITTE, g.text).toContain(g); expect(i, g.text).toBe(2); return }
      expect(x.w.length, g.text).toBeGreaterThan(1)
      if (x.neben) expect(x.v, `${g.text}: ${x.text}`).toBe(x.w.length - 1)
      else if (i && g.teile[i - 1].neben && !g.teile.slice(0, i).some((y) => !y.neben)) expect(x.v, `${g.text}: nach dem Nebensatz kommt die Personalform`).toBe(0)
    })
  })
  it('die Baupläne stimmen mit den von Hand gelesenen überein', () => {
    NEBEN_PLAN.forEach((t, s) => { expect(NEBENSAETZE[s].length).toBe(ANZAHL[s]); expect(NEBENSAETZE[s].map(planKurz).join(' ')).toBe(t) })
    expect(new Set([...HAUPTSAETZE[0], ...HAUPTSAETZE[1]].map(planKurz))).toEqual(new Set(['HH']))
    expect(HAUPTSAETZE[2].map(planKurz)).toEqual(HAUPT_PLAN)
    expect(new Set(EINFACHE.flat().map(planKurz))).toEqual(new Set(['H']))
    expect(new Set(MITTE.map(planKurz))).toEqual(new Set(['HNH']))
  })
  it('kein Satz kommt zweimal vor, keine Zeichenreste, schwere Sätze sind länger', () => {
    const texte = [...EINFACHE.flat(), ...NEBENSAETZE.flat(), ...HAUPTSAETZE.flat(), ...MITTE].map((g) => g.text)
    expect(new Set(texte).size).toBe(texte.length)
    for (const g of alle) expect(g.text).not.toMatch(/[*~|_^ß]| {2}/)
    for (const l of [EINFACHE, NEBENSAETZE, HAUPTSAETZE]) { const m = l.map((x) => x.reduce((a, g) => a + g.text.split(' ').length, 0) / x.length); expect(m[0]).toBeLessThan(m[1]); expect(m[1]).toBeLessThan(m[2] + 2) }
  })
  it('«denn» und «weil»: gleiche Wörter, andere Stelle. Umbau: vier verschiedene Sätze', () => {
    for (const g of GRUND.flat()) { expect(g.denn.split(' ').sort()).toEqual(g.weil.split(' ').sort()); expect(g.weil.endsWith(` ${g.v}`)).toBe(true); expect(planKurz(grundSatz(g, 'denn'))).toBe('HH'); expect(planKurz(grundSatz(g, 'weil'))).toBe('HN'); expect(grundSatz(g, 'weil').teile[0].v, g.haupt).toBeGreaterThan(0) }
    for (const u of UMBAU) { expect(new Set(Object.values(u)).size).toBe(5); expect(u.gut).not.toContain(','); expect(u.sinn).not.toContain(','); expect(u.nochLang).toContain(',') }
  })
})

describe('Übungsaufgaben «Einfache und zusammengesetzte Sätze»', () => {
  for (const v of SAETZE_VORLAGEN) for (const s of [1, 2, 3]) it(`${v} ${s}: mindestens 12 verschiedene, lösbar, mit Erklärung und auf Papier`, () => {
    const l = saetzeAufgaben(v).filter((a) => a.schwierigkeit === s)
    expect(l.length).toBeGreaterThanOrEqual(12)
    expect(new Set(l.map((a) => a.frage + JSON.stringify(a.spiel ?? ''))).size).toBe(l.length)
    for (const a of l) {
      expect(a.ohneLevel && a.themaId === 'd15', a.id).toBe(true)
      if (a.spiel) {
        const sp = a.spiel as SpracheSpiel, gut = spielLoesungS(sp)
        expect(pruefeSpielS(sp, gut).richtig, a.id).toBe(true)
        expect(pruefeSpielS(sp, gut.map(() => 'xyz')).richtig, a.id).toBe(false)
      } else expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4)
      const weg = wortartenWeg(a)
      expect(weg.length, a.id).toBeGreaterThan(1)
      for (const k of weg) { expect(`${k.auftrag} ${k.tipp} ${k.lob}`, a.id).not.toMatch(/undefined|NaN/); if (k.wahl) { expect(k.wahl, a.id).toContain(k.richtig); expect(k.tipp, a.id).not.toContain(k.richtig) } }
      const p = fuerPapier(a)
      expect(p, a.id).not.toBeNull()
      expect(p!.frage, a.id).not.toMatch(/Tippe/)
    }
  })
  it('Einfach oder zusammengesetzt: gleich häufig, und «Teilsätze zählen» zählt die Personalformen', () => {
    for (const s of [1, 2, 3]) {
      const l = saetzeAufgaben('saetze1-einfach').filter((a) => a.schwierigkeit === s), eins = l.filter((a) => a.antworten[a.richtig].text.startsWith('Einfach')).length
      expect(eins / l.length).toBeGreaterThan(0.35); expect(eins / l.length).toBeLessThan(0.65)
    }
    const g = liesGefuege('Jan *fehlt|weil er krank *ist')
    expect(g.teile.length).toBe(2)
  })
})
