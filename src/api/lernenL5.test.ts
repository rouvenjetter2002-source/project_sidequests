import { describe, expect, it } from 'vitest'
import { kontrolleL5, gleicherStand, immerGleich, standTerm, trickEnde, trickStaende, trickWert, flaecheTerm, flaecheTipp, flaecheWert, gleicheFlaeche, KURZ_MAX, laengeTerm, lektion5Niveau, klammerFaktor, klammerTipp, randTerm, randWert, summeTerm, REIHEN_MAX, seedsFuerPlatzL5 } from './lernenL5'
import { fachVon, stimmtImmer, summeVon, testen } from './lernenL5Beweis'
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

describe('Lektion 5, Schritt 3', () => {
  /** Zwischenstände sind immer ganze, nicht negative Mengen (sonst kann das Kind sie nicht legen) */
  const sauber = (s: Parameters<typeof trickStaende>[0]) => { for (const x of trickStaende(s)) for (const y of [x.a, x.b]) { expect(Number.isInteger(y)).toBe(true); expect(y).toBeGreaterThanOrEqual(0) } }
  it('Terme schreiben', () => {
    expect(trickStaende(immerGleich({ c: 5, d: 2, k: 2 })).map(standTerm)).toEqual(['n', 'n+5', '2n+10', '2n+6', 'n+3', '3'])
    expect(standTerm({ a: -1, b: -2 })).toBe('−n−2'); expect(standTerm({ a: 0, b: 0 })).toBe('0'); expect(trickWert({ a: 2, b: 6 }, 2.5)).toBe(11)
  })
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Ausprobieren und Legen: derselbe Trick, es kommt immer dieselbe Zahl heraus`, () => {
      for (const kind of KINDER) {
        const [a, b] = st(niveau, kind, 2), t = a.trick!, l = b.legenTisch!
        expect(l.schritte).toEqual(t.schritte); sauber(t.schritte)
        const ende = trickStaende(t.schritte).at(-1)!
        expect(ende.a).toBe(0); expect(ende.b).toBeGreaterThan(0)
        const letzte = t.aufgaben.at(-1)!; expect(letzte.richtig).toBe(String(ende.b)); verraetNicht(letzte, letzte.richtig!)
        const wahl = t.aufgaben.find((x) => x.art === 'wahl')!.antworten!; expect(wahl).toHaveLength(4); expect(wahl.filter((x) => x.richtig)).toHaveLength(1)
        /* Auf dem Tisch hat alles Platz */
        for (const x of l.aufgaben) { expect(x.soll.a).toBeLessThanOrEqual(4); expect(x.soll.b).toBeLessThanOrEqual(20); if (x.art === 'legen') verraetNicht(x, standTerm(x.soll)) }
      }
    })
    it(`${niveau}: Gedanken lesen: Terme und geheime Zahlen stimmen`, () => {
      for (const kind of KINDER) {
        const t = st(niveau, kind, 2)[2].trick!, s = trickStaende(t.schritte), ende = s.at(-1)!
        sauber(t.schritte); expect(ende.a).toBeGreaterThan(0); expect(ende.b).toBeGreaterThan(0)
        for (const a of t.aufgaben) {
          if (a.art === 'term') { expect(a.richtig).toBe(standTerm(s[a.zeile!])); expect(istKurzerTerm(a.richtig!)).toBe(true); for (const [w] of a.falsch ?? []) expect(termGleich(w, a.richtig!), `${a.text} ${w} ${a.richtig}`).toBe(false); verraetNicht(a, a.richtig!) }
          if (a.art === 'zahl') { const e = Number(/Ergebnis ist (\d+)/.exec(a.text)![1]); expect(trickWert(ende, Number(a.richtig))).toBe(e); verraetNicht(a, a.richtig!) }
        }
      }
    })
    it(`${niveau}: Trick bauen: lösbar, Vorrat verrät die Reihenfolge nicht`, () => {
      for (const kind of KINDER) for (const a of st(niveau, kind, 2)[3].trickBau!.aufgaben) {
        if (a.art === 'bauen') {
          expect(new Set(a.loesung).size).toBe(a.karten.length)
          expect(gleicherStand(trickEnde(a.karten, a.loesung!), a.ziel!)).toBe(true)
          expect(gleicherStand(trickEnde(a.karten, a.karten.map((_, i) => i)), a.ziel!)).toBe(false)
          sauber(a.loesung!.map((i) => a.karten[i]))
        }
        if (a.art === 'luecke') { expect(standTerm(trickStaende(a.karten).at(-1)!)).toBe('n'); expect(a.karten[a.fehlt!]).toEqual({ art: 'minus', z: Number(a.richtig) }); verraetNicht(a, a.richtig!) }
      }
    })
  }
})

describe('Lektion 5, Schritt 4', () => {
  it('leicht hat nur drei Schritte', () => { expect(lektion5Niveau('leicht', 'kind1')).toHaveLength(3); expect(lektion5Niveau('mittel', 'kind1')).toHaveLength(4) })
  for (const niveau of ['mittel', 'schwer'] as const) {
    it(`${niveau}: Behauptungen: zwei falsche mit Gegenbeispiel, eine richtige`, () => {
      for (const kind of KINDER) {
        const t = st(niveau, kind, 3)[0].beweis!.aufgaben.filter((a) => a.art === 'testen')
        expect(t.map((a) => a.bild.art === 'tests' && stimmtImmer(a.bild.b))).toEqual([false, true, false])
      }
      expect(testen({ art: 'prim', p: 11 }, 10)).toEqual({ ok: false, text: '10 ⋅ 10 + 10 + 11 = 121 = 11 ⋅ 11' })
      expect(testen({ art: 'quadrat' }, 1).ok).toBe(false)
    })
    it(`${niveau}: Terme, Klammern, Zahlen und Karten stimmen und werden nicht verraten`, () => {
      for (const kind of KINDER) for (const nr of [0, 1, 2, 3]) for (const a of st(niveau, kind, 3)[nr].beweis!.aufgaben) {
        const b = a.bild
        expect(a.text).not.toMatch(/Das \w+(Doppeltes|faches)|Das Doppeltes/)
        if (a.art === 'verteilen' && b.art === 'reihen') { const s = summeVon(b.teile); expect(s.b % b.teile.length).toBe(0) }
        if (b.art === 'reihen') { for (const x of b.teile) expect(x.b).toBeLessThanOrEqual(6); if (a.art === 'term') expect(termGleich(a.richtig!, standTerm(summeVon(b.teile)))).toBe(true) }
        if (a.art === 'term') { expect(istKurzerTerm(a.richtig!)).toBe(true); if (b.art === 'tafel') expect(termGleich(b.text, a.richtig!)).toBe(true) }
        for (const [w] of a.falsch ?? []) expect(termGleich(w, a.richtig!), `${w} ${a.richtig}`).toBe(false)
        if (a.art === 'klammer') { expect(klammerFaktor(a.richtig!)).not.toBeNull(); if (b.art === 'tafel') expect(termGleich(b.text, a.richtig!)).toBe(true) }
        if (a.richtig && a.richtig.length > 1) verraetNicht(a, a.richtig)
        for (const m of a.danach.matchAll(/(\d*n(?:\+\d*n)*\+\d+) = (\d+\([^)]*\)|\d*n\+\d+)/g)) expect(termGleich(m[1], m[2]), a.danach).toBe(true)
        if (a.antworten) { expect(a.antworten).toHaveLength(4); expect(a.antworten.filter((x) => x.richtig)).toHaveLength(1) }
        if (b.art === 'faecher') for (const z of [0, 1, 2]) expect(b.terme.filter((x) => fachVon(x) === z)).toHaveLength(2)
        if (b.art === 'karten') { expect(b.karten[b.loesung[0]]).toMatch(/^Die Zahl heisst n/); expect(b.karten[b.loesung[4]]).toContain('teilbar'); expect(new Set(b.loesung).size).toBe(5) }
      }
    })
  }
})

describe('Lektion 5, Lernkontrolle', () => {
  for (const niveau of NIVEAUS) it(`${niveau}: nachgerechnet, drei Hinweise pro Frage, 36 verschiedene`, () => {
    const ziele = lektion5Niveau(niveau, 'x')
    for (let i = 0; i < 400; i++) {
      const k = kontrolleL5(niveau, `kind${i}`)
      expect(k).toHaveLength(niveau === 'leicht' ? 3 : 8)
      expect(new Set(k.map((x) => x.lernziel))).toEqual(new Set(ziele.map((x) => x.lernziel)))
      for (const a of k) {
        expect(ziele.find((z) => z.lernziel === a.lernziel)!.stationen.map((x) => x.id)).toContain(a.station)
        /* Geschützte Leerzeichen zum Vergleichen wieder normal */
        for (const t of JSON.parse(JSON.stringify(a.teile).replace(/\u00a0/g, ' ')) as typeof a.teile) {
          expect(new Set(t.hinweise).size).toBe(3)
          const f = t.frage, gut = t.art === 'wahl' ? t.antworten![Number(t.richtig)] : t.richtig
          if (t.art === 'wahl') { expect(new Set(t.antworten).size, f).toBe(4); for (const h of t.hinweise!) expect(h).not.toContain(gut) }
          else if (!t.nichtTeilbar) for (const h of t.hinweise!) expect(h.split(/[\s.:,]+/), `${f} | ${h}`).not.toContain(t.richtig)
          if (t.kurz) expect(istKurzerTerm(t.richtig)).toBe(true)
          if (t.klammer) expect(klammerFaktor(t.richtig)).not.toBeNull()
          const mal = (s: string) => { return Function(`return ${s.replace(/⋅/g, '*').replace(/−/g, '-')}`)() as number }
          let m: RegExpExecArray | null
          if ((m = /ist (\d+) m breit und (n\+\d+) m lang\. Wie gross/.exec(f))) expect(termGleich(`${m[1]}(${m[2]})`, gut)).toBe(true)
          else if ((m = /Fläche (\S+) Quadratmeter.*n = (\d+)/.exec(f))) expect(Number(gut)).toBe(termWert(m[1], Number(m[2])))
          else if ((m = /ist (\d+) m breit und (n\+\d+) m lang\. Rundherum/.exec(f))) expect(termGleich(`2(${m[1]}+${m[2]})`, gut)).toBe(true)
          else if ((m = /Wozu passt der Term (\d+)\((n\+\d+)\)/.exec(f))) expect(gut).toBe(`Fläche eines Beets: ${m[1]} m breit, ${m[2]} m lang`)
          else if ((m = /Fläche (\S+) Quadratmeter\. Schreibe den Term ohne/.exec(f))) expect(termGleich(m[1], gut)).toBe(true)
          else if ((m = /ist (\S+) Quadratmeter gross und (\d+) m/.exec(f))) expect(termGleich(`${m[2]}(${gut})`, m[1])).toBe(true)
          else if ((m = /^Schreibe (\S+) als Zahl/.exec(f) ?? /dass (\S+) immer durch/.exec(f))) expect(termGleich(m[1], gut)).toBe(true)
          else if ((m = /wie (\d+ ⋅ \d+)\?/.exec(f))) for (const x of t.antworten!) expect(mal(x) === mal(m[1]), `${m[1]}: ${x}`).toBe(x === gut)
          else if ((m = /Zähle (\d+) dazu\. (?:Rechne mal (\d+)\.) Zähle (\d+) weg\. Nenne/.exec(f))) expect(termGleich(`${m[2]}(n+${m[1]})-${m[3]}`, gut)).toBe(true)
          else if ((m = /Ergebnis (\S+)\. Jemand bekommt (\d+)/.exec(f))) expect(termWert(m[1], Number(gut))).toBe(Number(m[2]))
          else if ((m = /Zähle (\d+) dazu\. Rechne mal (\d+)\. Zähle etwas weg/.exec(f))) expect(Number(gut)).toBe(Number(m[1]) * Number(m[2]))
          else if ((m = /Zähle (\d+) dazu\. Rechne mal 2\. Zähle (\d+) weg\. Halbiere\. Zähle deine Zahl weg\. Warum kommt immer (\d+)/.exec(f))) { expect(Number(m[3])).toBe(Number(m[1]) - Number(m[2]) / 2); expect(m[1], f).not.toBe(m[2]) }
          else if (t.nichtTeilbar) { expect(f).toContain(t.nichtTeilbar[0]); expect(termWert(t.nichtTeilbar[0], 1)! % 2).toBe(0); expect(termWert(t.nichtTeilbar[0], 2)! % 2).toBe(1) }
          else if (f.startsWith('Welcher Term')) for (const x of t.antworten!) expect([1, 2, 3, 4].every((n) => termWert(x, n)! % 2 === 0)).toBe(x === gut)
          else if ((m = /Zahlen: (.*)\. Zähle/.exec(f))) expect(termGleich(m[1].split(', ').join('+'), gut)).toBe(true)
          else throw new Error(`nicht geprüft: ${f}`)
        }
      }
    }
    expect(new Set(Array.from({ length: 36 }, (_, p) => kontrolleL5(niveau, `k${p}`, 1, p, 'klasse')[0].teile[0].frage)).size).toBe(36)
  })
})
