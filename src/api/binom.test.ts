import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { termStimmt } from './termEingabe'
import { termWert } from './termWert'
import { dritte, minusQuadrat, plusQuadrat, poly } from './binom'

/* Rechnet alle Aufgaben «Binomische Formeln» (Lernziel 6.2) aus den Termen im Text neu nach. */
const von = (vorlage: string, s?: number) => aufgabenPool.filter((a) => a.vorlage === vorlage && (s === undefined || a.schwierigkeit === s))
const VORLAGEN = ['binom-flaeche', 'binom-ausmult', 'binom-pruefen', 'binom-rechnen']
const richtigText = (a: (typeof aufgabenPool)[number]) => (a.zahl?.term ? a.zahl.term.richtig : a.antworten[a.richtig].text)
const W = (t: string, n: number) => termWert(t.replace(/\)\(/g, ')*(').replace(/[ax]/g, 'n'), n)
const NS = [0, 1, 2, 3, 4, 5, 6, 7, 8]
const gleich = (x: string, y: string) => NS.every((n) => W(x, n) === W(y, n))

describe('Binom: Anzahl und Aufbau', () => {
  for (const v of VORLAGEN) {
    it(`${v}: mindestens 12 Aufgaben je Schwierigkeit, eindeutige Kennungen, Bilder nur bei leicht, Eingabe vorhanden`, () => {
      const l = von(v)
      for (const s of [1, 2, 3]) expect(l.filter((a) => a.schwierigkeit === s).length, `${v} ${s}`).toBeGreaterThanOrEqual(12)
      expect(new Set(l.map((a) => a.id)).size).toBe(l.length)
      expect(l.filter((a) => a.schwierigkeit && a.schwierigkeit >= 2 && a.bild).length).toBe(0)
      expect(l.some((a) => !!a.zahl)).toBe(true)
      for (const a of l.filter((x) => !x.zahl)) expect(a.antworten.length, a.id).toBe(4)
      for (const a of l.filter((x) => x.zahl && !x.zahl.term)) expect(String(a.zahl!.wert).length, a.id).toBeLessThanOrEqual(a.zahl!.stellen ?? 2)
    })
  }
  it('Hilfsfunktionen stimmen', () => {
    expect(plusQuadrat('n', 3)).toBe('n²+6n+9')
    expect(minusQuadrat('a', 3)).toBe('a²−6a+9')
    expect(dritte('x', 7)).toBe('x²−49')
    expect(poly('n', 1, 0)).toBe('n²+n')
    for (const b of [2, 5, 9]) {
      expect(gleich(plusQuadrat('n', b), `(n+${b})²`)).toBe(true)
      expect(gleich(minusQuadrat('n', b), `(n-${b})²`.replace('-', '−'))).toBe(true)
      expect(gleich(dritte('n', b), `(n+${b})(n−${b})`)).toBe(true)
    }
  })
})

describe('Binom: Quadrat aus Teilen', () => {
  it('leicht: Zahlen aus dem Bild', () => {
    for (const a of von('binom-flaeche', 1)) {
      const b = Number(/Seite (\d+)\./.exec(a.bild!.alt)![1])
      if (a.zahl && !a.zahl.term) expect(a.zahl.wert, a.id).toBe(b * b)
      else expect(termStimmt(`${b}${/Seite (\w)\+/.exec(a.bild!.alt)![1]}`, a.zahl!.term!.richtig), a.id).toBe(true)
    }
  })
  it('mittel: Antwort passt zur Seite', () => {
    for (const a of von('binom-flaeche', 2)) {
      const m = /Seite (\w)\+(\d+)\./.exec(a.frage)!
      const b = Number(m[2])
      expect(richtigText(a), a.id).toBe(`${m[1]}², zwei Rechtecke mit je ${b}${m[1]} und ${b * b}`)
    }
  })
  it('schwer: beide Rechtecke', () => {
    for (const a of von('binom-flaeche', 3)) {
      const m = /Seite (\w)\+(\d+)\./.exec(a.frage)!
      expect(a.zahl!.term!.richtig, a.id).toBe(`${2 * Number(m[2])}${m[1]}`)
    }
  })
})

describe('Binom: Ausmultiplizieren', () => {
  it('leicht: Auswahl', () => {
    for (const a of von('binom-ausmult', 1)) {
      const t = /ist (\(\S+\)²)/.exec(a.frage)![1]
      expect(gleich(richtigText(a), t), a.id).toBe(true)
      for (const [i, x] of a.antworten.entries()) if (i !== a.richtig) expect(gleich(x.text, t), a.id + x.text).toBe(false)
    }
  })
  it('mittel und schwer: Term eintippen', () => {
    for (const a of von('binom-ausmult').filter((x) => x.schwierigkeit !== 1)) {
      const t = /: (\(\S+)$/.exec(a.frage)![1]
      const r = a.zahl!.term!.richtig
      expect(gleich(r, t), a.id).toBe(true)
      for (const f of a.zahl!.term!.fehler) {
        expect(gleich(f.term, t), a.id + f.term).toBe(false)
        expect(termStimmt(f.term, r), a.id + f.term).toBe(false)
      }
    }
  })
})

describe('Binom: Stimmt das?', () => {
  it('Auswahl: die Antwort passt zur Behauptung', () => {
    for (const a of von('binom-pruefen').filter((x) => !x.zahl)) {
      const m = /«(\(\S+\)²) = (\S+)»/.exec(a.frage)!
      const wahr = gleich(m[1], m[2])
      expect(richtigText(a) === 'Ja, das stimmt.', a.id).toBe(wahr)
    }
  })
  it('schwer: Unterschied nachgerechnet', () => {
    for (const a of von('binom-pruefen', 3)) {
      const m = /n = (\d+) ein\. Wie viel grösser ist \(n\+(\d+)\)² als n²\+(\d+)\?/.exec(a.frage)!
      const [n, b, q] = [Number(m[1]), Number(m[2]), Number(m[3])]
      expect(q).toBe(b * b)
      expect(a.zahl!.wert, a.id).toBe((n + b) ** 2 - (n * n + q))
    }
  })
})

describe('Binom: Geschickt rechnen', () => {
  it('leicht: richtige Rechnung ergibt das Quadrat', () => {
    for (const a of von('binom-rechnen', 1)) {
      const z = Number(/^(\d+)²/.exec(a.frage)![1])
      const summe = (t: string) => t.replace(/'/g, '').split('+').map(Number).reduce((x, y) => x + y, 0)
      expect(summe(richtigText(a)), a.id).toBe(z * z)
      for (const [i, x] of a.antworten.entries()) if (i !== a.richtig) expect(summe(x.text), a.id + x.text).not.toBe(z * z)
    }
  })
  it('mittel', () => {
    for (const a of von('binom-rechnen', 2)) {
      const m = /Rechne (\d+)² mit \((\d+)([+−])(\d+)\)²/.exec(a.frage)!
      const z = Number(m[1])
      expect(m[3] === '+' ? Number(m[2]) + Number(m[4]) : Number(m[2]) - Number(m[4]), a.id).toBe(z)
      expect(a.zahl!.wert, a.id).toBe(z * z)
    }
  })
  it('schwer', () => {
    for (const a of von('binom-rechnen', 3)) {
      const [x, y] = (/(\d+) ⋅ (\d+)/.exec(a.frage)!).slice(1).map(Number)
      expect(a.zahl!.wert, a.id).toBe(x * y)
    }
  })
  it('Fehlerwerte sind nie die Lösung', () => {
    for (const v of VORLAGEN) for (const a of von(v).filter((x) => x.zahl && !x.zahl.term)) expect(a.zahl!.fehler!.every((f) => f.wert !== a.zahl!.wert), a.id).toBe(true)
  })
})
