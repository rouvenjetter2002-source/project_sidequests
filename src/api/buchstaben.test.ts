import { describe, expect, it } from 'vitest'
import { buchstabenZusammenAufgaben, buchstabenKlammerAufgaben, buchstabenEinsetzenAufgaben, buchstabenSituationAufgaben } from './vorlagenBuchstaben7'
import { termStimmt, leseZweiBuchstaben } from './termEingabe'
import type { Aufgabe } from './types'

const pools = [['zusammen', buchstabenZusammenAufgaben], ['klammer', buchstabenKlammerAufgaben], ['einsetzen', buchstabenEinsetzenAufgaben], ['situation', buchstabenSituationAufgaben]] as const
/** Rechnet einen Term mit a und b für bestimmte Zahlen aus */
const wert = (t: string, a: number, b: number): number => {
  const s = t.replace(/−/g, '-').replace(/(\d)([ab(])/g, '$1*$2').replace(/\)([ab(])/g, ')*$1').replace(/[ab]/g, (c) => `(${c === 'a' ? a : b})`)
  if (!/^[\d+\-*()\s]+$/.test(s)) throw new Error(`nicht lesbar: ${t}`)
  return Function(`return (${s})`)() as number
}
const PAARE: [number, number][] = [[1, 1], [2, 5], [3, 7], [10, 4]]
const gleich = (x: string, y: string) => PAARE.every(([a, b]) => wert(x, a, b) === wert(y, a, b))
const richtigText = (a: Aufgabe) => a.antworten[a.richtig].text

describe('Lernziel 7.2: Aufbau', () => {
  for (const [name, f] of pools) {
    it(`${name}: je Schwierigkeit mindestens 12 Aufgaben, Auswahl mit 4 Antworten, keine Bilder`, () => {
      const l = f('m6', 7)
      for (const s of [1, 2, 3]) expect(l.filter((a) => a.schwierigkeit === s).length, `${name} s${s}`).toBeGreaterThanOrEqual(12)
      for (const a of l) {
        if (!a.zahl) expect(a.antworten.length).toBe(4)
        expect(a.bild ?? null).toBeNull()
        if (a.zahl?.term) expect(a.zahl.term.richtig).toMatch(/a/), expect(a.zahl.term.richtig).toMatch(/b/)
      }
    })
  }
})

describe('Lernziel 7.2: Nachrechnen', () => {
  it('Zusammenfassen und Klammern: Ergebnis gleich dem Ausdruck, falsche Antworten nicht', () => {
    for (const f of [buchstabenZusammenAufgaben, buchstabenKlammerAufgaben]) {
      for (const a of f('m6', 7)) {
        const ausdruck = (/Vereinfache: (.+?)\. Schreibe/.exec(a.frage) ?? /Löse die Klammer auf: (.+?)\. Schreibe/.exec(a.frage) ?? /Wie heisst (.+?) (?:vereinfacht|ohne Klammer)\?/.exec(a.frage))![1]
        const lsg = a.zahl ? a.zahl.term!.richtig : richtigText(a)
        expect(gleich(ausdruck, lsg), a.id).toBe(true)
        const falsch = a.zahl ? a.zahl.term!.fehler.map((x) => x.term) : a.antworten.filter((_, i) => i !== a.richtig).map((x) => x.text)
        for (const t of falsch) if (!/ab/.test(t)) expect(gleich(ausdruck, t), a.id + ' ' + t).toBe(false)
        if (a.zahl) for (const t of falsch) expect(termStimmt(t, lsg), a.id + t).toBe(false)
      }
    }
  })
  it('Einsetzen', () => {
    for (const a of buchstabenEinsetzenAufgaben('m6', 7)) {
      const m = /Für a = (\d+) und b = (\d+): Wie viel ist (.+)\?/.exec(a.frage)!
      const w = wert(m[3], Number(m[1]), Number(m[2]))
      expect(a.zahl ? a.zahl.wert : Number(richtigText(a)), a.id).toBe(w)
      expect(w).toBeGreaterThan(0)
    }
  })
  it('Situationen', () => {
    for (const a of buchstabenSituationAufgaben('m6', 7)) {
      if (a.schwierigkeit === 1) {
        const m = /Du kaufst (\d+) \S+ und (\d+) /.exec(a.frage)!
        expect(richtigText(a), a.id).toBe(`${m[1] === '1' ? '' : m[1]}a+${m[2] === '1' ? '' : m[2]}b`)
      } else if (a.schwierigkeit === 2) {
        const m = /kaufst (\d+) \S+ und (\d+) /.exec(a.frage)!
        const p = Number(m[1])
        const q = Number(m[2])
        const rabatt = /(\d+) Franken Rabatt/.exec(a.frage)
        const soll = (x: number, y: number) => (rabatt ? p * x + q * y - Number(rabatt[1]) : 20 - p * x - q * y)
        for (const [x, y] of PAARE) expect(wert(a.zahl!.term!.richtig, x, y), a.id).toBe(soll(x, y))
        for (const f of a.zahl!.term!.fehler) expect(gleich(f.term, a.zahl!.term!.richtig), a.id + f.term).toBe(false)
      } else {
        const pr = /kostet (\d+) Franken, ein \S+ kostet (\d+) Franken/.exec(a.frage)!
        const m = /(\d+) \S+ und (\d+) /.exec(a.frage.split('kostet').slice(-1)[0].replace(/^.*?Franken\. /, ''))!
        void m
        const st = /(?:kosten|kaufst) (\d+) \S+ und (\d+) /.exec(a.frage)!
        const x = Number(pr[1])
        const y = Number(pr[2])
        const summe = Number(st[1]) * x + Number(st[2]) * y
        const bezahlt = /Du zahlst mit (\d+) Franken/.exec(a.frage)
        expect(a.zahl!.wert, a.id).toBe(bezahlt ? Number(bezahlt[1]) - summe : summe)
      }
    }
  })
})

describe('Eingabe mit zwei Buchstaben', () => {
  it('gleichwertige Schreibweisen', () => {
    expect(termStimmt('2a+3b', '2a+3b')).toBe(true)
    expect(termStimmt('3b+2a', '2a+3b')).toBe(true)
    expect(termStimmt('2a + 3b', '2a+3b')).toBe(true)
    expect(termStimmt('b+a', 'a+b')).toBe(true)
    expect(termStimmt('−3b+2a', '2a−3b')).toBe(true)
    expect(termStimmt('3b−2a', '−2a+3b')).toBe(true)
    expect(termStimmt('20−3a−2b', '20−3a−2b')).toBe(true)
    expect(termStimmt('−3a−2b+20', '20−3a−2b')).toBe(true)
  })
  it('Falsches', () => {
    expect(termStimmt('3a+2b', '2a+3b')).toBe(false)
    expect(termStimmt('2b+3a', '2a+3b')).toBe(false)
    expect(termStimmt('a+a+3b', '2a+3b')).toBe(false)
    expect(termStimmt('2a+3a+b', '5a+b')).toBe(false)
    expect(termStimmt('2(a+b)', '2a+2b')).toBe(false)
    expect(termStimmt('5ab', '2a+3b')).toBe(false)
    expect(termStimmt('2a', '2a+3b')).toBe(false)
  })
  it('Lesen', () => {
    expect(leseZweiBuchstaben('2(3a+b)−(a−2b)')).toEqual({ a: 5, b: 4, c: 0 })
    expect(leseZweiBuchstaben('a+2b−5')).toEqual({ a: 1, b: 2, c: -5 })
    expect(leseZweiBuchstaben('3c')).toBeNull()
  })
})
