import { describe, expect, it } from 'vitest'
import { ALLTAG_VORLAGEN, alltagSpiele, klecksStellen, korbTerm } from './alltagSpiel'
import { pruefeSpiel, spielBereit, spielLoesung, spielStart } from './grundSpiel'
import { lernzielVon } from './lernziele'
import { termWert } from './termPruefen'
import type { AlltagSpiel } from './types'

/* Rechnet alle Lösungen aus den Zahlen neu nach (unabhängig von alltagSpiel.ts) */
const alle = ALLTAG_VORLAGEN.flatMap((v) => alltagSpiele(v, 'm6', 3))
const S = (a: (typeof alle)[number]) => a.spiel as AlltagSpiel

describe('Handlungs-Aufgaben «Terme im Alltag»', () => {
  it('Mindestens 12 verschiedene Aufgaben pro Typ und Schwierigkeit, jede gehört zu einem Lernziel', () => {
    for (const v of ALLTAG_VORLAGEN) {
      expect(lernzielVon(v)?.id).toMatch(/^tv-3-[6-9]$/)
      for (const s of [1, 2, 3]) {
        const l = alltagSpiele(v, 'm6', 3).filter((a) => a.schwierigkeit === s)
        expect(new Set(l.map((a) => JSON.stringify(a.spiel))).size, `${v} ${s}`).toBe(l.length)
        expect(l.length, `${v} ${s}`).toBeGreaterThanOrEqual(12)
      }
    }
  })
  it('Die Lösung gilt als richtig, der Anfang ist nicht fertig, drei verschiedene Hinweise', () => {
    for (const a of alle) {
      const s = S(a)
      expect(spielBereit(s, spielStart(s)), a.id).toBe(false)
      expect(spielStart(s).length).toBe(spielLoesung(s).length)
      expect(spielBereit(s, spielLoesung(s)), a.id).toBe(true)
      expect(pruefeSpiel(s, spielLoesung(s)).richtig, a.id).toBe(true)
      expect(new Set(a.hinweise).size, a.id).toBe(3)
    }
  })
  it('Die Lösungen stimmen, wenn man sie neu nachrechnet', () => {
    for (const a of alle) {
      const s = S(a)
      const l = spielLoesung(s)
      if (s.art === 'aSchild') { if (s.gesamt) expect(termWert(l[0], s.anzahl), a.id).toBe(s.gesamt - s.rabatt) }
      else if (s.art === 'aDetektiv') {
        const passt = s.zeilen.map((z) => termWert(`${s.gezeigt}n`, z.n) === z.betrag)
        if (s.falsch < 0) { expect(passt.some(Boolean), a.id).toBe(false); for (const z of s.zeilen) expect(termWert(l[1], z.n), a.id).toBe(z.betrag) }
        else { expect(passt.filter((x) => !x).length, a.id).toBe(1); expect(passt[s.falsch]).toBe(false); expect(Number(l[1])).toBe(s.gezeigt * s.zeilen[s.falsch].n) }
      } else if (s.art === 'aGruppen') {
        s.gruppen.forEach((g, i) => {
          const zu = s.zettel.filter((z) => { const [n, p] = z.match(/\d+/g)!.map(Number); return termWert(l[2 * i], n) === p })
          expect(zu, a.id).toEqual([l[2 * i + 1]])
          const [x, y] = g.text.match(/\d+/g)!.map(Number)
          expect(termWert(l[2 * i], y ? x : 1), a.id).toBe(y ?? x)
        })
      } else if (s.art === 'aKoerbe') {
        const summe = (k: string) => s.karten.filter((c) => c.korb === k).reduce((x, c) => x + Number(/(\d+) Franken/.exec(c.text)![1]), 0)
        expect(termWert(korbTerm(s, l), 3), a.id).toBe(3 * summe('m') + summe('e'))
        for (const c of s.karten.filter((x) => x.korb === 'w')) expect(c.text).not.toContain('Franken')
      } else if (s.art === 'aAnhaenger') {
        expect(new Set(s.schilder).size).toBe(s.schilder.length)
        for (const x of l.slice(0, 3)) expect(s.schilder).toContain(x)
      } else if (s.art === 'aErfinden') { for (const z of s.ziele) expect(Number(l[0]) * z.n + Number(l[1]), a.id).toBe(z.preis) }
      else if (s.art === 'aKlecks') {
        if (s.termWeg) { const [x, y] = s.zeilen; expect(x.weg ?? y.weg).toBeNull(); expect(y.n - x.n).toBe(1); expect(termWert(l[l.length - 1], 10)).toBe(s.preis * 10 + s.grund) }
        klecksStellen(s).forEach((k, i) => { if (k.was === 'p') expect(Number(l[i]), a.id).toBe(termWert(`${s.preis}n+${s.grund}`, s.zeilen[k.zeile].n)) })
      } else if (s.art === 'aBudget') {
        const fix = s.fix.reduce((x, f) => x + f.wert, 0)
        const n = Number(l[0])
        expect(n).toBeLessThanOrEqual(14)
        expect(n * s.preis + fix, a.id).toBeLessThanOrEqual(s.budget)
        expect((n + 1) * s.preis + fix, a.id).toBeGreaterThan(s.budget)
        if (s.rest) expect(Number(l[1])).toBe(s.budget - n * s.preis - fix)
      } else {
        l.forEach((x, i) => {
          const [p, q] = [s.a, s.b].map((t) => t.preis * (i + 1) + t.grund)
          expect(x, a.id).toBe(p < q ? 'A' : p > q ? 'B' : 'G')
        })
        expect(l).toContain('A'); expect(l).toContain('B')
      }
    }
  })
  it('«Erfinde ein Angebot» nimmt auf mittel jede passende Lösung an', () => {
    for (const a of alle) {
      const s = S(a)
      if (s.art !== 'aErfinden' || s.fest || s.ziele.length > 1) continue
      const { n, preis } = s.ziele[0]
      expect(pruefeSpiel(s, ['1', String(preis - n)]).richtig, a.id).toBe(true)
      expect(pruefeSpiel(s, ['2', String(preis - 2 * n + 1)]).richtig, a.id).toBe(false)
    }
  })
  it('Falsche Eingaben: ein Tipp, der die Lösung nicht verrät', () => {
    for (const a of alle) {
      const s = S(a)
      const l = spielLoesung(s)
      for (let i = 0; i < l.length; i++) for (const neu of ['1', '7n', '0', 'e', 'm', 'A', 'B', '3n+99']) {
        /* In ein Zahlenfeld kann man keinen Term tippen */
        if (l[i] === neu || (/^\d+$/.test(l[i]) && !/^\d+$/.test(neu))) continue
        const p = pruefeSpiel(s, l.map((x, k) => (k === i ? neu : x)))
        if (p.richtig) { expect(s.art, `${a.id} ${i} ${neu}`).toMatch(/aErfinden|aSchild|aDetektiv/); continue }
        expect(p.rueck.length, `${a.id} ${i} ${neu}`).toBeGreaterThan(10)
        expect(p.rueck).not.toMatch(/undefined|NaN/)
        if (/n/.test(l[l.length - 1])) expect(p.rueck.replace(/\s/g, '')).not.toContain(l[l.length - 1])
        expect(p.marken.some((m) => m === 'fast'), a.id).toBe(true)
      }
    }
  })
})
