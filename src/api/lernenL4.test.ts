import { describe, expect, it } from 'vitest'
import { BREITE_CM, kurzeVon, langeVon, latteBreite, latteTerm, lektion4Niveau, N_BILD, seedsFuerPlatzL4 } from './lernenL4'
import { klassenKind } from './lernenL1'
import { termGleich, termWert } from './termPruefen'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
describe('Lektion 4, Schritt 1', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen stimmen, alles hat Platz auf der Werkbank, Hinweise verraten nichts`, () => {
      for (let i = 0; i < 400; i++) {
        const l = lektion4Niveau(niveau, `kind${i}`)[0].stationen[0].latte!
        expect(l.aufgaben).toHaveLength(niveau === 'leicht' ? 3 : 4)
        const [bauen, term, besser, eigene] = l.aufgaben
        for (const a of [bauen, term, besser]) {
          expect(a.kurz!).toBeLessThanOrEqual(14); expect(a.lang!).toBeGreaterThan(0)
          /* Mit den Stücken im Vorrat lässt sich die Länge wirklich legen, und sie hat Platz */
          const [x, y = 0] = l.stuecke
          expect([0, 1, 2, 3, 4].some((j) => a.kurz! - j * y >= 0 && (a.kurz! - j * y) % x === 0)).toBe(true)
          expect(latteBreite([...Array.from({ length: a.lang! }, () => 0), a.kurz!])).toBeLessThanOrEqual(100)
          expect(latteBreite(a.start)).toBeLessThanOrEqual(100)
          const t = latteTerm(a.lang!, a.kurz!)
          expect(termWert(t, 7)).toBe(a.lang! * 7 + a.kurz!)
          expect(a.danach).toContain(t); expect(a.hinweise.join(' ')).not.toContain(t)
        }
        expect(langeVon(term.start)).toBe(term.lang); expect(kurzeVon(term.start)).toBe(term.kurz)
        expect(termGleich(term.start.map((x) => x || 'n').join('+'), latteTerm(term.lang!, term.kurz!))).toBe(true)
        expect(langeVon(besser.start) === besser.lang && kurzeVon(besser.start) === besser.kurz).toBe(false)
        expect(!!eigene).toBe(niveau !== 'leicht')
      }
    })
    it(`${niveau}: Die Länge ändern rechnet richtig`, () => {
      for (let i = 0; i < 400; i++) {
        const d = lektion4Niveau(niveau, `kind${i}`)[0].stationen[1].laenge!
        const [wert, mehr, suche, kopf] = d.aufgaben
        const w = (n: number) => d.lang * n + d.kurz
        expect(wert.richtig).toBe(w(wert.n!)); expect(mehr.richtig).toBe(w(5) - w(4))
        expect(w(suche.richtig)).toBe(suche.ziel); expect(suche.richtig).toBeLessThanOrEqual(d.nMax); expect([wert.n, wert.n! + 1]).not.toContain(suche.richtig)
        expect(kopf.richtig).toBe(w(kopf.n!)); expect(w(kopf.n!)).toBeGreaterThan(w(d.nMax)); expect(w(d.nMax)).toBeLessThanOrEqual(d.bis)
        for (const a of d.aufgaben) expect(`${a.hinweise.join(' ')} ${a.tipp}`).not.toMatch(new RegExp(`\\b${a.art === 'mehr' ? `${a.richtig} cm` : a.richtig} cm länger`))
        for (const a of [wert, kopf]) expect(`${a.hinweise.join(' ')} ${a.tipp}`).not.toMatch(new RegExp(`\\b${a.richtig}\\b`))
      }
    })
    it(`${niveau}: Das verdeckte Stück geht auf und hat Platz`, () => {
      for (let i = 0; i < 400; i++) {
        const d = lektion4Niveau(niveau, `kind${i}`)[0].stationen[2].tuch!
        for (const a of d.aufgaben) {
          const [o, v, g] = [a.offen, a.verdeckt, [...a.offen, ...a.verdeckt]].map((l) => latteTerm(langeVon(l), kurzeVon(l)))
          for (const n of [2, 7]) expect(termWert(o, n)! + termWert(v, n)!).toBe(termWert(g, n))
          expect(latteBreite([...a.offen, ...a.verdeckt])).toBeLessThanOrEqual(93)
          expect(a.verdeckt.every((b) => b === 0 || d.stuecke.includes(b))).toBe(true)
          expect(a.text).toContain(a.art === 'ganz' ? v : g); expect(o).not.toBe(v)
          expect(a.danach).toContain(a.art === 'ganz' ? g : v)
        }
      }
    })
    it(`${niveau}: Der Bilderrahmen: Seiten passen zu ihren Längen, der Umfang stimmt`, () => {
      for (let i = 0; i < 400; i++) {
        const d = lektion4Niveau(niveau, `kind${i}`)[0].stationen[3].rahmen!
        for (const a of d.aufgaben) {
          for (const s of a.seiten) expect(Math.hypot(s.x2 - s.x1, s.y2 - s.y1)).toBeCloseTo(s.b || N_BILD, 6)
          const b = a.seiten.map((s) => s.b), um = latteTerm(langeVon(b), kurzeVon(b))
          expect(kurzeVon(b) * BREITE_CM).toBeLessThan(100); expect(latteBreite(b)).toBeLessThanOrEqual(100)
          if (a.art === 'umfang') { expect(a.richtig).toBe(um); expect(a.danach).toContain(um) } else expect(a.text).toContain(um)
          if (a.art === 'zahl') expect(Number(a.richtig)).toBe(termWert(um, Number(/n = (\d+)/.exec(a.text)![1])))
          if (a.art === 'seite') expect(2 * Number(a.richtig)).toBe(kurzeVon(b))
          expect(`${a.hinweise.join(' ')} ${a.tipp}`).not.toMatch(new RegExp(`(^|[^0-9n])${a.richtig.replace('+', '\\+')}([^0-9n]|$)`))
        }
      }
    })
    it(`${niveau}: 36 Kinder einer Klasse haben verschiedene Aufgaben`, () => {
      for (const k of [0, 1, 2, 3]) {
        const alle = new Set(Array.from({ length: 36 }, (_, p) => JSON.stringify(lektion4Niveau(niveau, klassenKind('klasse'), seedsFuerPlatzL4(niveau, 'klasse', p))[0].stationen[k])))
        expect(alle.size, `Station ${k + 1}`).toBe(36)
      }
    })
  }
})
