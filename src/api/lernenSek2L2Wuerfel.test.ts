import { describe, expect, it, vi } from 'vitest'
import { klassenKind } from './lernenL1'
import { besondereNiveau, kontrolleBesondere, seedsFuerPlatzBesondere, type Folge, type FolgeAufgabe, type FolgeBilder } from './lernenSek2L2'
import { treppenTermGleich } from './lernenSek2L2Treppe'
import { rechnungenStimmen } from './rechnungTest'
import { termStimmt } from './termEingabe'
import { termWert as wertOhneHoch3 } from './termPruefen'

const NIVEAUS = ['mittel', 'schwer'] as const
const KINDER = Array.from({ length: 300 }, (_, i) => `kind${i}`)
const stationen = (n: (typeof NIVEAUS)[number], kind: string): Folge[] => besondereNiveau(n, kind)[3].stationen.map((s) => s.folge!)
/** termWert kennt nur n², darum n³ ausgeschrieben */
const termWert = (t: string, n: number) => wertOhneHoch3(t.replaceAll('n³', '(n*n*n)'), n)
/** Kleinwürfel einzeln gezählt, ohne Formel */
const zaehle = (k: number) => { let s = 0; for (let x = 0; x < k; x++) for (let y = 0; y < k; y++) for (let z = 0; z < k; z++) s++; return s }
const groesste = (v: number) => { let k = 0; while (zaehle(k + 1) <= v) k++; return k }
const tipps = (a: FolgeAufgabe): string[] => a.art === 'zahl' ? Object.values(a.fallen) : a.art === 'zahlen' ? a.fallen.flatMap((f) => Object.values(f)) : a.art === 'term' ? a.fallen.map((f) => f[1]) : a.art === 'wahl' || a.art === 'zuordnen' ? a.tipps : a.art === 'eintragen' ? a.felder.map((f) => f.tipp) : []
const worte = (a: FolgeAufgabe): string[] => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...tipps(a), ...(a.art === 'wahl' ? a.antworten : []), ...(a.art === 'satz' ? [a.muster] : [])]
const ohneApo = (t: string) => t.replace(/(\d)'(\d)/g, '$1$2')
/** Zahlen ohne Hochzahlen und ohne die Zahl vor n */
const nrn = (t: string) => (ohneApo(t).match(/\d+(?!n)/g) ?? []).map(Number)
const kante = (b: FolgeBilder, i = 0) => { if (b.art !== 'wuerfel') throw new Error('Würfel fehlt'); return b.figuren[i].k }

/* Viele Kinder nachrechnen dauert, wenn der Computer gleichzeitig anderes macht */
vi.setConfig({ testTimeout: 20000 })

describe('2. Sek, Lektion 2, Schritt 4: Würfel', () => {
  it('Terme mit n³ in jeder Schreibweise', () => {
    for (const t of ['n³+5', 'n^3+5', '5+n^3', 'n⋅n⋅n+5', 'N^3 + 5']) expect(treppenTermGleich(t, 'n³+5'), t).toBe(true)
    for (const t of ['n²+5', '3n+5', 'n³', 'n^3+n', '5n^3']) expect(treppenTermGleich(t, 'n³+5'), t).toBe(false)
  })
  it('auf leicht gibt es den Schritt nicht', () => { expect(besondereNiveau('leicht', 'k').map((s) => s.id)).not.toContain('schritt-4') })
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen aus Bild und Text neu gezählt`, () => {
      for (const kind of KINDER) {
        const alle = stationen(niveau, kind)
        expect(alle.filter((s) => s.aufgaben.some((a) => a.art === 'satz'))).toHaveLength(niveau === 'schwer' ? 3 : 0)
        for (const [nr, st] of alle.entries()) {
          let rede = st.rede
          for (const a of st.aufgaben) {
            rede = a.rede ?? rede
            const b = a.bild, wo = `${kind} ${nr} ${a.text}`, z = nrn(rede)
            for (const x of [st.rede, st.lob, ...worte(a)]) { expect(x).not.toMatch(/undefined|NaN|ß|\*|·|-\d|\boben\b|\blinks\b|\d{4}|\bmal\b/); rechnungenStimmen(ohneApo(x)) }
            if (a.art === 'schichten') { expect(a.kante).toBe(kante(b)); expect(kante(b, 1)).toBe(a.kante) }
            if (a.art === 'zuordnen') {
              expect(a.karten).toHaveLength(a.figuren.length + 1); expect(new Set(a.richtig).size).toBe(a.figuren.length)
              a.figuren.forEach((f, q) => expect(termWert(a.karten[a.richtig[q]], f.k), wo).toBe((f.schichten ?? f.k) * f.k * f.k + (f.staebe ?? 0) * f.k))
              /* Die Karten haben beim gezeigten Würfel verschiedene Werte */
              expect(new Set(a.karten.map((t) => termWert(t, a.figuren[0].k))).size, wo).toBe(a.karten.length)
            }
            if (a.art === 'vorrat') { expect(a.vorrat).toBe(z[0]); expect(a.richtig).toBe(groesste(a.vorrat)); expect(a.max).toBeGreaterThan(a.richtig) }
            if (a.art === 'wahl') {
              expect(new Set(a.antworten).size).toBe(4); expect(a.tipps.filter(Boolean)).toHaveLength(3); expect(a.tipps[a.richtig]).toBe('')
              if (b.art === 'karten') { const [n1, w1, n2, w2] = z; expect(a.antworten.map((t) => termWert(t, n1) === w1 && termWert(t, n2) === w2)).toEqual(a.antworten.map((_, i) => i === a.richtig)) }
            }
            if (a.art === 'eintragen' && b.art === 'bogen') { b.reihen[0].zahlen.forEach((w, i) => expect(w).toBe(zaehle(z[i]))); a.felder.forEach((f, i) => expect(f.richtig).toBe(zaehle(z[i + 1]) - zaehle(z[i]))) }
            if (a.art === 'term') {
              for (const [t] of a.fallen) expect(treppenTermGleich(t, a.richtig), t).toBe(false)
              if (b.art === 'wuerfel') for (const f of b.figuren) expect(termWert(a.richtig, f.k)).toBe(zaehle(f.k) + (f.einzeln ?? 0) + (f.staebe ?? 0) * f.k)
            }
            if (a.art === 'zahlen') {
              a.fallen.forEach((f, i) => expect(Object.keys(f)).not.toContain(String(a.richtig[i])))
              if (a.text.startsWith('Rechne alle drei')) expect(a.richtig).toEqual([3 * z[0], z[0] * z[0], zaehle(z[0])])
              else if (a.text.includes('vorher')) expect(a.richtig).toEqual([zaehle(z[0]), zaehle(z[1])])
              else { const k = groesste(z[0]); expect(a.richtig).toEqual([zaehle(k), z[0] - zaehle(k)]) }
            }
            if (a.art !== 'zahl') continue
            expect(Object.keys(a.fallen), wo).not.toContain(String(a.richtig))
            expect(a.richtig).toBeGreaterThan(0)
            const soll = a.text.includes('dieser Schicht') ? kante(b) ** 2
              : a.text.includes('ganze Würfel') ? (rede.startsWith('Von einem') ? zaehle(Math.sqrt(z[0])) : zaehle(kante(b)))
              : a.text.includes('an einer Kante') || a.text.startsWith('Welche Zahl wurde') ? groesste(Math.max(...z))
              : a.text.startsWith('Welche Kante') ? groesste(z[0])
              : a.text.startsWith('Du hast') ? zaehle(groesste(nrn(a.text)[0]) + 1) - nrn(a.text)[0]
              : a.text.startsWith('Wie viele Kleinwürfel kommen') ? zaehle(z[1]) - zaehle(z[0])
              : zaehle(nrn(a.text)[0]) + z[0]
            expect(a.richtig, wo).toBe(soll)
            if (a.text.includes('an einer Kante') || a.text.startsWith('Welche Zahl wurde')) expect(zaehle(a.richtig)).toBe(Math.max(...z))
          }
        }
      }
    })
    it(`${niveau}: Hinweise und Tipps verraten die Lösung nicht`, () => {
      for (const kind of KINDER) for (const st of stationen(niveau, kind)) for (const a of st.aufgaben) {
        for (const x of [...a.hinweise, a.tipp]) expect(x).not.toContain('=')
        const loesung = a.art === 'zahl' ? [a.richtig] : a.art === 'zahlen' ? a.richtig : a.art === 'eintragen' ? a.felder.map((f) => f.richtig) : []
        for (const w of loesung.filter((x) => x > 9)) for (const x of [...a.hinweise, a.tipp, ...tipps(a)]) expect(nrn(x), `${kind} ${a.text} ${x}`).not.toContain(w)
        if (a.art === 'term') for (const x of [...a.hinweise, a.tipp, ...tipps(a)]) expect(x.replace(/\s/g, '')).not.toContain(a.richtig)
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['2a', '2b', '2c']) {
        const kinder = Array.from({ length: 30 }, (_, p) => besondereNiveau(niveau, klassenKind(klasse), seedsFuerPlatzBesondere(niveau, klasse, p))[3].stationen)
        for (let i = 0; i < 4; i++) expect(new Set(kinder.map((s) => JSON.stringify(s[i]))).size, kinder[0][i].titel).toBe(30)
        for (const id of ['k7', 'k8']) expect(new Set(Array.from({ length: 30 }, (_, p) => JSON.stringify(kontrolleBesondere(niveau, klassenKind(klasse), 1, p, klasse).find((k) => k.id === id)!.teile.map((t) => t.frage)))).size, id).toBe(30)
      }
    }, 20000)
    it(`${niveau}: Lernkontrolle neu gezählt, drei Hinweise ohne Lösung`, () => {
      for (const kind of KINDER) for (const t of kontrolleBesondere(niveau, kind).filter((k) => k.station?.startsWith('wu')).flatMap((k) => k.teile)) {
        const z = nrn(t.frage), c = z[0], dazu = t.frage.includes('nimmst') ? -1 : 1
        if (t.art === 'term') { for (const n of [2, 3, 5]) expect(termWert(t.richtig, n)).toBe(zaehle(n) + dazu * c); expect(termStimmt(t.richtig.replace('³', '^3'), t.richtig)).toBe(true); for (const f of t.fehler!) expect(termStimmt(f.antwort, t.richtig)).toBe(false) }
        else expect(Number(t.richtig), t.frage).toBe(t.frage.startsWith('Du hast') ? c - zaehle(groesste(c)) : t.frage.includes('besteht') ? zaehle(c) : zaehle(z[1]) + dazu * c)
        expect(new Set(t.hinweise).size).toBe(3)
        for (const h of t.hinweise!) { expect(h).not.toContain('='); if (t.art === 'zahl' && Number(t.richtig) > 9) expect(nrn(h), `${t.frage} ${h}`).not.toContain(Number(t.richtig)) }
        expect((t.fehler ?? []).map((q) => q.antwort)).not.toContain(t.richtig)
        for (const x of [t.frage, ...t.hinweise!, ...(t.fehler ?? []).map((q) => q.text)]) expect(x).not.toMatch(/undefined|NaN|ß|\d{4}|\bmal\b/)
      }
    })
  }
})
