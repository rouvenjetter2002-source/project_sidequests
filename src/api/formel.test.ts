import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { FORMELN, werte } from './formel'

/* Rechnet alle Aufgaben «Formeln» (Lernziel 5.5) aus dem Fragetext neu nach. */
const von = (vorlage: string) => aufgabenPool.filter((a) => a.vorlage === vorlage)
const VORLAGEN = ['formel-lesen', 'formel-einsetzen', 'formel-alltag', 'formel-fehler']
const richtigText = (a: (typeof aufgabenPool)[number]) => a.antworten[a.richtig].text
/** Wertet eine Formel mit Buchstaben aus, zum Beispiel 2(a+b) mit a = 3, b = 4 */
const ausw = (f: string, w: Record<string, number>): number => {
  let s = f.replace(/−/g, '-').replace(/[a-z]/g, (m) => `(${w[m]})`)
  s = s.replace(/\)\(/g, ')*(').replace(/(\d)\(/g, '$1*(')
  return Function(`return ${s}`)() as number
}
const werteAus = (text: string) => Object.fromEntries([...text.matchAll(/([a-z]) = (\d+)/g)].map((m) => [m[1], Number(m[2])]))

describe('Formeln: Anzahl und Aufbau', () => {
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

describe('Formeln: Bausteine stimmen', () => {
  it('jede Formel wird richtig berechnet, falsche Werte sind falsch', () => {
    for (const key of Object.keys(FORMELN)) {
      const fo = FORMELN[key]
      const l = werte(key, 2, 6)
      expect(l.length, key).toBeGreaterThanOrEqual(12)
      for (const w of l) {
        const vars = Object.fromEntries(fo.vars.map((x, i) => [x, w[i]]))
        expect(ausw(fo.rechts, vars), key + w).toBe(fo.f(w))
        for (const f of fo.fehler) expect(f.f(w), key + w).not.toBe(fo.f(w))
      }
    }
  })
})

describe('Formeln: Aufgaben nachgerechnet', () => {
  it('Was bedeuten die Buchstaben: leicht', () => {
    for (const a of von('formel-lesen').filter((x) => x.schwierigkeit === 1)) {
      const m = /Was bedeutet (\S) in der Formel (\S) = (\S+)\?/.exec(a.frage)!
      const b = /Rechteck (\S+) breit, (\S+) hoch\./.exec(a.bild!.alt)!
      const soll = m[1] === b[1] ? 'Breite' : m[1] === b[2] ? 'Höhe' : m[1] === 'U' ? 'Umfang' : 'Fläche'
      expect(richtigText(a), a.id).toContain(soll)
      expect(m[3].includes(b[1]) && m[3].includes(b[2]) || m[3] === `${b[1]}${b[2]}`, a.id).toBe(true)
    }
  })
  it('Was bedeuten die Buchstaben: mittel und schwer', () => {
    for (const a of von('formel-lesen').filter((x) => (x.schwierigkeit ?? 0) >= 2)) {
      const m = /P = (\S+) Franken\./.exec(a.frage)!
      const mitBuchstabe = /(\d+)[a-z]/.exec(m[1])!
      const p = Number(mitBuchstabe[1])
      const grund = Number(/^\d+[a-z]/.test(m[1]) ? m[1].match(/[+−](\d+)$/)![1] : m[1].match(/^(\d+)\+/)![1])
      if (a.schwierigkeit === 2) {
        const gefragt = Number(/Was bedeutet die (\d+)\?/.exec(a.frage)![1])
        const t = richtigText(a)
        expect(gefragt === grund ? /Einsteigen|Anmeldung|Mitgliedskarte/.test(t) : /für jeden/.test(t), a.id).toBe(true)
      } else {
        expect(a.zahl!.wert, a.id).toBe(/wird P grösser/.test(a.frage) ? p : grund)
      }
    }
  })
  it('Zahlen einsetzen', () => {
    for (const a of von('formel-einsetzen')) {
      const m = /Wir setzen (.+) ein: (\S) = (\S+)\. Wie gross ist/.exec(a.frage)!
      const soll = ausw(m[3], werteAus(m[1]))
      if (a.zahl) {
        expect(a.zahl.wert, a.id).toBe(soll)
        expect(a.zahl.fehler!.every((f) => f.wert !== soll), a.id).toBe(true)
      } else {
        expect(richtigText(a), a.id).toBe(String(soll))
        expect(new Set(a.antworten.map((x) => x.text)).size).toBe(4)
      }
    }
  })
  it('Formeln im Alltag', () => {
    for (const a of von('formel-alltag')) {
      if ((a.schwierigkeit ?? 0) < 3) {
        const m = /P = (\S+) Franken\. .* bei ([a-z]) = (\d+)\?/.exec(a.frage)!
        const soll = ausw(m[1], { [m[2]]: Number(m[3]) })
        expect(soll, a.id).toBeGreaterThanOrEqual(0)
        expect(a.zahl ? a.zahl.wert : Number(richtigText(a)), a.id).toBe(soll)
      } else {
        const m = /Angebot A kostet P = (\S+) Franken, Angebot B kostet P = (\S+) Franken\. .* bei ([a-z]) = (\d+)\?/.exec(a.frage)!
        const k = { [m[3]]: Number(m[4]) }
        expect(a.zahl!.wert, a.id).toBe(Math.abs(ausw(m[1], k) - ausw(m[2], k)))
      }
    }
  })
  it('Was wurde falsch eingesetzt', () => {
    for (const a of von('formel-fehler')) {
      const m = /setzt (.+) in (\S) = (\S+) ein und (?:sagt: «\S ist (\d+)\.»|kommt auf (\d+)\.)/.exec(a.frage)!
      const w = werteAus(m[1])
      const soll = ausw(m[3], w)
      const X = Number(m[4] ?? m[5])
      if (a.zahl) {
        expect(a.zahl.wert, a.id).toBe(soll)
        expect(X, a.id).not.toBe(soll)
      } else {
        expect(richtigText(a) === 'Es wurde richtig gerechnet.', a.id).toBe(X === soll)
        const fo = Object.values(FORMELN).find((f) => f.links === m[2] && f.rechts === m[3])!
        if (X !== soll) {
          const f = fo.fehler.find((x) => x.f(fo.vars.map((v) => w[v])) === X)
          expect(f?.text, a.id).toBe(richtigText(a))
        }
      }
    }
  })
})
