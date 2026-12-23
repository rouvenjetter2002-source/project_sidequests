import { describe, expect, it } from 'vitest'
import { folgenNiveau, kontrolleFolgen, paarGehtAuf, seedsFuerPlatzFolgen, tabTipp, tabWert, type TabAufgabe } from './lernenSek2L1'
import { klassenKind } from './lernenL1'
import { rechnungenStimmen } from './rechnungTest'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const KINDER = Array.from({ length: 300 }, (_, i) => `kind${i}`)
const alle = (n: (typeof NIVEAUS)[number], kind: string) => folgenNiveau(n, kind)[0].stationen.map((s) => s.tabelle!)
const texte = (a: TabAufgabe) => [a.text, a.tipp, a.danach, ...a.hinweise]

describe('2. Sek, Lektion 1, Schritt 1: Tabelle', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Tabellen sind lösbar, Rechnungen stimmen, Zahlen haben Platz`, () => {
      for (const kind of KINDER) for (const t of alle(niveau, kind)) for (const a of t.aufgaben) {
        for (const x of texte(a)) { expect(x).not.toMatch(/undefined|NaN|ß|\*|·/); rechnungenStimmen(x) }
        if (a.art !== 'paare') expect(tabWert(a.reihe, a.spalten)).toBeLessThan(100)
        expect(a.reihe.s).not.toBe(a.reihe.k)
        for (const n of a.zeigt) expect(n).toBeLessThanOrEqual(a.spalten)
        if (a.art === 'fuellen') {
          expect(a.felder.length).toBeGreaterThan(0)
          expect(a.bilder?.length || a.zeigt.length >= 2).toBeTruthy()
          for (const n of a.felder) expect(a.zeigt).not.toContain(n)
        }
        if (a.art === 'boegen') { expect(a.bis - a.von).toBeGreaterThanOrEqual(2); expect(a.bis).toBeLessThanOrEqual(a.spalten); expect(a.bis - a.von).not.toBe(a.reihe.k) }
        if (a.art === 'ziehen') expect([...a.lose].sort()).not.toEqual(a.lose)
      }
    })
    it(`${niveau}: genau eine Zahl ist falsch, und nur ein Grund erklärt sie`, () => {
      for (const kind of KINDER) for (const a of alle(niveau, kind)[2].aufgaben) {
        if (a.falsch) { expect(a.falsch.wert).not.toBe(tabWert(a.reihe, a.falsch.figur)); expect(a.falsch.wert).toBeGreaterThan(0); expect(a.falsch.figur).toBeGreaterThan(1); expect(a.falsch.figur).toBeLessThan(a.spalten) }
        if (a.art === 'wahl') {
          expect(new Set(a.antworten).size).toBe(4)
          const [ist, soll] = a.text.match(/\d+/g)!.map(Number), k = a.reihe.k
          const passt = [['zweimal', k], ['vergessen', -k], ['nur 1', 1 - k], ['verloren', -1]].filter(([, d]) => ist - soll === d)
          expect(passt).toHaveLength(1)
          expect(a.antworten[a.richtig]).toContain(String(passt[0][0]))
        }
      }
    })
    it(`${niveau}: Zudecken: genau eine der vier Tabellen geht nicht auf`, () => {
      for (const kind of KINDER) for (const a of alle(niveau, kind)[3].aufgaben) if (a.art === 'paare') {
        expect(a.paare.filter((p) => !paarGehtAuf(p))).toEqual([a.paare[a.richtig]])
        expect(new Set(a.paare.map((p) => JSON.stringify(p))).size).toBe(4)
      }
    })
    it(`${niveau}: Hinweise und Tipps nennen die Lösung nicht`, () => {
      for (const kind of KINDER) for (const t of alle(niveau, kind)) for (const a of t.aufgaben) {
        if (a.art === 'zahl' && a.vor.startsWith('Figur')) for (const x of [...a.hinweise, a.tipp]) expect(x.match(/\d+/g) ?? []).not.toContain(String(a.richtig))
        if (a.art === 'zahl') for (const x of [...a.hinweise, a.tipp]) expect(x).not.toContain('=')
        if (a.art === 'fuellen') for (const n of a.felder) for (const w of [1, 7, 99]) if (w !== tabWert(a.reihe, n)) expect(tabTipp(a, n, w).replace(/Figur \d+/g, '')).not.toMatch(/\d/)
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['2a', '2b']) {
        const kinder = Array.from({ length: 30 }, (_, p) => folgenNiveau(niveau, klassenKind(klasse), seedsFuerPlatzFolgen(niveau, klasse, p))[0].stationen)
        for (let i = 0; i < 4; i++) expect(new Set(kinder.map((s) => JSON.stringify(s[i]))).size).toBe(30)
        expect(new Set(Array.from({ length: 30 }, (_, p) => kontrolleFolgen(niveau, klassenKind(klasse), 1, p, klasse)[0].teile[0].frage)).size).toBe(30)
      }
    })
    it(`${niveau}: Lernkontrolle: Lösungen neu gerechnet, drei Hinweise ohne Lösung`, () => {
      for (const kind of KINDER) {
        const [k1, k2] = kontrolleFolgen(niveau, kind)
        const [v, a, b, c] = k1.teile[0].frage.match(/\d+/g)!.map(Number), z = (c - a) / (b - v), fig = Number(k1.teile[1].frage.match(/\d+/)![0])
        expect(Number(k1.teile[0].richtig)).toBe(z)
        expect(Number(k1.teile[1].richtig)).toBe(a + (fig - v) * z)
        expect(Number(k1.teile[1].richtig)).toBeGreaterThan(0)
        if (k2) {
          const l = k2.teile[0].frage.split(': ')[1].split('.')[0].split(', ').map(Number), d = l[1] - l[0], f = l.findIndex((x, i) => x !== l[0] + i * d) + 1
          expect(l.filter((x, i) => x !== l[0] + i * d)).toHaveLength(1)
          expect([k2.teile[0].richtig, k2.teile[1].richtig]).toEqual([String(f), String(l[0] + (f - 1) * d)])
        } else expect(niveau).toBe('leicht')
        for (const k of kontrolleFolgen(niveau, kind)) for (const t of k.teile) { expect(new Set(t.hinweise).size).toBe(3); for (const h of t.hinweise!) expect(h).not.toContain('=') }
      }
    })
  }
  it('Tipp erkennt den ganzen Unterschied als Zuwachs', () => {
    const a = { reihe: { s: 1, k: 3 }, spalten: 7, zeigt: [4, 7], art: 'fuellen', felder: [5], text: '', tipp: '', hinweise: [], danach: '' } as TabAufgabe
    expect(tabTipp(a, 5, 22)).toContain('alle Sprünge zusammen')
    expect(tabTipp(a, 5, 13)).toContain('Figur daneben')
  })
})
