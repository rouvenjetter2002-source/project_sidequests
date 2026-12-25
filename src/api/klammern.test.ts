import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { termStimmt } from './termEingabe'
import { termWert } from './termWert'

/* Rechnet alle Aufgaben «Klammer mal Klammer» aus dem Text neu nach. */
const von = (vorlage: string, s?: number) => aufgabenPool.filter((a) => a.vorlage === vorlage && (s === undefined || a.schwierigkeit === s))
const VORLAGEN = ['klammern-felder', 'klammern-ausmult', 'klammern-pruefen']
const richtig = (a: (typeof aufgabenPool)[number]) => (a.zahl?.term ? a.zahl.term.richtig : a.zahl ? String(a.zahl.wert) : a.antworten[a.richtig].text)
const W = (t: string, n: number) => termWert(t.replace(/\)\(/g, ')*(').replace(/[ax]/g, 'n'), n)
const gleich = (x: string, y: string) => [0, 1, 2, 3, 5, 8, 13].every((n) => W(x, n) === W(y, n))
const rechteck = (t: string) => { const m = /ist ([nax])\+(\d+) lang und \1\+(\d+) breit/.exec(t)!; return { L: m[1], p: Number(m[2]), q: Number(m[3]) } }

describe('Klammer mal Klammer: Übungsaufgaben', () => {
  for (const v of VORLAGEN) it(`${v}: 14 verschiedene Aufgaben je Schwierigkeit, Bild nur bei leicht, schwer immer eintippen`, () => {
    for (const s of [1, 2, 3]) { const l = von(v, s); expect(l).toHaveLength(14); expect(new Set(l.map((a) => a.frage + (a.bild?.alt ?? ''))).size).toBe(14); expect(new Set(l.map((a) => a.id)).size).toBe(14) }
    expect(von(v).filter((a) => a.schwierigkeit !== 1 && a.bild)).toEqual([])
    expect(von(v, 3).every((a) => !!a.zahl)).toBe(true)
    for (const a of von(v)) { if (!a.zahl) expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4); expect(a.hinweise).toHaveLength(3) }
  })
  it('Vier Felder', () => {
    for (const a of von('klammern-felder')) {
      const { L, p, q } = rechteck(a.frage)
      if (a.schwierigkeit === 1) {
        const [, l, b] = /das (\S+) lang und (\S+) breit ist/.exec(a.bild!.alt)!
        for (const [i, x] of a.antworten.entries()) expect(gleich(x.text, `(${l})(${b})`), `${a.id} ${x.text}`).toBe(i === a.richtig)
      } else if (a.schwierigkeit === 2) for (const [i, x] of a.antworten.entries()) expect(gleich(x.text.replace(/, | und /g, '+'), `(${L}+${p})(${L}+${q})`), `${a.id} ${x.text}`).toBe(i === a.richtig)
      else { const [, r] = /² und (\d+) gross/.exec(a.frage)!; expect(gleich(`${L}²+${r}+${richtig(a)}`, `(${L}+${p})(${L}+${q})`), a.id).toBe(true) }
    }
  })
  it('Ausmultiplizieren', () => {
    for (const a of von('klammern-ausmult')) {
      const t = /\([nax][+−]\d+\)\([nax][+−]\d+\)/.exec(a.frage)![0]
      expect(gleich(richtig(a), t), a.id).toBe(true)
      if (!a.zahl) for (const [i, x] of a.antworten.entries()) expect(gleich(x.text, t), a.id).toBe(i === a.richtig)
      else for (const f of a.zahl.term!.fehler) expect(termStimmt(f.term, richtig(a)), `${a.id} ${f.term}`).toBe(false)
      if (a.schwierigkeit === 3) expect(t).toContain('−')
    }
  })
  it('Stimmt das? und Welche Zahl fehlt?', () => {
    for (const a of von('klammern-pruefen')) {
      if (a.zahl) { const [l, r] = a.frage.replace('Welche Zahl fehlt? ', '').split(' = '); for (let n = 1; n < 40; n++) expect(gleich(l.replace('__', String(n)), r), a.id).toBe(n === a.zahl.wert); expect(a.zahl.fehler!.every((f) => f.wert !== a.zahl!.wert), a.id).toBe(true) } else {
        const m = /«(\S+) = (\S+)»/.exec(a.frage)!
        expect(richtig(a) === 'Ja, das stimmt.', a.id).toBe(gleich(m[1], m[2]))
      }
    }
    for (const s of [1, 2]) expect(new Set(von('klammern-pruefen', s).map(richtig)).size).toBe(4)
  })
})
