import { describe, expect, it } from 'vitest'
import { pruefeSpiel, spielBereit, spielLoesung, spielStart } from './grundSpiel'
import { lernzielVon } from './lernziele'
import { termGleich, termWert } from './termPruefen'
import type { ANB, UmformSpiel } from './types'
import { LINIEN, nachbarn, UMFORM_VORLAGEN, umformSpiele, umTerm } from './umformSpiel'

/* Rechnet alle Lösungen aus den Zahlen neu nach (unabhängig von umformSpiel.ts) */
const alle = UMFORM_VORLAGEN.flatMap((v) => umformSpiele(v, 'm6', 4))
const S = (a: (typeof alle)[number]) => a.spiel as UmformSpiel
const W = (l: ANB[], n: number) => l.reduce((x, t) => x + t.a * n + t.b, 0)
const PROBE = [1, 2, 3, 7, 11]

describe('Handlungs-Aufgaben «Terme umformen»', () => {
  it('Mindestens 12 verschiedene Aufgaben pro Typ und Schwierigkeit, jede gehört zu einem Lernziel', () => {
    for (const v of UMFORM_VORLAGEN) {
      expect(lernzielVon(v)?.id, v).toMatch(/^tv-(4-[1-3]|5-1)$/)
      for (const s of [1, 2, 3]) {
        const l = umformSpiele(v, 'm6', 4).filter((a) => a.schwierigkeit === s)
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
    }
  })
  it('Die Lösungen stimmen, wenn man sie neu nachrechnet', () => {
    for (const a of alle) {
      const s = S(a), l = spielLoesung(s)
      for (const n of PROBE) {
        if (s.art === 'uLuecke') expect(W(s.stuecke.filter((_, i) => l[i]), n), a.id).toBe(W([s.ziel], n))
        else if (s.art === 'uRechteck') expect(2 * W(l.map((i) => s.karten[Number(i)]), n), a.id).toBe(W([s.ziel], n))
        else if (s.art === 'uTarnen') expect(termWert(l[0], n), a.id).toBe(W([s.ziel], n))
        else if (s.art === 'uWeg') expect(W(l[0].split(',').map((f) => s.felder[Number(f)]), n), a.id).toBe(W([s.ziel], n))
        else if (s.art === 'uQuadrat') expect(new Set(LINIEN.map((x) => W(x.map((f) => s.felder[f]), n))).size, a.id).toBe(1)
        else if (s.art === 'uKleckse') { let i = 0; const [x, y] = s.text.replace(/■/g, () => l[i++]).split(' = '); expect(termWert(x, n), a.id).toBe(termWert(y, n)) }
      }
      if (s.art === 'uLuecke' && s.anzahl) expect(l.filter(Boolean).length).toBe(s.anzahl)
      if (s.art === 'uKoerbe') {
        expect(new Set(l).size, a.id).toBe(3)
        for (const x of s.aussagen) {
          const gut = Array.from({ length: 60 }, (_, n) => n).filter((n) => termWert(x.l, n) === termWert(x.r, n))
          expect(gut, `${a.id} ${x.l} = ${x.r}`).toHaveLength(x.korb === 'i' ? 60 : x.korb === 'n' ? 0 : 1)
          if (x.korb === 'm') expect(gut[0]).toBe(x.bei)
        }
      }
      if (s.art === 'uDomino') {
        /* Nur eine einzige Reihenfolge geht auf */
        const wege = (vor: string, rest: number[]): number => (rest.length ? rest.filter((i) => termGleich(vor, s.steine[i].oben)).reduce((x, i) => x + wege(s.steine[i].unten, rest.filter((k) => k !== i)), 0) : termGleich(vor, s.ende) ? 1 : 0)
        expect(wege(s.start, s.steine.map((_, i) => i)), a.id).toBe(1)
      }
      if (s.art === 'uWeg') { const w = l[0].split(',').map(Number); expect(w[0]).toBe(s.start); expect(new Set(w).size).toBe(w.length); w.slice(1).forEach((f, i) => expect(nachbarn(f, w[i], s.spalten)).toBe(true)) }
      if (s.art === 'uBauen') {
        expect(new Set(l).size, a.id).toBe(l.length)
        let i = 0
        const z = s.zeilen.map((x) => x.map((k) => k ?? s.karten[Number(l[i++])]))
        for (const [v, x, y] of z) expect(termGleich(`${v}(${x}n+${y})`, umTerm(s.ziel)), a.id).toBe(true)
        expect(new Set(z.map(String)).size).toBe(z.length)
      }
      if (s.art === 'uHeft') {
        s.zeilen.forEach((x, i) => { if (i < s.falsch) expect(termGleich(x, s.zeilen[0]), `${a.id} ${x}`).toBe(true); else expect(termGleich(x, s.zeilen[0]), `${a.id} ${x}`).toBe(false) })
        expect(termGleich(l[1], s.zeilen[0]), a.id).toBe(true)
      }
    }
  })
  it('Andere richtige Lösungen zählen, typische Fehler nicht', () => {
    const t = (regel: 'frei' | 'drei' | 'minus', x: string) => pruefeSpiel({ art: 'uTarnen', ziel: { a: 4, b: 6 }, regel }, [x])
    expect(t('frei', '2(2n+3)').richtig).toBe(true)
    expect(t('frei', '6+4n').richtig).toBe(true)
    expect(t('frei', '4n + 6').richtig).toBe(false)
    expect(t('drei', '3n+n+6').richtig).toBe(true)
    expect(t('drei', '2n+2n+3+3').rueck).toContain('4 Teile')
    expect(t('minus', '5n+6-n').richtig).toBe(true)
    expect(t('frei', '10n').rueck).toContain('n = 2')
    expect(t('frei', '4n+').rueck).toContain('kein fertiger')
    for (const a of alle) {
      const s = S(a)
      if (s.art === 'uRechteck' && !s.fest) expect(pruefeSpiel(s, [...spielLoesung(s)].reverse()).richtig).toBe(true)
      if (s.art === 'uBauen' && s.zeilen.length > 1) { const l = spielLoesung(s); expect(pruefeSpiel(s, [...l.slice(3), ...l.slice(0, 3)]).richtig).toBe(true) }
      if (s.art === 'uHeft') { expect(pruefeSpiel(s, [String(s.falsch), s.zeilen[s.falsch]]).richtig).toBe(false); expect(pruefeSpiel(s, [String(s.falsch), s.zeilen[0]]).richtig).toBe(false) }
    }
  })
})
