import { describe, expect, it } from 'vitest'
import { folgenNiveau, kontrolleFolgen, paarGehtAuf, seedsFuerPlatzFolgen, tabTipp, tabWert, type TabAufgabe } from './lernenSek2L1'
import { klassenKind } from './lernenL1'
import type { SprungAufgabe } from './lernenSek2L1Sprung'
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
        const alleK = kontrolleFolgen(niveau, kind), k1 = alleK[0], k2 = alleK.find((k) => k.id === 'k2')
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

describe('2. Sek, Lektion 1, Schritt 2: Weit entfernte Figuren', () => {
  const alleS = (n: (typeof NIVEAUS)[number], kind: string) => folgenNiveau(n, kind)[1].stationen.map((s) => s.sprung!)
  const worte = (a: SprungAufgabe) => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...('fallen' in a ? Object.values(a.fallen) : []), ...(a.art === 'wahl' ? [...a.antworten, ...a.tipps] : [])]
  /** Alle «Figur x hat y Plättchen» eines Textes */
  const bekannt = (t: string) => [...t.matchAll(/Figur (\d+) hat (\d+) Plättchen/g)].map((m) => [Number(m[1]), Number(m[2])])
  const rechne = (t: string) => { const [a, b, c] = t.match(/\d+/g)!.map(Number); return c === undefined ? a * b : a + b * c }
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen aus den gezeigten Zahlen neu gerechnet`, () => {
      const max = { leicht: 12, mittel: 25, schwer: 50 }[niveau]
      for (const kind of KINDER) for (const st of alleS(niveau, kind)) {
        let zahlen = bekannt(st.rede), aufgabe = ''
        for (const a of st.aufgaben) {
          for (const x of worte(a)) { expect(x).not.toMatch(/undefined|NaN|ß|\*|·/); rechnungenStimmen(x) }
          expect(a.bild.orte).toEqual([...a.bild.orte].sort((x, y) => x - y)); expect(Math.max(...a.bild.orte)).toBeLessThanOrEqual(max)
          if (a.rede && bekannt(a.rede).length) zahlen = bekannt(a.rede)
          const wert = (n: number) => { const [[v, x], [w, y]] = zahlen; return x + ((y - x) / (w - v)) * (n - v) }
          if (a.art === 'zahl') {
            aufgabe = a.text
            const figur = /Figur (\d+) hat $/.exec(a.vor)?.[1], weg = /von Figur (\d+) bis Figur (\d+)/.exec(a.text), ab = /startest bei Figur (\d+).*bis Figur (\d+)/.exec(a.text)
            if (figur) expect(a.richtig, aufgabe).toBe(wert(Number(figur)))
            else if (weg ?? ab) { const m = (weg ?? ab)!; expect(a.richtig).toBe(Number(m[2]) - Number(m[1])) }
            else if (a.vor.startsWith('Es kommen immer')) expect(a.richtig).toBe(wert(2) - wert(1))
            else { const [k, x] = a.text.match(/\d+/g)!.map(Number); expect(a.richtig).toBe(k * x) }
            expect(a.fallen[a.richtig]).toBeUndefined()
            expect(a.richtig).toBeLessThan(1000)
          }
          if (a.art === 'rechnung') {
            expect(a.richtig[0] + a.richtig[1] * a.richtig[2]).toBe(wert(Number(/Figur (\d+)/.exec(a.text)![1])))
            const rest = [...a.karten]; for (const x of a.richtig) { expect(rest).toContain(x); rest.splice(rest.indexOf(x), 1) }
            expect(rest.length, 'Zwei Karten bleiben übrig').toBe(2)
          }
          if (a.art === 'wahl') {
            expect(new Set(a.antworten).size).toBe(4)
            expect(a.tipps.map((x, i) => (x ? -1 : i)).filter((i) => i >= 0)).toEqual([a.richtig])
            const ziel = /passt zu Figur (\d+)/.exec(a.text)
            if (ziel) expect(a.antworten.map((x) => rechne(x.split(': ')[1]) === wert(Number(ziel[1])))).toEqual(a.antworten.map((_, i) => i === a.richtig))
          }
        }
      }
    })
    it(`${niveau}: Hinweise und Tipps verraten die Lösung nicht`, () => {
      for (const kind of KINDER) for (const st of alleS(niveau, kind)) for (const a of st.aufgaben) {
        for (const x of [...a.hinweise, a.tipp]) expect(x).not.toContain('=')
        if (a.art === 'zahl' && a.vor.startsWith('Figur')) for (const x of [...a.hinweise, a.tipp, ...Object.values(a.fallen)]) expect(x.replace(/Figur \d+/g, '').match(/\d+/g) ?? [], x).not.toContain(String(a.richtig))
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['2a', '2b']) {
        const kinder = Array.from({ length: 30 }, (_, p) => folgenNiveau(niveau, klassenKind(klasse), seedsFuerPlatzFolgen(niveau, klasse, p))[1].stationen)
        for (let i = 0; i < 4; i++) expect(new Set(kinder.map((s) => JSON.stringify(s[i]))).size).toBe(30)
        expect(new Set(Array.from({ length: 30 }, (_, p) => kontrolleFolgen(niveau, klassenKind(klasse), 1, p, klasse).find((k) => k.id === 'k3')!.teile[0].frage)).size).toBe(30)
      }
    })
    it(`${niveau}: Lernkontrolle neu gerechnet`, () => {
      for (const kind of KINDER) {
        const alleK = kontrolleFolgen(niveau, kind), k3 = alleK.find((k) => k.id === 'k3')!, k4 = alleK.find((k) => k.id === 'k4')
        expect(alleK).toHaveLength(niveau === 'leicht' ? 2 : 4)
        const [[, a], [, b]] = bekannt(k3.teile[0].frage), F = Number(/bis Figur (\d+)/.exec(k3.teile[0].frage)![1])
        expect(k3.teile.map((t) => Number(t.richtig))).toEqual([F - 1, a + (F - 1) * (b - a)])
        if (k4) {
          const [w, z] = k4.teile, [, s, k, n] = w.frage.match(/\d+/g)!.map(Number)
          expect(w.antworten!.map((x) => rechne(x) === s + (n - 1) * k)).toEqual(w.antworten!.map((_, i) => String(i) === w.richtig))
          const [[v, x], [m, y]] = bekannt(z.frage), Z = Number(/hat Figur (\d+)\?/.exec(z.frage)![1])
          expect(Number(z.richtig)).toBe(y + ((y - x) / (m - v)) * (Z - m))
        }
        for (const t of [...k3.teile, ...(k4?.teile ?? [])]) {
          expect(new Set(t.hinweise).size).toBe(3)
          for (const x of [...t.hinweise!, ...(t.fehler ?? []).map((q) => q.text)]) { expect(x).not.toContain('='); expect(x).not.toMatch(/undefined|NaN|ß/) }
          expect((t.fehler ?? []).map((q) => q.antwort)).not.toContain(t.richtig)
        }
      }
    })
  }
})
