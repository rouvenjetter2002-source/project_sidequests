import { describe, expect, it } from 'vitest'
import type { AufgabeTeil } from './types'
import { klassenKind, lektion1Niveau } from './lernenL1'
import { ICH_KANN, kontrolleNiveau, uebungAufgabe, type KontrollNiveau } from './lernenKontrolle'
import { termStimmt } from './termEingabe'

const NIVEAUS: KontrollNiveau[] = ['leicht', 'mittel', 'schwer']
const rechne = (t: string) => {
  expect(t).toMatch(/^[0-9+()* ⋅−]+$/)
  // eslint-disable-next-line no-new-func
  return Function(`return (${t.replace(/⋅/g, '*').replace(/−/g, '-')})`)() as number
}
const alleTeile = (n: KontrollNiveau, kind: string, samen = 1, platz?: number, klasse?: string) => kontrolleNiveau(n, kind, samen, platz, klasse)

/** Zuwachs k und Startstück s einer Aufgabe, nur aus ihren Texten (unabhängig vom Generator) */
function ableiten(teile: AufgabeTeil[]): { s: number; k: number } {
  for (const t of teile) {
    if (t.streifen) return { s: t.streifen.s, k: t.streifen.k }
    const f = t.frage
    let m = /Figur 1 hat (\d+)\D+Figur 2 hat (\d+)/.exec(f)
    if (m) { const k = Number(m[2]) - Number(m[1]); return { s: Number(m[1]) - k, k } }
    m = /Startstück mit (\d+) Plättchen\. Bei jeder neuen Figur kommen (\d+)/.exec(f)
    if (m) return { s: Number(m[1]), k: Number(m[2]) }
    m = /Reihe ([\d, ]+), …\?/.exec(f)
    if (m) { const v = m[1].split(',').map(Number); const k = v[1] - v[0]; return { s: v[0] - k, k } }
    m = /Figur 1 bis Figur 5: ([^.]+)\./.exec(f)
    if (m) { const v = m[1].split(',').map((x) => x.trim()); const z = v.filter((x) => x !== '▢').map(Number); const k = (z[z.length - 1] - z[0]) / (v.lastIndexOf(z[z.length - 1] + '') - v.indexOf(String(z[0]))); return { s: z[0] - k, k } }
    m = /Term (\d+)n\+(\d+)/.exec(f) ?? /Der Term ist (\d+)n\+(\d+)/.exec(f) ?? /im Term (\d+)n\+(\d+)/.exec(f)
    if (m) return { s: Number(m[2]), k: Number(m[1]) }
  }
  throw new Error('Keine Zahlen gefunden: ' + teile[0].frage)
}

function pruefeTeil(t: AufgabeTeil, s: number, k: number) {
  const H = (n: number) => s + k * n
  const f = t.frage
  let m: RegExpExecArray | null
  if (t.art === 'zahl') {
    if ((m = /Wie viele Plättchen hat Figur (\d+)( wirklich| bei dieser Reihe)?\?/.exec(f))) expect(Number(t.richtig)).toBe(H(Number(m[1])))
    else if (/kommen (bei jeder neuen Figur|von Figur zu Figur) dazu/.test(f)) expect(Number(t.richtig)).toBe(k)
    else if (/Welche Zahl fehlt/.test(f)) {
      const z = /: ([^.]+)\. Welche/.exec(f)![1].split(',').map((x) => x.trim())
      const i = z.indexOf('▢')
      expect(Number(t.richtig)).toBe(H(i + 1))
    } else if ((m = /Welche Figur hat (\d+) Plättchen\?/.exec(f)) || (m = /genau (\d+) Plättchen\?/.exec(f))) {
      const v = Number(m[1])
      expect(H(Number(t.richtig))).toBe(v)
    } else throw new Error('Frage nicht erkannt: ' + f)
  } else if (t.art === 'term') {
    expect(termStimmt(`${k}n+${s}`, t.richtig)).toBe(true)
    expect(termStimmt(`${s}+${k}n`, t.richtig)).toBe(true)
  } else if (t.art === 'wahl') {
    const richtig = (t.antworten ?? [])[Number(t.richtig)]
    expect(richtig).toBeTruthy()
    if (/Welche Rechnung hat das Kind gemacht/.test(f)) {
      const mia = Number(/Ein Kind sagt: «Figur \d+ hat (\d+) Plättchen/.exec(f)![1])
      const treffer = (t.antworten ?? []).filter((a) => rechne(a) === mia)
      expect(treffer).toEqual([richtig])
      const n = Number(/Ein Kind sagt: «Figur (\d+) hat/.exec(f)![1])
      expect(mia).not.toBe(H(n))
    } else if (/Welche Rechnung gehört zu Figur (\d+)/.test(f)) {
      const n = Number(/Figur (\d+)\?/.exec(f)![1])
      expect(rechne(richtig)).toBe(H(n))
      expect((t.antworten ?? []).filter((a) => rechne(a) === H(n))).toEqual([richtig])
    } else if (/Gibt es bei derselben Reihe/.test(f)) {
      const X = Number(/genau (\d+) Plättchen/.exec(f)![1])
      const geht = (X - s) % k === 0
      const fig = (X - s) / k
      expect(richtig).toBe(geht ? `Ja, Figur ${fig}` : 'Nein, keine Figur')
    } else if (/Was bedeutet im richtigen Term/.test(f)) {
      expect(richtig).toBe('Die Plättchen, die mit jeder Figur dazukommen')
    } else if (/Welcher Term gehört/.test(f)) {
      expect(richtig).toBe(`${k}n+${s}`)
      expect((t.antworten ?? []).filter((a) => [1, 2, 3].every((n) => rechne(a.replace(/(\d+)n/g, '$1*n').replace(/n/g, String(n))) === H(n)))).toEqual([richtig])
    } else if (/Welche Regel passt zur Reihe/.test(f)) {
      expect(richtig).toBe(`Das Startstück hat ${s} Plättchen. Der Zuwachs ist ${k}.`)
    } else if (/Wer hat recht/.test(f)) {
      const [l, b] = [/Das erste Kind schreibt den Term «([^»]+)»/.exec(f)![1], /Das zweite Kind schreibt den Term «([^»]+)»/.exec(f)![1]]
      const ok = (x: string) => [1, 2, 3, 4, 5].every((n) => rechne(x.replace(/(\d+)n/g, '$1*n').replace(/n/g, String(n))) === H(n))
      expect(richtig).toBe(ok(l) && ok(b) ? 'Beide' : ok(l) ? 'Nur das erste Kind' : ok(b) ? 'Nur das zweite Kind' : 'Keines')
    } else throw new Error('Wahl nicht erkannt: ' + f)
  }
}

describe('Lernkontrolle «Muster und Terme»', () => {
  for (const niveau of NIVEAUS) {
    describe(niveau, () => {
      it('hat eine Aufgabe pro Lernziel (leicht) bzw. zwei (mittel, schwer) und passt zu den Schritten', () => {
        const a = alleTeile(niveau, 'kind-1')
        expect(a.length).toBe(niveau === 'leicht' ? 3 : 8)
        const ziele = lektion1Niveau(niveau, 'kind-1').map((s) => s.lernziel)
        expect([...new Set(a.map((x) => x.lernziel))]).toEqual(ziele)
        for (const z of ziele) expect(a.filter((x) => x.lernziel === z).length).toBe(niveau === 'leicht' ? 1 : 2)
      })
      it('jede Aufgabe verweist auf eine Station desselben Lernziels, und jedes Lernziel hat einen Ich-kann-Satz', () => {
        const schritte = lektion1Niveau(niveau, 'kind-1')
        for (const a of alleTeile(niveau, 'kind-1')) {
          const schritt = schritte.find((x) => x.lernziel === a.lernziel)!
          expect(schritt.stationen.map((st) => st.id), `${a.id} → ${a.station}`).toContain(a.station)
          expect(ICH_KANN[a.lernziel]).toBeTruthy()
          expect(ICH_KANN[a.lernziel]).toMatch(/^Ich kann /)
        }
      })
      it('Lösungen stimmen (neu nachgerechnet) für viele Kinder und Durchgänge', () => {
        for (let i = 0; i < 80; i++) {
          for (const samen of [1, 2]) {
            for (const a of alleTeile(niveau, `kind-${i}`, samen, i % 36, '1a')) {
              const gruppe = (() => { try { return ableiten(a.teile) } catch { return undefined } })()
              for (const t of a.teile) {
                const z = (() => { try { return ableiten([t]) } catch { return gruppe } })()
                if (!z) throw new Error('Keine Zahlen: ' + t.frage)
                pruefeTeil(t, z.s, z.k)
              }
            }
          }
        }
      })
      it('Aufbau: mehrere Teile, drei Hinweise, Wahl mit 4 verschiedenen Antworten, Hinweis 1 nennt die Zahl nicht', () => {
        for (let i = 0; i < 80; i++) {
          for (const a of alleTeile(niveau, `kind-${i}`, 1, i % 36, '2b')) {
            expect(a.teile.length).toBeGreaterThanOrEqual(2)
            for (const t of a.teile) {
              expect(t.hinweise?.length).toBe(3)
              if (t.art === 'wahl') {
                expect(t.antworten?.length).toBe(4)
                expect(new Set(t.antworten).size).toBe(4)
                expect(Number(t.richtig)).toBeGreaterThanOrEqual(0)
              }
              if (t.art === 'zahl') expect(new RegExp(`(^|\\D)${t.richtig}(\\D|$)`).test(t.hinweise![0])).toBe(false)
              if (t.art === 'term') expect(t.hinweise!.join(' ')).not.toContain(t.richtig)
            }
          }
        }
      })
      it('Sprache: keine Rechenwörter, kein Malzeichen vor Buchstaben, Dezimal-/Zahlenformat', () => {
        const text: string[] = []
        for (let i = 0; i < 40; i++) for (const a of alleTeile(niveau, `kind-${i}`, 1, i, '3c')) for (const t of a.teile) text.push(t.frage, ...(t.antworten ?? []), ...(t.hinweise ?? []))
        for (const x of text) {
          expect(x).not.toMatch(/\bmal\b|\bplus\b|\bminus\b|geteilt durch/i)
          expect(x).not.toMatch(/\d\s*[·*⋅]\s*n\b|\bn\s*[·*⋅]\s*\d/)
        }
        for (let i = 0; i < 40; i++) for (const a of alleTeile(niveau, `kind-${i}`, 1, i, '3c')) for (const t of a.teile) for (const x of [t.frage, ...(t.hinweise ?? [])]) expect(x).not.toMatch(/\d{4,}/)
      })
      it('30 Kinder einer Klasse: keine zwei haben dieselbe Aufgabe', () => {
        for (const klasse of ['1a', '3c']) {
          const proKind = Array.from({ length: 30 }, (_, platz) => alleTeile(niveau, klassenKind(klasse), 1, platz, klasse))
          for (let i = 0; i < proKind[0].length; i++) {
            const gesehen = new Set(proKind.map((a) => JSON.stringify(a[i].teile)))
            expect(gesehen.size, `Aufgabe ${proKind[0][i].id}`).toBe(30)
          }
        }
      })
      it('«Nochmal» gibt neue Zahlen, dasselbe Kind bekommt sonst dieselben', () => {
        expect(JSON.stringify(alleTeile(niveau, 'x', 1, 3, '1a'))).toBe(JSON.stringify(alleTeile(niveau, 'x', 1, 3, '1a')))
        const a = alleTeile(niveau, 'x', 1, 3, '1a')
        const b = alleTeile(niveau, 'x', 2, 3, '1a')
        expect(a.filter((x, i) => JSON.stringify(x.teile) === JSON.stringify(b[i].teile)).length).toBeLessThan(a.length)
      })
    })
  }
})

describe('Vertiefen «Muster und Terme»', () => {
  for (const niveau of NIVEAUS) {
    const ziele = lektion1Niveau(niveau, 'kind-1').map((x) => x.lernziel)
    it(`${niveau}: alle Stufen und Aufgaben stimmen, haben Hinweise und eine Station`, () => {
      const schritte = lektion1Niveau(niveau, 'kind-1')
      for (const z of ziele) for (const stufe of [1, 2, 3] as const) for (let nr = 0; nr < 30; nr++) {
        const a = uebungAufgabe(niveau, z, stufe, nr, 'kind-1', 1, 3, 'klasse-A')
        expect(schritte.find((x) => x.lernziel === z)!.stationen.map((st) => st.id)).toContain(a.station)
        const { s, k } = ableiten(a.teile)
        for (const t of a.teile) {
          pruefeTeil(t, s, k)
          expect(t.hinweise?.length, t.frage).toBe(3)
          expect(t.tipp, t.frage).toBeTruthy()
        }
      }
    })
    it(`${niveau}: 30 Kinder haben je Stufe und Aufgabe verschiedene Aufgaben`, () => {
      for (const z of ziele) for (const stufe of [1, 2, 3] as const) for (const nr of [0, 1, 2]) {
        const fragen = new Set<string>()
        for (let p = 1; p <= 30; p++) fragen.add(JSON.stringify(uebungAufgabe(niveau, z, stufe, nr, `kind-${p}`, 1, p, 'klasse-A').teile.map((t) => [t.frage, t.streifen])))
        expect(fragen.size, `${z} Stufe ${stufe}`).toBe(30)
      }
    })
    it(`${niveau}: aufeinanderfolgende Aufgaben haben neue Zahlen`, () => {
      for (const z of ziele) {
        const a = new Set<string>()
        for (let nr = 0; nr < 6; nr++) a.add(JSON.stringify(uebungAufgabe(niveau, z, 1, nr, 'kind-1', 1, 3, 'klasse-A').teile.map((t) => [t.frage, t.streifen])))
        expect(a.size).toBe(6)
      }
    })
  }
})
