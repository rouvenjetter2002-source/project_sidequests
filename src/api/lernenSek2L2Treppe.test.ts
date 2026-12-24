import { describe, expect, it, vi } from 'vitest'
import { klassenKind } from './lernenL1'
import { besondereNiveau, kontrolleBesondere, seedsFuerPlatzBesondere, type Folge, type FolgeAufgabe } from './lernenSek2L2'
import { dreieck, passtGedreht, treppenTermGleich } from './lernenSek2L2Treppe'
import { rechnungenStimmen } from './rechnungTest'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const KINDER = Array.from({ length: 300 }, (_, i) => `kind${i}`)
const stationen = (n: (typeof NIVEAUS)[number], kind: string): Folge[] => besondereNiveau(n, kind)[1].stationen.map((s) => s.folge!)
/** Kästchen einzeln zusammengezählt, ohne die Formel */
const zaehle = (n: number) => { let s = 0; for (let i = 1; i <= n; i++) s += i; return s }
const MAX = { leicht: 10, mittel: 20, schwer: 50 }
const tipps = (a: FolgeAufgabe): string[] => a.art === 'zahl' ? Object.values(a.fallen) : a.art === 'zahlen' ? a.fallen.flatMap((f) => Object.values(f)) : a.art === 'term' ? a.fallen.map((f) => f[1]) : a.art === 'wahl' ? a.tipps : []
const worte = (a: FolgeAufgabe): string[] => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...tipps(a), ...(a.art === 'wahl' ? a.antworten : []), ...(a.art === 'satz' ? [a.muster] : [])]
const nrn = (t: string) => (t.replace(/(\d)'(\d)/g, '$1$2').match(/\d+/g) ?? []).map(Number)

/* Viele Kinder nachrechnen dauert, wenn der Computer gleichzeitig anderes macht */
vi.setConfig({ testTimeout: 20000 })

describe('2. Sek, Lektion 2, Schritt 2: Treppen', () => {
  it('Terme mit ÷ in jeder Schreibweise, zweite Treppe passt nur halb gedreht', () => {
    for (const t of ['n(n+1):2', 'n(n+1) ÷ 2', '(n+1)n/2', 'n*(n+1)/2', '(n²+n):2', '(n^2+n)/2', 'N(N+1):2']) expect(treppenTermGleich(t, 'n(n+1):2'), t).toBe(true)
    for (const t of ['n(n+1)', 'n²:2', 'n+1:2', '15', '', 'n(n+1', ':', 'n:0']) expect(treppenTermGleich(t, 'n(n+1):2'), t).toBe(false)
    expect([0, 1, 2, 3, 4, 5, 6].map(passtGedreht)).toEqual([false, false, true, false, false, false, true])
  })
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen aus Bild und Text neu gezählt`, () => {
      for (const kind of KINDER) {
        const alle = stationen(niveau, kind)
        expect(alle.filter((s) => s.aufgaben.some((a) => a.art === 'satz'))).toHaveLength(niveau === 'schwer' ? 3 : 0)
        for (const st of alle) {
          let rede = st.rede
          for (const a of st.aufgaben) {
            rede = a.rede ?? rede
            const b = a.bild, wo = `${kind} ${a.text}`
            if (b.art !== 'stufen') throw new Error('Treppe fehlt')
            for (const x of [st.rede, st.lob, ...worte(a)]) { expect(x).not.toMatch(/undefined|NaN|ß|\*|·|-\d|\boben\b|\blinks\b|\d{4}|\bmal\b/); rechnungenStimmen(x.replace(/(\d)'(\d)/g, '$1$2')) }
            for (const x of [b, a.geloest]) if (x?.art === 'stufen') { expect(x.reihen + (x.geplant ?? 0) + (x.leer ? 1 : 0), wo).toBeLessThanOrEqual(x.platz); if (!x.schema) expect(x.platz).toBeLessThanOrEqual(niveau === 'leicht' ? 11 : 30) }
            if (a.art === 'wahl') { expect(new Set(a.antworten).size).toBe(4); expect(a.tipps.filter(Boolean)).toHaveLength(3); expect(a.tipps[a.richtig]).toBe('') }
            if (a.art === 'legen') { expect(a.richtig).toBe(b.reihen + 1); expect(a.felder).toBeGreaterThan(a.richtig); expect(b.leer).toBe(a.felder) }
            if (a.art === 'bauen') expect(Array.from({ length: a.max }, (_, i) => zaehle(i + 1))).toContain(a.vorrat)
            if (a.art === 'term') for (const [t] of a.fallen) expect(treppenTermGleich(t, a.richtig), t).toBe(false)
            if (a.art === 'zahlen') a.fallen.forEach((f, i) => expect(Object.keys(f)).not.toContain(String(a.richtig[i])))
            if (a.art !== 'zahl') continue
            expect(Object.keys(a.fallen), wo).not.toContain(String(a.richtig))
            const reihen = /mit (\d+) Reihen|hat (\d+) Reihen|n = (\d+)/, r = (t: string) => { const m = reihen.exec(t); return m ? Number(m[1] ?? m[2] ?? m[3]) : 0 }
            /* Jede Art Frage hat ihre eigene Gegenrechnung */
            const soll = /Vorher waren es (\d+)/.test(a.text) ? Number(/es (\d+)/.exec(a.text)![1]) + b.reihen
              : a.text.startsWith('Eine Reihe kommt dazu') ? zaehle(r(rede) + 1)
              : a.text.startsWith('Du nimmst die letzte') ? zaehle(r(rede) - 1)
              : a.text.includes('ganze Rechteck') ? 2 * zaehle(b.reihen)
              : a.text.startsWith('Das Rechteck hat') ? nrn(a.text)[0] / 2
              : a.text.startsWith('Zähle alle Zahlen') ? zaehle(nrn(a.text)[1])
              : a.text.startsWith('Eine Treppe hat') ? Array.from({ length: 60 }, (_, i) => i).find((n) => zaehle(n) === nrn(a.text)[0])
              : a.text.startsWith('Wie viele Kästchen kommen dazu') ? zaehle(nrn(rede)[1]) - zaehle(nrn(rede)[0])
              : zaehle(r(a.text) || r(rede))
            expect(a.richtig, wo).toBe(soll)
          }
        }
        const gross = alle[2].aufgaben.flatMap((a) => (a.art === 'zahlen' ? [a.richtig[0]] : []))
        expect(Math.max(...gross)).toBeLessThanOrEqual(MAX[niveau])
        const z = alle[3].aufgaben.find((a) => a.art === 'wahl')!
        if (z.art === 'wahl') { const t = Array.from({ length: 60 }, (_, i) => zaehle(i)); expect(z.antworten.map((x) => t.includes(nrn(x)[0])).filter(Boolean)).toHaveLength(1); expect(t).toContain(nrn(z.antworten[z.richtig])[0]) }
      }
    })
    it(`${niveau}: Hinweise und Tipps verraten die Lösung nicht`, () => {
      for (const kind of KINDER) for (const st of stationen(niveau, kind)) for (const a of st.aufgaben) {
        for (const x of [...a.hinweise, a.tipp]) expect(x).not.toContain('=')
        const loesung = a.art === 'zahl' ? [a.richtig] : a.art === 'legen' ? [a.richtig] : a.art === 'zahlen' ? a.richtig : []
        for (const w of loesung.filter((x) => x > 9)) for (const x of [...a.hinweise, a.tipp, ...tipps(a)]) expect(nrn(x), `${kind} ${a.text} ${x}`).not.toContain(w)
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['2a', '2b', '2c']) {
        const kinder = Array.from({ length: 30 }, (_, p) => besondereNiveau(niveau, klassenKind(klasse), seedsFuerPlatzBesondere(niveau, klasse, p))[1].stationen)
        for (let i = 0; i < 4; i++) expect(new Set(kinder.map((s) => JSON.stringify(s[i]))).size, kinder[0][i].titel).toBe(30)
        for (const id of niveau === 'leicht' ? ['k3'] : ['k3', 'k4']) expect(new Set(Array.from({ length: 30 }, (_, p) => JSON.stringify(kontrolleBesondere(niveau, klassenKind(klasse), 1, p, klasse).find((k) => k.id === id)!.teile.map((t) => t.frage)))).size, id).toBe(30)
      }
    })
    it(`${niveau}: Lernkontrolle neu gezählt, drei Hinweise ohne Lösung`, () => {
      for (const kind of KINDER) {
        const alle = kontrolleBesondere(niveau, kind)
        expect(alle.map((k) => k.id)).toEqual(niveau === 'leicht' ? ['k1', 'k3', 'k5'] : ['k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'k8'])
        for (const t of alle.filter((k) => k.station?.startsWith('tr')).flatMap((k) => k.teile)) {
          const z = nrn(t.frage).slice(t.frage.startsWith('Eine Treppe hat Reihen mit 1, 2, 3') ? 3 : 0)
          if (t.art === 'term') expect(t.richtig).toBe('n(n+1)')
          else expect(Number(t.richtig), t.frage).toBe(t.frage.includes('wächst von') ? zaehle(z[1]) - zaehle(z[0]) : t.frage.includes('Zusammen sind es') ? Array.from({ length: 60 }, (_, i) => i).find((n) => zaehle(n) === z[0]) : t.frage.includes('kommt dazu') ? zaehle(z[0] + 1) : t.frage.startsWith('Zähle alle') ? zaehle(z[1]) : zaehle(z[0]))
          expect(new Set(t.hinweise).size).toBe(3)
          for (const h of t.hinweise!) { expect(h).not.toContain('='); if (Number(t.richtig) > 9) expect(nrn(h), `${t.frage} ${h}`).not.toContain(Number(t.richtig)) }
          expect((t.fehler ?? []).map((q) => q.antwort)).not.toContain(t.richtig)
          for (const x of [t.frage, ...t.hinweise!, ...(t.fehler ?? []).map((q) => q.text)]) expect(x).not.toMatch(/undefined|NaN|ß|\d{4}|\bmal\b/)
        }
      }
    })
  }
  it('dreieck zählt wie von Hand', () => { for (let n = 1; n <= 60; n++) expect(dreieck(n)).toBe(zaehle(n)) })
})
