import { describe, expect, it, vi } from 'vitest'
import { klassenKind } from './lernenL1'
import { besondereNiveau, fibo, kontrolleBesondere, lueckenTipp, seedsFuerPlatzBesondere, startPaare, wegeUeber, type Folge, type FolgeAufgabe } from './lernenSek2L2'
import { gehoertZu, lernzielVon, zielVonAufgabe } from './lernziele'
import { aufgabenPool } from './dummyAufgaben'
import { rechnungenStimmen } from './rechnungTest'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const KINDER = Array.from({ length: 300 }, (_, i) => `kind${i}`)
const stationen = (n: (typeof NIVEAUS)[number], kind: string): Folge[] => besondereNiveau(n, kind)[0].stationen.map((s) => s.folge!)
const worte = (a: FolgeAufgabe): string[] => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...(a.art === 'zahl' ? Object.values(a.fallen) : []), ...(a.art === 'wahl' ? [...a.antworten, ...a.tipps] : []), ...(a.art === 'satz' ? [a.muster] : [])]
const istFibo = (l: number[]) => l.every((x, i) => i < 2 || x === l[i - 1] + l[i - 2])

/* Viele Kinder nachrechnen dauert, wenn der Computer gleichzeitig anderes macht */
vi.setConfig({ testTimeout: 20000 })

describe('2. Sek, Lektion 2, Schritt 1: Fibonacci-Folge', () => {
  it('Wege über eine Treppe: 1, 2, 3, 5, 8 und alle verschieden', () => {
    expect([1, 2, 3, 4, 5].map((n) => wegeUeber(n).length)).toEqual([1, 2, 3, 5, 8])
    for (const w of wegeUeber(5)) expect(w.split(' + ').map(Number).reduce((a, b) => a + b, 0)).toBe(5)
    expect(new Set(wegeUeber(5)).size).toBe(8)
  })
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen aus den gezeigten Zahlen neu gerechnet`, () => {
      for (const kind of KINDER) {
        const [tuerme, luecken, eigene, wege] = stationen(niveau, kind)
        for (const st of [tuerme, luecken, eigene, wege]) for (const a of st.aufgaben) {
          for (const x of [st.rede, st.lob, ...worte(a)]) { expect(x).not.toMatch(/undefined|NaN|ß|\*|·|-\d|\boben\b|\blinks\b/); rechnungenStimmen(x) }
          if (a.art === 'zahl') { expect(Object.keys(a.fallen)).not.toContain(String(a.richtig)); expect(a.richtig).toBeGreaterThan(0); expect(a.richtig).toBeLessThan(1000) }
          if (a.art === 'wahl') { expect(new Set(a.antworten).size).toBe(4); expect(a.tipps[a.richtig]).toBe(''); expect(a.tipps.filter(Boolean)).toHaveLength(3) }
        }
        for (const a of tuerme.aufgaben) {
          if (a.bild.art !== 'tuerme') throw new Error('Türme fehlen')
          const h = a.bild.hoehen
          expect(istFibo(h)).toBe(true); expect(Math.max(...h)).toBeLessThanOrEqual(a.bild.max); expect(a.bild.max).toBeLessThanOrEqual(22)
          if (a.art === 'stapeln') { expect(a.bild.max).toBe(h.at(-1)! + h.at(-2)!); expect(h.length).toBeLessThan(a.bild.platz) }
          if (a.art === 'zahl') { const n = /der (\d+)\. Turm/.exec(a.text); expect(a.richtig).toBe(fibo(h[0], h[1], 12)[n ? Number(n[1]) - 1 : a.text.includes('sechsten') ? 5 : 4]) }
        }
        let falsch: number[] = []
        for (const a of luecken.aufgaben) {
          if (a.bild.art !== 'karten') throw new Error('Karten fehlen')
          if (a.art === 'luecken') {
            expect(istFibo(a.zahlen)).toBe(true); expect(a.offen).toHaveLength(niveau === 'schwer' ? 2 : 1)
            expect(a.bild.zahlen).toEqual(a.zahlen.map((x, i) => (a.offen.includes(i) ? '?' : x)))
            for (const i of a.offen) for (const w of [1, 5, 999]) expect(lueckenTipp(a, i, w)).not.toMatch(/\d/)
          }
          if (a.art === 'wahl') {
            falsch = a.bild.zahlen as number[]
            const [p, , q, r, x] = falsch, d = falsch[4]
            /* Genau eine Antwort erklärt die falsche Zahl */
            const passt = [['Abstand', 2 * r - q], ['verdoppelt', 2 * r], ['nur 1', r + 1], ['erste Zahl', r + p]].filter(([, w]) => w === d)
            expect(passt).toHaveLength(1); expect(a.antworten[a.richtig]).toContain(String(passt[0][0])); expect(x).not.toBe(q + r)
          }
          if (a.art === 'zahl') expect(a.richtig).toBe(falsch[2] + falsch[3])
        }
        for (const a of eigene.aufgaben) {
          if (a.art === 'start') {
            const p = startPaare(a.stelle, a.ziel)
            expect(a.stelle).toBe(niveau === 'schwer' ? 6 : 5)
            if (a.fest === undefined) expect(p.length).toBeGreaterThanOrEqual(2); else expect(p.filter((x) => x[0] === a.fest)).toHaveLength(1)
          }
          if (a.art === 'zahl' && a.probieren) { const n = a.probieren, e = a.text.includes('erste Zahl um'); expect(a.richtig).toBe(fibo(e ? 4 : 3, e ? 5 : 6, n)[n - 1] - fibo(3, 5, n)[n - 1]) }
          if (a.art === 'zahl' && !a.probieren) { const z = (a.bild as { zahlen: (number | '?')[] }).zahlen; expect(fibo(z[0] as number, a.richtig, z.length).at(-1)).toBe(z.at(-1)) }
        }
        for (const a of wege.aufgaben) if (a.art === 'zahl') expect(a.richtig).toBe(wegeUeber(Number(/für (\d+) Stufen\?/.exec(a.text)![1])).length)
      }
    })
    it(`${niveau}: Hinweise und Tipps verraten die Lösung nicht`, () => {
      for (const kind of KINDER) for (const st of stationen(niveau, kind)) for (const a of st.aufgaben) {
        for (const x of [...a.hinweise, a.tipp]) expect(x).not.toContain('=')
        if (a.art === 'zahl' && a.richtig > 9) for (const x of [...a.hinweise, a.tipp, ...Object.values(a.fallen)]) expect(x.replace(/\d+\. Turm|\d+ Stufen/g, '').match(/\d+/g) ?? [], x).not.toContain(String(a.richtig))
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['2a', '2b']) {
        const kinder = Array.from({ length: 30 }, (_, p) => besondereNiveau(niveau, klassenKind(klasse), seedsFuerPlatzBesondere(niveau, klasse, p))[0].stationen)
        for (let i = 0; i < 4; i++) expect(new Set(kinder.map((s) => JSON.stringify(s[i]))).size, kinder[0][i].titel).toBe(30)
        for (const k of niveau === 'leicht' ? [0] : [0, 1]) expect(new Set(Array.from({ length: 30 }, (_, p) => kontrolleBesondere(niveau, klassenKind(klasse), 1, p, klasse)[k].teile[0].frage)).size).toBe(30)
      }
    })
    it(`${niveau}: Lernkontrolle neu gerechnet, drei Hinweise ohne Lösung`, () => {
      for (const kind of KINDER) {
        const alle = kontrolleBesondere(niveau, kind).filter((k) => k.station?.startsWith('fi')), nrn = (t: string) => t.match(/\d+/g)!.map(Number)
        expect(alle).toHaveLength(niveau === 'leicht' ? 1 : 2)
        const [x, y] = alle[0].teile, [a, b] = nrn(x.frage), n = Number(/die (\d+)\. Zahl/.exec(y.frage)![1])
        expect([x.richtig, y.richtig]).toEqual([String(fibo(a, b, 5)[4]), String(fibo(a, b, n)[n - 1])])
        if (alle[1]) {
          const [u, v] = alle[1].teile, z = nrn(u.frage), w = nrn(v.frage)
          expect(u.richtig).toBe(String(niveau === 'schwer' ? z[1] - z[0] : z[2] - z[1])); if (niveau === 'mittel') expect(z[0] + Number(u.richtig)).toBe(z[1])
          expect(v.richtig).toBe(String(niveau === 'schwer' ? 2 * w[0] - w[1] : w[1] - w[0]))
        }
        for (const t of alle.flatMap((k) => k.teile)) {
          expect(new Set(t.hinweise).size).toBe(3)
          for (const h of t.hinweise!) expect(h).not.toContain('=')
          expect((t.fehler ?? []).map((q) => q.antwort)).not.toContain(t.richtig)
          expect(t.frage).not.toMatch(/undefined|NaN|ß/)
        }
      }
    })
  }
})

describe('Teilziele: nur «Lernen» teilt das Lernziel tv-6-5 auf', () => {
  const TEILE = ['tv-6-5-fibonacci', 'tv-6-5-treppen', 'tv-6-5-regeln']
  const ganz = aufgabenPool.filter((a) => lernzielVon(a.vorlage)?.id === 'tv-6-5')
  it('jede Aufgabe gehört zu genau einem Teilziel, Sidequests kennt weiter nur das ganze Lernziel', () => {
    for (const a of ganz) { expect(TEILE.filter((t) => gehoertZu(a, t)), a.id).toHaveLength(1); expect(zielVonAufgabe(a)).toBe('tv-6-5'); expect(gehoertZu(a, 'tv-6-5')).toBe(true) }
    expect(aufgabenPool.filter((a) => TEILE.some((t) => gehoertZu(a, t)))).toHaveLength(ganz.length)
  })
  it('jedes Teilziel hat genug Aufgaben in jeder Schwierigkeit, auch zum Eintippen', () => {
    for (const t of TEILE) {
      const l = ganz.filter((a) => gehoertZu(a, t))
      for (const s of [1, 2, 3]) expect(l.filter((a) => a.schwierigkeit === s).length, `${t} ${s}`).toBeGreaterThanOrEqual(12)
      expect(l.some((a) => a.zahl), t).toBe(true)
    }
  })
})
