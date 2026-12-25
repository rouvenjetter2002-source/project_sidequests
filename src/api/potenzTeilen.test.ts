import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { erklaerungFuer } from './erklaerungAufgabe'
import { termStimmt } from './termEingabe'

/* Rechnet alle Aufgaben «Potenzen teilen» aus dem Text neu nach. */
const VORLAGEN = ['potenz-kuerzen', 'potenz-teilen', 'potenz-ergaenzen']
const von = (v: string, s?: number) => aufgabenPool.filter((a) => a.vorlage === v && (s === undefined || a.schwierigkeit === s))
const HOCH = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const wert = (t: string, n: number): number => {
  const js = t.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (h) => `**${[...h].map((z) => HOCH.indexOf(z)).join('')}`).replace(/(\d)(?=[nax(])/g, '$1*').replace(/[nax]/g, String(n)).replace(/⋅/g, '*').replace(/:/g, '/')
  if (!/^[\d*/() ]+$/.test(js)) throw new Error(`nicht lesbar: ${t}`)
  return Function(`return (${js})`)() as number
}
const gleich = (x: string, y: string) => [2, 3, 5].every((n) => Math.abs(wert(x, n) / wert(y, n) - 1) < 1e-9)
const richtig = (a: (typeof aufgabenPool)[number]) => (a.zahl?.term ? a.zahl.term.richtig : a.zahl ? String(a.zahl.wert) : a.antworten[a.richtig].text)
const teilung = (t: string) => { const m = /([nax])([²³⁴⁵⁶⁷⁸⁹¹⁰]+) : \1([²³⁴⁵⁶⁷⁸⁹¹⁰]+)/.exec(t)!; const z = (h: string) => Number([...h].map((x) => HOCH.indexOf(x)).join('')); return { L: m[1], p: z(m[2]), q: z(m[3]) } }

describe('Potenzen teilen: Übungsaufgaben', () => {
  for (const v of VORLAGEN) it(`${v}: 14 verschiedene Aufgaben je Schwierigkeit, Bild nur bei leicht, schwer immer eintippen`, () => {
    for (const s of [1, 2, 3]) { const l = von(v, s); expect(l).toHaveLength(14); expect(new Set(l.map((a) => a.frage)).size).toBe(14); expect(new Set(l.map((a) => /[nax](?=[²³⁴⁵⁶⁷⁸⁹¹⁰])/.exec(a.frage)![0])).size).toBe(3) }
    expect(von(v).filter((a) => !!a.bild !== (v === 'potenz-kuerzen' && a.schwierigkeit === 1))).toEqual([])
    expect(von(v, 3).every((a) => !!a.zahl)).toBe(true)
    for (const a of von(v)) {
      expect(a.hinweise).toHaveLength(3)
      if (!a.zahl) expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4)
      else { const f = a.zahl.term ? a.zahl.term.fehler.map((x) => x.text) : a.zahl.fehler!.map((x) => x.text); expect(f.length, a.id).toBeGreaterThanOrEqual(2); for (const x of [...f, a.zahl.term?.tipp ?? '']) expect(x.split(/[ .,]/), `${a.id} ${x}`).not.toContain(richtig(a)) }
    }
  })
  it('Ausschreiben und kürzen', () => {
    for (const a of von('potenz-kuerzen')) {
      const { L, p, q } = teilung(a.frage)
      if (a.schwierigkeit === 3) { const m = /^Für ([nax]) = (\d+): Wie viel ist (.+)\?$/.exec(a.frage)!; expect(a.zahl!.wert, a.id).toBe(wert(m[3], Number(m[2]))) } else expect(a.zahl!.wert, a.id).toBe(p - q)
      if (a.bild) expect(a.bild.alt).toBe(`Ein Bruch aus Karten. Im Zähler steht ${p}-mal ${L}, im Nenner ${q}-mal ${L}.`)
      expect(a.zahl!.fehler!.every((f) => f.wert !== a.zahl!.wert)).toBe(true)
    }
  })
  it('Als eine Potenz', () => {
    for (const a of von('potenz-teilen')) {
      const t = a.frage.replace(/^(Schreibe als eine Potenz|Vereinfache): /, '').replace(' ist gleich …', '')
      if (a.zahl) { expect(gleich(t, richtig(a)), a.id).toBe(true); for (const f of a.zahl.term!.fehler) { expect(gleich(t, f.term), `${a.id} ${f.term}`).toBe(false); expect(termStimmt(f.term, richtig(a))).toBe(false) } } else a.antworten.forEach((x, i) => expect(gleich(t, x.text), `${a.id} ${x.text}`).toBe(i === a.richtig))
    }
  })
  it('Prüfen und ergänzen', () => {
    for (const a of von('potenz-ergaenzen')) {
      if (a.schwierigkeit === 1) { const [x, y] = /«(.+)»/.exec(a.frage)![1].split(' = '); expect(richtig(a) === 'Ja, das stimmt.', a.id).toBe(gleich(x, y)) } else if (a.schwierigkeit === 2) { const [x, y] = a.frage.replace('Welche Hochzahl fehlt? ', '').split(' = '); for (let e = 1; e < 13; e++) expect(gleich(x.replace('^__', [...String(e)].map((z) => HOCH[Number(z)]).join('')), y), a.id).toBe(e === a.zahl!.wert) } else {
        const t = a.frage.replace('Vereinfache: ', ''); expect(gleich(t, richtig(a)), a.id).toBe(true); for (const f of a.zahl!.term!.fehler) expect(gleich(t, f.term), `${a.id} ${f.term}`).toBe(false)
      }
    }
    expect(new Set(von('potenz-ergaenzen', 1).map(richtig)).size).toBe(4)
  })
  it('Erklärungen: jede Karte nennt eine richtige Zahl und endet bei der Frage', () => {
    for (const a of VORLAGEN.flatMap((v) => von(v))) {
      const k = erklaerungFuer(a)!.karten
      expect(k.length, a.id).toBeGreaterThanOrEqual(4)
      for (const x of k) { expect(JSON.stringify(x), a.id).not.toMatch(/undefined|NaN|ß/); expect(x.tipp.split(/[ .,]/), `${a.id} ${x.titel}: ${x.tipp}`).not.toContain(x.richtig) }
    }
  })
})
