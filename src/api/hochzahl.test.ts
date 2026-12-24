import { describe, expect, it } from 'vitest'
import { wuerfelFolgeAufgaben, hochzahlEinsetzenAufgaben, hochzahlTermAufgaben, hochzahlVergleichAufgaben } from './vorlagenHochzahl7'
import { termWert } from './termWert'
import { termStimmt } from './termEingabe'
import type { Aufgabe } from './types'

const pools = [['wuerfel-folge', wuerfelFolgeAufgaben], ['hochzahl-einsetzen', hochzahlEinsetzenAufgaben], ['hochzahl-term', hochzahlTermAufgaben], ['hochzahl-vergleich', hochzahlVergleichAufgaben]] as const
const mitBuchstabe = (t: string, L: string) => t.replaceAll(L, 'n')
const richtigText = (a: Aufgabe) => a.antworten[a.richtig].text

describe('Lernziel 7.3: Aufbau', () => {
  for (const [name, f] of pools) {
    it(`${name}: je Schwierigkeit mindestens 12 Aufgaben, Auswahl mit 4 Antworten`, () => {
      const l = f('m6', 7)
      for (const s of [1, 2, 3]) expect(l.filter((a) => a.schwierigkeit === s).length, `${name} s${s}`).toBeGreaterThanOrEqual(12)
      for (const a of l) {
        if (!a.zahl) expect(a.antworten.length).toBe(4)
        /* Bild nur leicht, dazu bei «Würfel» schwer die Figuren der Folge */
        if (a.bild) expect(name === 'wuerfel-folge' ? [1, 3] : [1]).toContain(a.schwierigkeit)
        expect(new Set(a.antworten.map((x) => x.text)).size).toBe(a.antworten.length)
      }
    })
    it(`${name}: Eingabe-Aufgaben gibt es (mittel oder schwer)`, () => {
      expect(f('m6', 7).filter((a) => a.zahl && a.schwierigkeit! >= 2).length).toBeGreaterThan(10)
    })
  }
})

describe('Lernziel 7.3: Würfel nachrechnen', () => {
  const l = wuerfelFolgeAufgaben('m6', 7)
  it('leicht und mittel', () => {
    for (const a of l.filter((x) => x.schwierigkeit === 1)) {
      const k = Number(/An jeder Kante liegen (\d+)/.exec(a.frage)![1])
      expect(richtigText(a), a.id).toBe(String(/untersten Schicht/.test(a.frage) ? k ** 2 : k ** 3))
    }
    for (const a of l.filter((x) => x.schwierigkeit === 2)) {
      if (/zweite Würfel mehr/.test(a.frage)) {
        const k = Number(/mit (\d+) Kleinwürfeln an jeder Kante, danach/.exec(a.frage)![1])
        expect(a.zahl!.wert, a.id).toBe((k + 1) ** 3 - k ** 3)
      } else {
        const k = Number(/liegen (\d+) Kleinwürfel/.exec(a.frage)![1])
        expect(a.zahl!.wert, a.id).toBe(k ** 3)
      }
    }
  })
  it('schwer: Term passt zur Beschreibung', () => {
    const regeln: [RegExp, (n: number) => number][] = [
      [/noch ein Kleinwürfel gelegt/, (n) => n ** 3 + 1], [/Ein Kleinwürfel wird weggenommen/, (n) => n ** 3 - 1], [/Eine Reihe von Kleinwürfeln, so lang wie eine Kante, wird weggenommen/, (n) => n ** 3 - n],
      [/Neben dem Würfel liegt eine Reihe/, (n) => n ** 3 + n], [/Neben dem Würfel liegt eine Platte/, (n) => n ** 3 + n ** 2], [/oberste Schicht wird abgetragen/, (n) => n ** 3 - n ** 2], [/Zwei gleich grosse Würfel/, (n) => 2 * n ** 3],
    ]
    for (const a of l.filter((x) => x.schwierigkeit === 3)) {
      const L = /^Figur (\w)/.exec(a.frage)![1]
      const r = regeln.find(([re]) => re.test(a.frage))!
      expect(r, a.id).toBeTruthy()
      for (const n of [1, 2, 3, 4, 5]) expect(termWert(mitBuchstabe(a.zahl!.term!.richtig, L), n), a.id).toBe(r[1](n))
      for (const f of a.zahl!.term!.fehler) expect(termStimmt(f.term, a.zahl!.term!.richtig), a.id + f.term).toBe(false)
    }
  })
})

describe('Lernziel 7.3: Einsetzen nachrechnen', () => {
  it('alle Stufen', () => {
    for (const a of hochzahlEinsetzenAufgaben('m6', 7)) {
      if (a.schwierigkeit === 1) {
        const m = /Was ist (\w)(²|³), wenn \w = (\d+) ist/.exec(a.frage)!
        expect(richtigText(a), a.id).toBe(String(Number(m[3]) ** (m[2] === '²' ? 2 : 3)))
      } else {
        const m = /Wie gross ist (.+), wenn (\w) = (\d+) ist/.exec(a.frage)!
        expect(a.zahl!.wert, a.id).toBe(termWert(mitBuchstabe(m[1], m[2]), Number(m[3])))
        expect(a.zahl!.wert, a.id).toBeGreaterThan(0)
      }
    }
  })
})

describe('Lernziel 7.3: Folgen und Terme', () => {
  it('Term erzeugt die Folge, falsche Antworten nicht', () => {
    for (const a of hochzahlTermAufgaben('m6', 7)) {
      if (!/beginnt so: ([\d, ]+), …/.test(a.frage)) throw new Error(a.frage)
      const werte = /beginnt so: ([\d, ]+), …/.exec(a.frage)![1].split(', ').map(Number)
      const L = /Glied (\w)\?/.exec(a.frage)![1]
      const stimmt = (t: string) => werte.every((w, i) => termWert(mitBuchstabe(t, L), i + 1) === w)
      if (a.zahl) {
        expect(stimmt(a.zahl.term!.richtig), a.id).toBe(true)
        for (const f of a.zahl.term!.fehler) expect(stimmt(f.term), a.id + f.term).toBe(false)
      } else {
        expect(stimmt(richtigText(a)), a.id).toBe(true)
        a.antworten.forEach((x, i) => { if (i !== a.richtig) expect(stimmt(x.text), a.id + x.text).toBe(false) })
      }
    }
  })
})

describe('Lernziel 7.3: Vergleich nachrechnen', () => {
  it('grösster Wert und erste Zahl', () => {
    for (const a of hochzahlVergleichAufgaben('m6', 7)) {
      if (a.schwierigkeit === 1) {
        const m = /Für (\w) = (\d+):/.exec(a.frage)!
        const w = a.antworten.map((x) => termWert(mitBuchstabe(x.text, m[1]), Number(m[2])))
        expect(w[a.richtig], a.id).toBe(Math.max(...w))
        expect(w.filter((x) => x === Math.max(...w)).length, a.id).toBe(1)
      } else if (a.schwierigkeit === 2) {
        const m = /Ab welcher Zahl (\w) ist (\S+) grösser als (\S+)\?/.exec(a.frage)!
        const L = m[1]
        let n = 1
        while (!(termWert(mitBuchstabe(m[2], L), n) > termWert(mitBuchstabe(m[3], L), n))) n++
        expect(a.zahl!.wert, a.id).toBe(n)
        for (let k = n; k < n + 10; k++) expect(termWert(mitBuchstabe(m[2], L), k)).toBeGreaterThan(termWert(mitBuchstabe(m[3], L), k))
      }
    }
  })
})

describe('Termeingabe mit n³', () => {
  it('Schreibweisen', () => {
    expect(termStimmt('n^3-n', 'n³−n')).toBe(true)
    expect(termStimmt('−n+n³', 'n³−n')).toBe(true)
    expect(termStimmt('n²−n', 'n³−n')).toBe(false)
    expect(termStimmt('n³', 'n³+1')).toBe(false)
    expect(termStimmt('2n³+n²', 'n³+n²')).toBe(false)
  })
})
