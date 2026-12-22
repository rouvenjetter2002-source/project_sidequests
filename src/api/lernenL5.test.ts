import { describe, expect, it } from 'vitest'
import { flaecheTerm, flaecheTipp, flaecheWert, gleicheFlaeche, KURZ_MAX, laengeTerm, lektion5Niveau, klammerFaktor, klammerTipp, randTerm, randWert, summeTerm, REIHEN_MAX, seedsFuerPlatzL5 } from './lernenL5'
import { klassenKind } from './lernenL1'
import { istKurzerTerm, termGleich, termWert } from './termPruefen'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const KINDER = Array.from({ length: 300 }, (_, i) => `kind${i}`)
const st = (niveau: (typeof NIVEAUS)[number], kind: string, schritt = 0) => lektion5Niveau(niveau, kind)[schritt].stationen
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
      const alle = Array.from({ length: 30 }, (_, p) => lektion5Niveau(niveau, klassenKind('1a'), seedsFuerPlatzL5(niveau, '1a', p)).flatMap((x) => x.stationen).map((s) => JSON.stringify(s)))
      for (let k = 0; k < 8; k++) expect(new Set(alle.map((x) => x[k])).size).toBe(30)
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

describe('Lektion 5, Schritt 2', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Teilen, geschickt rechnen und Plan: Lösungen stimmen und werden nicht verraten`, () => {
      for (const kind of KINDER) for (const nr of [0, 2, 3]) for (const a of st(niveau, kind, 1)[nr].zerlegen!.aufgaben) {
        const b = a.bild
        if (b?.art === 'beet') { expect(b.beet.lang * 3.6 + b.beet.kurz).toBeLessThanOrEqual(b.platz); expect(b.beet.breit).toBeLessThanOrEqual(b.reihen) }
        for (const s of a.stellen ?? []) { expect(s).toBeGreaterThanOrEqual(0); expect(b?.art === 'beet' && s < b.beet.kurz).toBe(true) }
        for (const x of a.felder ?? []) {
          if (x.term) expect(istKurzerTerm(x.richtig)).toBe(true)
          for (const [w] of x.falsch ?? []) expect(x.term ? termGleich(w, x.richtig) : w === x.richtig, `${a.text} ${w}`).toBe(false)
          /* «7 ⋅ 14 =» und «4(n+3) =» neu ausrechnen */
          const m = /^(\d+) ⋅ (\d+) =$/.exec(x.vor); if (m) expect(Number(x.richtig)).toBe(Number(m[1]) * Number(m[2]))
          const t = /^(\S*\(.*\)) =$/.exec(x.vor); if (t) expect(termGleich(t[1], x.richtig)).toBe(true)
          if (x.richtig.length > 1) verraetNicht(a, x.richtig)
        }
        if (a.art === 'klammer') { expect(klammerFaktor(flaecheTerm(a.mass!))).toBe(a.mass!.breit); verraetNicht(a, flaecheTerm(a.mass!)) }
        for (const [l, r] of [...a.danach.matchAll(/(\d+\([^)]*\)|\d*n\+\d+) = (\d+\([^)]*\)|\d*n\+\d+)/g)].map((m) => [m[1], m[2]])) expect(termGleich(l, r), a.danach).toBe(true)
      }
    })
    it(`${niveau}: Zusammenschieben: genau ein graues Beet passt`, () => {
      for (const kind of KINDER) for (const a of st(niveau, kind, 1)[1].verbinden!.aufgaben) {
        expect(termGleich(summeTerm(a.mass), flaecheTerm(a.mass))).toBe(true); verraetNicht(a, flaecheTerm(a.mass))
        if (a.art !== 'fuegen') continue
        expect(new Set(a.stuecke.map((s) => `${s.breit}x${s.kurz}`)).size).toBe(4)
        expect(a.stuecke.filter((s) => s.breit === a.mass.breit && s.breit * s.kurz === a.mass.breit * a.mass.kurz)).toHaveLength(1)
        expect(Math.max(...a.stuecke.map((s) => s.breit))).toBeLessThanOrEqual(6)
      }
    })
  }
  it('Klammer: Form und Wert werden getrennt beurteilt', () => {
    const b = { breit: 4, lang: 1, kurz: 3 }
    expect(klammerFaktor('4(n+3)')).toBe(4); expect(klammerFaktor('(n + 3) * 4')).toBe(4); expect(klammerFaktor('4n+12')).toBeNull(); expect(klammerFaktor('4(n+3)+0')).toBeNull()
    expect(klammerTipp('4n+12', b, 'x').zaehlt).toBe(false)
    expect(klammerTipp('4(n+12)', b, 'x').text).toContain('nicht die Fläche')
    expect(klammerTipp('5(n+3)', b, 'x').text).toBe('x')
  })
})
