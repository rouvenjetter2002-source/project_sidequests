import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { eingabeStimmt, erklaerungFuer } from './erklaerungAufgabe'
import { flaechenAuswahl, FLAECHEN_NAMEN, FLAECHEN_VORLAGEN } from './flaechenAufgaben'
import { alsText, ausText, flaeche, hatLoch, masse, rechteck, seiten, umfang, verbunden, type FFigur, type Z } from './flaechenFigur'
import type { FlaechenSpiel } from './flaechenSpiel'
import { genauGleich } from './gleicheAufgabe'
import { pruefeSpiel, spielBereit, spielLoesung, spielStart, spielText } from './grundSpiel'
import { lernzielVon, LERNZIELE_FLAECHEN } from './lernziele'
import { api } from './index'

const alle = aufgabenPool.filter((a) => a.themaId === 'm7')
const mit = <A extends FlaechenSpiel['art']>(art: A) => alle.filter((a) => a.spiel?.art === art).map((a) => ({ a, s: a.spiel as Extract<FlaechenSpiel, { art: A }> }))
/** Umfang ganz anders gerechnet: jede Kante zählt, die nur einmal vorkommt */
function kanten(l: Z[]): number {
  const m = new Map<string, number>()
  for (const [x, y] of l) for (const t of [`w${x},${y}`, `w${x},${y + 1}`, `s${x},${y}`, `s${x + 1},${y}`]) m.set(t, (m.get(t) ?? 0) + 1)
  return [...m.values()].filter((n) => n === 1).length
}
/** Rechnungen in Texten nachrechnen */
function falsch(t: string): string | null {
  for (const m of t.matchAll(/((?:\d+(?:\.\d+)?)(?: [+−⋅:] \d+(?:\.\d+)?)+) = (\d+(?:\.\d+)?)/g)) {
    const w = Function(`return (${m[1].replace(/−/g, '-').replace(/⋅/g, '*').replace(/:/g, '/')})`)() as number
    if (Math.abs(w - Number(m[2])) > 1e-9) return m[0]
  }
  return null
}

describe('Flächen und Umfang: Aufbau', () => {
  it('Level 1: 2 Lernziele mit je 2 Aufgabentypen, 400 bis 600 Aufgaben', () => {
    expect(FLAECHEN_VORLAGEN).toHaveLength(4)
    expect(LERNZIELE_FLAECHEN.filter((z) => z.stufe === 1)).toHaveLength(2)
    expect(alle.length).toBeGreaterThanOrEqual(400); expect(alle.length).toBeLessThanOrEqual(600)
    for (const v of FLAECHEN_VORLAGEN) {
      expect(FLAECHEN_NAMEN[v], v).toBeTruthy(); expect(lernzielVon(v)?.stufe, v).toBe(1)
      for (const s of [1, 2, 3]) expect(new Set(alle.filter((a) => a.vorlage === v && a.schwierigkeit === s).map(genauGleich)).size, `${v} ${s}`).toBeGreaterThanOrEqual(20)
    }
  })
  it('jede Lösung wird als richtig erkannt, der Start nie', () => {
    for (const a of alle.filter((x) => x.spiel)) {
      const s = a.spiel!, l = spielLoesung(s)
      expect(spielBereit(s, l), a.id).toBe(true); expect(pruefeSpiel(s, l).richtig, a.id).toBe(true)
      expect(spielBereit(s, spielStart(s)), a.id).toBe(false); expect(pruefeSpiel(s, spielStart(s)).richtig, a.id).toBe(false)
      expect(spielText(s, l), a.id).not.toMatch(/undefined|NaN|–/)
    }
  })
  it('jede Runde hat 10 verschiedene Aufgaben, auch pro Aufgabentyp; Level 2 kommt erst noch', async () => {
    for (let i = 0; i < 6; i++) { const r = await api.startRunde('1', 'mathe', 'm7', undefined, 1); expect(r!.aufgaben).toHaveLength(10); expect(new Set(r!.aufgaben.map(genauGleich)).size).toBe(10); expect(new Set(r!.aufgaben.map((a) => lernzielVon(a.vorlage)?.id)).size).toBe(2) }
    for (const v of FLAECHEN_VORLAGEN) { const r = await api.startRunde('1', 'mathe', 'm7', v); expect(new Set(r!.aufgaben.map(genauGleich)).size, v).toBe(10) }
    const r = await api.startRunde('1', 'mathe', 'm7', undefined, 2)
    expect(r!.kommtBald).toBe(true); expect(r!.aufgaben).toEqual([])
  })
})

describe('Flächen und Umfang: Lösungen nachrechnen', () => {
  it('Beispiele aus der freigegebenen Beschreibung', () => {
    expect(umfang(rechteck(5, 3))).toBe(16)
    expect(umfang(rechteck(5, 4, (x, y) => x > 2 && y < 2))).toBe(18)
    expect(umfang(rechteck(5, 3, (x, y) => x === 2 && y < 2))).toBe(20)
    expect(hatLoch(rechteck(3, 3, (x, y) => x === 1 && y === 1))).toBe(true)
    expect(verbunden([[0, 0], [1, 1]])).toBe(false)
  })
  it('Zahlen: Umfang und Fläche aus der Figur neu bestimmt', () => {
    for (const { a, s } of mit('fZahl')) {
      expect(s.wert, a.id).toBe(s.einheit === 'cm' ? kanten(s.figur.ganz) : s.figur.ganz.length + (s.figur.halb?.length ?? 0) / 2)
      expect(Number.isInteger(s.wert), a.id).toBe(true)
      for (const f of s.fehler) { expect(f.wert, a.id).not.toBe(s.wert); expect(f.text, a.id).not.toMatch(new RegExp(`(^|\\D)${s.wert}(\\D|$)`)) }
      if (s.einheit === 'cm') expect(seiten(s.figur.ganz).reduce((x, y) => x + y.n, 0), a.id).toBe(s.wert)
      if (s.teppich) { const m = masse(s.figur), t = s.teppich; expect(t.x > 0 && t.y > 0 && t.x + t.b < m.b && t.y + t.h < m.h, a.id).toBe(true) }
    }
  })
  it('Gehege: Die Lösung passt aufs Gitter, typische Fehler bekommen den passenden Tipp', () => {
    for (const { a, s } of mit('fBauen')) s.ziele.forEach((z, i) => {
      const l = ausText(s.loesung[i]).ganz, m = masse({ ganz: l })
      expect(kanten(l), a.id).toBe(z.umfang); expect(m.b <= s.b && m.h <= s.h, a.id).toBe(true); expect(new Set(l.map(String)).size, a.id).toBe(l.length)
      if (z.anzahl) expect(l.length, a.id).toBe(z.anzahl)
      if (z.rechteck) expect(m.b * m.h, a.id).toBe(l.length)
    })
    const s: FlaechenSpiel = { art: 'fBauen', b: 8, h: 6, ziele: [{ umfang: 10, anzahl: 5 }], loesung: [''] }
    const p = (l: Z[]) => pruefeSpiel(s, [alsText({ ganz: l })])
    expect(p([[0, 0], [1, 0], [0, 1], [1, 1], [2, 0]]).richtig).toBe(true)
    expect(p(rechteck(5, 1)).rueck).toMatch(/zu lang/)
    expect(p([[0, 0], [1, 1], [1, 0], [3, 3], [2, 2]]).rueck).toMatch(/Ecke/)
    expect(p([[0, 0], [5, 5], [1, 0], [2, 0], [3, 0]]).rueck).toMatch(/mehreren Teilen/)
    expect(p(rechteck(4, 1)).rueck).toMatch(/sollen 5/)
    const r: FlaechenSpiel = { art: 'fBauen', b: 9, h: 7, ziele: [{ umfang: 12, rechteck: true }], loesung: [''] }
    expect(pruefeSpiel(r, [alsText({ ganz: rechteck(4, 3) })]).rueck).toMatch(/12 Kästchen. Gesucht ist aber der Umfang/)
    for (const [b, h] of [[4, 2], [3, 3], [5, 1], [2, 4]]) expect(pruefeSpiel(r, [alsText({ ganz: rechteck(b, h) })]).richtig).toBe(true)
  })
  it('Vergleichen: genau ein Bild ist gleich gross, geordnet wird nach der Fläche', () => {
    for (const { a, s } of mit('fOrdnen')) { const w = s.reihenfolge.map((i) => flaeche(s.karten[i])); expect(w.every((x, i) => !i || x > w[i - 1]), a.id).toBe(true) }
    for (const a of alle.filter((x) => !x.spiel)) {
      /* Kästchen im Bild zählen (das erste Rechteck ist der Grund) */
      const n = (t: string) => (t.match(/<rect/g) ?? []).length - 1, soll = n(a.bild!.svg!)
      expect(a.antworten.map((x) => n(x.svg!) === soll), a.id).toEqual(a.antworten.map((_, i) => i === a.richtig))
      expect(new Set(a.antworten.map((x) => x.svg)).size, a.id).toBe(4)
    }
  })
  it('Ergänzen: Die Lösung überdeckt nichts und macht B gleich gross wie A', () => {
    for (const { a, s } of mit('fErgaenzen')) {
      const l = ausText(s.loesung), z = (f: FFigur) => [...f.ganz, ...(f.halb ?? []).map((q): Z => [q.x, q.y])].map(String), belegt = [...z(l), ...z(s.zu)]
      expect(flaeche(l) + flaeche(s.zu), a.id).toBe(flaeche(s.a)); expect(new Set(belegt).size, a.id).toBe(belegt.length)
      for (const f of [l, s.zu]) for (const p of z(f)) { const [x, y] = p.split(',').map(Number); expect(x < s.b && y < s.h, a.id).toBe(true) }
      expect(pruefeSpiel(s, ['5,3']).richtig, a.id).toBe(false)
    }
  })
})

describe('Flächen und Umfang: Erklärungen und Quiz', () => {
  it('jeder Weg endet mit der Aufgabe selbst, dann kommt eine andere', () => {
    for (const a of alle) {
      const k = erklaerungFuer(a)!.karten
      expect(k.length, a.id).toBeGreaterThanOrEqual(4); expect(k.length, a.id).toBeLessThanOrEqual(7)
      expect(k[k.length - 2].auftrag, a.id).toBe(a.frage); expect(k[k.length - 2].spiel, a.id).toBe(a.spiel); expect(k[k.length - 1].neu, a.id).toBe(true)
      expect(JSON.stringify(k[k.length - 1]), a.id).not.toBe(JSON.stringify({ ...k[k.length - 2], titel: 'Neue Aufgabe', neu: true }))
      for (const x of k) {
        expect(eingabeStimmt(x, x.richtig), `${a.id} ${x.titel}`).toBe(true)
        if (x.wahl) { expect(x.wahl, `${a.id} ${x.titel}`).toContain(x.richtig); expect(new Set(x.wahl).size, a.id).toBe(4) }
        for (const t of [x.auftrag, x.tipp, x.lob]) { expect(t, a.id).not.toMatch(/ß|undefined|NaN| {2}/); expect(falsch(t), `${a.id} ${t}`).toBeNull() }
        if (x.art === 'zahl') expect(x.tipp, `${a.id} ${x.titel}`).not.toMatch(new RegExp(`= ${x.richtig}\\b`))
      }
      expect(falsch(a.antworten[a.richtig].feedback), a.id).toBeNull()
    }
  })
  it('Quizfragen: vier verschiedene Antworten', () => {
    const l = flaechenAuswahl()
    expect(l.length).toBeGreaterThanOrEqual(100)
    for (const a of l) expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4)
  })
})
