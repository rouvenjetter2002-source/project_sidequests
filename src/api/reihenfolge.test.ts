import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { BES, parameter, rt, taugt, type Art } from './reihenfolge'
import { termWert } from './termWert'

/* Rechnet alle Aufgaben «Reihenfolge der Rechenschritte» (Lernziel 5.3) aus dem Term im Fragetext neu nach. */
const von = (vorlage: string) => aufgabenPool.filter((a) => a.vorlage === vorlage)
const W = (t: string, n: number) => termWert(t.replace(/[ax]/g, 'n'), n)
const VORLAGEN = ['reihenfolge-zuerst', 'reihenfolge-berechnen', 'reihenfolge-fehler', 'reihenfolge-vergleich']
const richtigText = (a: (typeof aufgabenPool)[number]) => a.antworten[a.richtig].text
/* Term und Zahl aus Sätzen wie «Wir setzen n = 4 ein: 3+2(n+1).» oder «… setzt a = 4 in 3+2a ein …» */
const lies = (frage: string) => {
  const m = /ein: ([^ ]+?)\./.exec(frage) ?? /Term ([^ ]+) für [anx] = (\d+)/.exec(frage) ?? /in ([^ ]+) ein und/.exec(frage)
  const n = /[anx] = (\d+)/.exec(frage)
  expect(m, frage).not.toBeNull()
  expect(n, frage).not.toBeNull()
  return { t: m![1], n: Number(n![1]) }
}

describe('Reihenfolge: Anzahl und Aufbau', () => {
  for (const v of VORLAGEN) {
    it(`${v}: mindestens 12 Aufgaben je Schwierigkeit, eindeutige Kennungen, keine Bilder, Eingabe vorhanden`, () => {
      const l = von(v)
      for (const s of [1, 2, 3]) expect(l.filter((a) => a.schwierigkeit === s).length).toBeGreaterThanOrEqual(12)
      expect(new Set(l.map((a) => a.id)).size).toBe(l.length)
      expect(l.filter((a) => a.bild).length).toBe(0)
      expect(l.some((a) => !!a.zahl)).toBe(true)
      expect(l.filter((a) => a.schwierigkeit === 3 && !a.zahl).length).toBe(0)
      for (const a of l.filter((x) => !x.zahl)) expect(a.antworten.length, a.id).toBe(4)
    })
  }
})

describe('Reihenfolge: Bausteine stimmen', () => {
  it('jeder Term wird richtig berechnet und die falschen Werte sind falsch', () => {
    for (const art of ['A', 'B', 'C', 'D', 'E', 'F'] as Art[]) {
      const l = parameter(art)
      expect(l.length, art).toBeGreaterThanOrEqual(30)
      for (const { p, n } of l) {
        const t = rt(art, p, 'n')
        expect(W(t.text, n), t.text).toBe(t.f(n))
        expect(taugt(t, n)).toBe(true)
        for (const f of t.fehler) expect(f.f(n), t.text).not.toBe(t.f(n))
      }
    }
  })
  it('jede Fehlerbeschreibung hat einen Text', () => {
    for (const k of Object.keys(BES)) expect(BES[k as keyof typeof BES].length).toBeGreaterThan(10)
  })
})

describe('Reihenfolge: Aufgaben nachgerechnet', () => {
  it('Term berechnen: Wert stimmt, falsche Werte sind verschieden', () => {
    for (const a of von('reihenfolge-berechnen')) {
      const { t, n } = lies(a.frage)
      expect(a.zahl!.wert, a.id).toBe(W(t, n))
      expect(a.zahl!.fehler!.every((f) => f.wert !== a.zahl!.wert), a.id).toBe(true)
    }
  })
  it('Welcher Schritt zuerst: der erste Schritt stimmt (Eingabe und Auswahl)', () => {
    for (const a of von('reihenfolge-zuerst')) {
      const { t, n } = lies(a.frage)
      const M = /^(\d+)\+(\d+)(?:\(|[anx])/.exec(t) // A und B
      if (a.zahl) {
        const k = /\((?:n|a|x)([+−])(\d+)\)/.exec(t.replace(/[ax]/g, 'n'))
        if (k) expect(a.zahl.wert, a.id).toBe(n + (k[1] === '+' ? 1 : -1) * Number(k[2]))
        else expect(M, a.id).not.toBeNull()
      } else {
        expect(a.antworten.map((x) => x.text).includes(richtigText(a))).toBe(true)
        expect(new Set(a.antworten.map((x) => x.text)).size).toBe(4)
      }
    }
  })
  it('Welcher Schritt zuerst: die Zahlen in der richtigen Antwort kommen aus der Rechnung', () => {
    for (const a of von('reihenfolge-zuerst').filter((x) => !x.zahl)) {
      const { n } = lies(a.frage)
      const r = richtigText(a)
      const m = /^(\d+) ([+⋅−]) (\d+)$/.exec(r)
      expect(m, a.id + r).not.toBeNull()
      const frage2 = a.frage
      if (frage2.includes('Was kommt als Nächstes')) {
        const k = Number(/ergibt (\d+)\./.exec(frage2)![1])
        expect([Number(m![1]), Number(m![3])]).toContain(k)
        if (/Klammer ist schon/.test(frage2)) expect(k).toBe(n + (k - n))
      }
    }
  })
  it('Falsch gerechnet: die Beschreibung passt zur Wahrheit', () => {
    for (const a of von('reihenfolge-fehler')) {
      if (a.zahl) {
        const { t, n } = lies(a.frage)
        expect(a.zahl.wert, a.id).toBe(W(t, n))
        const X = Number(/auf (\d+)\./.exec(a.frage)![1])
        expect(X, a.id).not.toBe(a.zahl.wert)
        continue
      }
      const { t, n } = lies(a.frage)
      const X = Number(/Ergebnis ist (\d+)/.exec(a.frage)![1])
      expect(richtigText(a) === 'Es wurde richtig gerechnet.', a.id).toBe(X === W(t, n))
    }
  })
  it('Falsch gerechnet: die behauptete Beschreibung passt zum falschen Wert', () => {
    const arten: Art[] = ['A', 'B', 'C']
    for (const a of von('reihenfolge-fehler').filter((x) => !x.zahl && richtigText(x) !== 'Es wurde richtig gerechnet.')) {
      const { t, n } = lies(a.frage)
      const X = Number(/Ergebnis ist (\d+)/.exec(a.frage)![1])
      const treffer = arten.flatMap((art) => parameter(art).filter(({ p, n: nn }) => nn === n && rt(art, p, 'n').text === t.replace(/[ax]/g, 'n')).map(({ p }) => rt(art, p, 'n')))
      expect(treffer.length, a.id).toBeGreaterThan(0)
      const kind = treffer[0].fehler.find((f) => f.f(n) === X)
      expect(kind, a.id).toBeTruthy()
      expect(BES[kind!.kind], a.id).toBe(richtigText(a))
    }
  })
  it('Terme vergleichen: Auswahl und Unterschied stimmen', () => {
    for (const a of von('reihenfolge-vergleich')) {
      if (a.schwierigkeit === 1) {
        const m = /Welcher Term hat den grösseren Wert: (.+) oder (.+)\?/.exec(a.frage)!
        const { n } = lies(a.frage.replace('Wir setzen', 'Wir setzen') + ' ein: x.')
        const w1 = W(m[1], n)
        const w2 = W(m[2], n)
        expect(richtigText(a), a.id).toBe(w1 === w2 ? 'Beide sind gleich gross' : w1 > w2 ? m[1] : m[2])
      } else if (a.schwierigkeit === 2) {
        const m = /Für welche Zahl sind (.+) und (.+) gleich gross\?/.exec(a.frage)!
        const gleich = a.antworten.filter((x) => W(m[1], Number(x.text.split(' = ')[1])) === W(m[2], Number(x.text.split(' = ')[1])))
        expect(gleich.length, a.id).toBe(1)
        expect(gleich[0].text, a.id).toBe(richtigText(a))
      } else {
        const m = /ein: (\S+) und (\S+)\./.exec(a.frage)!
        const n = Number(/[anx] = (\d+)/.exec(a.frage)![1])
        expect(a.zahl!.wert, a.id).toBe(Math.abs(W(m[1], n) - W(m[2], n)))
      }
    }
  })
})
