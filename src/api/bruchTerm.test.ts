import { describe, expect, it } from 'vitest'
import { bruchTermGleichnamigAufgaben, bruchTermKuerzenAufgaben, bruchTermEinsetzenAufgaben, bruchTermAlltagAufgaben } from './vorlagenBruchTerm7'
import { bruchTermStatus } from './bruchTerm'
import { formelWert } from './formelUmstellen'
import type { Aufgabe } from './types'

const pools = [['gleichnamig', bruchTermGleichnamigAufgaben], ['kuerzen', bruchTermKuerzenAufgaben], ['einsetzen', bruchTermEinsetzenAufgaben], ['alltag', bruchTermAlltagAufgaben]] as const
const richtigText = (a: Aufgabe) => a.antworten[a.richtig].text
const PROBEN = [0, 1, 2, 3, 5, 7]

/** Wert eines Bruchtextes «cL/d» oder «(…)/d» für L = n */
function wert(bruch: string, L: string, n: number): number {
  const i = bruch.lastIndexOf('/')
  const z = i < 0 ? bruch : bruch.slice(0, i)
  const d = i < 0 ? 1 : Number(bruch.slice(i + 1))
  return (formelWert(z, { [L]: n }) as number) / d
}
/** Aus «A + B» oder «A − B» einen Wert machen */
function summe(t: string, L: string, n: number): number {
  const m = t.match(/^(\S+) ([+−]) (\S+)$/)!
  const a = wert(m[1], L, n)
  const b = wert(m[3], L, n)
  return m[2] === '+' ? a + b : a - b
}

/** Die zwei Brüche aus einer Geschichte, der Reihe nach */
const teileDerGeschichte = (frage: string) => { const l = [...frage.matchAll(/([a-z])\/(\d+) /g)]; expect(l, frage).toHaveLength(2); return ['', l[0][1], l[0][2], l[1][1], l[1][2]] }
describe('Lernziel 7.4: Aufbau', () => {
  for (const [name, f] of pools) {
    it(`${name}: je Schwierigkeit mindestens 12 Aufgaben, Auswahl mit 4 Antworten, keine Bilder`, () => {
      const l = f('m6', 7)
      for (const s of [1, 2, 3]) expect(l.filter((a) => a.schwierigkeit === s).length, `${name} s${s}`).toBeGreaterThanOrEqual(12)
      for (const a of l) {
        if (!a.zahl) expect(a.antworten.length).toBe(4)
        expect(a.bild ?? null).toBeNull()
        expect(a.frage).not.toMatch(/\d\s*[·*]\s*[a-z]|[a-z]\s*[·*]\s*\d/)
      }
      expect(new Set(l.map((a) => a.id)).size).toBe(l.length)
    })
  }
  it('Eingabe-Aufgaben gibt es in jeder Vorlage', () => {
    for (const [name, f] of pools) expect(f('m6', 7).filter((a) => a.zahl).length, name).toBeGreaterThan(0)
  })
})

describe('Lernziel 7.4: Eingabe prüfen', () => {
  it('gleichwertige Schreibweisen zählen, ungekürzt wird erkannt', () => {
    expect(bruchTermStatus('5n/6', '5n/6')).toBe('richtig')
    expect(bruchTermStatus('5 n/6', '5n/6')).toBe('richtig')
    expect(bruchTermStatus('10n/12', '5n/6')).toBe('ungekuerzt')
    expect(bruchTermStatus('3n/4', '5n/6')).toBe('falsch')
    expect(bruchTermStatus('(n+2)/3', '(n+2)/3')).toBe('richtig')
    expect(bruchTermStatus('(2+n)/3', '(n+2)/3')).toBe('richtig')
    expect(bruchTermStatus('(2n+4)/6', '(n+2)/3')).toBe('ungekuerzt')
    expect(bruchTermStatus('n/2', 'n/2')).toBe('richtig')
    expect(bruchTermStatus('1n/2', 'n/2')).toBe('richtig')
    expect(bruchTermStatus('n/', 'n/2')).toBe('falsch')
  })
})

describe('Lernziel 7.4: Lösungen nachrechnen', () => {
  it('gleichnamig und Alltag (mittel, schwer): richtige Lösung stimmt, falsche nie', () => {
    for (const a of [...bruchTermGleichnamigAufgaben('m6', 7), ...bruchTermAlltagAufgaben('m6', 7)]) {
      if (!a.zahl?.term) continue
      const r = a.zahl.term.richtig
      const L = r.match(/[a-z]/)![0]
      expect(bruchTermStatus(r, r), a.id).toBe('richtig')
      for (const f of a.zahl.term.fehler) expect(bruchTermStatus(f.term, r), `${a.id} ${f.term}`).toBe('falsch')
      if (a.vorlage === 'bruch-term-gleichnamig') {
        const t = a.frage.match(/zusammen: (.+?)\. Schreibe/)![1]
        for (const n of PROBEN) expect(summe(t, L, n), a.id).toBeCloseTo(wert(r, L, n), 9)
      } else if (a.schwierigkeit === 2) {
        const m = teileDerGeschichte(a.frage)
        for (const n of PROBEN) expect(wert(`${m[1]}/${m[2]}`, L, n) + wert(`${m[3]}/${m[4]}`, L, n), a.id).toBeCloseTo(wert(r, L, n), 9)
      } else {
        const m = teileDerGeschichte(a.frage)
        for (const n of PROBEN) expect(n - wert(`${m[1]}/${m[2]}`, L, n) - wert(`${m[3]}/${m[4]}`, L, n), a.id).toBeCloseTo(wert(r, L, n), 9)
      }
    }
  })
  it('kürzen: Ergebnis gleich dem Ausgangsbruch und vollständig gekürzt', () => {
    for (const a of bruchTermKuerzenAufgaben('m6', 7)) {
      const r = a.zahl ? a.zahl.term!.richtig : richtigText(a)
      const L = r.match(/[a-z]/)![0]
      const q = a.zahl ? a.frage.match(/möglich: (.+)$/)![1] : a.frage.match(/lässt sich (.+) kürzen/)![1]
      for (const n of PROBEN) expect(wert(q, L, n), a.id).toBeCloseTo(wert(r, L, n), 9)
      expect(bruchTermStatus(r, r), a.id).toBe('richtig')
      if (a.zahl) {
        expect(bruchTermStatus(q, r), a.id).toBe('ungekuerzt')
        for (const f of a.zahl.term!.fehler) expect(bruchTermStatus(f.term, r), `${a.id} ${f.term}`).toBe('falsch')
      } else {
        for (let i = 0; i < 4; i++) if (i !== a.richtig && a.antworten[i].text.includes(L)) expect(bruchTermStatus(a.antworten[i].text, r), a.id).toBe('falsch')
      }
    }
  })
  it('einsetzen: Zahlen nachrechnen, Behauptung prüfen', () => {
    expect(bruchTermEinsetzenAufgaben('m6', 7).filter((a) => a.schwierigkeit === 3 && /\(\d[a-z][+−]\d\)\/\d/.test(a.frage))).toHaveLength(14)
    for (const a of [...bruchTermEinsetzenAufgaben('m6', 7), ...bruchTermGleichnamigAufgaben('m6', 7).filter((x) => x.frage.includes('sagt'))]) {
      if (a.zahl) {
        const m = a.frage.match(/Für (\w) = (\d+): (?:Wie viel ist )?(.+)\?$/)!
        const n = Number(m[2])
        const w = m[3].includes(' + ') ? summe(m[3], m[1], n) : wert(m[3], m[1], n)
        expect(w, a.id).toBeCloseTo(a.zahl.wert, 9)
        expect(Number.isInteger(w), a.id).toBe(true)
        for (const f of a.zahl.fehler ?? []) expect(f.wert, a.id).not.toBe(a.zahl.wert)
      } else {
        const m = a.frage.match(/sagt: (\w)\/(\d+) \+ \w\/(\d+) = (.+)\. Stimmt/)!
        const stimmt = PROBEN.every((n) => Math.abs(n / Number(m[2]) + n / Number(m[3]) - wert(m[4], m[1], n)) < 1e-9)
        expect(richtigText(a) === 'Ja, das stimmt.', a.id).toBe(stimmt)
      }
    }
  })
  it('Zahl-Aufgaben: Dezimalzahlen mit Punkt, Fragen ohne Leerzeichen vor Satzzeichen', () => {
    for (const [, f] of pools) for (const a of f('m6', 7)) {
      expect(a.frage).not.toMatch(/ [?.,]/)
      expect(a.frage + a.antworten.map((x) => x.text + x.feedback).join(' ')).not.toMatch(/\d,\d/)
    }
  })
})
