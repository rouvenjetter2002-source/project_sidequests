import { describe, expect, it } from 'vitest'
import { klassenKind } from './lernenL1'
import { kontrolleL2, lektion2Niveau, seedsFuerPlatzL2, tabelleStation, wachstumStation } from './lernenL2'
import type { Regel } from './lernenL1'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const SEEDS = ['t0', 't1', 't2', 't3', 't4', 't5', 'g0', 'g1', 'g2', 'g3', 'g4', 'g5']
const stationen = (niveau: (typeof NIVEAUS)[number], samen: number) => lektion2Niveau(niveau, 'test', Object.fromEntries(SEEDS.map((i) => [i, samen]))).flatMap((s) => s.stationen).filter((st) => st.regel)
const alleTexte = (g: Regel): string[] => [
  g.rede, g.auftrag, g.lob, g.bildText, ...(g.einstieg?.saetze ?? []),
  ...g.aufgaben.flatMap((a) => [...a.teile, a.tipp, ...a.hinweise, a.auftragText ?? '', ...a.luecken.flatMap((l) => [...(l.optionen ?? []), l.richtig])]),
]
const erste = (g: Regel) => (g.bild.art === 'zahlen' ? g.bild.reihen[0].zahlen : [])
const abstaende = (z: (number | null)[]) => z.slice(1).map((x, i) => (x !== null && z[i] !== null ? x - (z[i] as number) : null))
const art = (d: number[]) => (d.every((x) => x === d[0]) ? 'gleich' : d.every((x, i) => i === 0 || x > d[i - 1]) ? 'mehr' : d.every((x, i) => i === 0 || x < d[i - 1]) ? 'weniger' : '?')
const A_ART = { gleich: 'Ja, es kommt jedes Mal gleich viel dazu.', mehr: 'Nein, es kommt jedes Mal mehr dazu.', weniger: 'Nein, es kommt jedes Mal weniger dazu.' }
/** Aus den bekannten Zahlen einer Tabellenzeile Startstück und Zuwachs zurückrechnen (zwei bekannte Nachbarn) */
function sk(z: (number | null)[]): { s: number; k: number } {
  const f = z.findIndex((x, i) => x !== null && z[i + 1] !== null && z[i + 1] !== undefined)
  const k = (z[f + 1] as number) - (z[f] as number)
  return { k, s: (z[f] as number) - k * (f + 1) }
}

describe('Lektion 2, Schritte 1 und 2 (Regel-Stationen wie in Lektion 1)', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Aufbau, Sprache, Hinweis 1 verrät nichts (30 Würfe)`, () => {
      for (let samen = 1; samen <= 30; samen++) {
        for (const st of stationen(niveau, samen)) {
          const g = st.regel!
          const ort = `${niveau} ${st.id} samen ${samen}`
          /* Einstieg der Lehrperson nur bei mittel und schwer, mit einem Zuwachs, der nicht der der Aufgabe ist */
          expect(!!g.einstieg, ort).toBe(niveau !== 'leicht')
          expect(g.aufgaben.length, ort).toBeGreaterThanOrEqual(2)
          expect(g.aufgaben.filter((a) => a.imBild).length, ort).toBeLessThanOrEqual(1)
          expect(typeof g.ersatz, ort).toBe('function')
          for (const a of g.aufgaben) {
            expect(a.teile.length, ort).toBeGreaterThanOrEqual(a.luecken.length > 0 ? 2 : 1)
            for (const l of a.luecken) if (l.art === 'wahl') {
              expect(l.optionen!.length, ort).toBeGreaterThanOrEqual(4)
              expect(new Set(l.optionen).size, ort).toBe(l.optionen!.length)
              expect(l.optionen, ort).toContain(l.richtig)
            }
            /* Hinweis 1 nennt keine Lösung */
            for (const l of a.luecken) if (l.art === 'zahl') expect(new RegExp(`(^|\\D)${l.richtig}(\\D|$)`).test(a.hinweise[0].replace(/Figur \d+/g, 'Figur')), `${ort}: ${a.hinweise[0]}`).toBe(false)
          }
          for (const x of alleTexte(g)) { expect(x, ort).not.toMatch(/[*ß]|\d\s*·\s*\d/); expect(x, ort).not.toMatch(/^\s*(Richtig|Nicht ganz)/) }
          /* Der Einstieg ist eine Reihe mit Zuwachs */
          const e = g.einstieg
          if (e && !e.dazu) { expect(e.reihe[1] - e.reihe[0], ort).toBe(e.e); expect(e.reihe[3] - e.reihe[2], ort).toBe(e.e) }
          if (e?.dazu) e.dazu.forEach((d, i) => expect(e.reihe[i + 1] - e.reihe[i], ort).toBe(d))
          /* Die erste Zahlen-Reihe zeigt nie die Antwort einer Lücke im Bild */
          if (g.bild.art === 'zahlen') for (const a of g.aufgaben) for (const i of a.imBild ?? []) expect(g.bild.reihen[0].zahlen[i], ort).toBeNull()
        }
      }
    })
    it(`${niveau}: Zahlen im Schritt bleiben unter 130`, () => {
      for (let samen = 1; samen <= 30; samen++) for (const st of stationen(niveau, samen)) for (const a of st.regel!.aufgaben) for (const l of a.luecken) if (l.art === 'zahl') expect(Number(l.richtig)).toBeLessThan(130)
    })
    it(`${niveau}: Schritt 1 rechnet richtig (Tabelle, Karten, Fehler, Regel, weiter)`, () => {
      for (let samen = 1; samen <= 60; samen++) {
        for (const nr of [1, 2, 3, 4, 5] as const) {
          const g = tabelleStation(nr, 'test', samen, niveau).regel!
          const z = erste(g)
          const ort = `${niveau} t${nr} samen ${samen}`
          if (nr === 3) {
            /* Genau eine Zahl passt nicht zu ihren Nachbarn */
            const a0 = g.aufgaben[0]
            const fe = Number(a0.luecken[0].richtig.replace('Figur ', ''))
            const richtigWert = Number(g.aufgaben[1].luecken[0].richtig)
            const korrigiert = z.map((x, i) => (i === fe - 1 ? richtigWert : x))
            expect(new Set(abstaende(korrigiert)).size, ort).toBe(1)
            expect(z[fe - 1], ort).not.toBe(richtigWert)
            continue
          }
          const { s, k } = nr === 2 ? { s: (z[0] as number) - (Number(g.aufgaben[0].luecken[0].richtig) - (z[0] as number)), k: Number(g.aufgaben[0].luecken[0].richtig) - (z[0] as number) } : sk(z)
          expect(k, ort).toBeGreaterThan(0)
          if (g.einstieg) expect(g.einstieg.e, ort).not.toBe(k)
          for (const a of g.aufgaben) {
            if (a.imBild) a.imBild.forEach((idx, j) => expect(Number(a.luecken[j].richtig), ort).toBe(s + k * (idx + 1)))
            if (a.bogen) { expect(a.luecken.length, ort).toBe(z.length - 1); for (const l of a.luecken) expect(Number(l.richtig), ort).toBe(k) }
            const fig = /^Figur (\d+) hat $/.exec(a.teile[0])
            if (fig && a.luecken.length === 1 && a.luecken[0].art === 'zahl') expect(Number(a.luecken[0].richtig), ort).toBe(s + k * Number(fig[1]))
            const eine = /Eine Figur hat (\d+) Plättchen\. Das ist Figur $/.exec(a.teile[0])
            if (eine) expect(Number(eine[1]), ort).toBe(s + k * Number(a.luecken[0].richtig))
            if (a.teile[0] === 'Das Startstück hat ') expect(Number(a.luecken[0].richtig), ort).toBe(s)
          }
          if (nr === 2) {
            const a = g.aufgaben[0]
            expect(a.luecken.map((l) => Number(l.richtig)), ort).toEqual([2, 3, 4, 5].map((i) => s + k * i))
            expect(new Set(a.karten).size, ort).toBe(a.karten!.length)
            for (const l of a.luecken) expect(a.karten, ort).toContain(l.richtig)
          }
        }
      }
    })
  }

  for (const niveau of NIVEAUS) {
    for (const klasse of ['1a', '3c']) {
      it(`${niveau}, Klasse ${klasse}: 30 Kinder bekommen in jeder Station verschiedene Aufgaben`, () => {
        const proKind = Array.from({ length: 30 }, (_, platz) => lektion2Niveau(niveau, klassenKind(klasse), seedsFuerPlatzL2(niveau, klasse, platz)))
        const doppelt: string[] = []
        proKind[0].forEach((schritt, si) => schritt.stationen.forEach((st, ti) => {
          const gesehen = new Set<string>()
          for (const s of proKind) {
            const k = JSON.stringify({ ...s[si].stationen[ti], erklaerung: undefined })
            if (gesehen.has(k)) { doppelt.push(`${schritt.id} ${st.id}`); break }
            gesehen.add(k)
          }
        }))
        /* Die Erklärung hat keine Zahlen zum Würfeln (nur die Form) */
        expect(doppelt.filter((x) => !x.endsWith('t0') && !x.endsWith('g0'))).toEqual([])
      })
      it(`${niveau}, Klasse ${klasse}: Lernkontrolle für 30 Kinder verschieden`, () => {
        const gesehen = new Set<string>()
        for (let platz = 0; platz < 30; platz++) gesehen.add(JSON.stringify(kontrolleL2(niveau, klassenKind(klasse), 1, platz, klasse)))
        expect(gesehen.size).toBe(30)
      })
    }
  }

  it('Lernkontrolle: Lösungen stimmen', () => {
    for (const niveau of NIVEAUS) for (let samen = 1; samen <= 20; samen++) {
      const k = kontrolleL2(niveau, 'test', samen)
      expect(k).toHaveLength(4)
      for (const a of k) for (const t of a.teile) {
        if (t.art === 'zahl' && /Figur (\d+)/.test(t.frage) && !t.frage.includes('wirklich')) {
          const m = /Figur 1 hat (\d+) Plättchen\. Bei jeder neuen Figur kommen (\d+) dazu\. Wie viele Plättchen hat Figur 4/.exec(t.frage)
          if (m) expect(Number(t.richtig)).toBe(Number(m[1]) + 3 * Number(m[2]))
        }
      }
    }
  })


  for (const niveau of NIVEAUS) {
    it(`${niveau}: Schritt 2 rechnet richtig und ordnet gleichmässig / schneller richtig zu`, () => {
      for (let samen = 1; samen <= 60; samen++) {
        /* g1: Bögen und Zuwachs aus der Tabelle */
        const g1 = wachstumStation(1, 'test', samen, niveau).regel!
        const reihen = (g1.bild as { reihen: { zahlen: number[] }[] }).reihen
        const dA = abstaende(reihen[0].zahlen) as number[]
        expect(g1.aufgaben[0].luecken.map((l) => Number(l.richtig))).toEqual(dA)
        expect(art(dA)).toBe('gleich')
        for (const a of g1.aufgaben.slice(1)) {
          const m = /von Figur (\d) zu Figur (\d) $/.exec(a.teile[0])!
          const z = reihen[1].zahlen
          expect(Number(a.luecken[0].richtig), `${niveau} g1 ${samen}`).toBe(z[Number(m[2]) - 1] - z[Number(m[1]) - 1])
        }
        /* g2: Jede Reihe wird richtig eingeordnet */
        const g2 = wachstumStation(2, 'test', samen, niveau).regel!
        const r2 = (g2.bild as { reihen: { zahlen: number[] }[] }).reihen
        g2.aufgaben.filter((a) => /^Reihe [ABC]: $/.test(a.teile[0])).forEach((a) => {
          const idx = 'ABC'.indexOf(a.teile[0][6])
          expect(a.luecken[0].richtig, `${niveau} g2 ${samen}`).toBe(A_ART[art(abstaende(r2[idx].zahlen) as number[]) as 'gleich' | 'mehr' | 'weniger'])
        })
        /* g3: nächste Zahl, jedes Mal um dasselbe mehr */
        const g3 = wachstumStation(3, 'test', samen, niveau).regel!
        const z3 = erste(g3) as number[]
        const [d34, d45, im] = g3.aufgaben
        const dd = [z3[1] - z3[0], z3[2] - z3[1], z3[3] - z3[2]]
        expect(art(dd)).toBe('mehr')
        expect(Number(d34.luecken[0].richtig)).toBe(dd[2])
        const e = dd[1] - dd[0]
        expect(dd[2] - dd[1]).toBe(e)
        expect(Number(d45.luecken[0].richtig)).toBe(dd[2] + e)
        expect(Number(im.luecken[0].richtig)).toBe(z3[3] + dd[2] + e)
        expect(Number(im.luecken[1].richtig)).toBe(z3[3] + dd[2] + e + dd[2] + 2 * e)
        /* g4: Wer hat recht */
        const g4 = wachstumStation(4, 'test', samen, niveau).regel!
        const z4 = erste(g4) as number[]
        expect(Number(g4.aufgaben[0].luecken[0].richtig)).toBe(z4[1] - z4[0])
        expect(Number(g4.aufgaben[1].luecken[0].richtig)).toBe(z4[4] - z4[3])
        expect(z4[4] - z4[3]).not.toBe(z4[1] - z4[0])
        /* g5: Zwei Reihen */
        const g5 = wachstumStation(5, 'test', samen, niveau).regel!
        const [rA, rB] = (g5.bild as { reihen: { zahlen: (number | null)[] }[] }).reihen
        const kA = (rA.zahlen[1] as number) - (rA.zahlen[0] as number)
        const aA = g5.aufgaben[0].luecken.map((l) => Number(l.richtig))
        expect(aA).toEqual([(rA.zahlen[3] as number) + kA, (rA.zahlen[3] as number) + 2 * kA])
        const dB = [(rB.zahlen[1] as number) - (rB.zahlen[0] as number), (rB.zahlen[2] as number) - (rB.zahlen[1] as number), (rB.zahlen[3] as number) - (rB.zahlen[2] as number)]
        const eB = dB[1] - dB[0]
        expect(dB[2] - dB[1]).toBe(eB)
        const aB = g5.aufgaben[1].luecken.map((l) => Number(l.richtig))
        expect(aB).toEqual([(rB.zahlen[3] as number) + dB[2] + eB, (rB.zahlen[3] as number) + dB[2] + eB + dB[2] + 2 * eB])
        expect(aA[1]).not.toBe(aB[1])
        expect(g5.aufgaben[2].luecken[0].richtig).toBe(aA[1] > aB[1] ? 'Reihe A' : 'Reihe B')
      }
    })
  }
})
