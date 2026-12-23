import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { fib, tri } from './folgen'

/* Rechnet alle Aufgaben «Besondere Folgen» (Lernziel 6.5) aus den Zahlen im Text neu nach. */
const von = (vorlage: string, s?: number) => aufgabenPool.filter((a) => a.vorlage === vorlage && (s === undefined || a.schwierigkeit === s))
const VORLAGEN = ['folgen-fibonacci', 'folgen-treppe', 'folgen-unterscheiden', 'folgen-pruefen']
const richtigText = (a: (typeof aufgabenPool)[number]) => a.antworten[a.richtig].text
const zahlen = (t: string) => (t.match(/\d+/g) ?? []).map(Number)
const istFib = (w: number[]) => w.slice(2).every((x, i) => x === w[i] + w[i + 1])
const istGleich = (w: number[]) => w.slice(2).every((x, i) => x - w[i + 1] === w[i + 1] - w[i])
const istTreppe = (w: number[]) => w.slice(2).every((x, i) => x - w[i + 1] === w[i + 1] - w[i] + 1)
const istDoppelt = (w: number[]) => w.slice(1).every((x, i) => x === 2 * w[i])
const nummer = (w: number[]) => (istFib(w) ? 'fib' : istGleich(w) ? 'gleich' : istTreppe(w) ? 'treppe' : istDoppelt(w) ? 'doppelt' : '?')

describe('Folgen: Anzahl und Aufbau', () => {
  for (const v of VORLAGEN) {
    it(`${v}: mindestens 12 Aufgaben je Schwierigkeit, eindeutige Kennungen, Bilder nur bei leicht (Treppen auch bei mittel), Eingabe vorhanden`, () => {
      const l = von(v)
      for (const s of [1, 2, 3]) expect(l.filter((a) => a.schwierigkeit === s).length, `${v} ${s}`).toBeGreaterThanOrEqual(12)
      expect(new Set(l.map((a) => a.id)).size).toBe(l.length)
      expect(l.filter((a) => a.schwierigkeit && a.schwierigkeit >= (v === 'folgen-treppe' ? 3 : 2) && a.bild).length).toBe(0)
      expect(l.some((a) => !!a.zahl)).toBe(true)
      for (const a of l.filter((x) => !x.zahl)) expect(a.antworten.length, a.id).toBe(4)
      for (const a of l.filter((x) => x.zahl)) {
        expect(String(a.zahl!.wert).length, a.id).toBeLessThanOrEqual(a.zahl!.stellen ?? 2)
        expect(a.zahl!.fehler!.every((f) => f.wert !== a.zahl!.wert), a.id).toBe(true)
      }
    })
  }
  it('Hilfsfunktionen', () => {
    expect(fib(1, 1, 6)).toEqual([1, 1, 2, 3, 5, 8])
    expect(tri(5)).toBe(15)
  })
})

describe('Folgen: Fibonacci', () => {
  it('leicht: Zahl und Regel', () => {
    for (const a of von('folgen-fibonacci', 1)) {
      const w = zahlen(a.frage.split('. ')[0])
      expect(istFib(w), a.id).toBe(true)
      if (a.zahl) expect(a.zahl.wert, a.id).toBe(w[3] + w[4])
      else {
        expect(richtigText(a), a.id).toBe('Jede Zahl ist die Summe der zwei Zahlen davor.')
        expect(zahlen(a.bild!.alt)).toEqual(w)
      }
    }
  })
  it('mittel', () => {
    for (const a of von('folgen-fibonacci', 2)) {
      if (a.frage.includes('übernächste')) {
        const w = zahlen(a.frage.split('. ')[0])
        expect(a.zahl!.wert, a.id).toBe(w[2] + w[3] + w[3])
      } else {
        const m = /Welche Zahl fehlt\? (\d+), (\d+), (\d+), __, (\d+)/.exec(a.frage)!
        const [x, y, z, e] = m.slice(1).map(Number)
        expect(x + y, a.id).toBe(z)
        expect(a.zahl!.wert + z, a.id).toBe(e)
        expect(y + z, a.id).toBe(a.zahl!.wert)
      }
    }
  })
  it('schwer', () => {
    for (const a of von('folgen-fibonacci', 3)) {
      if (a.frage.includes('7. Zahl')) {
        const [p, q] = zahlen(a.frage)
        expect(a.zahl!.wert, a.id).toBe(fib(p, q, 7)[6])
      } else {
        const m = /…, (\d+), (\d+)\./.exec(a.frage)!
        expect(a.zahl!.wert + Number(m[1]), a.id).toBe(Number(m[2]))
      }
    }
  })
})

describe('Folgen: Quadrate und Treppen', () => {
  it('leicht', () => {
    for (const a of von('folgen-treppe', 1)) {
      const s = zahlen(a.bild!.alt)[0]
      expect(a.zahl!.wert, a.id).toBe(a.bild!.alt.includes('Quadrate') ? (s + 3) ** 2 : tri(s + 3))
    }
  })
  it('mittel und schwer', () => {
    for (const a of von('folgen-treppe').filter((x) => x.schwierigkeit !== 1)) {
      if (!a.zahl) {
        const n = zahlen(a.frage)[0]
        expect(richtigText(a), a.id).toBe(`${n} und ${n + 1}`)
      } else if (a.frage.includes('Quadrat aus')) {
        const n = zahlen(a.frage)[0]
        expect(a.zahl.wert, a.id).toBe(n * n)
      } else if (a.frage.startsWith('Zwei gleiche')) {
        const n = zahlen(a.frage)[0]
        expect(a.zahl.wert, a.id).toBe((n * (n + 1)) / 2)
      } else {
        const n = zahlen(a.frage.split('Wie viele')[1])[0]
        expect(a.zahl.wert, a.id).toBe(tri(n))
      }
    }
  })
})

describe('Folgen: Welche Folge ist das?', () => {
  it('leicht: genau eine Fibonacci-Folge', () => {
    for (const a of von('folgen-unterscheiden', 1)) {
      const arten = a.antworten.map((x) => nummer(x.text.split(', ').map(Number)))
      expect(arten.filter((x) => x === 'fib').length, a.id).toBe(1)
      expect(nummer(richtigText(a).split(', ').map(Number)), a.id).toBe('fib')
    }
  })
  it('mittel: die Regel passt zur Folge', () => {
    const REGEL: Record<string, string> = { gleich: 'Es kommt immer gleich viel dazu.', treppe: 'Der Zuwachs wird jedes Mal um 1 grösser.', fib: 'Jede Zahl ist die Summe der zwei Zahlen davor.', doppelt: 'Jede Zahl ist doppelt so gross wie die davor.' }
    for (const a of von('folgen-unterscheiden', 2)) {
      const w = zahlen(a.frage.split('. ')[0])
      expect(richtigText(a), a.id).toBe(REGEL[nummer(w)])
    }
  })
  it('schwer', () => {
    for (const a of von('folgen-unterscheiden', 3)) {
      const w = zahlen(a.frage.split('. ')[0])
      if (a.frage.includes('um 1 grösser')) {
        expect(istTreppe(w), a.id).toBe(true)
        expect(a.zahl!.wert, a.id).toBe(tri(w[0] === 1 ? 7 : (() => { let n = 1; while (tri(n) !== w[0]) n++; return n + 6 })()))
      } else {
        expect(istFib(w), a.id).toBe(true)
        expect(a.zahl!.wert, a.id).toBe(fib(w[0], w[1], 7)[6])
      }
    }
  })
})

describe('Folgen: Stimmt das?', () => {
  it('leicht', () => {
    for (const a of von('folgen-pruefen', 1)) {
      const m = /beginnt mit ([\d, ]+)\. Jede Zahl.* Die nächste Zahl ist (\d+)\./.exec(a.frage)!
      const w = m[1].split(', ').map(Number)
      expect(richtigText(a) === 'Ja, das stimmt.', a.id).toBe(Number(m[2]) === w[3] + w[4])
    }
  })
  it('mittel', () => {
    for (const a of von('folgen-pruefen', 2)) {
      const [n, k] = zahlen(a.frage.split('sagt:')[1])
      expect(richtigText(a) === 'Ja, das stimmt.', a.id).toBe(k === tri(n))
    }
  })
  it('schwer', () => {
    for (const a of von('folgen-pruefen', 3)) {
      const [n, m] = zahlen(a.frage.split('. In den')[0]).concat(zahlen(a.frage.split('auf ')[1]))
      expect(a.zahl!.wert, a.id).toBe(tri(m) - tri(n))
    }
  })
})
