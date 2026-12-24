import { describe, expect, it, vi } from 'vitest'
import { klassenKind } from './lernenL1'
import { figurTipp, flaechenNiveau, kontrolleFlaechen, seedsFuerPlatzFlaechen, type Ecke, type FigurAufgabe, type FigurBild } from './lernenSek2L4'
import { bauFigur, bauLoesung, bauStellen, bauTerm, bauTipp, BAU_MAX, schonGebaut, ZIEL_FLAECHE, type Bau } from './lernenSek2L4Flaeche'
import { rechnungenStimmen } from './rechnungTest'
import { wertVon } from './termRechner'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const KINDER = Array.from({ length: 300 }, (_, i) => `kind${i}`)
/** Unabhängig nachgemessen: Fläche eines Vielecks aus seinen Ecken (Gausssche Formel) */
const flaeche = (e: Ecke[], n: number) => Math.abs(e.reduce((s, p, i) => { const q = e[(i + 1) % e.length]; return s + (p[0] * n + p[1]) * q[2] - (q[0] * n + q[1]) * p[2] }, 0)) / 2
const wert = (term: string, L: string, n: number) => wertVon(term.replaceAll(L, 'a'), { a: n, b: 0 })
const VERBOTEN = /undefined|NaN|ß|\*|·|-\d|\boben\b|\blinks\b|\d{4}|\bmal\b|\bplus\b|\bminus\b|\b[01][nax]\b|\+−|−\+|[nax] ⋅|⋅ [nax]\b/
const worte = (a: FigurAufgabe): string[] => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...(a.bild.art === 'angaben' ? a.bild.zeilen : []), ...(a.art === 'satz' ? [a.muster] : a.art === 'term' ? a.fallen.map((x) => x[1]) : a.art === 'zahl' ? [a.vor, a.nach, ...Object.values(a.fallen)] : [])]
const rechtwinklig4 = (e: Ecke[]) => e.length === 4
vi.setConfig({ testTimeout: 20000 })

describe('2. Sek, Lektion 4, Schritt 2: Zusammengesetzte Flächen', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen neu nachgerechnet, Sprache geprüft`, () => {
      for (const kind of KINDER) {
        const alle = flaechenNiveau(niveau, kind)[1].stationen.map((s) => s.figur!)
        expect(alle).toHaveLength(4)
        expect(alle.filter((s) => s.aufgaben.some((a) => a.art === 'satz')).length).toBe(niveau === 'schwer' ? 3 : 0)
        for (const st of alle) for (const a of st.aufgaben) {
          const b = a.bild, g = a.geloest, wo = `${kind} ${niveau} ${a.text}`
          for (const x of [st.rede, st.lob, ...worte(a)]) { expect(x, wo).not.toMatch(VERBOTEN); if (a.art !== 'satz') rechnungenStimmen(x) }
          for (const x of [...a.hinweise, a.tipp]) expect(x).not.toContain('=')
          for (const f of [b, g, ...(b.art === 'paare' ? b.figuren : [])]) if (f?.art === 'figur') {
            for (let i = 0; i < f.ecken.length; i++) { const p = f.ecken[i], q = f.ecken[(i + 1) % f.ecken.length], dx = (q[0] - p[0]) * f.n + q[1] - p[1], dy = q[2] - p[2]; expect((dx === 0) !== (dy === 0), wo).toBe(true) }
            const t = f.term?.match(/^Fläche: (\d*[nax].*)$/)?.[1]; if (t) for (const n of [9, 13]) expect(wert(t, f.L, n), wo).toBe(flaeche(f.ecken, n))
            for (const t2 of [f.beet, f.drittes, f.fehlt]) if (t2) expect(rechtwinklig4(t2)).toBe(true)
          }
          if (a.art === 'term') {
            const f = g as FigurBild, L = f.L, teile = [undefined, f.beet, f.drittes], teil = a.text.match(/Teil ([AB])\b(?!.*zusammen)/)?.[1]
            for (const n of [9, 13]) {
              const ganz = flaeche(f.ecken, n), A = ganz - (f.beet ? flaeche(f.beet, n) : 0) - (f.drittes ? flaeche(f.drittes, n) : 0)
              const soll = /ganze Rechteck mit/.test(a.text) ? ganz + flaeche(f.fehlt!, n) : /ganze Fläche|zusammen/.test(a.text) || !teil ? ganz : teil === 'A' ? A : flaeche(teile[1]!, n)
              expect(wert(a.richtig, L, n), `${wo} ${a.richtig}`).toBe(soll)
            }
            expect(figurTipp(a.richtig, a.richtig, a.fallen, a.tipp), wo).toBeNull()
            expect(a.fallen.length, wo).toBeGreaterThanOrEqual(2)
            for (const [x] of a.fallen) expect(figurTipp(x, a.richtig, a.fallen, a.tipp)!.kurz, `${wo} ${x}`).toBeUndefined()
            for (const x of [a.text, a.tipp, ...a.hinweise, ...a.fallen.map((y) => y[1])]) expect(x.replace(/[.,:?]/g, '').split(' '), wo).not.toContain(a.richtig)
          }
          if (a.art === 'zahl') {
            const f = g as FigurBild, n = Number(a.text.match(/= (\d+)\?/)?.[1])
            expect(a.richtig, wo).toBe(n ? flaeche(f.ecken, n) : flaeche(f.beet!, 9)); expect(a.fallen[a.richtig]).toBeUndefined()
            expect(Object.keys(a.fallen).length, wo).toBeGreaterThanOrEqual(2)
          }
          if (a.art === 'schnitt') {
            /* Die Teile der Lösung ergeben zusammen die ganze Figur */
            const f = g as FigurBild, l = (b as FigurBild).linien!
            expect((b as FigurBild).beet ?? (b as FigurBild).innen).toBeUndefined()
            for (const x of a.gut) { expect(x).toHaveLength(a.anzahl); for (const i of x) expect(l[i]).toBeDefined() }
            expect(l.length).toBeGreaterThan(a.anzahl); expect([f.innen, f.innen2].filter(Boolean)).toHaveLength(a.anzahl)
          }
          if (a.art === 'paare') {
            const figuren = (b as { figuren: FigurBild[] }).figuren
            expect(new Set(a.karten).size, wo).toBe(4); expect(new Set(a.richtig).size).toBe(3)
            figuren.forEach((f, i) => a.karten.forEach((k, j) => { const passt = [9, 13].every((n) => wert(k, f.L, n) === flaeche(f.ecken, n)); expect(passt, `${wo} ${k}`).toBe(a.richtig[i] === j) }))
          }
          if (a.art === 'bauen') {
            const eins = bauLoesung(a.h, a.c, []), zwei = bauLoesung(a.h, a.c, [eins])
            for (const x of st.aufgaben.some((y) => y.art === 'bauen' && y.andere && y.c === a.c && y.h === a.h) ? [eins, zwei] : [eins]) {
              expect(x, wo).toBeDefined(); expect(bauStellen(x, {})).toEqual(x); expect(bauTipp(x, a.h, a.c, a.L)).toBeNull()
              for (const n of [9, 13]) expect(flaeche(bauFigur(x, a.L).ecken, n)).toBe(a.h * n + a.c)
            }
            if (!a.wahl) expect(a.c).toBeGreaterThan(0)
          }
        }
      }
    })
    it(`${niveau}: Lernkontrolle neu gerechnet, drei Hinweise ohne Lösung`, () => {
      for (const kind of KINDER) {
        const l = kontrolleFlaechen(niveau, kind)
        expect(l.map((k) => k.id).slice(0, niveau === 'leicht' ? 2 : 4)).toEqual(niveau === 'leicht' ? ['k1', 'k2'] : ['k1', 'k2', 'k3', 'k4'])
        for (const t of l.filter((k) => k.lernziel === ZIEL_FLAECHE).flatMap((k) => k.teile)) {
          expect(t.hinweise).toHaveLength(3); expect(t.fehler!.length, t.frage).toBeGreaterThanOrEqual(2)
          for (const x of [t.frage, ...t.hinweise!, ...t.fehler!.map((f) => f.text)]) expect(x).not.toMatch(VERBOTEN)
          for (const x of t.hinweise!) { expect(x).not.toContain('='); expect(x.replace(/\.$/, '').split(' '), t.frage).not.toContain(t.richtig) }
          for (const f of t.fehler!) expect(f.antwort).not.toBe(t.richtig)
          const z = (t.frage.replace(/\b[nax] = /, '').match(/\d+/g) ?? []).map(Number), n = Number(t.frage.match(/[nax] = (\d+)/)?.[1]), v = /fehlt/.test(t.frage) ? -1 : 1
          const c = /zwei Ecken/.test(t.frage) ? z[1] ** 2 + z[2] ** 2 : /Quadrat/.test(t.frage) ? z[1] ** 2 : /zwei Rechtecken|kleines Rechteck/.test(t.frage) ? z[1] * z[2] : z[1]
          if (t.frage.includes('Die ganze Fläche ist')) expect(z[0] * Number(t.richtig) + z[1] ** 2).toBe(z[2])
          else if (n) expect(Number(t.richtig), t.frage).toBe(z[0] * n + v * c)
          else expect(t.richtig, t.frage).toMatch(new RegExp(`^${z[0]}[nax]${v < 0 ? '−' : '\\+'}${c}$`))
        }
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['2a', '2b', '2c']) {
        const kinder = Array.from({ length: 30 }, (_, p) => flaechenNiveau(niveau, klassenKind(klasse), seedsFuerPlatzFlaechen(niveau, klasse, p))[1].stationen)
        for (let i = 0; i < 4; i++) expect(new Set(kinder.map((s) => JSON.stringify(s[i]))).size, kinder[0][i].titel).toBe(30)
        for (const id of niveau === 'leicht' ? ['k2'] : ['k3', 'k4']) expect(new Set(Array.from({ length: 30 }, (_, p) => JSON.stringify(kontrolleFlaechen(niveau, klassenKind(klasse), 1, p, klasse).find((k) => k.id === id)!.teile.map((t) => t.frage)))).size, id).toBe(30)
      }
    })
  }
  it('Figur bauen: Alles bleibt in der Figur, und die Rückmeldung passt', () => {
    for (let h = 2; h <= BAU_MAX; h++) for (let p = 1; p <= BAU_MAX; p++) for (let q = 1; q <= BAU_MAX; q++) for (const weg of [false, true]) {
      const b: Bau = bauStellen({ h, p, q, weg }, {}); expect(b.q).toBeLessThanOrEqual(weg ? h - 1 : h)
      for (const n of [9, 13]) expect(wert(bauTerm(b, 'n'), 'n', n)).toBe(flaeche(bauFigur(b, 'n').ecken, n))
    }
    expect(bauTipp({ h: 3, p: 2, q: 2, weg: false }, 3, 6, 'n')).toContain('Zahl ohne n'); expect(bauTipp({ h: 2, p: 2, q: 2, weg: false }, 3, 4, 'n')).toContain('Vor n'); expect(bauTipp({ h: 3, p: 2, q: 2, weg: false }, 3, -4, 'n')).toContain('oder fehlt es')
    expect(schonGebaut({ h: 3, p: 2, q: 3, weg: false }, [{ h: 3, p: 3, q: 2, weg: false }])).toBe(true); expect(schonGebaut({ h: 3, p: 6, q: 1, weg: false }, [{ h: 3, p: 3, q: 2, weg: false }])).toBe(false)
  })
})
