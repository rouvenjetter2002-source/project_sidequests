import { describe, expect, it } from 'vitest'
import { termStation, type Regel } from './lernenL1'
import { hoelzchenAnzahl } from './hoelzchen'
import { termGleich, termWert } from './termPruefen'

const niveaus = ['leicht', 'mittel', 'schwer'] as const
const nrs = [1, 2, 3, 4, 5, 6] as const
/** Zahl der Figur n aus dem Bild nachgerechnet (Zahlenreihe: nur Figur 1 bis 4) */
const anzahlAus = (d: Regel, n: number): number => {
  const b = d.bild
  if (b.art === 'plaettchen') return b.s + b.k * n
  if (b.art === 'hoelzchen') return hoelzchenAnzahl(b.form, n)
  if (b.art === 'quadrat') return n * n + (b.zusatz ?? 0) * n
  return (b.reihen[0].zahlen as number[])[n - 1]
}
/** Wert für Figur n, auch wenn das Bild nur wenige Figuren zeigt: aus Figur 1 und 2 */
const wertAus = (d: Regel, n: number) => anzahlAus(d, 1) + (anzahlAus(d, 2) - anzahlAus(d, 1)) * (n - 1)

describe('Schritt 3: Die Regel als Term (d1 bis d6)', () => {
  it('Aufbau: Sätze passen zu den Lücken, Auswahl hat 4 verschiedene Antworten mit genau einer richtigen, Führung nach Niveau', () => {
    for (const niveau of niveaus) for (const nr of nrs) for (let k = 0; k < 120; k++) {
      const d = termStation(nr, `kind${k % 6}`, 1 + k * 31, niveau)
      expect(d.aufgaben.length).toBeGreaterThanOrEqual(niveau === 'leicht' ? 2 : 3)
      const f = d.aufgaben.map((a) => a.fuehrung)
      if (niveau === 'leicht') expect(f.every((x) => x === undefined)).toBe(true)
      if (niveau === 'mittel') { expect(f[0]).toBe('zeigen'); expect(f[1]).toBe('zusammen') }
      if (niveau === 'schwer') expect(f[0]).toBe('allein')
      for (const a of d.aufgaben) {
        expect(a.teile).toHaveLength(a.luecken.length + 1)
        expect(a.hinweise.length).toBeGreaterThan(0)
        if (a.fuehrung === 'zeigen') expect(a.beispiel).toBeTruthy()
        if (a.frei) { expect(a.frei.muster.length).toBeGreaterThan(20); expect(a.luecken).toHaveLength(0) }
        for (const l of a.luecken) {
          if (l.art === 'wahl') {
            expect(l.optionen!.length).toBeGreaterThanOrEqual(4)
            expect(new Set(l.optionen).size).toBe(l.optionen!.length)
            expect(l.optionen!.filter((o) => o === l.richtig)).toHaveLength(1)
          } else if (l.art === 'zahl') expect(Number.isInteger(Number(l.richtig))).toBe(true)
          else if (l.art === 'term') expect(termWert(l.richtig, 3)).not.toBeNull()
        }
      }
    }
  })

  it('Der Term stimmt für jede Figur der Reihe (aus dem Bild nachgerechnet); in der Auswahl ist nur ein Term richtig', () => {
    for (const niveau of niveaus) for (const nr of [3, 4, 5, 6] as const) for (let k = 0; k < 150; k++) {
      const d = termStation(nr, `kind${k % 6}`, 1 + k * 37, niveau)
      for (const a of d.aufgaben) for (const l of a.luecken) {
        if (l.art === 'term' || (l.art === 'wahl' && l.optionen!.every((o) => /^[0-9n+]*n[0-9n+]*$/.test(o)))) {
          for (const n of [1, 2, 3, 4]) expect(termWert(l.richtig, n), `${niveau} d${nr} ${l.richtig}`).toBe(anzahlAus(d, n))
          if (l.art === 'wahl') expect(l.optionen!.filter((o) => termGleich(o, l.richtig))).toHaveLength(1)
        }
      }
    }
  })

  it('Rechenaufgaben nachgerechnet: Startstück, Zuwachs und Ergebnisse stimmen', () => {
    for (const niveau of niveaus) for (let k = 0; k < 150; k++) {
      const kind = `kind${k % 6}`
      const s = 1 + k * 41
      const d1 = termStation(1, kind, s, niveau)
      const z = anzahlAus(d1, 2) - anzahlAus(d1, 1)
      const s0 = anzahlAus(d1, 1) - z
      expect(Number(d1.aufgaben[0].luecken[0].richtig)).toBe(s0)
      expect(d1.aufgaben[1].luecken.map((l) => Number(l.richtig))).toEqual([s0, z])
      const m = Number(/Figur (\d+) rechnest/.exec(d1.aufgaben[1].teile[0])![1])
      expect(Number(d1.aufgaben[2].luecken[0].richtig)).toBe(s0 + m * z)
      if (niveau !== 'leicht') {
        const gross = d1.aufgaben.find((a) => /^Figur \d+ hat $/.test(a.teile[0]))!
        const m2 = Number(/^Figur (\d+) hat /.exec(gross.teile[0])![1])
        expect(Number(gross.luecken[0].richtig)).toBe(s0 + m2 * z)
      }
      const bau = d1.aufgaben.find((a) => / \+ \d+ ⋅ $/.test(a.teile[1] ?? '') && /^Figur \d: $/.test(a.teile[0]))!
      expect(bau.luecken.map((l) => Number(l.richtig))).toEqual([s0, z])
      for (const l of bau.luecken) if (l.art === 'karte') expect(bau.karten).toContain(l.richtig)
      if (bau.luecken[0].art === 'karte') expect(bau.karten!.length).toBeGreaterThan(2)
      const d2 = termStation(2, kind, s, niveau)
      const p1 = Number(/^Figur (\d+): /.exec(d2.aufgaben[0].teile[0])![1])
      expect(d2.aufgaben[0].luecken.map((l) => Number(l.richtig))).toEqual([wertAus(d2, 1) - (wertAus(d2, 2) - wertAus(d2, 1)), wertAus(d2, 2) - wertAus(d2, 1), wertAus(d2, p1)])
      const p2 = Number(/^Figur (\d+): /.exec(d2.aufgaben[1].teile[0])![1])
      expect(Number(d2.aufgaben[1].luecken[0].richtig)).toBe(wertAus(d2, p2))
      const tab = d2.aufgaben.find((a) => a.luecken.length === 3 && /^Figur \d+: $/.test(a.teile[0]) && /^\. Figur/.test(a.teile[1]))!
      const ps = [tab.teile[0], tab.teile[1], tab.teile[2]].map((t) => Number(/Figur (\d+): $/.exec(t)![1]))
      expect(tab.luecken.map((l) => Number(l.richtig))).toEqual(ps.map((x) => wertAus(d2, x)))
      const d4 = termStation(4, kind, s, niveau)
      const q = Number(/n = (\d+) in/.exec(d4.aufgaben[0].teile[0])![1])
      expect(Number(d4.aufgaben[0].luecken[0].richtig)).toBe(anzahlAus(d4, q))
      const zz = anzahlAus(d4, 2) - anzahlAus(d4, 1)
      expect(Number(d4.aufgaben[1].luecken[0].richtig)).toBe(zz * q)
      if (niveau === 'schwer') {
        const last = d4.aufgaben.find((a) => /^\d+ \S+ hat Figur $/.test(a.teile[0]))!
        const wert = Number(/^(\d+) /.exec(last.teile[0])![1])
        expect(wert).toBe(wertAus(d4, Number(last.luecken[0].richtig)))
      }
      if (niveau !== 'leicht') {
        const e2 = d4.aufgaben.find((a) => /^Setze n = (\d+) in .* ein\. Das Ergebnis ist $/.test(a.teile[0]) && a !== d4.aufgaben[0])!
        const q2 = Number(/n = (\d+) in/.exec(e2.teile[0])![1])
        expect(Number(e2.luecken[0].richtig)).toBe(anzahlAus(d4, q2))
      }
      const d3 = termStation(3, kind, s, niveau)
      const kt = d3.aufgaben.find((a) => a.teile[0] === 'Der Term heisst ' && a.luecken.length === 2)
      if (kt) {
        const zz3 = anzahlAus(d3, 2) - anzahlAus(d3, 1)
        expect(kt.luecken.map((l) => l.richtig)).toEqual([`${zz3}n`, String(anzahlAus(d3, 1) - zz3)])
        for (const l of kt.luecken) expect(kt.karten).toContain(l.richtig)
        expect(new Set(kt.karten).size).toBe(kt.karten!.length)
      }
      const d6 = termStation(6, kind, s, niveau)
      const zahlen = d6.bild.art === 'zahlen' ? (d6.bild.reihen[0].zahlen as number[]) : []
      expect(Number(d6.aufgaben[0].luecken[0].richtig)).toBe(zahlen[1] - zahlen[0])
      expect(Number(d6.aufgaben[1].luecken[0].richtig)).toBe(zahlen[0] - (zahlen[1] - zahlen[0]))
      if (niveau !== 'leicht') {
        const mm = Number(/Figur (\d+) genau/.exec(d6.aufgaben[3].teile[0])![1])
        expect(Number(d6.aufgaben[3].luecken[0].richtig)).toBe(zahlen[0] + (zahlen[1] - zahlen[0]) * (mm - 1))
      }
    }
  })

  it('Keine Malzeichen bei Buchstaben, Hinweis 1 und 2 und der Tipp nennen nie die gesuchte Zahl', () => {
    for (const niveau of niveaus) for (const nr of nrs) for (let k = 0; k < 100; k++) {
      const d = termStation(nr, `kind${k % 6}`, 1 + k * 59, niveau)
      const alles = JSON.stringify(d)
      expect(alles, `d${nr} ${niveau}`).not.toMatch(/\dn?\s*[⋅·*]\s*n|n\s*[⋅·*]/)
      for (const a of d.aufgaben) for (const l of a.luecken) {
        if (l.art !== 'zahl' || Number(l.richtig) < 10) continue
        const re = new RegExp(`(^|[^\\d])${l.richtig}([^\\d]|$)`)
        for (const h of a.hinweise.slice(0, 2)) expect(h, `d${nr} ${niveau}`).not.toMatch(re)
        expect(a.tipp, `d${nr} ${niveau}`).not.toMatch(re)
      }
    }
  })

  it('Jedes Kind bekommt andere Aufgaben', () => {
    for (const niveau of niveaus) for (const nr of nrs) {
      const gesehen = new Set<string>()
      for (let k = 0; k < 30; k++) { const d = termStation(nr, `kind${k}`, 5, niveau); gesehen.add(JSON.stringify([d.bild, d.aufgaben.map((a) => [a.teile, a.luecken.map((l) => [l.richtig, [...(l.optionen ?? [])].sort()])])])) }
      expect(gesehen.size, `d${nr} ${niveau}`).toBeGreaterThanOrEqual(10)
    }
  })

  it('d5 und d6: neue Aufgaben nachgerechnet', () => {
    for (const niveau of niveaus) for (let k = 0; k < 150; k++) {
      const d5 = termStation(5, `kind${k % 6}`, 1 + k * 43, niveau)
      const zw = d5.aufgaben.find((a) => /^Der falsche Term /.test(a.teile[0]) && /Er stimmt $/.test(a.teile[0]))!
      const [, term, n1, w1, , w2, r1, r2] = /^Der falsche Term (\S+) gibt für n = (\d+) die Zahl (\d+) und für n = (\d+) die Zahl (\d+)\. Die Reihe zeigt (\d+) und (\d+)\./.exec(zw.teile[0])!
      expect(termWert(term, Number(n1))).toBe(Number(w1))
      expect(termWert(term, Number(n1) + 1)).toBe(Number(w2))
      expect(anzahlAus(d5, Number(n1))).toBe(Number(r1))
      expect(anzahlAus(d5, Number(n1) + 1)).toBe(Number(r2))
      const ok1 = Number(w1) === Number(r1)
      const ok2 = Number(w2) === Number(r2)
      const soll = ok1 && ok2 ? 'für beide Figuren' : ok1 ? `nur für Figur ${n1}` : ok2 ? `nur für Figur ${Number(n1) + 1}` : 'für keine der beiden Figuren'
      expect(zw.luecken[0].richtig).toBe(soll)
      const d6 = termStation(6, `kind${k % 6}`, 1 + k * 43, niveau)
      const zahlen = d6.bild.art === 'zahlen' ? (d6.bild.reihen[0].zahlen as number[]) : []
      const re = d6.aufgaben.find((a) => /^Welche Reihe gehört zum Term /.test(a.teile[0]))!
      expect(re.luecken[0].richtig).toBe(zahlen.join(', '))
      expect(new Set(re.luecken[0].optionen).size).toBe(4)
      const mm = d6.aufgaben.find((a) => /^Mit deinem Term hat Figur \d+ genau $/.test(a.teile[0]))!
      const mn = Number(/Figur (\d+) genau/.exec(mm.teile[0])![1])
      expect(Number(mm.luecken[0].richtig)).toBe(zahlen[0] + (zahlen[1] - zahlen[0]) * (mn - 1))
    }
  })
})
