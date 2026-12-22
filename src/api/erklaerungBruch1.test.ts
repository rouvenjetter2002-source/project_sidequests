import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { BRUCH1_VORLAGEN, hatBruch1 } from './erklaerungBruch1'
import { eingabeStimmt, erklaerungFuer, hatMitmachErklaerung } from './erklaerungAufgabe'
import type { ErkKarte } from './erklaerungKarte'

/* Beim Kind sind die Antworten gemischt: Die richtige steht hier nie vorne */
const alle = aufgabenPool.filter(hatBruch1).map((a) => (a.antworten.length > 1 ? { ...a, antworten: [...a.antworten.slice(1), a.antworten[0]], richtig: (a.richtig + a.antworten.length - 1) % a.antworten.length } : a))
const wege = alle.map((a) => { const karten = erklaerungFuer(a)!.karten; return { a, karten, weg: karten.slice(0, -1) } })
const bildVon = (k: ErkKarte) => (k.bild?.art === 'bruch' ? k.bild.b : null)

describe('Erklärungen zu Brüche, Level 1', () => {
  it('jede Aufgabe hat einen kurzen Weg und am Schluss eine andere Aufgabe', () => {
    expect(new Set(alle.map((a) => a.vorlage)).size).toBe(BRUCH1_VORLAGEN.length)
    for (const { a, karten } of wege) {
      expect(hatMitmachErklaerung(a), a.id).toBe(true)
      expect(karten.length, a.id).toBeGreaterThanOrEqual(3)
      expect(karten.length, a.id).toBeLessThanOrEqual(5)
      expect(karten.map((k) => !!k.neu), a.id).toEqual(karten.map((_, i) => i === karten.length - 1))
      const n = karten[karten.length - 1]
      expect(JSON.stringify([n.auftrag, n.bild, n.richtig]), a.id).not.toBe(JSON.stringify([a.frage, karten[karten.length - 2].bild, karten[karten.length - 2].richtig]))
      for (const k of karten) { expect(eingabeStimmt(k, k.richtig), `${a.id} ${k.titel}`).toBe(true); if (k.wahl) { expect(k.wahl, a.id).toContain(k.richtig); expect(new Set(k.wahl).size).toBe(k.wahl.length) } }
    }
  })
  it('die Zahlen im Weg passen zum Bild der Aufgabe', () => {
    for (const { a, weg } of wege) for (const k of weg) {
      const b = bildVon(k)
      if (b?.bruch && b.figuren.length === 1 && b.figuren[0].k) expect(b.bruch, a.id).toEqual([b.figuren[0].k, b.figuren[0].n])
      if (b?.zettel) { const f = b.figuren[0]; for (const z of b.zettel) if ((z.d ?? z.t) && (z.d ?? z.t) !== '?') expect(Number(z.d ?? z.t), a.id).toBe({ 'alle Teile': f.n, gefärbt: f.k, weiss: f.n - f.k }[z.name]) }
      if (k.art === 'bruch' && b) { const [z, n] = k.richtig.split('|').map(Number); const f = b!.figuren[0]; expect(n, a.id).toBe(f.n); if (k.richtig[0] !== '|') expect(z, a.id).toBe(b!.essen ? -b!.nurAnzahl! : f.k) }
      for (const m of k.loesung.matchAll(/(\d+) − (\d+) = (\d+)/g)) expect(Number(m[1]) - Number(m[2])).toBe(Number(m[3]))
    }
  })
  it('der Weg endet bei der Antwort der Aufgabe', () => {
    for (const { a, weg } of wege) {
      const l = weg[weg.length - 1]
      const r = a.antworten[a.richtig].text
      const b = bildVon(l)
      if (a.vorlage === 'bruch-zu-bild') { const f = b!.figuren[Number(l.richtig)]; expect(a.frage, a.id).toContain(`{${f.k}|${f.n}}`) }
      else if (a.faerben) expect(l.richtig).toBe(String(a.faerben.k - (a.faerben.fest ?? 0)))
      else if (l.art === 'bruch') expect(`{${l.richtig}}`, a.id).toBe(r)
      else expect(l.richtig, a.id).toBe(r)
    }
  })
  it('kein Tipp verrät die Antwort, und die Tipps passen zu jeder falschen Eingabe', () => {
    for (const { a, karten } of wege) for (const k of karten) {
      const b = bildVon(k)
      const falsch = k.art === 'bruch' ? ['98|99', k.richtig.split('|').reverse().join('|')] : k.art === 'mehr' ? (b?.tippen === 'platz' ? [k.richtig === 'z' ? 'n' : 'z'] : b?.nurAnzahl ? ['13'] : b?.tippen === 'figur' ? ['0', '1', '2', '3'].filter((x) => x !== k.richtig) : ['0', String(b!.figuren[0].n - 1)]) : ['99']
      for (const e of falsch) {
        const t = k.tippZu?.(e) ?? k.tipp
        expect(t.length, `${a.id} ${k.titel}`).toBeGreaterThan(9)
        if (k.art === 'zahl' && !k.neu) expect(t.match(/\d+/g) ?? [], `${a.id} ${t}`).not.toContain(k.richtig)
        if (k.art === 'bruch') expect(t, a.id).not.toMatch(/\d/)
      }
    }
  })
  it('gemischte Antworten: Die richtige steht nicht immer vorne', () => {
    const plaetze = wege.flatMap(({ karten }) => karten.filter((k) => k.wahl && k.wahl.length > 2).map((k) => k.wahl!.indexOf(k.richtig)))
    expect(new Set(plaetze).size).toBeGreaterThanOrEqual(4)
    for (const x of new Set(plaetze)) expect(plaetze.filter((p) => p === x).length / plaetze.length).toBeLessThan(0.6)
  })
})
