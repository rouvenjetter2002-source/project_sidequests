import { describe, expect, it, vi } from 'vitest'
import { klassenKind } from './lernenL1'
import { bruchText, bruchWert, bruecheNiveau, kontrolleBrueche, REGLER, schneidTipp, seedsFuerPlatzBrueche, stellTipp, wegeTipp, wegeWerte, ZIEL_EINSETZEN, type BruchAufgabe } from './lernenSek3L2'
import { rechnungenStimmen } from './rechnungTest'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const KINDER = Array.from({ length: 300 }, (_, i) => `kind${i}`)
/** Rechnet einen Term für n aus, unabhängig vom Bau der Aufgaben */
const wert = (term: string, n: number): number => {
  const t = term.replace(/−/g, '-').replace(/⋅/g, '*').replace(/:/g, '/').replace(/(\d)n/g, '$1*n').replace(/n/g, `${n}`).replace(/\s/g, '')
  if (!/^[\d+\-*/()]+$/.test(t)) return NaN
  return Function(`return ${t}`)() as number
}
const VERBOTEN = /undefined|NaN|ß|\*|·|-\d|\boben\b|\bunten\b|\blinks\b|\brechts\b|\d{4}|\bmal\b|\bplus\b|\bminus\b|\b[01]n\b|\d\.\d|\d ⋅ n Kinder/
const worte = (a: BruchAufgabe): string[] => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...(a.art === 'satz' ? [a.muster] : a.art === 'zahl' ? [a.vor, a.nach, ...Object.values(a.fallen)] : a.art === 'felder' ? a.karten.flatMap((k) => [k.text, k.tipp]) : a.art === 'werte' ? a.karten.flatMap((k) => Object.values(k.fallen)) : a.art === 'wahl' ? a.antworten.flatMap((x) => [x.text, x.tipp]) : [])]
vi.setConfig({ testTimeout: 20000 })

describe('3. Sek, Lektion 2, Schritt 1: Zahlen einsetzen', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen neu gerechnet, Sprache geprüft`, () => {
      for (const kind of KINDER) {
        const alle = bruecheNiveau(niveau, kind)[0].stationen.map((s) => s.bruch!)
        expect(alle).toHaveLength(4)
        expect(alle.filter((s) => s.aufgaben.some((a) => a.art === 'satz')).length).toBe(niveau === 'schwer' ? 4 : 0)
        for (const st of alle) for (const a of st.aufgaben) {
          const wo = `${kind} ${niveau} ${a.text}`
          for (const x of [st.rede, st.lob, ...worte(a)]) { expect(x, wo).not.toMatch(VERBOTEN); if (a.art !== 'satz') rechnungenStimmen(x) }
          for (const x of [...a.hinweise, a.tipp]) expect(x, wo).not.toContain('=')
          if (niveau === 'leicht') expect(worte(a).join(' '), wo).not.toContain('(n+')
          if (a.art === 'schneiden') {
            const m = a.text.match(/n = (\d+) ein.*färbe (\S+)\. Wie/)!, w = wert(m[2], Number(m[1])), f = a.t.z ? 1 : a.t.a
            expect(Number.isInteger(w), wo).toBe(true); expect(f).toBeLessThanOrEqual(a.t.d); expect(a.n + a.t.z).toBeLessThanOrEqual(REGLER); expect(a.start).not.toBe(a.n); expect(a.start + a.t.z).toBeLessThanOrEqual(REGLER)
            expect(schneidTipp(a, a.n, a.t.d, f, w), wo).toBeNull()
            expect(schneidTipp(a, a.start, a.t.d, f, w)).toContain('Länge'); expect(schneidTipp(a, a.n, a.t.d + 1, f, w)).toContain('Nenner'); expect(schneidTipp(a, a.n, a.t.d, f + 1, w)).not.toBeNull(); expect(schneidTipp(a, a.n, a.t.d, f, w + 1)).not.toBeNull()
          }
          if (a.art === 'wege') { const w = wegeWerte(a.t, a.n); expect(w.every(Number.isInteger), wo).toBe(true); expect(w[1]).toBe(wert(bruchText(a.t), a.n)); expect(w[3]).toBe(w[1]); expect(wegeTipp(a.t, a.n, w)).toBeNull(); w.forEach((_, i) => expect(wegeTipp(a.t, a.n, w.map((x, k) => (k === i ? x + 1 : x)))).not.toBeNull()) }
          if (a.art === 'wahl') { expect(a.antworten[a.richtig].tipp).toBe(''); expect(a.antworten.filter((x) => !x.tipp)).toHaveLength(1); expect(new Set(a.antworten.map((x) => x.text)).size).toBe(a.antworten.length) }
          if (a.art === 'felder') {
            expect(new Set(a.karten.map((k) => k.text)).size, wo).toBe(a.karten.length)
            for (const k of a.karten) { const gleich = [6, 12, 30, 60].every((n) => Math.abs(wert(k.text, n) - wert(a.faecher[0], n)) < 1e-9); expect(gleich, `${wo} ${k.text}`).toBe(k.fach === 0) }
          }
          if (a.art === 'werte') { const n = Number(a.text.match(/n = (\d+)/)![1]); for (const k of a.karten) { expect(k.richtig, `${wo} ${k.text}`).toBe(wert(k.text, n)); expect(k.richtig).toBeGreaterThan(0); expect(k.fallen[k.richtig]).toBeUndefined() } expect(new Set(a.karten.map((k) => k.richtig)).size, wo).toBe(2) }
          if (a.art === 'stellen') { expect(wert(bruchText(a.t), a.n)).toBe(a.ziel); expect(a.n).toBeLessThanOrEqual(REGLER); expect(a.start).not.toBe(a.n); expect(stellTipp(a.t, a.ziel, a.n)).toBeNull(); expect(stellTipp(a.t, a.ziel, a.n + 1)).toContain('kleinere'); expect(stellTipp(a.t, a.ziel, a.n - 1)).toContain('grössere') }
          if (a.art === 'zahl') {
            const m = a.text.match(/ist (\S+) für n = (\d+)\?/), g = a.text.match(/ist (\S+) = (\d+)\?/)
            if (m) expect(wert(m[1], Number(m[2])), wo).toBe(a.richtig)
            else expect(wert(g![1], a.richtig), wo).toBe(Number(g![2]))
            expect(a.fallen[a.richtig]).toBeUndefined()
          }
        }
      }
    })
    it(`${niveau}: Lernkontrolle neu gerechnet, drei Hinweise ohne Lösung`, () => {
      for (const kind of KINDER) {
        const l = kontrolleBrueche(niveau, kind).filter((k) => k.lernziel === ZIEL_EINSETZEN)
        expect(l.map((k) => k.id)).toEqual(niveau === 'leicht' ? ['k1'] : ['k1', 'k2'])
        for (const t of l.flatMap((k) => k.teile)) {
          expect(t.hinweise).toHaveLength(3); expect(t.fehler!.length, t.frage).toBeGreaterThanOrEqual(1)
          for (const x of [t.frage, ...t.hinweise!, ...t.fehler!.map((f) => f.text)]) expect(x).not.toMatch(VERBOTEN)
          for (const x of t.hinweise!) expect(x).not.toContain('=')
          for (const f of t.fehler!) { expect(f.antwort).not.toBe(t.richtig); expect(f.antwort).toMatch(/^\d+$/) }
          const m = t.frage.match(/ist (\S+) für n = (\d+)/), b = t.frage.match(/sind (\S+) Zentimeter lang\..* n = (\d+)/), g = t.frage.match(/ist (\S+) = (\d+)\?/)
          if (g) expect(wert(g[1], Number(t.richtig)), t.frage).toBe(Number(g[2]))
          else expect(wert((m ?? b)![1], Number((m ?? b)![2])), t.frage).toBe(Number(t.richtig))
        }
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['3a', '3b', '3c']) {
        const kinder = Array.from({ length: 30 }, (_, p) => bruecheNiveau(niveau, klassenKind(klasse), seedsFuerPlatzBrueche(niveau, klasse, p))[0].stationen)
        for (let i = 0; i < 4; i++) expect(new Set(kinder.map((s) => JSON.stringify(s[i]))).size, kinder[0][i].titel).toBe(30)
      }
    })
  }
  it('Rückmeldung zu typischen Fehlern', () => {
    const t = { a: 1, z: 6, d: 2 }
    expect(bruchWert(t, 8)).toBe(7)
    expect(schneidTipp({ t, n: 8 }, 8, 2, 1, 11)).toContain('nur die 6 geteilt')
    expect(schneidTipp({ t: { a: 2, z: 0, d: 3 }, n: 12 }, 12, 3, 2, 4)).toContain('erst n/3')
    expect(stellTipp({ a: 3, z: 0, d: 4 }, 9, 8)).toBe('Für n = 8 kommt 6 heraus. Du brauchst eine grössere Zahl.')
  })
})
