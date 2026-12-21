import { describe, expect, it } from 'vitest'
import { klassenKind } from './lernenL1'
import { kontrolleL2, lektion2Niveau, seedsFuerPlatzL2, tabelleStation } from './lernenL2'
import type { AufgabeTeil } from './types'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const alleTeile = (niveau: (typeof NIVEAUS)[number], samen: number) => lektion2Niveau(niveau, 'test', Object.fromEntries(['t0', 't1', 't2', 't3', 't4', 't5'].map((i) => [i, samen]))).flatMap((s) => s.stationen.flatMap((st) => (st.teile ?? []).map((t) => ({ st: st.id, t }))))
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

describe('Lektion 2, Schritt 1 «Die Tabelle»', () => {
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
          if (d && t.art === 'zahl' && /Wie viele Plättchen hat Figur (\d+)\?/.test(t.frage)) {
            const n = Number(/Figur (\d+)\?/.exec(t.frage)![1])
            expect(Number(t.richtig), ort).toBe(d.s + d.k * n)
          }
          if (d && t.art === 'zahl' && t.frage.startsWith('Wie viele Plättchen kommen')) expect(Number(t.richtig), ort).toBe(d.k)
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
        expect(doppelt.filter((x) => !x.endsWith('t0'))).toEqual([])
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
      expect(k).toHaveLength(2)
      for (const a of k) for (const t of a.teile) {
        if (t.art === 'zahl' && /Figur (\d+)/.test(t.frage) && !t.frage.includes('wirklich')) {
          const m = /Figur 1 hat (\d+) Plättchen\. Bei jeder neuen Figur kommen (\d+) dazu\. Wie viele Plättchen hat Figur 4/.exec(t.frage)
          if (m) expect(Number(t.richtig)).toBe(Number(m[1]) + 3 * Number(m[2]))
        }
      }
    }
  })
})
