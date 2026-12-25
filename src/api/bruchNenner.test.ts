import { describe, expect, it } from 'vitest'
import { bruchTermStatus } from './bruchTerm'
import { aufgabenPool } from './dummyAufgaben'
import { erklaerungFuer } from './erklaerungAufgabe'
import { BRUCH_NENNER_VORLAGEN } from './vorlagenBruchNenner7'

/* Rechnet alle Aufgaben mit Buchstabe im Nenner aus dem Text neu nach. */
const von = (v: string, s?: number) => aufgabenPool.filter((a) => a.vorlage === v && (s === undefined || a.schwierigkeit === s))
const wert = (t: string, n: number): number => {
  const js = t.replace(/([nax])²/g, '$1*$1').replace(/(\d)(?=[nax])/g, '$1*').replace(/[nax]/g, `(${n})`).replace(/−/g, '-')
  if (!/^[\d*/()+\- ]+$/.test(js)) throw new Error(`nicht lesbar: ${t}`)
  return Function(`return (${js})`)() as number
}
const gleich = (x: string, y: string) => [2, 3, 5].every((n) => Math.abs(wert(x, n) - wert(y, n)) < 1e-9)
const richtig = (a: (typeof aufgabenPool)[number]) => (a.zahl?.term ? a.zahl.term.richtig : a.zahl ? String(a.zahl.wert) : a.antworten[a.richtig].text)

describe('Buchstabe im Nenner: Übungsaufgaben', () => {
  for (const v of BRUCH_NENNER_VORLAGEN) it(`${v}: 14 verschiedene Aufgaben je Schwierigkeit, mittel und schwer eintippen`, () => {
    for (const s of [1, 2, 3]) { const l = von(v, s); expect(l).toHaveLength(14); expect(new Set(l.map((a) => a.frage)).size).toBe(14) }
    for (const a of von(v)) {
      expect(a.hinweise).toHaveLength(3); expect(a.bild).toBeNull()
      if (a.schwierigkeit! > 1) expect(a.zahl, a.id).toBeTruthy()
      if (!a.zahl) expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4)
      else { const f = a.zahl.term ? a.zahl.term.fehler.map((x) => x.text) : a.zahl.fehler!.map((x) => x.text); expect(f.length, a.id).toBeGreaterThanOrEqual(2); if (a.zahl.term) for (const x of [...f, a.zahl.term.tipp ?? '']) expect(x, a.id).not.toContain(richtig(a)) }
    }
  })
  it('Zahl einsetzen und Zahl suchen', () => {
    for (const a of von('bruch-nenner-einsetzen')) {
      const m = /^Für . = (\d+): Wie viel ist (.+)\?$/.exec(a.frage), s = /^Für welche Zahl . ist (.+) = (\d+)\?$/.exec(a.frage)
      if (m) expect(wert(m[2], Number(m[1])), a.id).toBe(a.zahl!.wert); else for (let n = 1; n < 60; n++) expect(wert(s![1], n) === Number(s![2]), `${a.id} ${n}`).toBe(n === a.zahl!.wert)
    }
  })
  it('Kürzen', () => {
    for (const a of von('bruch-nenner-kuerzen')) {
      const t = a.frage.replace('Kürze so weit wie möglich: ', '').replace(' ist gleich …', '')
      if (!a.zahl) a.antworten.forEach((x, i) => expect(gleich(t, x.text), `${a.id} ${x.text}`).toBe(i === a.richtig))
      else { expect(gleich(t, richtig(a)), a.id).toBe(true); expect(bruchTermStatus(richtig(a), richtig(a)), a.id).toBe('richtig'); expect(bruchTermStatus(t, richtig(a))).toBe('ungekuerzt'); for (const f of a.zahl.term!.fehler) expect(bruchTermStatus(f.term, richtig(a)), `${a.id} ${f.term}`).toBe('falsch') }
    }
  })
  it('Verbotene Zahl', () => {
    for (const a of von('bruch-nenner-verboten')) {
      const nenner = /in \d+\/(\(.+\)) nicht/.exec(a.frage)![1]
      if (a.zahl) for (let n = 0; n < 60; n++) expect(wert(nenner, n) === 0, a.id).toBe(n === a.zahl.wert); else a.antworten.forEach((x, i) => expect(wert(nenner, Number(x.text)) === 0, a.id).toBe(i === a.richtig))
    }
  })
  it('Erklärungen: zum Mitmachen, ohne die Antwort im Tipp', () => {
    for (const a of BRUCH_NENNER_VORLAGEN.flatMap((v) => von(v))) {
      const k = erklaerungFuer(a)!.karten
      expect(k.length, a.id).toBeGreaterThanOrEqual(3)
      for (const x of k) { expect(JSON.stringify(x), a.id).not.toMatch(/undefined|NaN|ß/); if (x.wahl) expect(new Set(x.wahl).size, a.id).toBeGreaterThan(1); if (x.art !== 'wahl') expect(x.tipp.split(/[ .,]/), `${a.id} ${x.titel}: ${x.tipp}`).not.toContain(x.richtig) }
    }
  })
})
