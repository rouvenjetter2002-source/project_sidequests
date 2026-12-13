import { describe, expect, it } from 'vitest'
import { potenzAusschreibenAufgaben, potenzMalAufgaben, potenzPotenzAufgaben, potenzPruefenAufgaben } from './vorlagenPotenz7'
import { termStimmt } from './termEingabe'
import type { Aufgabe } from './types'

const pools = [['potenz-ausschreiben', potenzAusschreibenAufgaben], ['potenz-mal', potenzMalAufgaben], ['potenz-potenz', potenzPotenzAufgaben], ['potenz-pruefen', potenzPruefenAufgaben]] as const
const SUPN: Record<string, number> = { '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6 }
/** Rechnet einen Ausdruck wie «2n³ mal 3n²» oder «(n²)³» für den Buchstaben L = k */
const wert = (t: string, L: string, k: number): number => {
  const s = t.replaceAll(' mal ', '*').replace(/[²³⁴⁵⁶]/g, (c) => `**${SUPN[c]}`).replaceAll(L, `(${k})`).replace(/(\d)\(/g, '$1*(')
  if (!/^[\d+\-*()\s]+$/.test(s)) throw new Error(`nicht lesbar: ${t}`)
  return Function(`return (${s})`)() as number
}
const richtigText = (a: Aufgabe) => a.antworten[a.richtig].text
const gleichFuerAlle = (a: string, b: string, L: string) => [1, 2, 3, 4].every((k) => wert(a, L, k) === wert(b, L, k))

describe('Lernziel 7.5: Aufbau', () => {
  for (const [name, f] of pools) {
    it(`${name}: je Schwierigkeit mindestens 12 Aufgaben, Auswahl mit 4 Antworten, keine Bilder`, () => {
      const l = f('m6', 7)
      for (const s of [1, 2, 3]) expect(l.filter((a) => a.schwierigkeit === s).length, `${name} s${s}`).toBeGreaterThanOrEqual(12)
      for (const a of l) {
        if (!a.zahl) expect(a.antworten.length).toBe(4)
        expect(a.bild ?? null).toBeNull()
        expect(new Set(a.antworten.map((x) => x.text)).size).toBe(a.antworten.length)
      }
    })
  }
})

describe('Lernziel 7.5: Nachrechnen', () => {
  it('Ausschreiben', () => {
    for (const a of potenzAusschreibenAufgaben('m6', 7)) {
      if (a.schwierigkeit === 1) {
        if (/^Was bedeutet/.test(a.frage)) {
          const m = /Was bedeutet (\w)([²³⁴⁵⁶])\?/.exec(a.frage)!
          expect(richtigText(a), a.id).toBe(Array.from({ length: SUPN[m[2]] }, () => m[1]).join(' mal '))
        } else {
          const m = /Wie schreibt man (.+) kürzer\?/.exec(a.frage)![1]
          const L = m[0]
          expect(wert(richtigText(a), L, 3), a.id).toBe(wert(m, L, 3))
        }
      } else if (a.schwierigkeit === 2) {
        if (/Wie viel ist/.test(a.frage)) {
          const m = /Wie viel ist (\d)([²³⁴⁵⁶])\?/.exec(a.frage)!
          expect(a.zahl!.wert, a.id).toBe(Number(m[1]) ** SUPN[m[2]])
        } else {
          const m = /(\w)([²³⁴⁵⁶]) mal \w([²³⁴⁵⁶]) ganz aus/.exec(a.frage)!
          expect(a.zahl!.wert, a.id).toBe(SUPN[m[2]] + SUPN[m[3]])
        }
      } else {
        const m = /Für (\w) = (\d+): Wie viel ist (.+)\?/.exec(a.frage)!
        expect(a.zahl!.wert, a.id).toBe(wert(m[3], m[1], Number(m[2])))
      }
    }
  })
  it('Malnehmen und Potenz einer Potenz: Ergebnis gilt für mehrere Zahlen, falsche Antworten nicht', () => {
    for (const [f, re] of [[potenzMalAufgaben, /(?:Schreibe als eine Potenz: |Vereinfache: |^)(.+?)(?:\. Schreibe das Ergebnis als eine Potenz\.| \.\.\.| …)?$/], [potenzPotenzAufgaben, null]] as const) {
      void re
      for (const a of f('m6', 7)) {
        const q = a.frage.replace(/^Schreibe als eine Potenz: /, '').replace(/^Vereinfache: /, '').replace(/\. Schreibe das Ergebnis als eine Potenz\.$/, '')
        const L = /[a-z]/.exec(q.replace(/mal|als|eine|Potenz|und|Wie|man|kürzer|ist|gleich|Klammer|Päckchen/g, ''))
        const buch = /(?:^|[^a-zäöüß])([nax])(?![a-zäöüß])/.exec(q)?.[1] ?? (L ? L[0] : 'n')
        if (a.zahl) {
          const lsg = a.zahl.term!.richtig
          expect(gleichFuerAlle(q.replace(/^Wie schreibt man /, '').replace(/ kürzer\?$/, ''), lsg, buch), a.id).toBe(true)
          for (const fe of a.zahl.term!.fehler) expect(termStimmt(fe.term, lsg), a.id + fe.term).toBe(false)
        } else if (a.schwierigkeit === 1) {
          const ausdruck = a.frage.replace(/^Wie schreibt man /, '').replace(/ kürzer\?$/, '').replace(/ ist gleich …$/, '')
          expect(gleichFuerAlle(ausdruck, richtigText(a), buch), a.id).toBe(true)
          a.antworten.forEach((x, i) => { if (i !== a.richtig && /[nax]/.test(x.text) && !/mal|plus/.test(x.text)) expect(gleichFuerAlle(ausdruck, x.text.replace(/^(\d)([nax])$/, '$1*$2'), buch), a.id + x.text).toBe(false) })
        }
      }
    }
  })
  it('Prüfen', () => {
    for (const a of potenzPruefenAufgaben('m6', 7)) {
      if (a.schwierigkeit === 1) {
        const m = /sagt: (\w)([²³⁴⁵⁶]?) mal \w([²³⁴⁵⁶]?) ist \w([²³⁴⁵⁶]?)\./.exec(a.frage)!
        const ex = (s: string) => (s ? SUPN[s] : 1)
        const stimmt = ex(m[2]) + ex(m[3]) === ex(m[4])
        expect(richtigText(a) === 'Ja, das stimmt.', a.id).toBe(stimmt)
      } else if (a.schwierigkeit === 2) {
        const m = /Für (\w) = (\d+) wäre das (\d+)\. Wie viel ist (.+) wirklich\?/.exec(a.frage)!
        expect(a.zahl!.wert, a.id).toBe(wert(m[4], m[1], Number(m[2])))
        expect(a.zahl!.wert, a.id).not.toBe(Number(m[3]))
      } else {
        const m = /gilt (.+) = (.+)\?/.exec(a.frage)!
        const L = /Zahlen (\w) gilt/.exec(a.frage)![1]
        expect(gleichFuerAlle(m[1], m[2], L), a.id).toBe(true)
        expect(richtigText(a)).toBe('Für alle Zahlen.')
      }
    }
  })
})

describe('Termeingabe mit Hochzahlen bis 6', () => {
  it('Schreibweisen', () => {
    expect(termStimmt('n^5', 'n⁵')).toBe(true)
    expect(termStimmt('6n⁵', '6n⁵')).toBe(true)
    expect(termStimmt('6n^5', '6n⁵')).toBe(true)
    expect(termStimmt('n⁴', 'n⁵')).toBe(false)
    expect(termStimmt('5n⁵', '6n⁵')).toBe(false)
    expect(termStimmt('a⁶', 'n⁶')).toBe(false)
  })
})
