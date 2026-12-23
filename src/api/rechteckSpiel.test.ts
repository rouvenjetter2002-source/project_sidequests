import { describe, expect, it } from 'vitest'
import { pruefeSpiel, spielBereit, spielLoesung, spielStart } from './grundSpiel'
import { lernzielVon } from './lernziele'
import { beetFlaeche, beetZaun, RECHTECK_VORLAGEN, rechteckSpiele, tabelleFeld } from './rechteckSpiel'
import { termGleich, termWert } from './termPruefen'
import type { ANB, RechteckSpiel } from './types'

/* Rechnet alle Lösungen aus den Zahlen neu nach (unabhängig von rechteckSpiel.ts) */
const alle = RECHTECK_VORLAGEN.flatMap((v) => rechteckSpiele(v, 'm6', 5))
const S = (a: (typeof alle)[number]) => a.spiel as RechteckSpiel
const PROBE = [0, 1, 2, 3, 7, 11]
const W = (t: ANB, n: number) => t.a * n + t.b
/** Rechnet einen Trick mit einer Zahl durch */
const rechne = (schritte: { art: string; z?: number }[], n: number) => schritte.reduce((x, s) => (s.art === 'plus' ? x + s.z! : s.art === 'minus' ? x - s.z! : s.art === 'mal' ? x * s.z! : s.art === 'durch' ? x / s.z! : x - n), n)

describe('Handlungs-Aufgaben «Rechtecke und Zahlentricks»', () => {
  it('Mindestens 12 verschiedene Aufgaben pro Typ und Schwierigkeit, jede gehört zu einem Lernziel', () => {
    for (const v of RECHTECK_VORLAGEN) {
      expect(lernzielVon(v)?.id, v).toMatch(/^tv-(5-6|5-2|7-7|7-1)$/)
      const typ = rechteckSpiele(v, 'm6', 5)
      for (const s of [1, 2, 3]) {
        const l = typ.filter((a) => a.schwierigkeit === s)
        expect(new Set(l.map((a) => JSON.stringify(a.spiel))).size, `${v} ${s}`).toBe(l.length)
        expect(l.length, `${v} ${s}`).toBeGreaterThanOrEqual(12)
      }
    }
  })
  it('Die Lösung gilt als richtig, der Anfang ist nicht fertig, drei verschiedene Hinweise', () => {
    for (const a of alle) {
      const s = S(a)
      expect(spielBereit(s, spielStart(s)), a.id).toBe(false)
      expect(spielStart(s).length).toBe(spielLoesung(s).length)
      expect(spielBereit(s, spielLoesung(s)), a.id).toBe(true)
      expect(pruefeSpiel(s, spielLoesung(s)).richtig, a.id).toBe(true)
      expect(new Set(a.hinweise).size, a.id).toBe(3)
      expect(`${a.frage} ${a.erklaerung.kontrolle} ${a.hinweise?.join(' ')}`, a.id).not.toMatch(/undefined|NaN|\d\.\d|\b1n\b|-/)
    }
  })
  it('Die Lösungen stimmen, wenn man sie neu nachrechnet', () => {
    for (const a of alle) {
      const s = S(a), l = spielLoesung(s)
      for (const n of PROBE) {
        if (s.art === 'rBeet') expect(Number(l[0]) * (s.lang * n + Number(l[1])), a.id).toBe(termWert(s.term, n))
        else if (s.art === 'rPaare') s.plaetze.forEach((p, i) => {
          const t = termWert(s.karten[Number(l[i])], n)
          const m = /(\d+) m breit und (\S+) m lang(?:, dazu (\d+))?/.exec(p.text)
          const [br, la] = p.beet ? [p.beet.breit, p.beet.lang * n + p.beet.kurz] : [Number(m![1]), termWert(m![2], n)!]
          expect(t, `${a.id} ${p.text}`).toBe(p.text.startsWith('Zaun') ? 2 * (br + la) : br * la + Number(m?.[3] ?? 0))
        })
        else if (s.art === 'rTerm') { const f = s.beet.breit * (s.beet.lang * n + s.beet.kurz); expect(termWert(l[0], n), a.id).toBe(s.form === 'zwei' ? 2 * f : s.form === 'teich' ? f - s.extra[0] : s.form === 'neben' ? f + s.extra[0] * s.extra[1] : f) }
        else if (s.art === 'rSchnitt') {
          const b = s.beet, soll = /soll (\S+) m²/.exec(a.frage)![1], x = Number(l[0])
          expect(s.seite === 'rechts' ? b.breit * (b.kurz - x) : b.breit * (b.lang * n + x), a.id).toBe(s.seite === 'rechts' ? Number(soll) : termWert(soll, n))
          if (s.ganz) expect(termWert(l[1], n)).toBe(b.breit * (b.lang * n + b.kurz))
        } else if (s.art === 'rTabelle') s.laengen.forEach((t, i) => expect(s.breit * W(t, n)).toBe(termWert(tabelleFeld(s, `f${i}`), n)))
        else if (s.art === 'rKette') s.weg.forEach((z, i) => expect(termWert(l[i], n), a.id).toBe(rechne(s.schritte.slice(0, z + 1), n)))
        else if (s.art === 'rTrick') expect(rechne(l.map((i) => s.karten[Number(i)]), n), a.id).toBeCloseTo(W(s.ziel, n))
        else if (s.art === 'rBeweis') { const [k, t] = l.slice(-2), sum = s.zahlen.reduce((x, y) => x + W(y, n), 0); expect(termWert(k, n), a.id).toBe(sum); expect(sum % Number(t)).toBe(0) }
      }
      if (s.art === 'rFinden') for (let i = 0; i < l.length; i += 2) for (const n of PROBE) expect(Number(l[i]) * termWert(l[i + 1], n)!, a.id).toBe(W(s.flaeche, n))
      if (s.art === 'rGegen') s.saetze.forEach((x, i) => {
        const gilt = (n: number) => (x.art === 'groesser' ? W(x.l, n) > W(x.r, n) : W(x.l, n) % (x.art === 'teilbar' ? x.r.b : 2) === (x.art === 'ungerade' ? 1 : 0))
        expect([gilt(Number(l[i])), gilt(1)], `${a.id} ${i}`).toEqual([false, true])
      })
      if (s.art === 'rKoerbe') for (const t of s.terme) {
        const reste = new Set(Array.from({ length: 30 }, (_, n) => termWert(t.t, n)! % 2))
        expect(reste.size === 2 ? 'm' : reste.has(0) ? 'g' : 'u', `${a.id} ${t.t}`).toBe(t.korb)
      }
      /* Grösste Zahl, durch die die Summe immer teilbar ist */
      if (s.art === 'rBeweis') { const w = [1, 2, 3, 4, 5].map((n) => s.zahlen.reduce((x, y) => x + W(y, n), 0)); for (let t = Number(l[l.length - 1]) + 1; t < 60; t++) expect(w.every((x) => x % t === 0), `${a.id} ${t}`).toBe(false) }
      if (s.art === 'rPaare') for (const [i, x] of s.karten.entries()) for (const y of s.karten.slice(i + 1)) expect(termGleich(x, y), `${a.id} ${x} ${y}`).toBe(false)
      if (s.art === 'rLesen') for (const p of s.personen) { const e = rechne(s.schritte, p.zahl); expect(e).toBeGreaterThan(0); expect(Number.isInteger(e)).toBe(true) }
    }
  })
  it('Andere richtige Lösungen zählen, typische Fehler bekommen einen passenden Tipp', () => {
    const t: RechteckSpiel = { art: 'rTerm', form: 'text', beet: { breit: 4, lang: 1, kurz: 3 }, extra: [], richtig: '4(n+3)' }
    expect(pruefeSpiel(t, ['4n+12']).richtig).toBe(true)
    expect(pruefeSpiel(t, ['(3+n)*4']).richtig).toBe(true)
    expect(pruefeSpiel(t, ['4n+3']).rueck).toContain('ganze Länge')
    expect(pruefeSpiel(t, ['2n+14']).rueck).toContain('zusammengezählt')
    expect(pruefeSpiel(t, ['4n+']).rueck).toContain('kein fertiger')
    const b: RechteckSpiel = { art: 'rBeweis', zahlen: [{ a: 1, b: 0 }, { a: 1, b: 2 }, { a: 1, b: 4 }, { a: 1, b: 6 }], summeDa: false }
    expect(pruefeSpiel(b, ['4n+12', '4(n+3)', '4']).richtig).toBe(true)
    expect(pruefeSpiel(b, ['4n+12', '2(2n+6)', '2']).rueck).toContain('grössere Zahl')
    expect(pruefeSpiel(b, ['4n+12', '4n+12', '4']).rueck).toContain('Zahl mal Klammer')
    const f: RechteckSpiel = { art: 'rFinden', flaeche: { a: 12, b: 24 }, breiten: [null, null, null], loesung: [2, 3, 4] }
    expect(pruefeSpiel(f, ['12', 'n+2', '6', '2n+4', '3', '4n+8']).richtig).toBe(true)
    expect(pruefeSpiel(f, ['12', 'n+2', '12', 'n+2', '3', '4n+8']).rueck).toContain('schon')
    expect(pruefeSpiel(f, ['5', 'n+2', '6', '2n+4', '3', '4n+8']).rueck).toContain('geht nicht auf')
    expect(beetFlaeche({ breit: 2, lang: 2, kurz: 3 })).toEqual({ a: 4, b: 6 })
    expect(beetZaun({ breit: 2, lang: 2, kurz: 3 })).toEqual({ a: 4, b: 10 })
  })
  it('Kein Tipp und kein Hinweis verrät die Lösung', () => {
    for (const a of alle) {
      const s = S(a), l = spielLoesung(s)
      if (!['rTerm', 'rKette', 'rBeweis'].includes(s.art)) continue
      const falsch = pruefeSpiel(s, l.map((x) => (x.includes('n') ? 'n+99' : '99')))
      expect(falsch.richtig).toBe(false)
      const ziel = s.art === 'rBeweis' ? l[l.length - 2] : l[0]
      for (const x of [falsch.rueck, ...a.hinweise!]) expect(x.split(/[\s.,:?]+/), `${a.id} ${x}`).not.toContain(ziel)
    }
  })
})
