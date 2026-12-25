import { describe, expect, it, vi } from 'vitest'
import { klassenKind } from './lernenL1'
import { NAMEN } from './lernenSek2Basis'
import { formelnNiveau, kontrolleFormeln, seedsFuerPlatzFormeln } from './lernenSek2L5'
import type { FelderAufgabe, FelderBilder } from './lernenSek2L5Klammer'
import { beideStuecke, falscheRechnung, hoch2, langesQuadrat, nurQuadrate, quadratFehler, quadratTerm, seiteVon, termTipp, unterschiedTipp, viererVon, ZIEL_QUADRAT, type Quadrat } from './lernenSek2L5Quadrat'
import { rechnungenStimmen } from './rechnungTest'
import { termStimmt } from './termEingabe'
import { istKurzerTerm } from './termPruefen'
import { termWert } from './termWert'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const KINDER = Array.from({ length: 300 }, (_, i) => `kind${i}`)
const W = (t: string, n: number) => termWert(t.replace(/^= /, '').replace(/\(([^()]+)\)²/g, '($1)($1)').replace(/\)\(/g, ')*(').replace(/[ax]/g, 'n'), n)
/** Gleich für mehrere Zahlen, also derselbe Term */
const gleich = (x: string, y: string) => [0, 1, 2, 5, 11, 20].every((n) => W(x, n) === W(y, n))
const VERBOTEN = /undefined|NaN|ß|\*|·|-\d|\boben\b|\bunten\b|\blinks\b|\brechts\b|\d{4}|\bmal\b|\bplus\b|\bminus\b|(?<![\d.])[01][nax]\b|\+−|−\+|[nax] ⋅|⋅ [nax]\b/
const bildTexte = (b?: FelderBilder): string[] => (!b ? [] : b.art === 'nurTerm' || b.art === 'wahl' ? b.zeilen : b.art === 'felder' ? [b.term ?? '', b.wert ?? '', ...(b.felder ?? [])] : [])
const worte = (a: FelderAufgabe): string[] => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...bildTexte(a.bild), ...bildTexte(a.geloest), ...(a.art === 'satz' ? [a.muster] : a.art === 'zahl' ? [a.vor, a.nach, ...Object.values(a.fallen)] : a.art === 'legen' ? a.karten.map((k) => k.tipp) : a.art === 'term' ? a.fallen.map(([, t]) => t) : a.art === 'wahl' ? a.tipps : [])]
const quadratAus = (t: string): Quadrat => { const m = /\((\d*)([nax])\+(\d+)\)²/.exec(t)!; return { k: Number(m[1] || 1), L: m[2], b: Number(m[3]) } }
vi.setConfig({ testTimeout: 30000 })

describe('2. Sek, Lektion 5, Schritt 3: Klammer im Quadrat', () => {
  it('Teile, Terme und falsche Rechnungen passen zusammen', () => {
    for (const k of [1, 2, 3]) for (let b = 2; b <= 9; b++) {
      const q: Quadrat = { L: 'n', k, b }, h = hoch2(q)
      for (const t of [quadratTerm(q), langesQuadrat(q), viererVon(q).join('+')]) expect(gleich(t, h), t).toBe(true)
      expect(gleich(`${nurQuadrate(q)}+${beideStuecke(q)}`, h)).toBe(true)
      for (const [x, tipp] of quadratFehler(q)) { expect(gleich(x, h), x).toBe(false); expect(tipp).not.toContain(quadratTerm(q)) }
      for (const art of ['summe', 'ohne', 'verloren', 'hoch', 'doppelt', 'vorne'] as const) {
        if ((art === 'summe' && b === 2) || (art === 'vorne') !== (k > 1)) continue
        const f = falscheRechnung(q, art), z = f.zeilen.map((x) => x.replace(/\+(\d)²$/, (_, d) => `+${d * d}`))
        /* Bis zur falschen Zeile stimmt alles, danach wurde richtig weitergerechnet */
        z.forEach((x, i) => { expect(gleich(x, h), `${art} ${x}`).toBe(i < f.falsch); if (i > f.falsch) expect(gleich(x, z[f.falsch]), `${art} ${x}`).toBe(true) })
      }
    }
  })
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen neu gerechnet, Sprache geprüft`, () => {
      for (const kind of KINDER) {
        const alle = formelnNiveau(niveau, kind)[2].stationen.map((s) => s.felder!)
        expect(alle).toHaveLength(4)
        expect(alle.filter((s) => s.aufgaben.some((a) => a.art === 'satz')).length).toBe(niveau === 'schwer' ? 4 : 0)
        for (const st of alle) for (const a of st.aufgaben) {
          const wo = `${kind} ${niveau} ${a.text}`
          for (const x of [st.rede, st.lob, ...worte(a)]) { expect(x, wo).not.toMatch(VERBOTEN); if (a.art !== 'satz' && a.art !== 'wahl' && a.bild.art !== 'wahl') rechnungenStimmen(x) }
          for (const x of [...a.hinweise, a.tipp]) expect(x, wo).not.toContain('=')
          if (a.art !== 'satz') expect(a.hinweise.length, wo).toBeGreaterThanOrEqual(2)
          if (niveau !== 'schwer') expect(JSON.stringify([a.text, a.bild]), wo).not.toMatch(/\([23][nax]/)
          const m = /^(\(\S+\)²) = (\S+)$/.exec(a.danach); if (m) expect(gleich(m[1], m[2]), wo).toBe(true)
          if (a.art === 'legen') {
            expect(a.karten.filter((k) => k.ziel >= 0).map((k) => k.text)).toEqual([`${a.p}n`, `${a.p}n`]); expect(a.karten).toHaveLength(niveau === 'leicht' ? 3 : 4)
            for (const k of a.karten.filter((x) => x.ziel < 0)) expect(gleich(k.text, `${a.p}n`), k.text).toBe(false)
          }
          if (a.art === 'term') {
            expect(termTipp(a.richtig, a), wo).toBeNull(); expect(termTipp(a.richtig.replace('²', '^2'), a)).toBeNull(); expect(istKurzerTerm(a.richtig)).toBe(true)
            expect(a.fallen.length, wo).toBeGreaterThanOrEqual(2)
            for (const [x, t] of a.fallen) { expect(gleich(x, a.richtig), `${wo} ${x}`).toBe(false); expect(termTipp(x, a), `${wo} ${x}`).toEqual({ text: t }); expect(t, wo).not.toContain(a.richtig) }
            for (const x of [a.text, a.tipp, ...a.hinweise, ...bildTexte(a.bild)]) expect(x.split(/[ ?]/), `${wo}: ${x}`).not.toContain(a.richtig)
            if (a.hochzahl && a.text.startsWith('Schreibe')) expect(gleich(a.richtig, hoch2(quadratAus(a.text)))).toBe(true)
            if (a.text.startsWith('Ein Quadrat')) expect(gleich(`(${a.richtig})²`, /Fläche (\S+)\./.exec(a.text)![1]), wo).toBe(true)
            if (a.text.startsWith('Um wie viel')) { const [, x, y] = /ist (\S+) grösser als (\S+)\?/.exec(a.text)!; expect(gleich(`${y}+${a.richtig}`, x), wo).toBe(true) }
            if (a.text.startsWith('Wie heisst')) for (const z of bildTexte(a.bild)) { const [, n, u] = /n = (\d+): (\d+) mehr/.exec(z)!; expect(W(a.richtig, Number(n))).toBe(Number(u)) }
          }
          if (a.art === 'wahl') {
            const z = (a.bild as { zeilen: string[] }).zeilen
            expect(a.tipps).toHaveLength(z.length); expect(new Set(z).size).toBe(z.length)
            if (z[0].startsWith('(')) expect(a.danach).toContain(`Zeile ${a.richtig + 1} `)
            else { expect(z).toHaveLength(4); z.forEach((t, i) => expect([2, 3, 4, 5, 6, 7, 8, 9].some((b) => gleich(`(n+${b})²`, t)), t).toBe(i === a.richtig)) }
          }
          if (a.art === 'wachsen') for (const n of a.werte) {
            const u = W(hoch2(a.q), n) - W(nurQuadrate(a.q), n)
            expect(unterschiedTipp(u, n, a.q)).toBeNull(); expect(unterschiedTipp(u / 2, n, a.q)).toContain('nur eines'); expect(unterschiedTipp(u + 1, n, a.q)).toContain(` − `); expect(a.danach).toContain(`${u} bei n = ${n}`)
          }
          if (a.art === 'zahl') {
            const f = /Fläche (\S+)\. Welche/.exec(a.text)
            if (f) expect([2, 3, 4, 5, 6, 7, 8, 9].some((b) => gleich(`(n+${b})²`, f[1].replace('__', String(a.richtig)))), wo).toBe(true)
            else { const [, x, y, n] = /ist (\S+) grösser als (\S+), wenn n = (\d+)/.exec(a.text)!; expect(W(x, Number(n)) - W(y, Number(n)), wo).toBe(a.richtig) }
            expect(Object.keys(a.fallen).length).toBeGreaterThanOrEqual(2); expect(a.fallen[a.richtig]).toBeUndefined()
          }
        }
        const such = alle[2]; expect(NAMEN.some((x) => such.rede.startsWith(x))).toBe(true)
      }
    })
    it(`${niveau}: Lernkontrolle neu gerechnet, drei Hinweise ohne Lösung`, () => {
      for (const kind of KINDER) {
        const l = kontrolleFormeln(niveau, kind).filter((k) => k.lernziel === ZIEL_QUADRAT)
        expect(l.map((k) => k.id)).toEqual(niveau === 'leicht' ? ['k3'] : ['k5', 'k6'])
        for (const t of l.flatMap((k) => k.teile)) {
          expect(t.hinweise).toHaveLength(3); expect(t.fehler!.length, t.frage).toBeGreaterThanOrEqual(2); expect(istKurzerTerm(t.richtig!)).toBe(true)
          for (const x of [t.frage, ...t.hinweise!, ...t.fehler!.map((f) => f.text)]) expect(x).not.toMatch(VERBOTEN)
          for (const x of t.hinweise!) { expect(x).not.toContain('='); expect(x.split(/[ .]/)).not.toContain(t.richtig) }
          for (const f of t.fehler!) expect(termStimmt(f.antwort, t.richtig!), `${t.frage} ${f.antwort}`).toBe(false)
          if (t.frage.startsWith('Multipliziere')) expect(gleich(hoch2(quadratAus(t.frage)), t.richtig!), t.frage).toBe(true)
          else if (t.frage.startsWith('Um')) { const [, x, y] = /ist (\S+) grösser als (\S+)\?/.exec(t.frage)!; expect(gleich(`${y}+${t.richtig}`, x), t.frage).toBe(true) }
          else expect(gleich(`(${t.richtig})²`, /Fläche (\S+)\./.exec(t.frage)![1]), t.frage).toBe(true)
        }
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['2a', '2b', '2c']) {
        const kinder = Array.from({ length: 30 }, (_, p) => formelnNiveau(niveau, klassenKind(klasse), seedsFuerPlatzFormeln(niveau, klasse, p))[2].stationen)
        for (let i = 0; i < 4; i++) expect(new Set(kinder.map((s) => JSON.stringify(s[i]))).size, kinder[0][i].titel).toBe(30)
        for (const id of niveau === 'leicht' ? ['k3'] : ['k5', 'k6']) expect(new Set(Array.from({ length: 30 }, (_, p) => JSON.stringify(kontrolleFormeln(niveau, klassenKind(klasse), 1, p, klasse).find((k) => k.id === id)!.teile.map((t) => t.frage)))).size, id).toBe(30)
      }
    })
  }
  it('Rückmeldung zu Seite und Fläche', () => {
    const seite = { richtig: 'n+3', fallen: [['n+6', 'x'], ['n+9', 'y']] as [string, string][], tipp: seiteVon({ L: 'n', k: 1, b: 3 }) }
    expect(termTipp('3+n', seite)).toBeNull(); expect(termTipp('n+1+2', seite)!.kurz).toBe(true); expect(termTipp('(n+3)', seite)!.kurz).toBe(true); expect(termTipp('x+3', seite)!.text).toContain('heisst hier n'); expect(termTipp('n+9', seite)!.text).toBe('y')
  })
})
