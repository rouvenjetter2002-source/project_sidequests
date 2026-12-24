import { describe, expect, it, vi } from 'vitest'
import { klassenKind } from './lernenL1'
import { figurTipp, flaechenNiveau, kontrolleFlaechen, seedsFuerPlatzFlaechen, type FigurAufgabe } from './lernenSek2L4'
import { gezeichnet, ZIEL_SCHRAEG, type SchraegBild } from './lernenSek2L4Schraeg'
import { rechnungenStimmen } from './rechnungTest'
import { wertVon } from './termRechner'

const NIVEAUS = ['mittel', 'schwer'] as const
const KINDER = Array.from({ length: 300 }, (_, i) => `kind${i}`)
/** Unabhängig nachgerechnet: Fläche aus den Eckpunkten der gezeichneten Figur, der Buchstabe ist v lang */
function ausEcken(f: SchraegBild, v: number): number {
  const G = gezeichnet({ ...f, n: v }, f.g), T = f.form === 'para' ? G : gezeichnet({ ...f, n: v }, f.p), e = [[0, 0], [G, 0], [f.s + T, f.h], [f.s, f.h]]
  return Math.round(e.reduce((s, [x, y], i) => { const [a, b] = e[(i + 1) % 4]; return s + x * b - a * y }, 0) * 500) / 1000
}
const wert = (term: string, L: string, n: number) => wertVon(term.replaceAll(L, 'a'), { a: n, b: 0 })
const VERBOTEN = /undefined|NaN|ß|\*|·|-\d|\boben\b|\blinks\b|\brechts\b|\d{4}|\bmal\b|\bplus\b|\bminus\b|\b[01][nax]\b|\+−|−\+|[nax] ⋅|⋅ [nax]\b|\d\.\d/
const worte = (a: FigurAufgabe): string[] => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...(a.bild.art === 'angaben' ? a.bild.zeilen : []), ...(a.art === 'satz' ? [a.muster] : a.art === 'term' ? a.fallen.map((x) => x[1]) : a.art === 'hoehe' ? a.tipps : a.art === 'klappen' ? [...a.antworten, ...a.tipps] : [])]
const zahlen = (t: string) => (t.match(/\d*[nax](?:\+\d+)?|\d+/g) ?? [])
vi.setConfig({ testTimeout: 20000 })

describe('2. Sek, Lektion 4, Schritt 4: Dreieck, Parallelogramm, Trapez', () => {
  it('leicht hat diesen Schritt nicht', () => { expect(flaechenNiveau('leicht', 'k')).toHaveLength(3); expect(kontrolleFlaechen('leicht', 'k')).toHaveLength(3) })
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen aus den Eckpunkten nachgerechnet, Sprache geprüft`, () => {
      for (const kind of KINDER) {
        const alle = flaechenNiveau(niveau, kind)[3].stationen.map((s) => s.figur!)
        expect(alle).toHaveLength(4)
        expect(alle.filter((s) => s.aufgaben.some((a) => a.art === 'satz')).length).toBe(niveau === 'schwer' ? 4 : 0)
        for (const st of alle) for (const a of st.aufgaben) {
          const b = a.bild, g = a.geloest, wo = `${kind} ${niveau} ${a.text}`
          for (const x of [st.rede, st.lob, ...worte(a)]) { expect(x, wo).not.toMatch(VERBOTEN); rechnungenStimmen(x) }
          for (const x of [...a.hinweise, a.tipp]) expect(x).not.toContain('=')
          for (const f of [b, g].flatMap((x) => (x?.art === 'schraeg' ? [x] : x?.art === 'mehrere' ? x.figuren : []))) {
            /* Die angeschriebene schräge Seite passt genau zur Zeichnung, das Stück hat Platz */
            if (f.c) { expect(f.c).toBeGreaterThan(f.h); expect(f.s ** 2 + f.h ** 2, wo).toBeCloseTo(f.c ** 2) }
            if (f.schnitt) expect(f.s).toBeLessThan(gezeichnet(f, f.g))
            if (f.p) expect(gezeichnet(f, f.p)).toBeGreaterThan(1)
          }
          if (a.art === 'term') {
            const f = g?.art === 'mehrere' ? g.figuren[g.hell![0]] : (g as SchraegBild), ganz = /ganze Parallelogramm/.test(a.text) ? 2 : 1
            for (const n of [9, 13]) expect(wert(a.richtig, f.L, n), `${wo} ${a.richtig}`).toBe(ganz * ausEcken(f, n))
            if (g?.art === 'mehrere') expect(ausEcken(g.figuren[g.hell![1]], 11)).toBe(ausEcken(f, 11))
            if (b.art === 'angaben') expect(zahlen(b.zeilen.join(' ').replace(/\b(?:ist|sind|Die|Trapez|Parallelogramm|parallelen|Seiten?|schräge|Grundseite|Höhe|und)\b/g, '')).sort()).toEqual([f.p && f.L, `${f.g.a > 1 ? f.g.a : ''}${f.L}+${f.g.z}`, f.c, f.h].filter(Boolean).map(String).sort())
            expect(figurTipp(a.richtig, a.richtig, a.fallen, a.tipp), wo).toBeNull()
            expect(a.fallen.length, wo).toBeGreaterThanOrEqual(3)
            for (const [x] of a.fallen) expect(figurTipp(x, a.richtig, a.fallen, a.tipp)!.kurz, `${wo} ${x}`).toBeUndefined()
            for (const x of [a.text, a.tipp, a.rede ?? '', ...a.hinweise, ...a.fallen.map((y) => y[1])]) expect(x.replace(/[.,:?]/g, '').split(' '), wo).not.toContain(a.richtig)
          }
          if (a.art === 'klappen') {
            expect(new Set(a.antworten).size, wo).toBe(4)
            a.tipps.forEach((t, i) => expect(t === '', wo).toBe(i === a.richtig))
            const f = b as SchraegBild; if (f.form === 'trapez') expect(wert(a.antworten[a.richtig], f.L, 9)).toBe(gezeichnet({ ...f, n: 9 }, f.g) + 9)
          }
          if (a.art === 'hoehe') { expect((b as SchraegBild).c).toBeTruthy(); a.tipps.forEach((t, i) => expect(t === '').toBe(i === a.richtig)) }
          if (a.art === 'zwei') {
            /* Genau ein Paar ist gleich gross, egal wie lang der Buchstabe ist */
            const l = b.art === 'mehrere' ? b.figuren : []; expect(l).toHaveLength(4)
            const paare = (n: number) => l.flatMap((x, i) => l.slice(i + 1).flatMap((y, k) => (ausEcken(x, n) === ausEcken(y, n) ? [[i, i + 1 + k]] : [])))
            expect(paare(9.7), wo).toEqual([a.richtig]); expect(paare(23.3)).toEqual([a.richtig])
            expect(new Set(l.map((f) => JSON.stringify([f.form, f.g, f.p, f.h]))).size).toBe(4)
          }
        }
      }
    })
    it(`${niveau}: Lernkontrolle neu gerechnet, drei Hinweise ohne Lösung`, () => {
      for (const kind of KINDER) {
        const l = kontrolleFlaechen(niveau, kind)
        expect(l.map((k) => k.id)).toEqual(['k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'k8'])
        for (const t of l.filter((k) => k.lernziel === ZIEL_SCHRAEG).flatMap((k) => k.teile)) {
          expect(t.hinweise).toHaveLength(3); expect(t.fehler!.length, t.frage).toBeGreaterThanOrEqual(2)
          for (const x of [t.frage, ...t.hinweise!, ...t.fehler!.map((f) => f.text)]) expect(x).not.toMatch(VERBOTEN)
          for (const x of t.hinweise!) { expect(x).not.toContain('='); expect(x.replace(/[.,:]/g, '').split(' '), t.frage).not.toContain(t.richtig) }
          for (const f of t.fehler!) expect(f.antwort).not.toBe(t.richtig)
          const L = t.frage.match(/(?:\b|\d)([nax])\b/)![1], n = Number(t.frage.match(/[nax] = (\d+)/)?.[1]) || 11, h = Number(t.frage.match(/Höhe (\d+)/)![1])
          const s = t.frage.match(/Trapez/) ? t.frage.match(/Seiten (\S+) und (\S+)/)!.slice(1, 3) : [t.frage.match(/Grundseite ([^ ,]+)/)![1]]
          const flaeche = (v: number) => (s.reduce((z, x) => z + wert(x, L, v)!, 0) * h) / (/Parallelogramm/.test(t.frage) ? 1 : 2)
          if (/Wie lang/.test(t.frage)) expect(flaeche(Number(t.richtig)), t.frage).toBe(Number(t.frage.match(/Fläche ist (\d+)/)![1]))
          else if (/ = \d/.test(t.frage)) expect(Number(t.richtig), t.frage).toBe(flaeche(n))
          else for (const v of [9, 13]) expect(wert(t.richtig, L, v), t.frage).toBe(flaeche(v))
        }
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['2a', '2b', '2c']) {
        const kinder = Array.from({ length: 30 }, (_, p) => flaechenNiveau(niveau, klassenKind(klasse), seedsFuerPlatzFlaechen(niveau, klasse, p))[3].stationen)
        for (let i = 0; i < 4; i++) expect(new Set(kinder.map((s) => JSON.stringify(s[i]))).size, kinder[0][i].titel).toBe(30)
        for (const id of ['k7', 'k8']) expect(new Set(Array.from({ length: 30 }, (_, p) => JSON.stringify(kontrolleFlaechen(niveau, klassenKind(klasse), 1, p, klasse).find((k) => k.id === id)!.teile.map((t) => t.frage)))).size, id).toBe(30)
      }
    })
  }
})
