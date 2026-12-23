import { describe, expect, it } from 'vitest'
import { leseRechteck, rechteckAlt, rechteckSvg } from './rechteck'
import { termWert } from './termWert'
import { rechteckFehlerAufgaben, rechteckFlaecheAufgaben, rechteckRechnungAufgaben, rechteckSummeAufgaben } from './vorlagenRechteck5'

/* Rechnet alle Aufgaben «Rechteck und Summe» (Lernziel 5.2) aus Bild, Frage und Antworten neu nach. */
/* Diese Aufgabentypen kommen beim Üben nicht mehr vor (siehe FRUEHER in lernziele.ts), die Erklärungen dazu gibt es noch */
const FRUEHER = [...rechteckFlaecheAufgaben('m6', 5), ...rechteckSummeAufgaben('m6', 5), ...rechteckRechnungAufgaben('m6', 5), ...rechteckFehlerAufgaben('m6', 5)]
const von = (vorlage: string) => FRUEHER.filter((a) => a.vorlage === vorlage)
const W = (t: string, n: number) => termWert(t.replace(/[ax]/g, 'n').replace(/⋅/g, '*'), n)
const NS = [0, 1, 2, 3, 4, 5, 6, 7, 8]
const gleich = (x: string, y: string) => NS.every((n) => W(x, n) === W(y, n))
const VORLAGEN = ['rechteck-flaeche', 'rechteck-summe', 'rechteck-rechnung', 'rechteck-fehler']
const richtigText = (a: (typeof FRUEHER)[number]) => (a.zahl?.term ? a.zahl.term.richtig : a.antworten[a.richtig].text)
/* Breite aus dem Alternativtext: Teile wie «n», «4» oder «3» */
const bild = (a: (typeof FRUEHER)[number]) => {
  const r = leseRechteck(a.bild!.alt)!
  expect(r, a.id).not.toBeNull()
  return r
}
const breiteTerm = (teile: string[]) => teile.join('+')

describe('Rechteck: Anzahl und Aufbau', () => {
  for (const v of VORLAGEN) {
    it(`${v}: mindestens 12 Aufgaben je Schwierigkeit, eindeutige Kennungen`, () => {
      const l = von(v)
      for (const s of [1, 2, 3]) expect(l.filter((a) => a.schwierigkeit === s).length).toBeGreaterThanOrEqual(12)
      expect(new Set(l.map((a) => a.id)).size).toBe(l.length)
    })
    it(`${v}: schwere Aufgaben ohne Bild, Eingabe-Aufgaben vorhanden, Auswahl hat 4 Antworten`, () => {
      const l = von(v)
      expect(l.filter((a) => a.schwierigkeit === 3 && a.bild).length).toBe(0)
      expect(l.some((a) => !!a.zahl)).toBe(true)
      for (const a of l.filter((x) => !x.zahl)) expect(a.antworten.length, a.id).toBe(4)
    })
  }
  it('das Bild zeigt nie die gesuchte Zahl und hat einen Alternativtext', () => {
    const svg = rechteckSvg(3, [{ text: 'n', art: 'l' }, { text: '4', art: 'z' }], 'links')
    expect(svg).toContain('?')
    expect(rechteckAlt(3, [{ text: 'n', art: 'l' }, { text: '4', art: 'z' }])).toBe('Rechteck 3 hoch, Breite n und 4.')
    expect(leseRechteck('Rechteck 3 hoch, Breite n und 4.')).toEqual({ h: 3, teile: ['n', '4'] })
  })
})

describe('Rechteck: Fläche', () => {
  it('leicht: die richtige Rechnung ist Höhe mal ganze Breite', () => {
    for (const a of von('rechteck-flaeche').filter((x) => x.schwierigkeit === 1)) {
      const { h, teile } = bild(a)
      const [p, q] = teile.map(Number)
      expect(richtigText(a), a.id).toBe(`${h} ⋅ (${p} + ${q})`)
      for (const [i, x] of a.antworten.entries()) if (i !== a.richtig) expect(W(x.text.replace(/[()⋅ ]/g, (c) => (c === '⋅' ? '*' : c)), 0), a.id).not.toBe(h * (p + q))
    }
  })
  it('mittel: Wert stimmt mit dem Bild', () => {
    for (const a of von('rechteck-flaeche').filter((x) => x.schwierigkeit === 2)) {
      const { h, teile } = bild(a)
      const [p, q] = teile.map(Number)
      expect(a.zahl!.wert, a.id).toBe(h * (p + q))
      expect(a.zahl!.fehler!.every((f) => f.wert !== a.zahl!.wert)).toBe(true)
    }
  })
  it('schwer: Wert stimmt mit dem Fragetext', () => {
    for (const a of von('rechteck-flaeche').filter((x) => x.schwierigkeit === 3)) {
      const m = /(\d+) m lang und (\d+)\+(\d+) m breit/.exec(a.frage)
      expect(m, a.id).not.toBeNull()
      expect(a.zahl!.wert, a.id).toBe(Number(m![1]) * (Number(m![2]) + Number(m![3])))
    }
  })
})

describe('Rechteck: Summe', () => {
  it('leicht: Teilstück stimmt', () => {
    for (const a of von('rechteck-summe').filter((x) => x.schwierigkeit === 1)) {
      const { h, teile } = bild(a)
      const links = a.frage.includes('linke')
      const soll = links ? `${h}n` : String(h * Number(teile[1]))
      expect(gleich(richtigText(a), soll), a.id).toBe(true)
      for (const [i, x] of a.antworten.entries()) if (i !== a.richtig) expect(gleich(x.text, soll), a.id + x.text).toBe(false)
    }
  })
  it('mittel: Term ist Höhe mal ganze Breite', () => {
    for (const a of von('rechteck-summe').filter((x) => x.schwierigkeit === 2)) {
      const { h, teile } = bild(a)
      const r = a.zahl!.term!
      expect(gleich(r.richtig, `${h}*(${breiteTerm(teile)})`), a.id).toBe(true)
      for (const f of r.fehler) expect(gleich(f.term, r.richtig), a.id + f.term).toBe(false)
    }
  })
  it('schwer: Term ist Höhe mal ganze Breite, auch mit Minus', () => {
    for (const a of von('rechteck-summe').filter((x) => x.schwierigkeit === 3)) {
      const m = /(\d+) hoch und ([anx])([+−])(\d+) breit/.exec(a.frage)
      expect(m, a.id).not.toBeNull()
      const r = a.zahl!.term!
      expect(gleich(r.richtig, `${m![1]}*(n${m![3] === '−' ? '-' : '+'}${m![4]})`), a.id).toBe(true)
      expect(r.richtig, a.id).toContain(m![2])
      for (const f of r.fehler) expect(gleich(f.term, r.richtig), a.id + f.term).toBe(false)
    }
  })
})

describe('Rechteck: Rechnung', () => {
  it('leicht: Summe der Teilstücke', () => {
    for (const a of von('rechteck-rechnung').filter((x) => x.schwierigkeit === 1)) {
      const { h, teile } = bild(a)
      expect(gleich(richtigText(a), `${h}*(${breiteTerm(teile)})`), a.id).toBe(true)
      for (const [i, x] of a.antworten.entries()) if (i !== a.richtig) expect(gleich(x.text, richtigText(a)), a.id + x.text).toBe(false)
    }
  })
  it('mittel: die richtige Gleichung stimmt, die falschen nicht', () => {
    for (const a of von('rechteck-rechnung').filter((x) => x.schwierigkeit === 2)) {
      for (const [i, x] of a.antworten.entries()) {
        const m = /^(\d+)\(([anx])\+(\d+)\) = (.+)$/.exec(x.text)
        expect(m, a.id + x.text).not.toBeNull()
        expect(gleich(`${m![1]}*(n+${m![3]})`, m![4]), a.id + x.text).toBe(i === a.richtig)
      }
    }
  })
  it('schwer: die Lücke stimmt', () => {
    for (const a of von('rechteck-rechnung').filter((x) => x.schwierigkeit === 3)) {
      const t = /Lücke\? (.+)$/.exec(a.frage)![1]
      const w = String(a.zahl!.wert)
      const eingesetzt = t.replace('__', w).replace(/([anx])/g, 'n').replace(/(\d)\(/g, '$1*(').replace(/(\d)n/g, '$1*n')
      const [l, r] = eingesetzt.split(' = ')
      expect(gleich(l, r), a.id + t).toBe(true)
      expect(a.zahl!.fehler!.every((f) => f.wert !== a.zahl!.wert)).toBe(true)
    }
  })
})

describe('Rechteck: Was stimmt hier?', () => {
  const RICHTIG = 'Es wurde richtig gerechnet.'
  it('die Beschreibung passt zur Wahrheit', () => {
    for (const a of von('rechteck-fehler').filter((x) => !x.zahl)) {
      const X = /Die Fläche ist (.+)\.»/.exec(a.frage)![1]
      let wahr: string
      if (a.bild) {
        const { h, teile } = bild(a)
        wahr = `${h}*(${breiteTerm(teile)})`
      } else {
        const m = /(\d+) hoch und ([anx])([+−])(\d+) breit/.exec(a.frage) ?? /(\d+) hoch und ([anx])\+(\d+) breit/.exec(a.frage)
        expect(m, a.id).not.toBeNull()
        const minus = m![3] === '−'
        const c = Number(m![m!.length - 1])
        wahr = `${m![1]}*(n${minus ? '-' : '+'}${c})`
      }
      expect(a.antworten[a.richtig].text === RICHTIG, a.id).toBe(gleich(X, wahr))
      expect(a.antworten.filter((x) => x.text === RICHTIG).length).toBeLessThanOrEqual(1)
    }
  })
  it('Unterschied: stimmt nachgerechnet', () => {
    for (const a of von('rechteck-fehler').filter((x) => x.zahl)) {
      const m = /(\d+) hoch und ([anx])\+(\d+) breit.*Setze [anx] = (\d+) ein/.exec(a.frage)
      expect(m, a.id).not.toBeNull()
      const [h, c, w] = [Number(m![1]), Number(m![3]), Number(m![4])]
      expect(a.zahl!.wert, a.id).toBe(h * (w + c) - (h * w + c))
    }
  })
})
