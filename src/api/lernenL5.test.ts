import { describe, expect, it } from 'vitest'
import { flaecheTerm, flaecheTipp, flaecheWert, gleicheFlaeche, KURZ_MAX, laengeTerm, lektion5Niveau, randTerm, randWert, REIHEN_MAX, seedsFuerPlatzL5 } from './lernenL5'
import { klassenKind } from './lernenL1'
import { termGleich, termWert } from './termPruefen'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const KINDER = Array.from({ length: 300 }, (_, i) => `kind${i}`)
const st = (niveau: (typeof NIVEAUS)[number], kind: string) => lektion5Niveau(niveau, kind)[0].stationen
/** Kein Hinweis und kein Tipp nennt die Lösung */
const verraetNicht = (a: { hinweise: string[]; tipp: string }, loesung: string) => { for (const t of [...a.hinweise, a.tipp]) expect(` ${t} `.replace(/\d+ m\b/g, '')).not.toContain(` ${loesung}`) }

describe('Lektion 5, Schritt 1', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Beete haben Platz, Terme und Werte stimmen`, () => {
      for (const kind of KINDER) for (const nr of [0, 1]) for (const a of st(niveau, kind)[nr].beet!.aufgaben) {
        for (const b of [a.start, a.soll]) { expect(b.breit).toBeLessThanOrEqual(REIHEN_MAX); expect(b.kurz).toBeLessThanOrEqual(KURZ_MAX); expect(b.breit).toBeGreaterThan(0) }
        const t = flaecheTerm(a.soll)
        for (const n of [2, 7]) expect(termWert(t, n)).toBe(flaecheWert(a.soll, n))
        if (a.art === 'ziehen') { expect(gleicheFlaeche(a.start, a.soll)).toBe(false); expect(a.start.lang).toBe(a.soll.lang) }
        if (a.art === 'term') verraetNicht(a, t)
        if (a.art === 'wert') { expect(a.danach.endsWith(`= ${flaecheWert(a.soll, a.n!)}`)).toBe(true); verraetNicht(a, String(flaecheWert(a.soll, a.n!))) }
      }
    })
    it(`${niveau}: Schilder: jedes Beet hat genau ein Schild, die übrigen passen nirgends`, () => {
      for (const kind of KINDER) {
        const g = st(niveau, kind)[2].garten!
        expect(new Set(g.schilder.map((s) => s.term)).size).toBe(g.schilder.length)
        g.beete.forEach((b, i) => { const p = g.schilder.filter((s) => termGleich(s.term, flaecheTerm(b))); expect(p).toHaveLength(1); expect(p[0].beet).toBe(i) })
        const gr = g.aufgaben[1], w = g.beete.map((b) => flaecheWert(b, gr.n!))
        expect(w.filter((x) => x === Math.max(...w))).toHaveLength(1); expect(w[gr.beet!]).toBe(Math.max(...w))
        if (g.aufgaben[2]) { expect(g.aufgaben[2].danach.endsWith(`= ${w[gr.beet!]}`)).toBe(true); verraetNicht(g.aufgaben[2], String(w[gr.beet!])) }
      }
    })
    it(`${niveau}: Rand und Fläche stimmen und sind nie gleich`, () => {
      for (const kind of KINDER) {
        const d = st(niveau, kind)[3].randFlaeche!
        for (const n of [2, 7]) { expect(termWert(randTerm(d.beet), n)).toBe(randWert(d.beet, n)); expect(termWert(flaecheTerm(d.beet), n)).toBe(flaecheWert(d.beet, n)) }
        expect(termGleich(randTerm(d.beet), flaecheTerm(d.beet))).toBe(false)
        for (const a of d.aufgaben) if (a.art === 'term') { expect(a.richtig).toBe(a.wo === 'rand' ? randTerm(d.beet) : flaecheTerm(d.beet)); verraetNicht(a, a.richtig); expect(a.danach).toContain(a.richtig) }
        expect(d.aufgaben.some((a) => a.art === 'satz')).toBe(niveau === 'schwer')
      }
    })
    it(`${niveau}: 30 Kinder einer Klasse haben in jeder Station verschiedene Aufgaben`, () => {
      const alle = Array.from({ length: 30 }, (_, p) => lektion5Niveau(niveau, klassenKind('1a'), seedsFuerPlatzL5(niveau, '1a', p))[0].stationen.map((s) => JSON.stringify(s)))
      for (let k = 0; k < 4; k++) expect(new Set(alle.map((x) => x[k])).size).toBe(30)
    })
  }
  it('Falsche Terme bekommen den passenden Tipp, ohne die Lösung', () => {
    const b = { breit: 3, lang: 1, kurz: 4 }
    expect(laengeTerm(b)).toBe('n+4'); expect(flaecheTerm(b)).toBe('3(n+4)'); expect(randTerm(b)).toBe('2n+14')
    expect(flaecheTipp('3n+4', b, '')).toContain('in jeder Reihe')
    expect(flaecheTipp('2n+14', b, '')).toContain('Rand')
    expect(flaecheTipp('n+7', b, '')).toContain('zusammengezählt')
    expect(flaecheTipp('5n', b, 'sonst')).toBe('sonst')
    /* Auch ausgerechnet zählt der Term */
    expect(termGleich('3n+12', flaecheTerm(b))).toBe(true)
  })
})
