import { describe, expect, it } from 'vitest'
import { hoelzchenPlaetze } from './hoelzchen'
import { PRUEFUNGEN, pruefungenBauen, vorschlag, type PruefungFrageMitLoesung } from './pruefungFragen'
import { termWert } from './termPruefen'
import { PRUEFUNG_BEI_LERNEN } from './pruefung'
import type { Niveau } from './types'

const NIVEAUS: Niveau[] = ['leicht', 'mittel', 'schwer']
const LAEUFE = [1, 77, 4711, 991234567]
const zahlen = (text: string) => (text.match(/(?<![n\d])\d+/g) ?? []).map(Number)
/** Der erste Term im Text nach einem Stichwort */
const terme = (text: string) => text.match(/(?<![\p{L}\d])(?:\d*\([^)]*\)|\d*n(?:[+−]\d+)?)(?!\p{L})/gu) ?? []
const wert = (t: string | undefined, n: number) => termWert(t ?? '', n)!
const suche = (von: number, bis: number, ok: (n: number) => boolean) => Array.from({ length: bis - von + 1 }, (_, i) => von + i).filter(ok)

type F = PruefungFrageMitLoesung
/** Alles, was ein Kind bei dieser Aufgabe liest */
const ganz = (f: F) => [f.frage.frage, ...[...(f.frage.antworten ?? [])].sort()].join(' ')
/** Wert eines Terms mit a, b, c */
const wertAbc = (t: string, w: Record<string, number>) => t.split('+').reduce((s, x) => { const [, z, b] = /^(\d*)([abc]+)$/.exec(x)!; return s + Number(z || 1) * [...b].reduce((p, c) => p * w[c], 1) }, 0)
const zaehle = (l: string[]) => l.reduce<Record<string, number>>((z, x) => ({ ...z, [x]: (z[x] ?? 0) + 1 }), {})
const gleichN = (x: string, y: string) => [2, 5, 11].every((n) => wert(x, n) === wert(y, n))

/** Stimmt die Aussage? Nur aus dem Bild und dem Aufgabentext neu berechnet */
const AUSSAGE: Record<number, (t: string, f: F) => boolean> = {
  0: (t, f) => {
    const form = f.frage.hoelzchen!.form, h = (n: number) => hoelzchenPlaetze(form, n).length, z = zahlen(t)
    if (t.startsWith('Bei jeder')) return [1, 2, 3, 7].every((n) => h(n + 1) - h(n) === z[0])
    if (t.includes('doppelt')) return h(2) === 2 * h(1)
    return t.startsWith('Mit') ? h(z[1]) === z[0] : h(z[0]) === z[1]
  },
  4: (t, f) => {
    const [g, p] = zahlen(f.frage.frage), kosten = (n: number) => g + p * n, z = zahlen(t)
    if (t.startsWith('Für n')) return [1, 4, 9].every((n) => wert(terme(t).find((x) => x !== 'n'), n) === kosten(n))
    if (t.includes('doppelt')) return kosten(z[0]) === 2 * kosten(z[1])
    return t.startsWith('Mit') ? kosten(z[1]) === z[0] : kosten(z[0]) === z[1]
  },
  6: (t, f) => {
    const s = f.frage.strecke!, laenge = (w: Record<string, number>) => s.reduce((x, y) => x + w[y], 0), proben = [{ a: 2, b: 5, c: 11 }, { a: 7, b: 3, c: 1 }]
    if (t.startsWith('Für')) { const w = Object.fromEntries([...t.matchAll(/([abc]) = (\d+)/g)].map((m) => [m[1], Number(m[2])])); return laenge(w) === Number(/ (\d+) lang/.exec(t)![1]) }
    const term = /([\dabc+]*[abc])\.$/.exec(t)![1]
    return proben.every((w) => wertAbc(term, w) === laenge(w) * (t.includes('doppelt') ? 2 : 1))
  },
  8: (t, f) => {
    const { breit, kurz } = f.frage.beet!, x = terme(t)[0]
    expect(f.frage.frage).toContain(`${breit} m breit und n+${kurz} m lang`)
    if (t.startsWith('Für')) { const [n, q] = zahlen(t); return breit * (n + kurz) === q }
    return [2, 5, 11].every((n) => wert(x, n) === (t.includes('Zaun') ? 2 * (breit + n + kurz) : breit * (n + kurz)))
  },
}
/** Die übrigen Aufgaben: Lösung nur aus dem Aufgabentext neu berechnet */
const RECHNUNG: Record<number, (f: F, niveau: Niveau) => void> = {
  1: ({ frage, loesung }) => {
    const z = zahlen(frage.frage), [x, a, y, b] = frage.frage.startsWith('Die Figuren') ? [z[0], z[2], z[1], z[5]] : z
    for (const n of [1, 6, 10]) expect(wert(loesung.richtig, n), frage.frage).toBe(a + (n - x) * ((b - a) / (y - x)))
  },
  2: ({ frage, loesung }) => {
    const [, gross, faktor, klein] = /«Figur (\d+) hat (doppelt|\d+-mal) so viele Plättchen wie Figur (\d+)/.exec(frage.frage)!
    expect(loesung.richtig.startsWith('Ja'), frage.frage).toBe(Number(gross) ** 2 === (faktor === 'doppelt' ? 2 : parseInt(faktor)) * Number(klein) ** 2)
  },
  3: ({ frage, loesung }, niveau) => {
    const z = frage.quadrate!.zusatz ?? 0, h = (n: number) => n * n + z * n, t = zahlen(frage.frage), x = t[t.length - 1]
    expect(frage.frage.includes(z === 1 ? 'einer gelben' : `${z} gelben`)).toBe(z > 0)
    if (niveau === 'leicht') expect(Number(loesung.richtig)).toBe(t[1] ** 2 - t[0] ** 2)
    else if (niveau === 'mittel') expect(Number(loesung.richtig)).toBe(h(x))
    else expect(suche(1, 300, (n) => h(n) === x)).toEqual([Number(loesung.richtig)])
  },
  5: ({ frage, loesung }, niveau) => {
    const z = zahlen(frage.frage)
    if (niveau === 'leicht') expect(z[0] + z[1] * Number(loesung.richtig)).toBe(z[2])
    else if (niveau === 'mittel') {
      const [a, b] = terme(frage.frage).filter((t) => t !== 'n'), n = Number(/braucht (\d+)/.exec(frage.frage)![1])
      expect(wert(a, n)).not.toBe(wert(b, n))
      expect(Number(loesung.richtig)).toBe(Math.min(wert(a, n), wert(b, n)))
    } else expect(suche(1, 300, (n) => z[1] + z[2] * n < z[0] * n)[0]).toBe(Number(loesung.richtig))
  },
  7: ({ frage, loesung }) => {
    const m = /\n(?:(\d+)\((\d*)n\+(\d+)\)|(\d+)n\+(\d+))([+−])(\d+)n([+−])(\d+)$/.exec(frage.frage)!, [k, a, b, a0, b0, , c, , d] = m.slice(1).map((x) => (x === '' ? 1 : Number(x)))
    const v = (n: number) => (m[1] ? k * (a * n + b) : a0 * n + b0) + (m[6] === '+' ? c : -c) * n + (m[8] === '+' ? d : -d)
    for (const n of [2, 5, 11]) expect(wert(loesung.richtig, n), frage.frage).toBe(v(n))
  },
  9: ({ frage, loesung }, niveau) => {
    const z = zahlen(frage.frage), n = Number(loesung.richtig)
    if (niveau === 'leicht') expect(n * z[0] + z[1]).toBe(z[2])
    else expect(z[1] + (n - z[0]) * ((z[3] - z[1]) / (z[2] - z[0]))).toBe(z[4])
  },
}

for (const p of PRUEFUNGEN) for (const niveau of NIVEAUS) {
  describe(`${p.name}, ${p.klasse}, ${niveau}`, () => {
    const klasse = LAEUFE.map((lauf) => pruefungenBauen(p.id, Array.from({ length: 30 }, () => niveau), lauf))
    const alle = klasse.flat(2)
    it('hat genau 10 Aufgaben mit gemischten Arten, jede mit einem eigenen Lernziel', () => {
      for (const blatt of klasse.flat()) {
        expect(blatt).toHaveLength(10)
        expect(new Set(blatt.map((f) => f.frage.titel)).size).toBe(10)
        const z = zaehle(blatt.map((f) => f.frage.art))
        expect(z).toEqual({ mehrfach: 4, term: 2, text: 1, zahl: 3 })
        expect(blatt.flatMap((f, i) => (f.frage.rechenweg ? [i + 1] : []))).toEqual([4, 6, 10])
      }
    })
    it('ist richtig gelöst (aus Text und Bild neu nachgerechnet)', () => {
      for (const blatt of klasse.flat()) blatt.forEach((f, i) => {
        if (f.frage.art !== 'mehrfach') return RECHNUNG[i](f, niveau)
        const stimmt = f.frage.antworten!.flatMap((t, j) => (AUSSAGE[i](t, f) ? [j] : []))
        expect(stimmt.join(','), `${f.frage.frage} ${f.frage.antworten!.join(' | ')}`).toBe(f.loesung.richtig)
        expect(stimmt).toHaveLength(f.frage.stimmen!)
      })
    })
    it('hat beim Ankreuzen genug verschiedene Aussagen und sagt, wie viele stimmen', () => {
      for (const { frage } of alle) if (frage.art === 'mehrfach') {
        expect(new Set(frage.antworten).size, frage.antworten!.join(' | ')).toBe(niveau === 'leicht' ? 4 : 5)
        for (const [i, x] of frage.antworten!.entries()) for (const y of frage.antworten!.slice(i + 1)) if (x.startsWith('Das Beet') && y.startsWith('Das Beet') && gleichN(terme(x)[0] ?? '', terme(y)[0] ?? '')) expect([x, y].some((t) => t.includes('('))).toBe(true)
      }
    })
    it('hat Zahlen als Lösung, die positiv und ganz sind, und nirgends einen Lösungsweg', () => {
      for (const { loesung } of alle) {
        if (loesung.art === 'zahl') expect(loesung.richtig).toMatch(/^[1-9]\d*$/)
        expect(loesung).not.toHaveProperty('weg')
      }
    })
    it('zeigt dem Kind keine Lösung', () => {
      const erlaubt = ['titel', 'frage', 'art', 'punkte', 'antworten', 'etikett', 'feld', 'quadrate', 'beet', 'graph', 'folge', 'tabelle', 'stimmen', 'hoelzchen', 'strecke', 'beispiel', 'rechenweg']
      for (const f of alle) {
        expect(Object.keys(f.frage).filter((k) => !erlaubt.includes(k))).toEqual([])
        if (f.loesung.art === 'term') expect(f.frage.frage).not.toContain(` ${f.loesung.richtig} `)
      }
    })
    it('gibt richtigen Antworten den Punkt (mit Rechenweg entscheidet die Lehrperson), falschen und leeren keinen', () => {
      for (const f of alle) {
        const { richtig, art } = f.loesung
        expect(vorschlag(f.loesung, 1, '').punkte).toBe(0)
        if (art === 'text') { expect(vorschlag(f.loesung, 1, 'Ja, weil').punkte).toBe(null); continue }
        expect(vorschlag(f.loesung, 1, richtig), `${f.frage.frage} ${richtig}`).toEqual(f.frage.rechenweg ? { punkte: null, grund: 'Ergebnis richtig, Rechenweg auf dem Papier anschauen' } : { punkte: 1, grund: 'Richtig' })
        if (art === 'mehrfach') { expect(vorschlag(f.loesung, 1, f.frage.antworten!.map((_, i) => i).join(',')).punkte).toBe(0); continue }
        expect(vorschlag(f.loesung, 1, art === 'zahl' ? String(Number(richtig) + 1) : `${richtig}+1`).punkte).toBe(0)
      }
    })
    it('gibt 30 Kindern lauter verschiedene Aufgaben', () => {
      for (const blaetter of klasse) for (let i = 0; i < 10; i++) expect(new Set(blaetter.map((b) => ganz(b[i]))).size, `Aufgabe ${i + 1}`).toBeGreaterThanOrEqual(12)
      for (const blaetter of klasse) for (let i = 0; i < 10; i++) for (let k = 1; k < 30; k++) for (let n = 1; n <= 4 && n <= k; n++) expect(ganz(blaetter[k][i]), `Kind ${k}, Aufgabe ${i + 1}`).not.toBe(ganz(blaetter[k - n][i]))
    })
    it('hat bei einem neuen Lauf neue Zahlen (Nachprüfung)', () => {
      for (let k = 0; k < 30; k++) expect(JSON.stringify(klasse[0][k])).not.toBe(JSON.stringify(klasse[1][k]))
    })
    it('schreibt sauberes Deutsch und Terme ohne Malzeichen', () => {
      for (const f of alle) for (const t of [...f.frage.frage.split('\n').filter((x) => /[a-z]{3}/.test(x) && !/^Firma|:$/.test(x)), ...(f.loesung.art === 'text' ? [f.loesung.richtig] : []), ...(f.frage.antworten ?? [])]) {
        expect(t).not.toMatch(/ß|undefined|NaN| {2}|\s[.,?!]|(?<!\d)1n|\d ?⋅ ?n|n[+−]0|[+−][+−]/)
        expect(t).toMatch(/[.?]»?$/)
      }
    })
  })
}

describe('Vorschlag der Korrektur', () => {
  it('sagt, wenn der Term stimmt, aber nicht zusammengefasst ist', () => {
    const t = { frage: '', art: 'term', richtig: '7n+12', kurz: true } as const
    expect(vorschlag(t, 1, '6n+5+n+7')).toEqual({ punkte: 0, grund: 'Gleich viel, aber nicht fertig geschrieben' })
    expect(vorschlag(t, 1, '12+7n').punkte).toBe(1)
    expect(vorschlag(t, 1, '7n+11')).toEqual({ punkte: 0, grund: 'Falsch' })
  })
  it('gibt beim Ankreuzen nur den Punkt, wenn alles stimmt', () => {
    const t = { frage: '', art: 'mehrfach', richtig: '0,2,3' } as const
    expect(vorschlag(t, 1, '0,2,3').punkte).toBe(1)
    for (const x of ['0,3', '0,1,3', '0,1,2,3']) expect(vorschlag(t, 1, x).punkte).toBe(0)
  })
  it('nimmt Punkt und Komma', () => {
    expect(vorschlag({ frage: '', art: 'zahl', richtig: '0.75' }, 1, '0,75').punkte).toBe(1)
  })
})

describe('Kachel bei «Lernen»', () => {
  it('zeigt jede Prüfung bei ihrer Klasse', () => {
    expect(PRUEFUNG_BEI_LERNEN.map((p) => [p.vorlageId, p.klasse])).toEqual(PRUEFUNGEN.map((p) => [p.id, p.klasse]))
  })
})

describe('Bruchzeichen', () => {
  const quellen = import.meta.glob(['../**/*.vue', '../**/*.ts', '!../**/*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
  it('gibt es auf der ganzen Seite nicht: 0.5 oder ein richtiger Bruch', () => {
    expect(Object.keys(quellen).length).toBeGreaterThan(100)
    expect(Object.keys(quellen).filter((f) => /[¼-¾⅐-⅞]/.test(quellen[f]))).toEqual([])
  })
})
