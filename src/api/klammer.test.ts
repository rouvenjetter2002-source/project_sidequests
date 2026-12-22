import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { klammerFehlerAufgaben } from './vorlagenKlammer5'
import { aufloesenZusammen, lin5, malKlammer, minusKlammer, minusMitN, mitZusatz, plusKlammer, zweiKlammern } from './klammer'
import { termWert } from './termWert'

/* Rechnet alle Aufgaben «Klammern auflösen» (Lernziel 5.1) aus den Termen neu nach. */
/* Diese Typen kommen beim Üben nicht mehr vor, sollen aber weiter stimmen */
const FRUEHER = [...klammerFehlerAufgaben('m6', 5)]
const von = (vorlage: string) => [...aufgabenPool, ...FRUEHER].filter((a) => a.vorlage === vorlage)
const W = (t: string, n: number) => termWert(t.replace(/[ax]/g, 'n'), n)
const NS = [0, 1, 2, 3, 4, 5, 6, 7, 8]
const gleich = (x: string, y: string) => NS.every((n) => W(x, n) === W(y, n))
const richtigText = (a: (typeof aufgabenPool)[number]) => (a.zahl?.term ? a.zahl.term.richtig : a.antworten[a.richtig].text)
const VORLAGEN = ['klammer-mal', 'klammer-minus', 'klammer-zusammen', 'klammer-fehler']
const AUSDRUCK = /: (.+)$/
const lesbar = (t: string) => /^[\d+−()nax]+$/.test(t)

describe('Klammern: Anzahl und Aufbau', () => {
  for (const v of VORLAGEN) {
    it(`${v}: mindestens 12 Aufgaben je Schwierigkeit, eindeutige Kennungen`, () => {
      const l = von(v)
      for (const s of [1, 2, 3]) expect(l.filter((a) => a.schwierigkeit === s).length).toBeGreaterThanOrEqual(12)
      expect(new Set(l.map((a) => a.id)).size).toBe(l.length)
    })
    it(`${v}: keine Bilder und es gibt Eingabe-Aufgaben`, () => {
      expect(von(v).filter((a) => a.bild).length).toBe(0)
      expect(von(v).some((a) => !!a.zahl)).toBe(true)
    })
  }
})

describe('Klammern: Bausteine stimmen', () => {
  it('jeder Ausdruck hat den Wert an+b', () => {
    const l = []
    for (const L of ['n', 'a', 'x']) {
      for (const k of [2, 3, 4]) for (const c of [-5, 2, 7]) l.push(malKlammer(k, 1, c, L))
      for (const va of [0, 1, 2] as const) l.push(mitZusatz(va, 3, 2, 4, L))
      l.push(plusKlammer(5, 3, L), minusKlammer(9, 4, L), minusMitN(5, 2, 3, L), minusMitN(5, 2, -3, L), aufloesenZusammen(3, 2, 2, 1, L), aufloesenZusammen(2, 3, 1, 0, L), zweiKlammern(4, 3, 2, 1, L))
    }
    for (const x of l) for (const n of NS) expect(W(x.text, n), x.text).toBe(x.a * n + x.b)
  })
  it('lin5 schreibt Terme ohne 1n und ohne +−', () => {
    expect(lin5(-1, 8, 'n')).toBe('8−n')
    expect(lin5(-2, 5, 'a')).toBe('5−2a')
    expect(lin5(3, -2, 'x')).toBe('3x−2')
    expect(lin5(1, 0, 'n')).toBe('n')
    expect(lin5(-1, 0, 'n')).toBe('−n')
  })
})

describe('Klammern: jede Lösung stimmt', () => {
  it('Auswahl und Eingabe: die richtige Antwort ist gleichwertig zum Ausdruck, die falschen nicht', () => {
    const falsch: string[] = []
    for (const v of ['klammer-mal', 'klammer-minus', 'klammer-zusammen']) for (const a of von(v)) {
      const m = AUSDRUCK.exec(a.frage)!
      const ausdruck = m[1]
      const r = richtigText(a)
      if (!gleich(ausdruck, r)) falsch.push(`${a.id}: ${ausdruck} ≠ ${r}`)
      if (!a.zahl) for (const t of a.antworten) if (t.text !== r && lesbar(t.text) && gleich(ausdruck, t.text)) falsch.push(`${a.id}: falsche Antwort ${t.text} ist auch richtig`)
      if (a.zahl?.term) for (const f of a.zahl.term.fehler) if (lesbar(f.term) && gleich(ausdruck, f.term)) falsch.push(`${a.id}: Fehlerterm ${f.term} ist richtig`)
    }
    expect(falsch).toEqual([])
  })
  it('«Was stimmt hier?»: die Beschreibung passt dazu, ob das Ergebnis stimmt', () => {
    const falsch: string[] = []
    for (const a of von('klammer-fehler').filter((x) => !x.zahl)) {
      const m = /löst die Klammer auf: (.+) = (.+)\. Was stimmt\?/.exec(a.frage)
      if (!m) { falsch.push(`${a.id}: nicht lesbar`); continue }
      const stimmt = gleich(m[1], m[2])
      const text = a.antworten[a.richtig].text
      if (stimmt !== (text === 'Es wurde richtig aufgelöst.')) falsch.push(`${a.id}: ${m[1]} = ${m[2]} / ${text}`)
      if (a.antworten.length !== 4) falsch.push(`${a.id}: nicht 4 Antworten`)
    }
    expect(falsch).toEqual([])
  })
  it('Unterschied durch Einsetzen', () => {
    for (const a of von('klammer-fehler').filter((x) => x.zahl)) {
      const m = /sagt: (\d+)\((\w)\+(\d+)\) = (\d+)\w\+(\d+)\. Setze \w = (\d+) ein/.exec(a.frage)!
      const [k, c, w] = [Number(m[1]), Number(m[3]), Number(m[6])]
      expect(a.zahl!.wert).toBe(k * (w + c) - (k * w + c))
      expect(Number(m[4])).toBe(k)
      expect(Number(m[5])).toBe(c)
    }
  })
})
