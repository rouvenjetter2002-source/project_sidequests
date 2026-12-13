import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { faktorParameter, ggt, flaechenBild } from './faktor'
import { termStimmt } from './termEingabe'
import { termWert } from './termWert'

/* Rechnet alle Aufgaben «Gemeinsame Faktoren» (Lernziel 6.3) aus den Termen im Text neu nach. */
const von = (vorlage: string) => aufgabenPool.filter((a) => a.vorlage === vorlage)
const W = (t: string, n: number) => termWert(t.replace(/[ax]/g, 'n'), n)
const NS = [0, 1, 2, 3, 4, 5, 6, 7, 8]
const gleich = (x: string, y: string) => NS.every((n) => W(x, n) === W(y, n))
const VORLAGEN = ['faktor-gemeinsam', 'faktor-klammer', 'faktor-pruefen', 'faktor-luecke']
const richtigText = (a: (typeof aufgabenPool)[number]) => (a.zahl?.term ? a.zahl.term.richtig : a.antworten[a.richtig].text)
/** Zahlen A und B aus einem Term wie 6n+9, 15a−10 oder 6x */
const zahlenAus = (t: string) => {
  const m = /^(\d*)[anx]([+−]\d+)?$/.exec(t)!
  return { A: m[1] === '' ? 1 : Number(m[1]), B: Math.abs(Number((m[2] ?? '0').replace('−', '-'))) }
}
const gTerm = (t: string) => { const { A, B } = zahlenAus(t); return ggt(A, B) }

describe('Faktor: Anzahl und Aufbau', () => {
  for (const v of VORLAGEN) {
    it(`${v}: mindestens 12 Aufgaben je Schwierigkeit, eindeutige Kennungen, schwer ohne Bild, Eingabe vorhanden`, () => {
      const l = von(v)
      for (const s of [1, 2, 3]) expect(l.filter((a) => a.schwierigkeit === s).length).toBeGreaterThanOrEqual(12)
      expect(new Set(l.map((a) => a.id)).size).toBe(l.length)
      expect(l.filter((a) => a.schwierigkeit && a.schwierigkeit >= 2 && a.bild).length).toBe(0)
      expect(l.some((a) => !!a.zahl)).toBe(true)
      for (const a of l.filter((x) => !x.zahl)) expect(a.antworten.length, a.id).toBe(4)
    })
  }
  it('die Parameter haben genau den grössten gemeinsamen Teiler g', () => {
    for (const p of faktorParameter(1)) expect(ggt(p.g * p.a, p.g * p.b), JSON.stringify(p)).toBe(p.g)
    expect(flaechenBild('6n', '9').alt).toBe('Zwei Flächen: 6n und 9.')
  })
})

describe('Faktor: gemeinsame Zahl nachgerechnet', () => {
  it('leicht: Bild', () => {
    for (const a of von('faktor-gemeinsam').filter((x) => x.schwierigkeit === 1)) {
      const m = /Zwei Flächen: (\S+) und (\d+)\./.exec(a.bild!.alt)!
      const g = ggt(zahlenAus(m[1]).A, Number(m[2]))
      expect(richtigText(a), a.id).toBe(String(g))
      for (const [i, x] of a.antworten.entries()) if (i !== a.richtig) expect(Number(x.text), a.id).not.toBe(g)
    }
  })
  it('mittel und schwer: Term im Fragetext', () => {
    for (const a of von('faktor-gemeinsam').filter((x) => x.schwierigkeit !== 1)) {
      const t = /von (\S+) teilen|aus (\S+) herausziehen/.exec(a.frage)!
      const g = gTerm(t[1] ?? t[2])
      if (a.zahl) {
        expect(a.zahl.wert, a.id).toBe(g)
        expect(a.zahl.fehler!.every((f) => f.wert !== g)).toBe(true)
      } else {
        expect(richtigText(a), a.id).toBe(String(g))
        for (const [i, x] of a.antworten.entries()) if (i !== a.richtig) expect(Number(x.text), a.id).not.toBe(g)
      }
    }
  })
})

describe('Faktor: Term als Produkt nachgerechnet', () => {
  it('leicht: Bild', () => {
    for (const a of von('faktor-klammer').filter((x) => x.schwierigkeit === 1)) {
      const m = /Zwei Flächen: (\S+) und (\d+)\./.exec(a.bild!.alt)!
      const soll = `${zahlenAus(m[1]).A}n+${m[2]}`
      expect(gleich(richtigText(a), soll), a.id).toBe(true)
      expect(richtigText(a).startsWith(`${ggt(zahlenAus(m[1]).A, Number(m[2]))}(`), a.id).toBe(true)
      for (const [i, x] of a.antworten.entries()) if (i !== a.richtig) expect(gleich(x.text, soll), a.id + x.text).toBe(false)
    }
  })
  it('mittel und schwer: Produkt ergibt den Term, schwer mit grösster Zahl', () => {
    for (const a of von('faktor-klammer').filter((x) => x.schwierigkeit !== 1)) {
      const m = /: (\S+)\.$/.exec(a.frage)!
      const r = richtigText(a)
      expect(gleich(r, m[1]), a.id).toBe(true)
      expect(/^\d+\(/.test(r), a.id).toBe(true)
      if (a.schwierigkeit === 3) expect(r.startsWith(`${gTerm(m[1])}(`), a.id).toBe(true)
      else expect(a.frage).toContain(`Ziehe die ${r.split('(')[0]} heraus`)
      for (const f of a.zahl!.term!.fehler) expect(termStimmt(f.term, r), a.id + f.term).toBe(false)
    }
  })
})

describe('Faktor: Stimmt das?', () => {
  it('die Antwort passt zur Behauptung', () => {
    for (const a of von('faktor-pruefen').filter((x) => !x.zahl)) {
      const m = /«(\S+) = (\d+)\((\S+)\)»/.exec(a.frage)!
      const wahr = gleich(m[1], `${m[2]}*(${m[3]})`.replace(/\*\(/, '('))
      const r = richtigText(a)
      expect(r === 'Ja, das stimmt.', a.id).toBe(wahr)
      if (!wahr) {
        const { A, B } = zahlenAus(m[1])
        const g = ggt(A, B)
        const minus = m[1].includes('−')
        const k = Number(m[2])
        const inn = /^(\d*)[anx]([+−])(\d+)$/.exec(m[3])!
        const a2 = inn[1] === '' ? 1 : Number(inn[1])
        const b2 = Number(inn[3])
        if (k !== g) expect(r, a.id).toContain('vor der Klammer')
        else if (a2 !== A / g) expect(r, a.id).toContain('beim Buchstaben')
        else if ((inn[2] === '−') !== minus) expect(r, a.id).toContain('Minus wurde vergessen')
        else if (b2 === B) expect(r, a.id).toContain('hinter dem')
        else throw new Error('unbekannte Behauptung ' + a.id)
      }
    }
  })
  it('schwer: Wert stimmt', () => {
    for (const a of von('faktor-pruefen').filter((x) => x.zahl)) {
      const m = /([anx]) = (\d+) ein\. Wie gross ist (\S+)\?/.exec(a.frage)!
      expect(a.zahl!.wert, a.id).toBe(W(m[3], Number(m[2])))
      expect(a.zahl!.fehler!.every((f) => f.wert !== a.zahl!.wert)).toBe(true)
    }
  })
})

describe('Faktor: Lücken', () => {
  it('die richtige Zahl macht die Gleichung wahr, falsche nicht', () => {
    for (const a of von('faktor-luecke')) {
      const t = /([^ ]*__[^ ]*) = (\S+)$/.exec(a.frage)!
      const ok = (z: string) => gleich(t[1].replace('__', z).replace(/^(\d+)\((\d*)([anx])/, '$1($2$3'), t[2])
      const mitMalLuecke = (z: string) => t[1].replace('__', z)
      void ok
      const pruefe = (z: string) => gleich(mitMalLuecke(z), t[2])
      if (a.zahl) {
        expect(pruefe(String(a.zahl.wert)), a.id).toBe(true)
        for (const f of a.zahl.fehler!) expect(pruefe(String(f.wert)), a.id + f.wert).toBe(false)
      } else {
        expect(pruefe(richtigText(a)), a.id).toBe(true)
        for (const [i, x] of a.antworten.entries()) if (i !== a.richtig) expect(pruefe(x.text), a.id + x.text).toBe(false)
      }
    }
  })
})
