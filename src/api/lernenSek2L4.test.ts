import { describe, expect, it, vi } from 'vitest'
import { klassenKind } from './lernenL1'
import { anbau, eckeWeg, figurTipp, flaechenNiveau, kerbe, kontrolleFlaechen, rechteck, seedsFuerPlatzFlaechen, umfangTerm, zaunBei, zweiEcken, ZIEH_MAX, ZIEL_UMFANG, type FigurAufgabe, type FigurBild } from './lernenSek2L4'
import { rechnungenStimmen } from './rechnungTest'
import { wertVon } from './termRechner'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const KINDER = Array.from({ length: 300 }, (_, i) => `kind${i}`)
/** Unabhängig nachgemessen: Die Ecken bekommen eine echte Länge, dann wird der Rand abgelaufen */
const messen = (b: FigurBild, n: number) => b.ecken.reduce((s, p, i) => { const q = b.ecken[(i + 1) % b.ecken.length]; return s + Math.abs(p[0] * n + p[1] - q[0] * n - q[1]) + Math.abs(p[2] - q[2]) }, 0)
const wert = (term: string, L: string, n: number) => wertVon(term.replaceAll(L, 'a'), { a: n, b: 0 })
const VERBOTEN = /undefined|NaN|ß|\*|·|-\d|\boben\b|\blinks\b|\d{4}|\bmal\b|\bplus\b|\bminus\b|\b[01][nax]\b|\+−|−\+/
const worte = (a: FigurAufgabe): string[] => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...(a.art === 'klappen' ? [...a.antworten, ...a.tipps] : a.art === 'satz' ? [a.muster] : a.art === 'term' ? a.fallen.map((x) => x[1]) : a.art === 'zahl' ? [a.vor, a.nach, ...Object.values(a.fallen)] : [])]
vi.setConfig({ testTimeout: 20000 })

describe('Umfang von Figuren', () => {
  it('Terme wie in der Beschreibung', () => {
    expect(umfangTerm(rechteck('n', 2).ecken, 'n')).toBe('2n+4')
    expect(umfangTerm(anbau('n', 2, 2, 2).ecken, 'n')).toBe('2n+8')
    expect(umfangTerm(anbau('n', 5, 2, 3).ecken, 'n')).toBe('2n+14')
    expect(umfangTerm(eckeWeg('x', 3, 1, 1).ecken, 'x')).toBe('2x+6')
    expect(umfangTerm(zweiEcken('a', 6, 2, 3).ecken, 'a')).toBe('2a+12')
    expect(umfangTerm(kerbe('n', 5, 2, 3).ecken, 'n')).toBe('2n+16')
  })
  it('Rückmeldung passt zum Fehler', () => {
    const l: [string, string][] = [['n+2', 'halb']]
    expect(figurTipp('2n+4', '2n+4', l, 't')).toBeNull(); expect(figurTipp('4 + 2n', '2n+4', l, 't')).toBeNull()
    expect(figurTipp('n+2+n+2', '2n+4', l, 't')!.kurz).toBe(true); expect(figurTipp('2(n+2)', '2n+4', l, 't')!.kurz).toBe(true)
    expect(figurTipp('2+n', '2n+4', l, 't')!.text).toBe('halb'); expect(figurTipp('2x+4', '2n+4', l, 't')!.text).toContain('heisst hier n')
    expect(figurTipp('3n+4', '2n+4', l, (flaechenNiveau('leicht', 'k')[0].stationen[0].figur!.aufgaben[1]).tipp)!.text).toContain('Wie oft'); expect(figurTipp('2n+5', '2n+4', l, 't')!.text).toBe('t')
    expect(figurTipp('n', 'n−2', [], 't')).toEqual({ text: 't' }); expect(figurTipp('x-2', 'x−2', [], 't')).toBeNull()
  })
})

describe('2. Sek, Lektion 4, Schritt 1: Umfang', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen neu nachgerechnet, Sprache geprüft`, () => {
      for (const kind of KINDER) {
        const alle = flaechenNiveau(niveau, kind)[0].stationen.map((s) => s.figur!)
        expect(alle).toHaveLength(4)
        expect(alle.filter((s) => s.aufgaben.some((a) => a.art === 'satz')).length).toBe(niveau === 'schwer' ? 3 : 0)
        for (const st of alle) for (const a of st.aufgaben) {
          const b = a.bild, g = a.geloest, wo = `${kind} ${niveau} ${a.text}`
          for (const x of [st.rede, st.lob, ...worte(a)]) { expect(x, wo).not.toMatch(VERBOTEN); if (a.art !== 'satz') rechnungenStimmen(x) }
          for (const x of [...a.hinweise, a.tipp]) expect(x).not.toContain('=')
          for (const f of [b, g]) if (f?.art === 'figur') {
            /* Jede Seite ist gezeichnet länger als 0, auch mit der kleinsten Länge */
            for (let i = 0; i < f.ecken.length; i++) { const p = f.ecken[i], q = f.ecken[(i + 1) % f.ecken.length], dx = (q[0] - p[0]) * f.n + q[1] - p[1], dy = q[2] - p[2]; expect((dx === 0) !== (dy === 0), wo).toBe(true) }
            const t = f.term?.match(/^Umfang: (.+)$/)?.[1]; if (t) for (const n of [9, 13]) expect(wert(t, f.L, n), wo).toBe(messen(f, n))
          }
          if (a.art === 'term') {
            const ganz = g as FigurBild, i = ganz.term ? -1 : ganz.hell![0], L = ganz.L
            for (const n of [9, 13]) {
              const p = ganz.ecken[Math.max(i, 0)], q = ganz.ecken[(i + 1) % ganz.ecken.length]
              expect(wert(a.richtig, L, n), `${wo} ${a.richtig}`).toBe(i < 0 ? messen(ganz, n) : Math.abs(p[0] * n + p[1] - q[0] * n - q[1]) + Math.abs(p[2] - q[2]))
            }
            expect(figurTipp(a.richtig, a.richtig, a.fallen, a.tipp)).toBeNull()
            expect(a.fallen.length).toBeGreaterThanOrEqual(2)
            for (const [x] of a.fallen) expect(figurTipp(x, a.richtig, a.fallen, a.tipp)!.kurz, `${wo} ${x}`).toBeUndefined()
            for (const x of [a.text, a.tipp, ...a.hinweise, ...a.fallen.map((y) => y[1]), ...(b.art === 'angaben' ? b.zeilen : [])]) expect(x.replace(/[.,:?]/g, '').split(' '), wo).not.toContain(a.richtig)
          }
          if (a.art === 'zahl') {
            expect(a.richtig).toBeGreaterThan(0); expect(a.fallen[a.richtig]).toBeUndefined()
            const f = g as FigurBild, z = Number(a.text.match(/ist (\d+) Meter lang/)?.[1])
            if (z) expect(messen(f, a.richtig), wo).toBe(z)
            else if (/Jetzt ist n = (\d+)/.test(a.text)) expect(messen(f, Number(a.text.match(/n = (\d+)/)![1]))).toBe(a.richtig)
            else { const i = f.hell![0]; expect(Math.abs(f.ecken[i][2] - f.ecken[i + 1][2])).toBe(a.richtig) }
          }
          if (a.art === 'ziehen') { expect(messen(b as FigurBild, a.richtig)).toBe(a.zaun); expect(zaunBei(b as FigurBild, a.richtig)).toBe(a.zaun); expect(a.richtig).toBeLessThanOrEqual(ZIEH_MAX); expect(a.richtig).not.toBe(6) }
          if (a.art === 'klappen') {
            const f = b as FigurBild, vorher = messen({ ...f, ecken: f.ganz! }, 9), d = messen(f, 9) - vorher
            expect(new Set(a.antworten).size).toBe(4); a.tipps.forEach((t, k) => expect(!t).toBe(k === a.richtig))
            expect(a.antworten[a.richtig]).toBe(d === 0 ? 'Er bleibt gleich.' : `Er wird um ${d} Meter länger.`)
          }
        }
      }
    })
    it(`${niveau}: Lernkontrolle neu gerechnet, drei Hinweise ohne Lösung`, () => {
      for (const kind of KINDER) {
        const l = kontrolleFlaechen(niveau, kind).filter((k) => k.lernziel === ZIEL_UMFANG)
        expect(l.map((k) => k.id)).toEqual(niveau === 'leicht' ? ['k1'] : ['k1', 'k2'])
        for (const t of l.flatMap((k) => k.teile)) {
          expect(t.hinweise).toHaveLength(3); expect(t.fehler!.length, t.frage).toBeGreaterThanOrEqual(2)
          for (const x of [t.frage, ...t.hinweise!, ...t.fehler!.map((f) => f.text)]) expect(x).not.toMatch(VERBOTEN)
          for (const x of t.hinweise!) expect(x.replace(/\.$/, '').split(' '), t.frage).not.toContain(t.richtig)
          for (const f of t.fehler!) expect(f.antwort).not.toBe(t.richtig)
          const z = (t.frage.match(/\d+/g) ?? []).map(Number), L = t.richtig.match(/[a-z]/)?.[0]
          if (/^Ein Rechteck ist . lang und \d+ breit\. Wie heisst/.test(t.frage)) expect(t.richtig).toBe(`2${L}+${2 * z[0]}`)
          else if (t.frage.includes('In einer Ecke') || t.frage.includes('In zwei Ecken')) expect(t.richtig).toBe(`2${L}+${2 * z[0]}`)
          else if (t.frage.includes('Mitten')) expect(t.richtig).toBe(`2${L}+${2 * z[0] + 2 * z[2]}`)
          else if (t.frage.includes('ein Quadrat mit der Seite')) expect(t.richtig).toBe(`2${L}+${4 * z[0]}`)
          else if (t.frage.includes('vom ersten')) expect(t.richtig).toBe(`2${L}+${2 * z[0] + 2 * z[1]}`)
          else if (t.frage.startsWith('Der Umfang von')) expect(Number(t.richtig)).toBe(z[0] * z[2] + z[1])
          else if (t.frage.includes('zweites Rechteck')) expect(2 * Number(t.richtig) + 2 * z[0] + 2 * z[1]).toBe(z[3])
          else expect(2 * Number(t.richtig) + 2 * z[0], t.frage).toBe(z[1])
        }
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['2a', '2b', '2c']) {
        const kinder = Array.from({ length: 30 }, (_, p) => flaechenNiveau(niveau, klassenKind(klasse), seedsFuerPlatzFlaechen(niveau, klasse, p))[0].stationen)
        for (let i = 0; i < 4; i++) expect(new Set(kinder.map((s) => JSON.stringify(s[i]))).size, kinder[0][i].titel).toBe(30)
        for (const id of niveau === 'leicht' ? ['k1'] : ['k1', 'k2']) expect(new Set(Array.from({ length: 30 }, (_, p) => JSON.stringify(kontrolleFlaechen(niveau, klassenKind(klasse), 1, p, klasse).find((k) => k.id === id)!.teile.map((t) => t.frage)))).size, id).toBe(30)
      }
    })
  }
})
