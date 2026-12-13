import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { termStimmt } from './termEingabe'
import { termWert } from './termWert'

/* Rechnet alle Aufgaben «Flächen aus Teilen» (Lernziel 6.4) aus den Zahlen im Text neu nach. */
const von = (vorlage: string, s?: number) => aufgabenPool.filter((a) => a.vorlage === vorlage && (s === undefined || a.schwierigkeit === s))
const VORLAGEN = ['flaeche-zusammen', 'flaeche-loch', 'flaeche-formen', 'flaeche-pruefen']
const richtigText = (a: (typeof aufgabenPool)[number]) => (a.zahl?.term ? a.zahl.term.richtig : a.antworten[a.richtig].text)
const NS = [0, 1, 2, 3, 4, 5, 6, 7]
const W = (t: string, n: number) => termWert(t.replace(/[ax]/g, 'n'), n)
const passt = (t: string, f: (n: number) => number) => NS.every((n) => W(t, n) === f(n))
const num = (x: string) => Number(x)

describe('Fläche: Anzahl und Aufbau', () => {
  for (const v of VORLAGEN) {
    it(`${v}: mindestens 12 Aufgaben je Schwierigkeit, eindeutige Kennungen, Bilder nur bei leicht, Eingabe vorhanden`, () => {
      const l = von(v)
      for (const s of [1, 2, 3]) expect(l.filter((a) => a.schwierigkeit === s).length, `${v} ${s}`).toBeGreaterThanOrEqual(12)
      expect(new Set(l.map((a) => a.id)).size).toBe(l.length)
      expect(l.filter((a) => a.schwierigkeit && a.schwierigkeit >= 2 && a.bild).length).toBe(0)
      expect(l.some((a) => !!a.zahl)).toBe(true)
      for (const a of l.filter((x) => !x.zahl)) expect(a.antworten.length, a.id).toBe(4)
    })
  }
})

describe('Fläche: Zusammengesetzte Figur', () => {
  it('leicht: Bild und richtiger Term', () => {
    for (const a of von('flaeche-zusammen', 1)) {
      const m = /Seiten \w und \w\+(\d+)\. Rechteck B hat die Seiten (\d+) und (\d+)\./.exec(a.bild!.alt)!
      const [s, t, u] = [num(m[1]), num(m[2]), num(m[3])]
      const f = (n: number) => n * (n + s) + t * u
      expect(passt(richtigText(a), f), a.id).toBe(true)
      for (const [i, x] of a.antworten.entries()) if (i !== a.richtig) expect(passt(x.text, f), a.id + x.text).toBe(false)
    }
  })
  it('mittel', () => {
    for (const a of von('flaeche-zusammen', 2)) {
      const m = /Seiten \w und \w\+(\d+)\. Daneben liegt ein Quadrat mit der Seite (\d+)\./.exec(a.frage)!
      const [s, t] = [num(m[1]), num(m[2])]
      const f = (n: number) => n * (n + s) + t * t
      expect(passt(a.zahl!.term!.richtig, f), a.id).toBe(true)
      for (const x of a.zahl!.term!.fehler) { expect(passt(x.term, f), a.id + x.term).toBe(false); expect(termStimmt(x.term, a.zahl!.term!.richtig)).toBe(false) }
    }
  })
  it('schwer', () => {
    for (const a of von('flaeche-zusammen', 3)) {
      const m = /Seiten \w und \w\+(\d+), einem Rechteck mit den Seiten \w und (\d+) und einem Quadrat mit der Seite (\d+)\./.exec(a.frage)!
      const [s, t, u] = [num(m[1]), num(m[2]), num(m[3])]
      const f = (n: number) => n * (n + s) + n * t + u * u
      expect(passt(a.zahl!.term!.richtig, f), a.id).toBe(true)
      for (const x of a.zahl!.term!.fehler) expect(passt(x.term, f), a.id + x.term).toBe(false)
    }
  })
})

describe('Fläche: Rechteck mit Loch', () => {
  it('leicht', () => {
    for (const a of von('flaeche-loch', 1)) {
      const m = /Seiten \w und \w\+(\d+)\. Ein Quadrat mit der Seite (\d+)/.exec(a.bild!.alt)!
      const f = (n: number) => n * (n + num(m[1])) - num(m[2]) ** 2
      expect(passt(richtigText(a), f), a.id).toBe(true)
      for (const [i, x] of a.antworten.entries()) if (i !== a.richtig) expect(passt(x.text, f), a.id + x.text).toBe(false)
    }
  })
  it('mittel', () => {
    for (const a of von('flaeche-loch', 2)) {
      const m = /Seiten \w und \w\+(\d+) wird ein Quadrat mit der Seite (\d+)/.exec(a.frage)!
      const f = (n: number) => n * (n + num(m[1])) - num(m[2]) ** 2
      expect(passt(a.zahl!.term!.richtig, f), a.id).toBe(true)
      for (const x of a.zahl!.term!.fehler) expect(passt(x.term, f), a.id + x.term).toBe(false)
    }
  })
  it('schwer', () => {
    for (const a of von('flaeche-loch', 3)) {
      const m = /Seiten \w\+(\d+) und \w\+(\d+)\. .* Seite (\d+) und eines mit der Seite (\d+)\./.exec(a.frage)!
      const [s, t, p, q] = [num(m[1]), num(m[2]), num(m[3]), num(m[4])]
      const f = (n: number) => (n + s) * (n + t) - p * p - q * q
      expect(passt(a.zahl!.term!.richtig, f), a.id).toBe(true)
      for (const x of a.zahl!.term!.fehler) expect(passt(x.term, f), a.id + x.term).toBe(false)
    }
  })
})

describe('Fläche: Dreieck, Parallelogramm, Trapez', () => {
  it('leicht', () => {
    for (const a of von('flaeche-formen', 1)) {
      const h = num(/Höhe (\d+)\./.exec(a.bild!.alt)![1])
      const f = (n: number) => h * n
      expect(passt(richtigText(a), f), a.id).toBe(true)
      for (const [i, x] of a.antworten.entries()) if (i !== a.richtig) expect(passt(x.text, f), a.id + x.text).toBe(false)
    }
  })
  it('mittel', () => {
    for (const a of von('flaeche-formen', 2)) {
      let f: (n: number) => number
      const p = /Parallelogramm hat die Grundseite \w\+(\d+) und die Höhe (\d+)/.exec(a.frage)
      if (p) f = (n) => num(p[2]) * (n + num(p[1]))
      else {
        const d = /Grundseite (\d+)\w und die Höhe (\d+)/.exec(a.frage)!
        f = (n) => (num(d[1]) * n * num(d[2])) / 2
      }
      expect(passt(a.zahl!.term!.richtig, f), a.id).toBe(true)
      for (const x of a.zahl!.term!.fehler) expect(passt(x.term, f), a.id + x.term).toBe(false)
    }
  })
  it('schwer', () => {
    for (const a of von('flaeche-formen', 3)) {
      let f: (n: number) => number
      const t = /Trapez hat die parallelen Seiten \w und \w\+(\d+) und die Höhe (\d+)/.exec(a.frage)
      if (t) {
        expect(num(t[1]) * num(t[2]) % 2).toBe(0)
        f = (n) => ((n + n + num(t[1])) * num(t[2])) / 2
      } else {
        const d = /Grundseite 2\w\+(\d+) und die Höhe (\d+)/.exec(a.frage)!
        f = (n) => ((2 * n + num(d[1])) * num(d[2])) / 2
      }
      expect(passt(a.zahl!.term!.richtig, f), a.id).toBe(true)
      for (const x of a.zahl!.term!.fehler) expect(passt(x.term, f), a.id + x.term).toBe(false)
    }
  })
})

describe('Fläche: Stimmt der Term?', () => {
  it('leicht: Antwort passt zur Behauptung', () => {
    for (const a of von('flaeche-pruefen', 1)) {
      const m = /Seiten \w und \w\+(\d+), Rechteck B hat die Seiten (\d+) und (\d+)\. Die Fläche beider zusammen ist «(\S+)»/.exec(a.frage)!
      const f = (n: number) => n * (n + num(m[1])) + num(m[2]) * num(m[3])
      expect(richtigText(a) === 'Ja, das stimmt.', a.id).toBe(passt(m[4], f))
    }
  })
  it('mittel: Antwort passt zur Behauptung', () => {
    for (const a of von('flaeche-pruefen', 2)) {
      const m = /Seiten \w und \w\+(\d+)\. Ein Quadrat mit der Seite (\d+) wird ausgeschnitten\. Die Fläche, die übrig bleibt, ist «(\S+)»/.exec(a.frage)!
      const f = (n: number) => n * (n + num(m[1])) - num(m[2]) ** 2
      expect(richtigText(a) === 'Ja, das stimmt.', a.id).toBe(passt(m[3], f))
    }
  })
  it('schwer: Zahl nachgerechnet', () => {
    for (const a of von('flaeche-pruefen', 3)) {
      const m = /n\+(\d+), Rechteck B hat die Seiten (\d+) und (\d+)\. Wir setzen n = (\d+) ein/.exec(a.frage)!
      const [s, t, u, n] = [num(m[1]), num(m[2]), num(m[3]), num(m[4])]
      expect(a.zahl!.wert, a.id).toBe(n * (n + s) + t * u)
      expect(a.zahl!.fehler!.every((f) => f.wert !== a.zahl!.wert)).toBe(true)
    }
  })
})
