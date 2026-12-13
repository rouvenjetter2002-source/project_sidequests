import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { GLEICHWERTIG, UNGLEICH, lin, stelle } from './gleichwertig'
import { termWert } from './zaehlweise'

/* Rechnet die Aufgaben «Gleichwertige Terme» (Lernziel 4.1) neu nach. */
const von = (vorlage: string) => aufgabenPool.filter((a) => a.vorlage === vorlage)
const termePaar = (frage: string) => /(\S+) und (\S+?) (?:sind|mit)/.exec(frage)

describe('Gleichwertige Terme: Daten stimmen', () => {
  it('Gleichwertige Paare sind für n = 1 bis 12 gleich, ungleiche nur an einer ganzzahligen Stelle', () => {
    const falsch: string[] = []
    for (const [l, r] of GLEICHWERTIG) for (let n = 1; n <= 12; n++) if (termWert(l, n) !== termWert(r, n)) falsch.push(`${l} und ${r} bei ${n}`)
    for (const p of UNGLEICH) {
      const l = lin(p[0], p[1]), r = lin(p[2], p[3])
      const gleich = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((n) => termWert(l, n) === termWert(r, n))
      if (gleich.length !== 1 || gleich[0] !== stelle(p)) falsch.push(`${l} und ${r}: gleich bei ${gleich.join(',')}`)
    }
    expect(falsch).toEqual([])
  })
})

describe('Gleichwertige Terme: Aufgaben stimmen', () => {
  it('Gleich oder nicht gleich?', () => {
    const falsch: string[] = []
    for (const a of von('terme-gleich')) {
      const t = termePaar(a.frage)
      if (!t) { falsch.push(`${a.id}: Terme nicht lesbar`); continue }
      const immer = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].every((n) => termWert(t[1], n) === termWert(t[2], n))
      const ja = a.antworten[a.richtig].text.startsWith('Ja')
      if (ja !== immer) falsch.push(`${a.id}: ${t[1]} und ${t[2]} immer gleich = ${immer}, markiert ${a.antworten[a.richtig].text}`)
    }
    expect(falsch).toEqual([])
  })

  it('Bei welchem n? (Auswahl und Eingabe)', () => {
    const falsch: string[] = []
    for (const a of [...von('terme-gegenbeispiel'), ...von('terme-gleiche-stelle')]) {
      const t = /(\S+) und (\S+?)( sind| gleich)/.exec(a.frage)
      if (!t) { falsch.push(`${a.id}: Terme nicht lesbar`); continue }
      const soll = a.zahl ? a.zahl.wert : Number(a.antworten[a.richtig].text)
      if (termWert(t[1], soll) !== termWert(t[2], soll)) falsch.push(`${a.id}: bei ${soll} nicht gleich`)
      if (!a.zahl) a.antworten.forEach((x, i) => { if (i !== a.richtig && termWert(t[1], Number(x.text)) === termWert(t[2], Number(x.text))) falsch.push(`${a.id}: ${x.text} ist auch richtig`) })
    }
    expect(falsch).toEqual([])
  })

  it('Was darf man sagen?', () => {
    const falsch: string[] = []
    for (const a of von('terme-behauptung')) {
      const m = /prüft (\S+) und (\S+?)(?: mit n = (\d+) und n = (\d+)|\. Bei n = (\d+) sind sie gleich, bei n = (\d+) nicht)/.exec(a.frage)
      if (!m) { falsch.push(`${a.id}: Frage nicht lesbar`); continue }
      if (m[3]) {
        for (const n of [m[3], m[4]]) if (termWert(m[1], Number(n)) !== termWert(m[2], Number(n))) falsch.push(`${a.id}: bei ${n} nicht gleich`)
        if (!a.antworten[a.richtig].text.startsWith('Es stimmt für diese Zahlen')) falsch.push(`${a.id}: falsche Antwort markiert`)
      } else {
        if (termWert(m[1], Number(m[5])) !== termWert(m[2], Number(m[5]))) falsch.push(`${a.id}: bei ${m[5]} nicht gleich`)
        if (termWert(m[1], Number(m[6])) === termWert(m[2], Number(m[6]))) falsch.push(`${a.id}: bei ${m[6]} gleich`)
        if (!a.antworten[a.richtig].text.startsWith('Es stimmt nicht immer')) falsch.push(`${a.id}: falsche Antwort markiert`)
      }
    }
    expect(falsch).toEqual([])
  })
})
