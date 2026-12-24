import { describe, expect, it, vi } from 'vitest'
import { klassenKind } from './lernenL1'
import { besondereNiveau, kontrolleBesondere, seedsFuerPlatzBesondere, type Folge, type FolgeAufgabe } from './lernenSek2L2'
import { passtRegel, REGELN, regelTipp, ueberholt, zuwaechse, type Regel } from './lernenSek2L2Regeln'
import { rechnungenStimmen } from './rechnungTest'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const KINDER = Array.from({ length: 300 }, (_, i) => `kind${i}`)
const stationen = (n: (typeof NIVEAUS)[number], kind: string): Folge[] => besondereNiveau(n, kind)[2].stationen.map((s) => s.folge!)
const tipps = (a: FolgeAufgabe): string[] => a.art === 'zahl' ? Object.values(a.fallen) : a.art === 'zahlen' ? a.fallen.flatMap((f) => Object.values(f)) : a.art === 'wahl' ? a.tipps : a.art === 'eintragen' ? a.felder.map((f) => f.tipp) : []
const worte = (a: FolgeAufgabe): string[] => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...tipps(a), ...(a.art === 'wahl' ? a.antworten : []), ...(a.art === 'satz' ? [a.muster] : [])]
const nrn = (t: string) => (t.match(/\d+/g) ?? []).map(Number)
/** Welche Regeln passen? Hier noch einmal eigenständig nachgerechnet */
function passend(w: number[]): string[] {
  const z = w.slice(1).map((x, i) => x - w[i]), l: string[] = []
  if (new Set(z).size === 1) l.push('gleich viel')
  if (z.slice(1).every((x, i) => x - z[i] === 1)) l.push('um 1 grösser')
  if (w.slice(2).every((x, i) => x === w[i] + w[i + 1])) l.push('Summe')
  if (w.slice(1).every((x, i) => x / w[i] === 2)) l.push('doppelt')
  return l
}
/** Lässt sich die Folge mit einer anderen Zahl an der Stelle i zu einer Treppe machen? Die Zahl liegt zwischen ihren Nachbarn */
function verbessert(f: number[], i: number): boolean {
  const von = f[i - 1] ?? 0, zu = f[i + 1] ?? 2 * f[i]
  return Array.from({ length: zu - von + 1 }, (_, x) => f.map((y, k) => (k === i ? von + x : y))).some((w) => passend(w).includes('um 1 grösser'))
}
/** Setzt die Folge nach der genannten Regel fort */
function weiter(satz: string, w: number[], bis: number): number[] {
  const l = [...w]
  while (l.length < bis) { const [x, y] = l.slice(-2); l.push(satz.includes('gleich viel') ? y + (y - x) : satz.includes('um 1 grösser') ? y + (y - x) + 1 : satz.includes('Summe') ? x + y : y + y) }
  return l
}

/* Viele Kinder nachrechnen dauert, wenn der Computer gleichzeitig anderes macht */
vi.setConfig({ testTimeout: 20000 })

describe('2. Sek, Lektion 2, Schritt 3: Welche Regel gilt?', () => {
  it('Regeln erkennen, Tipp zu den ersten zwei Zahlen', () => {
    const p = (w: number[]) => REGELN.filter((x) => passtRegel(x, w))
    expect(p([4, 8, 16, 32])).toEqual<Regel[]>(['doppelt'])
    expect(p([4, 6, 9, 13])).toEqual<Regel[]>(['treppe'])
    expect(p([5, 10, 15])).toEqual<Regel[]>(['gleich', 'fib'])
    expect(p([3, 4, 7, 11])).toEqual<Regel[]>(['fib'])
    expect(regelTipp('doppelt', [2, 4, 7, 11])).toBe('Für die ersten zwei Zahlen stimmt das. Prüfe auch die nächsten.')
    expect(ueberholt(5, 1)).toBe(6)
  })
  for (const niveau of NIVEAUS) {
    it(`${niveau}: jede Folge und jede Lösung neu gerechnet`, () => {
      for (const kind of KINDER) {
        const alle = stationen(niveau, kind)
        expect(alle.filter((s) => s.aufgaben.some((a) => a.art === 'satz'))).toHaveLength(niveau === 'schwer' ? 3 : 0)
        for (const st of alle) for (const a of st.aufgaben) {
          const b = a.bild, wo = `${kind} ${a.text}`
          for (const x of [st.rede, st.lob, ...worte(a)]) { expect(x).not.toMatch(/undefined|NaN|ß|\*|·|-\d|\boben\b|\blinks\b|\d{4}|\bmal\b/); rechnungenStimmen(x) }
          for (const x of [b, a.geloest]) if (x?.art === 'bogen') for (const r of x.reihen) {
            expect(r.zahlen.length, wo).toBeLessThanOrEqual(x.platz)
            if (r.dazu) expect(r.dazu).toHaveLength(r.zahlen.length - 1)
            r.dazu?.forEach((t, i) => { const [p, q] = [r.zahlen[i], r.zahlen[i + 1]]; if (typeof p !== 'number' || typeof q !== 'number' || !t || t === '?') return; expect(t === '⋅ 2' ? 2 * p : p + Number(t.slice(1)), wo).toBe(q); expect(q).toBeGreaterThan(p) })
          }
          if (a.art === 'eintragen' && b.art === 'bogen') for (const f of a.felder) {
            const r = b.reihen[f.r]
            if (f.ort === 'dazu') expect(f.richtig).toBe((r.zahlen[f.i + 1] as number) - (r.zahlen[f.i] as number))
            else { expect(r.zahlen[f.i]).toBe('?'); expect(f.richtig, wo).toBe(weiter(r.name!.replace('Verdoppeln', ''), r.zahlen.slice(0, f.i) as number[], f.i + 1).at(-1)) }
          }
          if (a.art === 'wahl' && !a.schaetzen && b.art === 'bogen') {
            expect(new Set(a.antworten).size).toBe(4); expect(a.tipps.filter(Boolean)).toHaveLength(3); expect(a.tipps[a.richtig]).toBe('')
            const l = passend(b.reihen[0].zahlen as number[])
            if (a.text.includes('zwei Regeln')) { expect(l).toEqual(['gleich viel', 'Summe']); expect(a.antworten[a.richtig]).toMatch(/gleich viel.*Summe/) }
            else { expect(l, wo).toHaveLength(1); expect(a.antworten[a.richtig]).toContain(l[0]) }
          }
          if (a.art === 'sortieren') {
            expect(a.folgen).toHaveLength(niveau === 'leicht' ? 6 : 8)
            expect(new Set(a.folgen.map((x) => x.regel)).size).toBe(4)
            expect(new Set(a.folgen.map((x) => x.zahlen.join())).size).toBe(a.folgen.length)
            for (const x of a.folgen) { expect(passend(x.zahlen)).toEqual([{ gleich: 'gleich viel', treppe: 'um 1 grösser', fib: 'Summe', doppelt: 'doppelt' }[x.regel]]); for (const g of REGELN) if (g !== x.regel) expect(regelTipp(g, x.zahlen)).not.toMatch(/undefined|NaN/) }
          }
          if (a.art === 'finde' && b.art === 'bogen') {
            const f = b.reihen[0].zahlen as number[], z = zuwaechse(f)
            expect(passend(f)).toEqual([])
            expect(z.every((x) => x > 0)).toBe(true)
            /* Nur an dieser einen Stelle lässt sich die Folge verbessern */
            const stellen = f.map((_, i) => i).filter((i) => verbessert(f, i))
            expect(stellen).toEqual([a.falsch])
          }
          if (a.art === 'rennen' && b.art === 'wettlauf') { let n = 1; while (b.b * 2 ** (n - 1) <= b.a * n) n++; expect(a.ziel).toBe(n); expect(n).toBeLessThan(b.bis) }
          if (a.art === 'zahlen' && b.art === 'wettlauf') { expect(a.richtig).toEqual([b.a * (b.stelle + 1), b.b * 2 ** b.stelle]); a.fallen.forEach((f, i) => expect(Object.keys(f)).not.toContain(String(a.richtig[i]))) }
          if (a.art !== 'zahl') continue
          expect(Object.keys(a.fallen), wo).not.toContain(String(a.richtig))
          if (b.art !== 'bogen') throw new Error('Bögen fehlen')
          const w = b.reihen[0].zahlen as number[]
          if (a.text.startsWith('Schreibe beide Folgen')) { const [A, B] = b.reihen.map((r) => r.zahlen as number[]); let n = 1; while (B[0] * 2 ** (n - 1) <= A[0] * n) n++; expect(a.richtig).toBe(n) }
          else if (a.text.includes('an die Stelle')) { const i = b.hell![1]; expect(passend(w.map((x, k) => (k === i ? a.richtig : x)))).toEqual(['um 1 grösser']) }
          else expect(passend(w.map((x) => ((x as unknown) === '?' ? a.richtig : x))), wo).toHaveLength(1)
        }
        /* Zwei Anfangszahlen, drei Regeln: wirklich drei verschiedene Zahlen */
        for (const a of alle[2].aufgaben) if (a.art === 'eintragen') expect(new Set(a.felder.map((f) => f.richtig)).size).toBe(a.felder.length)
      }
    })
    it(`${niveau}: Hinweise und Tipps verraten die Lösung nicht`, () => {
      for (const kind of KINDER) for (const st of stationen(niveau, kind)) for (const a of st.aufgaben) {
        for (const x of [...a.hinweise, a.tipp]) expect(x).not.toContain('=')
        const loesung = a.art === 'zahl' ? [a.richtig] : a.art === 'zahlen' ? a.richtig : a.art === 'eintragen' ? a.felder.map((f) => f.richtig) : []
        for (const w of loesung.filter((x) => x > 9)) for (const x of [...a.hinweise, a.tipp, ...tipps(a)]) expect(nrn(x), `${kind} ${a.text} ${x}`).not.toContain(w)
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['2a', '2b', '2c']) {
        const kinder = Array.from({ length: 30 }, (_, p) => besondereNiveau(niveau, klassenKind(klasse), seedsFuerPlatzBesondere(niveau, klasse, p))[2].stationen)
        for (let i = 0; i < 4; i++) expect(new Set(kinder.map((s) => JSON.stringify(s[i]))).size, kinder[0][i].titel).toBe(30)
        for (const id of niveau === 'leicht' ? ['k5'] : ['k5', 'k6']) expect(new Set(Array.from({ length: 30 }, (_, p) => JSON.stringify(kontrolleBesondere(niveau, klassenKind(klasse), 1, p, klasse).find((k) => k.id === id)!.teile.map((t) => t.frage)))).size, id).toBe(30)
      }
    })
    it(`${niveau}: Lernkontrolle neu gerechnet, drei Hinweise ohne Lösung`, () => {
      for (const kind of KINDER) for (const t of kontrolleBesondere(niveau, kind).filter((k) => k.station?.startsWith('re')).flatMap((k) => k.teile)) {
        const z = nrn(t.frage), anfang = t.frage.startsWith('Eine Folge beginnt') ? z.slice(0, t.art === 'wahl' ? 4 : 2) : z.slice(0, 4)
        if (t.art === 'wahl') { const l = passend(anfang); expect(l).toHaveLength(1); expect(t.antworten![Number(t.richtig)]).toContain(l[0]) }
        else if (t.frage.includes('sollte')) {
          const f = z.slice(0, 6), i = f.findIndex((_, k) => verbessert(f, k))
          if (t.frage.endsWith('Welche?')) expect(Number(t.richtig)).toBe(f[i]); else expect(passend(f.map((y, m) => (m === i ? Number(t.richtig) : y)))).toEqual(['um 1 grösser'])
        }
        else if (t.frage.startsWith('Die Folge')) expect(Number(t.richtig)).toBe(weiter(passend(anfang)[0], anfang, 5)[4])
        else expect(Number(t.richtig), t.frage).toBe(weiter(t.frage, anfang, 6)[t.frage.includes('fünfte') ? 4 : 5])
        expect(new Set(t.hinweise).size).toBe(3)
        for (const h of t.hinweise!) { expect(h).not.toContain('='); if (t.art === 'zahl' && Number(t.richtig) > 9) expect(nrn(h), `${t.frage} ${h}`).not.toContain(Number(t.richtig)) }
        expect((t.fehler ?? []).map((q) => q.antwort)).not.toContain(t.richtig)
        for (const x of [t.frage, ...t.hinweise!, ...(t.fehler ?? []).map((q) => q.text)]) expect(x).not.toMatch(/undefined|NaN|ß|\d{4}|\bmal\b/)
      }
    })
  }
})
