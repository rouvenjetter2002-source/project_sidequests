import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { termWert } from './termWert'

/* Rechnet alle Aufgaben «Figuren aus Teilen» (Lernziel 5.4) aus Bild-Alternativtext und Fragetext neu nach. */
const von = (vorlage: string) => aufgabenPool.filter((a) => a.vorlage === vorlage)
const W = (t: string, n: number) => termWert(t.replace(/[ax]/g, 'n'), n)
const NS = [0, 1, 2, 3, 4, 5, 6, 7, 8]
const gleich = (x: string, y: string) => NS.every((n) => W(x, n) === W(y, n))
const VORLAGEN = ['figur-umfang', 'figur-flaeche', 'figur-raum', 'figur-wert']
const richtigText = (a: (typeof aufgabenPool)[number]) => (a.zahl?.term ? a.zahl.term.richtig : a.antworten[a.richtig].text)
const zahl = (s: string) => (/^\d+$/.test(s) ? s : 'n')
const alt = (a: (typeof aufgabenPool)[number]) => a.bild!.alt
const prüfeTerm = (a: (typeof aufgabenPool)[number], soll: string) => {
  expect(gleich(richtigText(a), soll), a.id + ' ' + richtigText(a) + ' ≠ ' + soll).toBe(true)
  for (const f of a.zahl?.term?.fehler ?? []) expect(gleich(f.term, soll), a.id + f.term).toBe(false)
}

describe('Figuren: Anzahl und Aufbau', () => {
  for (const v of VORLAGEN) {
    it(`${v}: mindestens 12 Aufgaben je Schwierigkeit, eindeutige Kennungen, schwer ohne Bild, Eingabe vorhanden`, () => {
      const l = von(v)
      for (const s of [1, 2, 3]) expect(l.filter((a) => a.schwierigkeit === s).length).toBeGreaterThanOrEqual(12)
      expect(new Set(l.map((a) => a.id)).size).toBe(l.length)
      expect(l.filter((a) => a.schwierigkeit === 3 && a.bild).length).toBe(0)
      expect(l.some((a) => !!a.zahl)).toBe(true)
      for (const a of l.filter((x) => !x.zahl)) expect(a.antworten.length, a.id).toBe(4)
    })
  }
})

describe('Figuren: Umfang nachgerechnet', () => {
  it('leicht: Rechteck', () => {
    for (const a of von('figur-umfang').filter((x) => x.schwierigkeit === 1)) {
      const m = /Rechteck (\S+) breit, (\S+) hoch\./.exec(alt(a))!
      const soll = `2*(${zahl(m[1])}+${zahl(m[2])})`
      expect(gleich(richtigText(a), soll), a.id).toBe(true)
      for (const [i, x] of a.antworten.entries()) if (i !== a.richtig) expect(gleich(x.text, soll), a.id + x.text).toBe(false)
    }
  })
  it('mittel: zwei Rechtecke, die Mittellinie zählt nicht', () => {
    for (const a of von('figur-umfang').filter((x) => x.schwierigkeit === 2)) {
      const m = /nebeneinander, (\S+) und (\d+) breit, (\d+) hoch\./.exec(alt(a))!
      prüfeTerm(a, `2*(n+${m[2]})+2*${m[3]}`)
    }
  })
  it('schwer: Ecke weg oder Quadrat daneben', () => {
    for (const a of von('figur-umfang').filter((x) => x.schwierigkeit === 3)) {
      const m = /Rechteck ist ([anx]) breit und (\d+) hoch\./.exec(a.frage)!
      const h = Number(m[2])
      if (a.frage.includes('ausgeschnitten')) prüfeTerm(a, `2*n+2*${h}`)
      else {
        expect(a.frage, a.id).toContain(`Seite ${h}.`)
        prüfeTerm(a, `2*(n+${h})+2*${h}`)
      }
    }
  })
})

describe('Figuren: Fläche nachgerechnet', () => {
  it('leicht: L-Form', () => {
    for (const a of von('figur-flaeche').filter((x) => x.schwierigkeit === 1)) {
      const m = /unten (\S+) breit und (\d+) hoch, oben (\d+) breit und (\d+) hoch/.exec(alt(a))!
      const soll = `${m[2]}*n+${Number(m[3]) * Number(m[4])}`
      expect(gleich(richtigText(a), soll), a.id).toBe(true)
      for (const [i, x] of a.antworten.entries()) if (i !== a.richtig) expect(gleich(x.text, soll), a.id + x.text).toBe(false)
    }
  })
  it('mittel: Treppe aus drei Teilen', () => {
    for (const a of von('figur-flaeche').filter((x) => x.schwierigkeit === 2)) {
      const m = /unten (\S+) breit und (\d+) hoch, darüber (\d+) breit und (\d+) hoch, ganz oben (\d+) breit und (\d+) hoch/.exec(alt(a))!
      prüfeTerm(a, `${m[2]}*n+${Number(m[3]) * Number(m[4]) + Number(m[5]) * Number(m[6])}`)
    }
  })
  it('schwer: ausgeschnittene Ecke', () => {
    for (const a of von('figur-flaeche').filter((x) => x.schwierigkeit === 3)) {
      const m = /Rechteck ist ([anx]) breit und (\d+) hoch\. Aus einer Ecke wird (?:ein Quadrat mit der Seite (\d+)|ein Rechteck, das (\d+) breit und (\d+) hoch ist) ausgeschnitten/.exec(a.frage)!
      const q = Number(m[3] ?? m[4])
      const r = Number(m[3] ?? m[5])
      prüfeTerm(a, `${m[2]}*n-${q * r}`)
    }
  })
})

describe('Figuren: Rauminhalt nachgerechnet', () => {
  it('leicht: Quader', () => {
    for (const a of von('figur-raum').filter((x) => x.schwierigkeit === 1)) {
      const m = /Kanten (\S+), (\d+) und (\d+)\./.exec(alt(a).replace(',', ','))!
      const soll = `${Number(m[2].replace(',', '')) * Number(m[3])}*n`
      expect(gleich(richtigText(a), soll), a.id).toBe(true)
      for (const [i, x] of a.antworten.entries()) if (i !== a.richtig) expect(gleich(x.text, soll), a.id + x.text).toBe(false)
    }
  })
  it('mittel: zwei Quader', () => {
    for (const a of von('figur-raum').filter((x) => x.schwierigkeit === 2)) {
      const m = /([anx]) lang, (\d+) breit und (\d+) hoch\. Ein zweiter Quader ist [anx] lang, (\d+) breit und (\d+) hoch/.exec(a.frage)!
      prüfeTerm(a, `${Number(m[2]) * Number(m[3]) + Number(m[4]) * Number(m[5])}*n`)
    }
  })
  it('schwer: Würfel ausgeschnitten', () => {
    for (const a of von('figur-raum').filter((x) => x.schwierigkeit === 3)) {
      const m = /([anx]) lang, (\d+) breit und (\d+) hoch\. .* Kante (\d+) ausgeschnitten/.exec(a.frage)!
      prüfeTerm(a, `${Number(m[2]) * Number(m[3])}*n-${Number(m[4]) ** 3}`)
    }
  })
})

describe('Figuren: Term und Zahl nachgerechnet', () => {
  it('leicht: Wert des Terms', () => {
    for (const a of von('figur-wert').filter((x) => x.schwierigkeit === 1)) {
      const m = /ist (\S+)\. Wie gross ist das bei [anx] = (\d+)\?/.exec(a.frage)!
      expect(richtigText(a), a.id).toBe(String(W(m[1], Number(m[2]))))
    }
  })
  it('mittel und schwer: Zahlen nachgerechnet', () => {
    for (const a of von('figur-wert').filter((x) => x.schwierigkeit === 2)) {
      const m = /Rechteck, das ([anx]) lang und (\d+) breit ist, und einem Quadrat mit der Seite (\d+)\. .* bei [anx] = (\d+)\?/.exec(a.frage)!
      expect(a.zahl!.wert, a.id).toBe(Number(m[2]) * Number(m[4]) + Number(m[3]) ** 2)
    }
    for (const a of von('figur-wert').filter((x) => x.schwierigkeit === 3)) {
      const m = /Figur A besteht aus einem Rechteck, das ([anx]) lang und (\d+) breit ist, und einem Quadrat mit der Seite (\d+)\. Figur B ist ein Rechteck, das [anx] lang und (\d+) breit ist\. .* bei [anx] = (\d+)\?/.exec(a.frage)!
      const k = Number(m[5])
      expect(a.zahl!.wert, a.id).toBe(Math.abs(Number(m[2]) * k + Number(m[3]) ** 2 - Number(m[4]) * k))
      expect(a.zahl!.wert).toBeGreaterThan(0)
    }
  })
})
