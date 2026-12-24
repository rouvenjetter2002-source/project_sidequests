import { describe, expect, it, vi } from 'vitest'
import { klassenKind } from './lernenL1'
import { buchstabenNiveau, kontrolleBuchstaben, seedsFuerPlatzBuchstaben, type TermAufgabe, type TermStation } from './lernenSek2L3'
import { fasseTipp, geordnet, istGeordnet, mauerTipp, stabTerm, ZIEL_FASSEN, type MauerBild } from './lernenSek2L3Fassen'
import { rechnungenStimmen } from './rechnungTest'
import { leseZweiBuchstaben } from './termEingabe'
import { wertVon } from './termRechner'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const KINDER = Array.from({ length: 300 }, (_, i) => `kind${i}`)
const stationen = (n: (typeof NIVEAUS)[number], kind: string): TermStation[] => buchstabenNiveau(n, kind)[2].stationen.map((s) => s.term!)
/** Unabhängig nachgerechnet mit dem Term-Rechner der Erklärungen */
const wert = (term: string, a: number, b: number) => wertVon(term.replace('ab', '(a⋅b)'), { a, b })
const PROBEN: [number, number][] = [[1, 2], [2, 1], [7, 3], [4, 11]]
const gleich = (x: string, y: string) => PROBEN.every(([a, b]) => wert(x, a, b) === wert(y, a, b))
const kurz = (t: string) => { const l = t.match(/[ab]|(?<![\d])\d+(?![\dab])/g) ?? []; return new Set(l.map((x) => (/\d/.test(x) ? '1' : x))).size === l.length }
const nrn = (t: string) => (t.match(/\d+/g) ?? []).map(Number)
const worte = (a: TermAufgabe): string[] => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...(a.art === 'wahl' ? [...a.antworten, ...a.tipps] : a.art === 'satz' ? [a.muster] : [])]
const VERBOTEN = /undefined|NaN|ß|\*|·|-\d|\boben\b|\blinks\b|\d{4}|\bmal\b|\bplus\b|\bminus\b|\d ⋅ [ab]\b|\b[01][ab]\b|\+−|−\+/

vi.setConfig({ testTimeout: 20000 })

describe('Terme zusammenfassen', () => {
  it('Rückmeldung passt zum Fehler', () => {
    const f = { richtig: '3a+2b', lang: '4a+b−a+b' }
    expect(fasseTipp(f, '3a+2b')).toBeNull()
    expect(fasseTipp(f, '2b+3a')).toBeNull()
    expect(fasseTipp(f, '5ab')!.text).toContain('verschiedene Zahlen')
    expect(fasseTipp(f, '5a+2b')!.text).toContain('steht ein Minus')
    expect(fasseTipp(f, '3a+b')!.text).toContain('Ein b ohne Zahl')
    expect(fasseTipp(f, '3a+b+b')!.kurz).toBe(true)
    expect(fasseTipp(f, '4a+b−a+b')!.kurz).toBe(true)
    expect(fasseTipp(f, '3x')!.text).toContain('mit a und b')
    expect(fasseTipp({ richtig: '3a−2b+1', lang: '4a−2b+2−a−1' }, '3a−2b+3')!.text).toContain('Zahlen ohne Buchstaben')
    expect(fasseTipp({ richtig: '3a+2b', lang: '3a+2b' }, '3a+2b+1')!.text).toContain('keine Zahl')
  })
  it('Stäbe ordnen', () => {
    expect(istGeordnet(['a', 'a', 'b'])).toBe(true)
    expect(istGeordnet(['b', 'b', 'a'])).toBe(true)
    expect(istGeordnet(['a', 'b', 'a'])).toBe(false)
  })
})

describe('2. Sek, Lektion 3, Schritt 3: Zusammenfassen', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen neu nachgerechnet, Sprache geprüft`, () => {
      for (const kind of KINDER) {
        const alle = stationen(niveau, kind)
        expect(alle).toHaveLength(4)
        expect(alle.filter((s) => s.aufgaben.some((a) => a.art === 'satz')).length).toBeGreaterThanOrEqual(niveau === 'schwer' ? 3 : 0)
        for (const st of alle) for (const a of st.aufgaben) {
          const b = a.bild, wo = `${kind} ${a.text}`
          for (const x of [st.rede, st.lob, ...worte(a)]) { expect(x, wo).not.toMatch(VERBOTEN); if (a.art !== 'seiten' && a.art !== 'satz' && !x.includes('behauptet')) rechnungenStimmen(x) }
          for (const x of [...a.hinweise, a.tipp]) expect(x).not.toContain('=')
          if (niveau === 'leicht') expect(JSON.stringify(st), wo).not.toMatch(/−/)
          if (b.art === 'staebe') { expect(b.staebe.length).toBeLessThanOrEqual(10); if (!b.weg && a.art !== 'satz') expect(gleich(b.term!, stabTerm(b.staebe))).toBe(true) }
          if (a.art === 'schieben' && b.art === 'staebe') { expect(istGeordnet(b.staebe)).toBe(false); expect(istGeordnet(geordnet(b.staebe))).toBe(true) }
          if (a.art === 'term' && 'lang' in a.frage) {
            const { lang, richtig } = a.frage
            expect(gleich(lang, richtig), `${lang} = ${richtig}`).toBe(true); expect(kurz(richtig), richtig).toBe(true); expect(lang).not.toBe(richtig)
            expect(richtig.startsWith('−')).toBe(false); expect(richtig.length).toBeLessThanOrEqual(14)
            expect(fasseTipp(a.frage, richtig)).toBeNull(); expect(fasseTipp(a.frage, lang)?.kurz, lang).toBe(true)
            for (const x of [a.text, ...a.hinweise, b.art === 'staebe' || b.art === 'felder' || b.art === 'zeilen' ? b.term : '']) expect((x ?? '').replace(/[.,:?]/g, '').split(' '), wo).not.toContain(richtig)
            if (b.art === 'staebe' && b.weg) { const rest = b.staebe.filter((_, i) => !b.weg!.includes(i)); expect(gleich(stabTerm(rest), richtig)).toBe(true); expect(b.weg.length).toBeGreaterThan(0) }
          }
          if (a.art === 'sortieren' && b.art === 'felder') {
            expect(gleich(a.karten.join('').replace(/^\+/, ''), b.term)).toBe(true)
            a.karten.forEach((k, i) => expect(b.felder[a.soll[i]]).toBe(k.includes('a') ? 'nur a' : k.includes('b') ? 'nur b' : 'nur Zahlen'))
            expect(new Set(a.soll).size).toBe(b.felder.length)
          }
          if (a.art === 'seiten' && b.art === 'zeilen') {
            const [x, y] = nrn(b.wert!)
            expect(b.wert).toBe(`a = ${x} und b = ${y}`)
            expect(a.richtig).toEqual([wert(a.seiten[0], x, y), wert(a.seiten[1], x, y)])
            expect(a.richtig[0]).not.toBe(a.richtig[1]); expect(Math.min(...a.richtig)).toBeGreaterThan(0)
          }
          if (a.art === 'mauer' && b.art === 'mauer') {
            const [u, m, [o]] = b.reihen
            expect([gleich(`${u[0]}+${u[1]}`.replace('+−', '−'), m[0]), gleich(`${u[1]}+${u[2]}`.replace('+−', '−'), m[1]), gleich(`${m[0]}+${m[1]}`.replace('+−', '−'), o)], b.reihen.join('|')).toEqual([true, true, true])
            for (const t of b.reihen.flat()) { expect(kurz(t), t).toBe(true); expect(t).not.toMatch(/^−/); expect(t.length).toBeLessThanOrEqual(12) }
            for (const [y, x] of b.fehlt) { expect(mauerTipp(b, [y, x], b.reihen[y][x])).toBeNull(); expect(mauerTipp(b, [y, x], '9a+9b+9')?.text).toBeTruthy() }
            expect(b.fehlt).toHaveLength(3)
          }
          if (a.art === 'wahl') { expect(new Set(a.antworten).size).toBe(4); a.tipps.forEach((t, k) => expect(!t).toBe(k === a.richtig)) }
        }
        if (niveau !== 'leicht') {
          const w = alle[3].aufgaben.at(-1)!, b = w.bild as MauerBild, z = (t: string) => leseZweiBuchstaben(t)!
          const neu = z(b.reihen[0][0]).a + 2 * (z(b.reihen[0][1]).a + 1) + z(b.reihen[0][2]).a
          expect(neu - z(b.reihen[2][0]).a).toBe(2)
          expect(w.art === 'wahl' && w.antworten[w.richtig]).toBe('Er wird um 2a grösser.')
        }
      }
    })
    it(`${niveau}: 30 Kinder haben überall andere Aufgaben`, () => {
      for (const klasse of ['2a', '2b', '2c']) {
        const kinder = Array.from({ length: 30 }, (_, p) => buchstabenNiveau(niveau, klassenKind(klasse), seedsFuerPlatzBuchstaben(niveau, klasse, p))[2].stationen)
        for (let i = 0; i < 4; i++) expect(new Set(kinder.map((s) => JSON.stringify(s[i]))).size, kinder[0][i].titel).toBe(30)
        for (const id of niveau === 'leicht' ? ['k5'] : ['k5', 'k6']) expect(new Set(Array.from({ length: 30 }, (_, p) => JSON.stringify(kontrolleBuchstaben(niveau, klassenKind(klasse), 1, p, klasse).find((k) => k.id === id)!.teile.map((t) => t.frage)))).size, id).toBe(30)
      }
    })
    it(`${niveau}: Lernkontrolle nachgerechnet`, () => {
      for (const kind of KINDER) {
        const l = kontrolleBuchstaben(niveau, kind).filter((x) => x.lernziel === ZIEL_FASSEN)
        expect(l.map((x) => x.id)).toEqual(niveau === 'leicht' ? ['k5'] : ['k5', 'k6'])
        for (const t of l.flatMap((x) => x.teile!)) {
          const richtig = String(t.richtig)
          expect(t.hinweise).toHaveLength(3)
          for (const x of [t.frage, ...t.hinweise!, ...(t.fehler ?? []).map((f) => f.text)]) expect(x).not.toMatch(VERBOTEN)
          for (const x of t.hinweise!) expect(x.split(/[ .]/), x).not.toContain(richtig)
          expect(new Set([richtig, ...t.fehler!.map((f) => f.antwort)]).size).toBe(t.fehler!.length + 1)
          expect(t.fehler!.length).toBeGreaterThan(0)
          if (t.art === 'term') { expect(gleich(t.frage.replace('Fasse zusammen: ', ''), richtig), t.frage).toBe(true); expect(kurz(richtig)).toBe(true) }
          else { const m = t.frage.match(/a = (\d+) und b = (\d+)\. Wie viel ergibt (\S+)\?/)!; expect(Number(richtig)).toBe(wert(m[3], Number(m[1]), Number(m[2]))) }
        }
      }
    })
  }
})
