import { describe, expect, it } from 'vitest'
import { klassenKind, type Regel, type Station } from './lernenL1'
import { termWert } from './termWert'
import { termGleich } from './termPruefen'
import { termStimmt } from './termEingabe'
import { kontrolleL2, lektion2Niveau, quadratStation, randPlaettchen, seedsFuerPlatzL2 } from './lernenL2'
import { anzahlSchritte, LEKTIONEN } from './lektionen'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const NR = [1, 2, 3, 4, 5] as const
const alleTexte = (g: Regel): string[] => [
  g.rede, g.auftrag, g.lob, g.bildText,
  ...g.aufgaben.flatMap((a) => [...a.teile, a.tipp, ...a.hinweise, a.auftragText ?? '', a.antippen?.fertigText ?? '', a.antippen?.loesungText ?? '', ...a.luecken.flatMap((l) => [...(l.optionen ?? []), l.richtig])]),
]
const zahlen = (g: Regel) => (g.bild.art === 'zahlen' ? g.bild.reihen[0].zahlen : [])

describe('Lektion 2, Schritt 1 «Quadrate weiterbauen und zählen»', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Aufbau, Sprache, Hinweis 1 verrät nichts (40 Würfe)`, () => {
      for (let samen = 1; samen <= 40; samen++) for (const nr of NR) {
        const g = quadratStation(nr, 'test', samen, niveau).regel!
        const ort = `${niveau} q${nr} samen ${samen}`
        expect(g.einstieg, ort).toBeUndefined()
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

  it('Lernkontrolle: leicht 3 Aufgaben, mittel und schwer 8, Lösungen nachgerechnet', () => {
    for (const niveau of NIVEAUS) for (let samen = 1; samen <= 40; samen++) {
      const k = kontrolleL2(niveau, 'test', samen)
      expect(k, niveau).toHaveLength(niveau === 'leicht' ? 3 : 8)
      const alle = k.flatMap((a) => a.teile)
      const wahlRichtig = (t: (typeof alle)[number]) => t.antworten![Number(t.richtig)]
      for (const t of alle) {
        if (t.art === 'wahl') { expect(t.antworten!.length).toBeGreaterThanOrEqual(4); expect(new Set(t.antworten).size).toBe(t.antworten!.length); expect(t.hinweise![0]).not.toContain(wahlRichtig(t)) }
        expect(t.frage).not.toMatch(/[*ß]|\d\s*·\s*\d/)
      }
      for (const t of alle) {
        let m: RegExpExecArray | null
        if ((m = /Figur 1 hat 1 Plättchen.*Wie viele Plättchen hat Figur (\d+)\?/.exec(t.frage))) expect(Number(t.richtig)).toBe(Number(m[1]) ** 2)
        else if ((m = /von Figur (\d+) zu Figur (\d+) dazu/.exec(t.frage))) expect(Number(t.richtig)).toBe(Number(m[2]) ** 2 - Number(m[1]) ** 2)
        else if ((m = /Der Term heisst n²\. Wie viele Plättchen hat Figur (\d+)\?/.exec(t.frage))) expect(Number(t.richtig)).toBe(Number(m[1]) ** 2)
        else if ((m = /^Die Figuren sind Quadrate aus Plättchen\. Eine Figur hat (\d+) Plättchen\. Das ist Figur/.exec(t.frage))) expect(Number(t.richtig) ** 2).toBe(Number(m[1]))
        else if ((m = /Ab welcher Figur ist Reihe B grösser/.exec(t.frage))) { const d = Number(/Reihe A heisst (\d+),/.exec(t.frage)![1]); expect(Number(t.richtig)).toBe(d + 1) }
        else if ((m = /Welche Zahlenreihe wächst quadratisch/.exec(t.frage))) {
          const zeilen = t.antworten!.map((a) => a.split(', ').map(Number))
          const quad = zeilen.filter((z) => z.every((x, i) => x === (i + 1) ** 2))
          expect(quad).toHaveLength(1)
          expect(wahlRichtig(t)).toBe(quad[0].join(', '))
          for (const z of zeilen) if (!quad.includes(z)) expect(new Set(z.slice(1).map((x, i) => x - z[i])).size).toBe(1)
        } else if ((m = /Bei den Figuren (\d+), (\d+), (\d+) und (\d+) kommen ([\d, ]+) Plättchen neu dazu/.exec(t.frage))) {
          const zahlen = m[5].split(',').map(Number)
          expect(zahlen).toEqual([1, 2, 3, 4].map((i) => 2 * (Number(m![1]) - 1 + i) - 1))
          expect(wahlRichtig(t)).toBe('Der Zuwachs wird bei jeder Figur grösser.')
        } else if ((m = /Wie wächst sie/.exec(t.frage))) expect(wahlRichtig(t)).toBe('Es kommt jedes Mal gleich viel dazu.')
        else if (/Welcher Term beschreibt/.test(t.frage)) expect(wahlRichtig(t)).toBe('n²')
        else if (/Schreibe den Term für die Plättchen von Figur n\.$/.test(t.frage) && t.art === 'term') {
          const zz = /liegen (?:eine Zusatzreihe|(\d) Zusatzreihen)/.exec(t.frage)
          if (zz) { const z = zz[1] ? Number(zz[1]) : 1; for (const n of [1, 2, 3, 6]) expect(termWert(t.richtig, n)).toBe(n * n + z * n); expect(termStimmt(`${z === 1 ? '' : z}n+n^2`, t.richtig)).toBe(true) }
          else { expect(t.richtig).toBe('n²'); expect(termStimmt('n^2', t.richtig) && termStimmt('n⋅n', t.richtig) && !termStimmt('2n', t.richtig)).toBe(true) }
        } else if ((m = /Ein Quadrat aus (\d+) Reihen mit je (\d+) Plättchen hat darunter (eine Zusatzreihe|(\d) Zusatzreihen)/.exec(t.frage))) { const n = Number(m[1]); const z = m[4] ? Number(m[4]) : 1; expect(Number(t.richtig)).toBe(n * n + z * n) }
        else if ((m = /Der Term heisst n²\+(n|(\d)n)\. Wie viele Plättchen hat Figur (\d+)\?/.exec(t.frage))) { const z = m[2] ? Number(m[2]) : 1; const n = Number(m[3]); expect(Number(t.richtig)).toBe(n * n + z * n) }
        else if ((m = /Der Term heisst n²\+(n|(\d)n)\. Eine Figur hat (\d+) Plättchen/.exec(t.frage))) { const z = m[2] ? Number(m[2]) : 1; const n = Number(t.richtig); expect(n * n + z * n).toBe(Number(m[3])) }
        else if (/Warum passt 2n nicht/.test(t.frage)) { const mm = /ergibt 2n nur (\d+), die Figur hat aber (\d+)/.exec(wahlRichtig(t))!; expect(Number(mm[2])).toBe((Number(mm[1]) / 2) ** 2) }
        else if (/Reihe A wächst linear, Reihe B quadratisch/.test(t.frage)) expect(wahlRichtig(t)).toBe('Reihe B liegt immer weiter vorne.')
        else if (/Was stimmt nicht/.test(t.frage)) expect(wahlRichtig(t)).toBe('Die Ecke wurde doppelt gezählt.')
        else throw new Error('Frage nicht erkannt: ' + t.frage)
      }
    }
  })
  it('Lernkontrolle: jede Frage zu den Quadraten zeigt das Bild und sagt, was die Figuren sind', () => {
    for (const niveau of NIVEAUS) for (let samen = 1; samen <= 20; samen++) for (const a of kontrolleL2(niveau, 'test', samen)) for (const t of a.teile) {
      if (a.station?.startsWith('w')) { if (!/Reihe/.test(t.frage) && !/Zahlenreihe/.test(t.frage)) throw new Error('Reihen-Frage erwartet: ' + t.frage); continue }
      expect(t.quadrate, t.frage).toBeDefined()
      expect(t.frage, t.frage).toContain('Die Figuren sind Quadrate aus Plättchen.')
      if (/Zusatzreihe|n²\+/.test(t.frage)) expect(t.quadrate!.zusatz, t.frage).toBeGreaterThanOrEqual(1)
      else expect(t.quadrate!.zusatz, t.frage).toBeUndefined()
    }
  })
  it('Lernkontrolle: je Schritt ein eigenes Lernziel (leicht 3, mittel und schwer 4)', () => {
    for (const niveau of NIVEAUS) {
      const kontrolle = [...new Set(kontrolleL2(niveau, 'test').map((a) => a.lernziel))]
      const schritte = lektion2Niveau(niveau, 'test').map((s) => s.lernziel)
      expect(kontrolle, niveau).toEqual(schritte)
      expect(new Set(schritte).size, niveau).toBe(schritte.length)
      expect(schritte, niveau).toHaveLength(niveau === 'leicht' ? 3 : 4)
      for (const s of lektion2Niveau(niveau, 'test')) for (const st of s.stationen) expect(st.lernziel, st.id).toBe(s.lernziel)
    }
  })
})

/* ---------- Schritte 2 bis 4: Aufbau, Sprache und Lösungen nachgerechnet ---------- */
const alleStationen = (niveau: (typeof NIVEAUS)[number], samen: number): Station[] => {
  const ids = lektion2Niveau(niveau, 'test').flatMap((s) => s.stationen.map((st) => st.id))
  return lektion2Niveau(niveau, 'test', Object.fromEntries(ids.map((id) => [id, samen]))).flatMap((s) => s.stationen)
}
const zahlIn = (t: string, re: RegExp) => Number(re.exec(t)![1])
const reg = (st: Station) => st.regel!
const ID = (st: Station[], id: string) => reg(st.find((x) => x.id === id)!)

describe('Lektion 2: Schritte 2 bis 4', () => {
  it('leicht hat 3 Schritte, mittel und schwer 4 (Schritt 4 nur mittel und schwer)', () => {
    const l = LEKTIONEN.find((x) => x.id === 'm6-2-wachsende-muster')!
    for (const n of NIVEAUS) {
      expect(lektion2Niveau(n, 'test')).toHaveLength(n === 'leicht' ? 3 : 4)
      expect(anzahlSchritte(l, n)).toBe(n === 'leicht' ? 3 : 4)
    }
  })
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Aufbau und Sprache aller Stationen (40 Würfe)`, () => {
      for (let samen = 1; samen <= 40; samen++) for (const st of alleStationen(niveau, samen)) {
        const g = reg(st)
        const ort = `${niveau} ${st.id} samen ${samen}`
        expect(g.aufgaben.length, ort).toBeGreaterThanOrEqual(2)
        expect(g.aufgaben.filter((a) => a.imBild).length, ort).toBeLessThanOrEqual(1)
        expect(typeof g.ersatz, ort).toBe('function')
        for (const a of g.aufgaben) {
          expect(a.teile.length, ort).toBe(a.luecken.length + 1)
          expect(a.luecken.filter((l) => l.art === 'wahl').length, `${ort}: höchstens eine Auswahl pro Satz`).toBeLessThanOrEqual(1)
          expect(a.hinweise.length, ort).toBeGreaterThanOrEqual(1)
          for (const l of a.luecken) {
            if (l.art === 'wahl') { expect(l.optionen!.length, ort).toBeGreaterThanOrEqual(4); expect(new Set(l.optionen).size, ort).toBe(l.optionen!.length); expect(l.optionen, ort).toContain(l.richtig) }
            if (l.art === 'zahl') expect(new RegExp(`(^|\\D)${l.richtig}(\\D|$)`).test(a.hinweise[0].replace(/Figur \d+/g, 'Figur')), `${ort}: ${a.hinweise[0]}`).toBe(false)
            if (l.art === 'zahl') expect(Number(l.richtig), ort).toBeLessThan(300)
          }
        }
        for (const x of alleTexte(g)) { expect(x, ort).not.toMatch(/[*ß]|\d\s*·\s*\d/); expect(x, ort).not.toMatch(/\d\s*⋅\s*n|n\s*⋅\s*\d/); expect(x, ort).not.toMatch(/^\s*(Richtig|Nicht ganz)/) }
      }
    })
    it(`${niveau}: Lösungen von Schritt 2 stimmen`, () => {
      for (let samen = 1; samen <= 60; samen++) {
        const st = alleStationen(niveau, samen)
        const t1 = ID(st, 't1')
        t1.aufgaben.forEach((a) => { const f = zahlIn(a.teile[0], /Figur (\d+) hat/); expect(a.luecken.map((l) => Number(l.richtig))).toEqual([f, f, f * f]) })
        const t2 = ID(st, 't2')
        const a = zahlIn(t2.aufgaben[0].teile[0], /Figur (\d+):/)
        expect(a * a).toBe(zahlIn(t2.aufgaben[0].teile[0], /= (\d+)\./))
        expect(t2.aufgaben[0].luecken.map((l) => Number(l.richtig))).toEqual([a + 1, a + 1, (a + 1) * (a + 1)])
        if (t2.aufgaben[2]) { const h = zahlIn(t2.aufgaben[2].teile[0], /Figur (\d+) hat/); expect(t2.aufgaben[2].luecken.map((l) => Number(l.richtig))).toEqual([h, h, h * h]) }
        const t3 = ID(st, 't3')
        expect(t3.aufgaben[0].luecken[0].richtig).toBe('n')
        expect(t3.aufgaben[1].luecken[0].richtig).toBe('n²')
        expect(termGleich('n^2', 'n²') && termGleich('n⋅n', 'n²') && termGleich('n*n', 'n²') && !termGleich('2n', 'n²')).toBe(true)
        const f3 = zahlIn(t3.aufgaben[2].teile[0], /Zahl (\d+) ein/)
        expect(Number(t3.aufgaben[2].luecken[0].richtig)).toBe(f3 * f3)
        const t4 = ID(st, 't4')
        const f4 = zahlIn(t4.aufgaben[0].teile[0], /n = (\d+)/)
        expect(t4.aufgaben[0].luecken.map((l) => Number(l.richtig))).toEqual([f4 * f4, 2 * f4])
        expect(f4).toBeGreaterThan(2)
        if (t4.aufgaben[2]?.frei) expect(t4.aufgaben[2].frei.muster).toContain(`Bei Figur ${f4} ergibt 2n nur ${2 * f4}, die Figur hat aber ${f4 * f4} Plättchen`)
        else if (t4.aufgaben[2]) expect(t4.aufgaben[2].luecken[0].richtig).toBe(`Bei Figur ${f4} ergibt 2n nur ${2 * f4}, die Figur hat aber ${f4 * f4} Plättchen.`)
        const t5 = ID(st, 't5')
        const fz = zahlIn(t5.aufgaben[0].teile[0], /Figur (\d+) hat/)
        expect(Number(t5.aufgaben[0].luecken[0].richtig)).toBe(fz * fz)
        const rv = Number(t5.aufgaben[1].luecken[0].richtig)
        expect(rv * rv).toBe(zahlIn(t5.aufgaben[1].teile[0], /(\d+)/.test(t5.aufgaben[1].teile[0]) ? /(?:Eine Figur hat|n² =) (\d+)/ : /x/))
      }
    })
    it(`${niveau}: Lösungen von Schritt 3 stimmen`, () => {
      for (let samen = 1; samen <= 60; samen++) {
        const st = alleStationen(niveau, samen)
        for (const id of ['w1', 'w2', 'w3', 'w4']) {
          const g = ID(st, id)
          if (g.bild.art !== 'zahlen') throw new Error('Zahlenbild erwartet')
          const [A, B] = g.bild.reihen.map((r) => r.zahlen)
          const d = A[0]!
          B.forEach((z, i) => expect(z).toBe((i + 1) * (i + 1)))
          A.forEach((z, i) => { if (z !== null) expect(z).toBe(d * (i + 1)) })
        }
        const w1 = ID(st, 'w1'); const d1 = (w1.bild as { reihen: { zahlen: number[] }[] }).reihen[0].zahlen[0]
        expect(Number(w1.aufgaben[0].luecken[0].richtig)).toBe(d1)
        expect(w1.aufgaben[1].luecken[0].richtig).toBe('bei jeder Figur grösser')
        expect(w1.aufgaben[2].luecken[0].richtig).toBe('Reihe A')
        const w2 = ID(st, 'w2'); const bild2 = (w2.bild as { reihen: { zahlen: (number | null)[] }[] }).reihen
        const d2 = bild2[0].zahlen[0]!
        w2.aufgaben[0].imBild!.forEach((idx, j) => { expect(bild2[0].zahlen[idx]).toBeNull(); expect(Number(w2.aufgaben[0].luecken[j].richtig)).toBe(d2 * (idx + 1)) })
        const k = zahlIn(w2.aufgaben[1].teile[0], /Figur (\d+)/)
        expect(w2.aufgaben[1].luecken.map((l) => Number(l.richtig))).toEqual([d2 * k, k * k])
        if (w2.aufgaben[2]) { const k2 = zahlIn(w2.aufgaben[2].teile[0], /Figur (\d+)/); expect(Number(w2.aufgaben[2].luecken[0].richtig)).toBe(k2 * k2 - d2 * k2) }
        const w3 = ID(st, 'w3'); const d3 = (w3.bild as { reihen: { zahlen: number[] }[] }).reihen[0].zahlen[0]
        const f3 = w3.aufgaben[1]
        if (f3.teile[0].startsWith('Bei Reihe B kommen')) { const q = zahlIn(f3.teile[0], /zu Figur (\d+)/); expect(Number(f3.luecken[0].richtig)).toBe(q * q - (q - 1) * (q - 1)) }
        else if (f3.teile[0].startsWith('Bei Reihe A kommen')) expect(Number(f3.luecken[0].richtig)).toBe(d3)
        else { const x = zahlIn(f3.teile[0], /Figur (\d+)/); expect(x).toBe(d3 + 1); expect(f3.luecken.map((l) => Number(l.richtig))).toEqual([d3 * x, x * x]) }
        const w4 = ID(st, 'w4'); const A4 = (w4.bild as { reihen: { zahlen: number[] }[] }).reihen[0].zahlen
        const D = zahlIn(w4.aufgaben[0].teile[0], /Figur (\d+) haben/)
        expect(A4[D - 1]).toBe(D * D)
        expect(Number(w4.aufgaben[0].luecken[0].richtig)).toBe(D * D)
        expect(Number(w4.aufgaben[1].luecken[0].richtig)).toBe(D + 1)
        expect(A4.length).toBeGreaterThan(D + 1)
      }
    })
  }
  for (const niveau of ['mittel', 'schwer'] as const) {
    it(`${niveau}: Lösungen von Schritt 4 stimmen`, () => {
      for (let samen = 1; samen <= 60; samen++) {
        const st = alleStationen(niveau, samen)
        const z1 = ID(st, 'z1')
        if (z1.bild.art !== 'quadrat') throw new Error('Quadrat erwartet')
        const z = z1.bild.zusatz!
        const f = zahlIn(z1.aufgaben[0].teile[0], /Figur (\d+) hat/)
        expect(z1.aufgaben[0].luecken.map((l) => Number(l.richtig))).toEqual([f * f, z * f])
        expect(Number(z1.aufgaben[1].luecken[0].richtig)).toBe(f * f + z * f)
        const g = zahlIn(z1.aufgaben[2].teile[0], /Figur (\d+) hat/)
        expect(Number(z1.aufgaben[2].luecken[0].richtig)).toBe(g * g + z * g)
        const z2 = ID(st, 'z2')
        const zz = (z2.bild as { zusatz: number }).zusatz
        const terme = z2.aufgaben.filter((a) => !a.frei).map((a) => a.luecken[0].richtig)
        for (const n of [1, 2, 3, 5, 8, 12]) { expect(termWert(terme[0], n)).toBe(n * n); expect(termWert(terme[1], n)).toBe(zz * n); expect(termWert(terme[2], n)).toBe(n * n + zz * n) }
        const z3 = ID(st, 'z3')
        const zd = (z3.bild as { zusatz: number }).zusatz
        const fz = zahlIn(z3.aufgaben[0].teile[0], /Figur (\d+) hat/)
        expect(Number(z3.aufgaben[0].luecken[0].richtig)).toBe(fz * fz + zd * fz)
        const P = zahlIn(z3.aufgaben[1].teile[0], /hat (\d+) Plättchen/)
        const rv = Number(z3.aufgaben[1].luecken[0].richtig)
        expect(rv * rv + zd * rv).toBe(P)
      }
    })
  }
})
