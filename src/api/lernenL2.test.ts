import { describe, expect, it } from 'vitest'
import { klassenKind } from './lernenL1'
import { kontrolleL2, lektion2Niveau, seedsFuerPlatzL2, tabelleStation, wachstumStation } from './lernenL2'
import type { AufgabeTeil } from './types'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const alleTeile = (niveau: (typeof NIVEAUS)[number], samen: number) => lektion2Niveau(niveau, 'test', Object.fromEntries(['t0', 't1', 't2', 't3', 't4', 't5', 'g0', 'g1', 'g2', 'g3', 'g4', 'g5'].map((i) => [i, samen]))).flatMap((s) => s.stationen.flatMap((st) => (st.teile ?? []).map((t) => ({ st: st.id, t }))))
const texte = (t: AufgabeTeil) => [t.frage, ...(t.antworten ?? []), t.text ?? '', ...(t.hinweise ?? []), t.tipp ?? '', ...(t.fehler ?? []).map((f) => f.text)]

/** Aus der Tabelle über dem Teil Startstück und Zuwachs zurückrechnen (zwei bekannte Nachbarn) */
function reihe(t: AufgabeTeil): { s: number; k: number } | null {
  const z = t.tabelle?.zahlen
  if (!z) return null
  const f = z.findIndex((x, i) => x !== null && z[i + 1] !== null && z[i + 1] !== undefined)
  if (f < 0) return null
  const k = (z[f + 1] as number) - (z[f] as number)
  return { k, s: (z[f] as number) - k * (f + 1) }
}

describe('Lektion 2, Schritte 1 und 2', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen stimmen, Hinweis 1 verrät nichts, Sprache stimmt (30 Würfe)`, () => {
      for (let samen = 1; samen <= 30; samen++) {
        for (const { st, t } of alleTeile(niveau, samen)) {
          const ort = `${niveau} ${st} samen ${samen}`
          /* Wahlfragen: mindestens 4 Antworten, die richtige ist dabei und alle sind verschieden */
          if (t.art === 'wahl') {
            expect(t.antworten!.length, ort).toBeGreaterThanOrEqual(4)
            expect(new Set(t.antworten).size, ort).toBe(t.antworten!.length)
            expect(t.antworten![Number(t.richtig)], ort).toBeTruthy()
          }
          /* Hinweis 1 nennt die Lösung nie */
          if (t.art === 'zahl') expect(new RegExp(`(^|\\D)${t.richtig}(\\D|$)`).test(t.hinweise![0].replace(/Figur \d+/g, 'Figur')), `${ort}: ${t.hinweise![0]}`).toBe(false)
          /* Typische Fehler sind nie die richtige Antwort */
          for (const f of t.fehler ?? []) expect(f.antwort, ort).not.toBe(t.richtig)
          /* Sprachregeln: kein Malzeichen «*» oder «·» zwischen Zahlen, kein «ß» */
          for (const x of texte(t)) { expect(x, ort).not.toMatch(/[*ß]|\d\s*·\s*\d/); expect(x, ort).not.toMatch(/^\s*(Richtig|Nicht ganz)/) }
          /* Die Tabelle gehört zur Reihe: Figur n hat s + k ⋅ n Plättchen */
          const d = reihe(t)
          if (st.startsWith('t') && d && t.art === 'zahl' && /Wie viele Plättchen hat Figur (\d+)\?/.test(t.frage)) {
            const n = Number(/Figur (\d+)\?/.exec(t.frage)![1])
            expect(Number(t.richtig), ort).toBe(d.s + d.k * n)
          }
          if (st.startsWith('t') && d && t.art === 'zahl' && t.frage.startsWith('Wie viele Plättchen kommen')) expect(Number(t.richtig), ort).toBe(d.k)
        }
      }
    })
    it(`${niveau}: Karten passen zur Tabelle`, () => {
      for (let samen = 1; samen <= 30; samen++) {
        const t = tabelleStation(2, 'test', samen, niveau).teile![0]
        const s1 = t.tabelle!.zahlen[0] as number
        const richtigeKarten = t.richtig.split(',').map((i) => Number(t.karten![Number(i)]))
        const k = richtigeKarten[0] - s1
        expect(richtigeKarten, `${niveau} ${samen}`).toEqual([1, 2, 3, 4].map((i) => s1 + k * i))
        expect(new Set(t.karten).size).toBe(t.karten!.length)
      }
    })
    it(`${niveau}: Zahlen im Schritt bleiben unter 130`, () => {
      for (let samen = 1; samen <= 30; samen++) for (const { t } of alleTeile(niveau, samen)) expect(Number(t.richtig) || 0).toBeLessThan(130)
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

  /** Was die Tabelle über die Reihe verrät: die Zahlen, die dazukommen */
  const unterschiede = (t: AufgabeTeil): number[] => {
    const z = t.tabelle!.zahlen as number[]
    return z.slice(1).map((x, i) => x - z[i])
  }
  const art = (d: number[]) => (d.every((x) => x === d[0]) ? 'gleich' : d.every((x, i) => i === 0 || x > d[i - 1]) ? 'mehr' : d.every((x, i) => i === 0 || x < d[i - 1]) ? 'weniger' : '?')
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Schritt 2 rechnet richtig und ordnet gleichmässig / schneller richtig zu`, () => {
      for (let samen = 1; samen <= 60; samen++) {
        for (const { st, t } of alleTeile(niveau, samen).filter((x) => x.st.startsWith('g'))) {
          const ort = `${niveau} ${st} samen ${samen}: ${t.frage}`
          if (t.art === 'wahl') { expect(t.antworten!.length, ort).toBeGreaterThanOrEqual(4); expect(new Set(t.antworten).size, ort).toBe(t.antworten!.length) }
          for (const f of t.fehler ?? []) expect(f.antwort, ort).not.toBe(t.richtig)
          for (const x of texte(t)) expect(x, ort).not.toMatch(/[*ß]|\d\s*·\s*\d/)
          /* Gleichmässig oder schneller: aus der Tabelle neu bestimmen */
          if (t.frage.endsWith('Wächst die Reihe gleichmässig?') && t.tabelle) {
            const a = art(unterschiede(t))
            const erwartet = a === 'gleich' ? 'Ja, es kommt jedes Mal gleich viel dazu.' : a === 'mehr' ? 'Nein, es kommt jedes Mal mehr dazu.' : 'Nein, es kommt jedes Mal weniger dazu.'
            expect(t.antworten![Number(t.richtig)], ort).toBe(erwartet)
          }
          /* Wie viel kommt dazu: aus der Tabelle */
          const dz = /von Figur (\d) zu Figur (\d) dazu/.exec(t.frage)
          if (dz && t.art === 'zahl' && t.tabelle) {
            const z = t.tabelle.zahlen as (number | null)[]
            const von = Number(dz[1])
            expect(Number(t.richtig), ort).toBe((z[von] as number) - (z[von - 1] as number))
          }
          /* Die nächste Zahl: Zuwachs wird jedes Mal um dasselbe grösser */
          if (t.frage.startsWith('Welche Zahl gehört zu Figur') && t.tabelle?.dazuZeile) {
            const zz = t.tabelle.zahlen as (number | null)[]
            const dazu = t.tabelle.dazuZeile.filter((x): x is number => typeof x === 'number')
            const e = dazu[1] - dazu[0]
            expect(dazu.every((x, i) => i === 0 || x - dazu[i - 1] === e), ort).toBe(true)
            const gesucht = Number(/Figur (\d)/.exec(t.frage)![1])
            const letzte = zz.slice(0, gesucht - 1).filter((x): x is number => x !== null).at(-1)!
            const letzterZuwachs = gesucht === 5 ? dazu[2] : dazu[3]
            expect(Number(t.richtig), ort).toBe(letzte + letzterZuwachs + e)
          }
        }
      }
    })
    it(`${niveau}: Zwei Reihen vergleichen stimmt (Figur 6, mehr, Begründung)`, () => {
      for (let samen = 1; samen <= 60; samen++) {
        const st = wachstumStation(5, 'test', samen, niveau)
        const [a, b, mehr] = st.teile!
        const A = a.tabelle!.zahlen.slice(0, 4) as number[]
        const B = b.tabelle!.zahlen.slice(0, 4) as number[]
        const kA = A[1] - A[0]
        expect(Number(a.richtig)).toBe(A[3] + 2 * kA)
        const dB = [B[1] - B[0], B[2] - B[1], B[3] - B[2]]
        const e = dB[1] - dB[0]
        expect(dB[2] - dB[1]).toBe(e)
        expect(Number(b.richtig)).toBe(B[3] + (dB[2] + e) + (dB[2] + 2 * e))
        expect(Number(a.richtig)).not.toBe(Number(b.richtig))
        expect(mehr.antworten![Number(mehr.richtig)]).toBe(Number(a.richtig) > Number(b.richtig) ? 'Reihe A' : 'Reihe B')
      }
    })
  }
})
