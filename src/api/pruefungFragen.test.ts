import { describe, expect, it } from 'vitest'
import { PRUEFUNGEN, pruefungenBauen, vorschlag } from './pruefungFragen'
import { termWert } from './termPruefen'
import type { Niveau } from './types'

const NIVEAUS: Niveau[] = ['leicht', 'mittel', 'schwer']
const LAEUFE = [1, 77, 4711, 991234567]
const zahlen = (text: string) => (text.match(/(?<![n\d])\d+/g) ?? []).map(Number)
/** Der erste Term im Text nach einem Stichwort */
const terme = (text: string) => text.match(/(?<![\p{L}\d])(?:\d*\([^)]*\)|\d*n(?:[+−]\d+)?)(?!\p{L})/gu) ?? []
const wert = (t: string | undefined, n: number) => termWert(t ?? '', n)!
const suche = (von: number, bis: number, ok: (n: number) => boolean) => Array.from({ length: bis - von + 1 }, (_, i) => von + i).filter(ok)

/** Rechnet die Lösung nur aus dem Aufgabentext neu aus: Zahl, oder bei Termen der Wert für n */
const NACHRECHNEN: Record<string, ((f: string, n: number) => number)[]> = {
  leicht: [
    (f) => { const [, a, , b, N] = zahlen(f); return a + (N - 1) * ((b - a) / 2) },
    (f) => [1, 2, 3].reduce((s, n) => s + wert(terme(f)[0], n), 0),
    (f) => { const [a, b] = zahlen(f); return b * b - a * a },
    (f) => { const [k, , , , , , N] = zahlen(f); return N * N - k * N },
    (f) => { const [g, p, hat, n] = zahlen(f); return hat - g - p * n },
    (f) => { const t = terme(f).find((x) => x !== 'n')!, [a, b] = zahlen(f.slice(f.indexOf('zuerst'))); return wert(t, a) + wert(t, b) },
    (f, n) => { const [a, b] = zahlen(f); return (f.includes('aus zwei ') ? 2 : 3) * (a * n + b) },
    (f) => { const [, t, e] = /Term (\S+) ergibt (\d+)/.exec(f)!; const l = suche(0, 200, (n) => wert(t, n) === Number(e)); expect(l).toHaveLength(1); return l[0] },
    (f, n) => { const [, a, b, c] = /ist (\d+) m breit und n\+(\d+) m lang.*?ist (\d+) m breit und n m lang/.exec(f)!.map(Number); return a * (n + b) + c * n },
    (f) => { const [a, k, c, e] = zahlen(f); const l = suche(0, 200, (n) => (n + a) * k - c === e); expect(l).toHaveLength(1); return l[0] },
  ],
  mittel: [
    (f) => { const [, a, , b, hat] = zahlen(f); return Math.max(...suche(1, 500, (n) => a + (n - 1) * (b - a) <= hat)) },
    (f, n) => { const [x, a, y, b] = zahlen(f); return a + (n - x) * ((b - a) / (y - x)) },
    (f) => { const [q, d] = zahlen(f), m = Math.sqrt(q); expect(Number.isInteger(m)).toBe(true); return (m + d) ** 2 - q },
    (f) => { const [z, g] = zahlen(f); const l = suche(1, 200, (n) => n * n + z * n === g); expect(l).toHaveLength(1); return l[0] },
    (f) => { const [a, x, b, y, n] = zahlen(f); return x + (n - a) * ((y - x) / (b - a)) },
    (f) => { const [a, b] = terme(f).filter((t) => t !== 'n'), n = Number(/braucht (\d+)/.exec(f)![1]); return Math.abs(wert(a, n) - wert(b, n)) },
    (f, n) => { const [h] = zahlen(f), hoch = f.includes('doppelt') ? 2 * n + h : n + h; return 2 * n + 2 * hoch },
    (f, n) => { const [a, b, c] = terme(f.slice(f.indexOf('Steine:'))).map((t) => wert(t, n)); return a + 2 * b + c },
    (f, n) => { const b = Number(/und (\d+) m breit/.exec(f)![1]); return 2 * (wert(terme(f)[0], n) / b) + 2 * b },
    (f, n) => { const [a, k, c, t] = zahlen(f); return ((n + a) * k - c) / t },
  ],
  schwer: [
    (f) => { const [, a, , b] = zahlen(f.slice(f.indexOf('Reihe B'))); const l = suche(1, 500, (n) => wert(terme(f)[0], n) === a + (n - 1) * (b - a)); expect(l).toHaveLength(1); return l[0] },
    (f, n) => { const [x, a, y, b] = zahlen(f), k = (b - a) / (y - x), g = (m: number) => a + (m - x) * k; return g(n) + g(n + 1) },
    (f) => { const m = suche(2, 200, (x) => x * x - (x - 1) ** 2 === zahlen(f)[0])[0]; return (f.includes('hat die zweite') ? m : f.includes('danach') ? m + 1 : m - 1) ** 2 },
    (f) => { const [z] = zahlen(f), t = /Term (\S+)\. /.exec(f)![1]; const l = suche(1, 200, (n) => n * n + z * n === wert(t, n)); expect(l).toHaveLength(1); return l[0] },
    (f) => { const [a, x, b, y, hat] = zahlen(f), p = (y - x) / (b - a); return Math.max(...suche(0, 500, (n) => x + (n - a) * p <= hat)) },
    (f) => { const [e, g, r, z] = zahlen(f); return suche(1, 500, (n) => e * n - (g + r * n) >= z)[0] },
    (f, n) => { const [l, s] = terme(f), k = ['zwei', 'drei', 'vier'].findIndex((x) => f.includes(`${x} Stücke`)) + 2; return wert(l, n) - k * wert(s, n) },
    (f) => { const [a, b] = terme(f); const l = suche(0, 300, (n) => wert(a, n) === wert(b, n)); expect(l).toHaveLength(1); return l[0] },
    (f, n) => { const [, a, x, c, y] = /ist (\d+) m breit und (\S+) m lang.*?Platz, (\d+) m breit und (\S+) m lang/.exec(f)!; return Number(a) * wert(x, n) - Number(c) * wert(y, n) },
    (f, n) => { const [, b, c, k] = /n, (\S+) und (\S+)\. .*? mal (\d+)/.exec(f)!; return (n + wert(b, n) + wert(c, n)) * Number(k) },
  ],
}

for (const p of PRUEFUNGEN) for (const niveau of NIVEAUS) {
  describe(`${p.name}, ${p.klasse}, ${niveau}`, () => {
    const klasse = LAEUFE.map((lauf) => pruefungenBauen(p.id, Array.from({ length: 30 }, () => niveau), lauf))
    const alle = klasse.flat(2)
    it('hat genau 10 Aufgaben mit je einer Antwort', () => {
      for (const blatt of klasse.flat()) {
        expect(blatt).toHaveLength(10)
        for (const f of blatt) expect((f.frage.frage.match(/\?|Schreibe/g) ?? []).length, f.frage.frage).toBeLessThanOrEqual(2)
        for (const f of blatt) expect((f.frage.frage.match(/\?/g) ?? []).length, f.frage.frage).toBeLessThanOrEqual(1)
      }
    })
    it('ist richtig gelöst (aus dem Text neu nachgerechnet)', () => {
      for (const blatt of klasse.flat()) blatt.forEach((f, i) => {
        const soll = NACHRECHNEN[niveau][i]
        if (f.loesung.art === 'zahl') expect(soll(f.frage.frage, 0), f.frage.frage).toBe(Number(f.loesung.richtig))
        else for (const n of [2, 5, 11]) expect(soll(f.frage.frage, n), `${f.frage.frage} n = ${n}`).toBe(wert(f.loesung.richtig, n))
      })
    })
    it('hat Lösungen, die positiv und ganz sind, und im Lösungsweg steht das Ergebnis', () => {
      for (const f of alle) {
        if (f.loesung.art === 'zahl') expect(f.loesung.richtig).toMatch(/^[1-9]\d*$/)
        expect(f.loesung.weg, f.frage.frage).toContain(f.loesung.richtig)
      }
    })
    it('zeigt dem Kind keine Lösung', () => {
      const erlaubt = ['titel', 'frage', 'art', 'punkte', 'antworten', 'etikett', 'feld', 'quadrate', 'beet', 'graph', 'folge', 'tabelle']
      for (const f of alle) {
        expect(Object.keys(f.frage).filter((k) => !erlaubt.includes(k))).toEqual([])
        if (f.loesung.art === 'term') expect(f.frage.frage).not.toContain(` ${f.loesung.richtig} `)
      }
    })
    it('gibt richtigen Antworten die vollen Punkte, falschen und leeren keine', () => {
      for (const f of alle) {
        const { richtig, art } = f.loesung
        expect(vorschlag(f.loesung, 2, richtig), `${f.frage.frage} ${richtig}`).toEqual({ punkte: 2, grund: 'Richtig' })
        expect(vorschlag(f.loesung, 2, '').punkte).toBe(0)
        expect(vorschlag(f.loesung, 2, art === 'zahl' ? String(Number(richtig) + 1) : `${richtig}+1`).punkte).toBe(0)
      }
    })
    it('gibt 30 Kindern lauter verschiedene Aufgaben', () => {
      for (const blaetter of klasse) for (let i = 0; i < 10; i++) expect(new Set(blaetter.map((b) => b[i].frage.frage)).size, `Aufgabe ${i + 1}`).toBeGreaterThanOrEqual(12)
      for (const blaetter of klasse) for (let i = 0; i < 10; i++) for (let k = 1; k < 30; k++) for (let n = 1; n <= 4 && n <= k; n++) expect(blaetter[k][i].frage.frage, `Kind ${k}, Aufgabe ${i + 1}`).not.toBe(blaetter[k - n][i].frage.frage)
    })
    it('hat bei einem neuen Lauf neue Zahlen (Nachprüfung)', () => {
      for (let k = 0; k < 30; k++) expect(JSON.stringify(klasse[0][k])).not.toBe(JSON.stringify(klasse[1][k]))
    })
    it('schreibt sauberes Deutsch und Terme ohne Malzeichen', () => {
      for (const f of alle) for (const t of [f.frage.frage, f.loesung.weg]) {
        expect(t).not.toMatch(/ß|undefined|NaN| {2}|\s[.,?!]|(?<!\d)1n|\d ?⋅ ?n|n[+−]0|[+−][+−]/)
        expect(t).toMatch(/[.?]$/)
      }
    })
  })
}

describe('Vorschlag der Korrektur', () => {
  it('gibt die halben Punkte, wenn der Term stimmt, aber nicht zusammengefasst ist', () => {
    const t = { frage: '', art: 'term', richtig: '7n+12', kurz: true } as const
    expect(vorschlag(t, 2, '6n+5+n+7').punkte).toBe(1)
    expect(vorschlag(t, 2, '12+7n').punkte).toBe(2)
    expect(vorschlag(t, 2, '7n+11').punkte).toBe(0)
  })
  it('nimmt Punkt und Komma', () => {
    expect(vorschlag({ frage: '', art: 'zahl', richtig: '0.75' }, 1, '0,75').punkte).toBe(1)
  })
})
