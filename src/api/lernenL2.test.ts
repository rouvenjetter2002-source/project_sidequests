import { describe, expect, it } from 'vitest'
import { klassenKind, type Regel } from './lernenL1'
import { kontrolleL2, lektion2Niveau, quadratStation, randPlaettchen, seedsFuerPlatzL2 } from './lernenL2'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const NR = [1, 2, 3, 4, 5] as const
const alleTexte = (g: Regel): string[] => [
  g.rede, g.auftrag, g.lob, g.bildText, ...(g.einstieg?.saetze ?? []),
  ...g.aufgaben.flatMap((a) => [...a.teile, a.tipp, ...a.hinweise, a.auftragText ?? '', a.antippen?.fertigText ?? '', a.antippen?.loesungText ?? '', ...a.luecken.flatMap((l) => [...(l.optionen ?? []), l.richtig])]),
]
const zahlen = (g: Regel) => (g.bild.art === 'zahlen' ? g.bild.reihen[0].zahlen : [])

describe('Lektion 2, Schritt 1 «Quadrate weiterbauen und zählen»', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Aufbau, Sprache, Hinweis 1 verrät nichts (40 Würfe)`, () => {
      for (let samen = 1; samen <= 40; samen++) for (const nr of NR) {
        const g = quadratStation(nr, 'test', samen, niveau).regel!
        const ort = `${niveau} q${nr} samen ${samen}`
        expect(!!g.einstieg, ort).toBe(niveau !== 'leicht' && nr >= 3)
        expect(g.aufgaben.length, ort).toBeGreaterThanOrEqual(2)
        expect(g.aufgaben.filter((a) => a.imBild).length, ort).toBeLessThanOrEqual(1)
        expect(typeof g.ersatz, ort).toBe('function')
        for (const a of g.aufgaben) {
          expect(a.teile.length, ort).toBe(a.luecken.length + 1)
          expect(a.luecken.filter((l) => l.art === 'wahl').length, `${ort}: höchstens eine Auswahl pro Satz`).toBeLessThanOrEqual(1)
          for (const l of a.luecken) {
            if (l.art === 'wahl') {
              expect(l.optionen!.length, ort).toBeGreaterThanOrEqual(4)
              expect(new Set(l.optionen).size, ort).toBe(l.optionen!.length)
              expect(l.optionen, ort).toContain(l.richtig)
            }
            if (l.art === 'zahl') expect(new RegExp(`(^|\\D)${l.richtig}(\\D|$)`).test(a.hinweise[0].replace(/Figur \d+/g, 'Figur')), `${ort}: ${a.hinweise[0]}`).toBe(false)
          }
        }
        for (const x of alleTexte(g)) { expect(x, ort).not.toMatch(/[*ß]|\d\s*·\s*\d/); expect(x, ort).not.toMatch(/^\s*(Richtig|Nicht ganz)/) }
        /* Einstieg: eine Reihe, bei der jedes Mal mehr dazukommt, nie die Quadratzahlen */
        const e = g.einstieg
        if (e?.dazu) {
          e.dazu.forEach((d, i) => expect(e.reihe[i + 1] - e.reihe[i], ort).toBe(d))
          expect(e.dazu.every((d, i) => i === 0 || d > e.dazu![i - 1]), ort).toBe(true)
          expect(JSON.stringify(e.reihe.slice(0, 3)), ort).not.toBe('[1,4,9]')
        }
      }
    })
    it(`${niveau}: Lösungen stimmen (Quadratzahlen, Rand, Zuwachs)`, () => {
      for (let samen = 1; samen <= 60; samen++) {
        const q1 = quadratStation(1, 'test', samen, niveau).regel!
        const [a0, a1, a2] = q1.aufgaben
        expect(a0.luecken.map((l) => Number(l.richtig)), niveau).toEqual(a0.luecken.map((_, i) => (i + 1) * (i + 1)))
        const qq = Number(/Figur (\d+) hat $/.exec(a1.teile[0])![1])
        expect(a1.luecken.map((l) => Number(l.richtig))).toEqual([qq, qq])
        const m = Number(/Figur (\d+) hat $/.exec(a2.teile[0])![1])
        expect(Number(a2.luecken[0].richtig)).toBe(m * m)

        const q2 = quadratStation(2, 'test', samen, niveau).regel!
        const f = q2.aufgaben[0].antippen!.fig
        expect(q2.aufgaben[0].antippen!.richtig).toEqual(randPlaettchen(f))
        expect(randPlaettchen(f)).toHaveLength(2 * f - 1)
        expect(new Set(randPlaettchen(f)).size).toBe(2 * f - 1)
        expect(Number(q2.aufgaben[1].luecken[0].richtig)).toBe(f * f - (f - 1) * (f - 1))
        const qr = Number(/zu Figur (\d+) kommen $/.exec(q2.aufgaben[2].teile[0])![1])
        expect(Number(q2.aufgaben[2].luecken[0].richtig)).toBe(qr * qr - (qr - 1) * (qr - 1))

        const q3 = quadratStation(3, 'test', samen, niveau).regel!
        const z3 = zahlen(q3) as number[]
        expect(z3).toEqual(z3.map((_, i) => (i + 1) * (i + 1)))
        expect(q3.aufgaben[0].luecken.map((l) => Number(l.richtig))).toEqual(z3.slice(1).map((x, i) => x - z3[i]))
        expect(Number(q3.aufgaben[1].luecken[0].richtig)).toBe(2)
        const q3f = Number(/zu Figur (\d+) kommen $/.exec(q3.aufgaben[2].teile[0])![1])
        expect(Number(q3.aufgaben[2].luecken[0].richtig)).toBe(q3f * q3f - (q3f - 1) * (q3f - 1))

        const q4 = quadratStation(4, 'test', samen, niveau).regel!
        const z4 = zahlen(q4)
        const leer = q4.aufgaben[0].imBild!
        leer.forEach((idx, j) => { expect(z4[idx]).toBeNull(); expect(Number(q4.aufgaben[0].luecken[j].richtig)).toBe((idx + 1) * (idx + 1)) })
        z4.forEach((z, i) => { if (z !== null) expect(z).toBe((i + 1) * (i + 1)) })
        const rueck = q4.aufgaben[2]
        if (rueck) { const pl = Number(/Eine Figur hat (\d+) Plättchen/.exec(rueck.teile[0])![1]); expect(Number(rueck.luecken[0].richtig) ** 2).toBe(pl) }

        const q5 = quadratStation(5, 'test', samen, niveau).regel!
        const qf = Number(/Figur (\d+) /.exec(q5.aufgaben[1].teile[0])?.[1] ?? /Rand von Figur (\d+)/.exec(q5.rede)![1])
        const randVariante = q5.aufgaben[1].teile[0].startsWith('Der neue Rand')
        expect(Number(q5.aufgaben[1].luecken[0].richtig)).toBe(randVariante ? 2 * qf - 1 : qf * qf)
        expect(Number(q5.aufgaben[1].luecken[0].richtig)).not.toBe(2 * qf)
      }
    })
    it(`${niveau}: Zahlen bleiben unter 300`, () => {
      for (let samen = 1; samen <= 30; samen++) for (const nr of NR) for (const a of quadratStation(nr, 'test', samen, niveau).regel!.aufgaben) for (const l of a.luecken) if (l.art === 'zahl') expect(Number(l.richtig)).toBeLessThan(300)
    })
  }

  for (const niveau of NIVEAUS) for (const klasse of ['1a', '3c']) {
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
      expect(doppelt).toEqual([])
    })
    it(`${niveau}, Klasse ${klasse}: Lernkontrolle für 30 Kinder verschieden`, () => {
      const gesehen = new Set<string>()
      for (let platz = 0; platz < 30; platz++) gesehen.add(JSON.stringify(kontrolleL2(niveau, klassenKind(klasse), 1, platz, klasse)))
      expect(gesehen.size).toBe(30)
    })
  }

  it('Lernkontrolle: Lösungen stimmen', () => {
    for (const niveau of NIVEAUS) for (let samen = 1; samen <= 20; samen++) {
      const k = kontrolleL2(niveau, 'test', samen)
      expect(k).toHaveLength(3)
      const m = Number(/Wie viele Plättchen hat Figur (\d+)\?/.exec(k[0].teile[0].frage)![1])
      expect(Number(k[0].teile[0].richtig)).toBe(m * m)
      const q = Number(/zu Figur (\d+) dazu/.exec(k[1].teile[0].frage)![1])
      expect(Number(k[1].teile[0].richtig)).toBe(q * q - (q - 1) * (q - 1))
      const w = k[2].teile[0]
      expect(w.antworten![Number(w.richtig)]).toBe('Der Zuwachs wird bei jeder Figur grösser.')
      expect(w.antworten!.length).toBeGreaterThanOrEqual(4)
    }
  })
})
