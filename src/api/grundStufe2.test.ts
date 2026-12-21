import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { pruefeSpiel, spielBereit, spielLoesung, spielStart, spielText } from './grundSpiel'
import { grundStufe2, grundStufe2Auswahl, GRUND2_VORLAGEN, sprungStrahl } from './grundStufe2'
import { api, quizAufgabenVon, tafelAuswahl } from './index'
import type { Aufgabe, GrundSpiel2 } from './types'

const alle = GRUND2_VORLAGEN.flatMap((v) => grundStufe2(v))
const von = <A extends GrundSpiel2['art']>(art: A) => alle.filter((a) => a.spiel?.art === art) as (Aufgabe & { spiel: Extract<GrundSpiel2, { art: A }> })[]
/** Unabhängiger Rechner: liest den angezeigten Text («1'201 − 1») */
const rechne = (text: string) => {
  const [erste, ...rest] = text.replace(/['\u00a0]/g, (x) => (x === "'" ? '' : ' ')).trim().split(' ')
  let n = Number(erste)
  for (let i = 0; i < rest.length; i += 2) n += (rest[i] === '−' ? -1 : 1) * Number(rest[i + 1])
  return n
}

describe('Grundoperationen Stufe 2', () => {
  it('480 verschiedene Aufgaben: 40 pro Vorlage und Schwierigkeit, das alte Level 2 ist ganz ersetzt', () => {
    for (const v of GRUND2_VORLAGEN) for (const s of [1, 2, 3]) expect(grundStufe2(v).filter((a) => a.schwierigkeit === s), `${v} ${s}`).toHaveLength(40)
    expect(new Set(alle.map((a) => JSON.stringify(a.spiel))).size).toBe(480)
    const level2 = aufgabenPool.filter((a) => a.themaId === 'm1' && a.stufe === 2)
    expect(level2).toHaveLength(480)
    expect(new Set(level2.map((a) => a.vorlage))).toEqual(new Set(GRUND2_VORLAGEN))
  })

  it('die Lösung wird angenommen, die leere Aufgabe ist nicht bereit, und jede Rechnung im Lösungsweg stimmt', () => {
    for (const a of alle) {
      const s = a.spiel!
      expect(spielBereit(s, spielStart(s)), a.id).toBe(false)
      expect(spielBereit(s, spielLoesung(s)), a.id).toBe(true)
      expect(pruefeSpiel(s, spielLoesung(s)).richtig, a.id).toBe(true)
      expect(spielText(s, spielLoesung(s))).not.toMatch(/undefined|NaN|\?/)
      const weg = a.antworten[0].feedback.replace(/\u00a0/g, ' ')
      for (const m of weg.matchAll(/[\d'][\d' +−=]*=[\d' +−=]*[\d']/g)) {
        const seiten = m[0].split('=').map(rechne)
        expect(new Set(seiten).size, `${a.id} ${m[0]}`).toBe(1)
      }
    }
  })

  it('Sprungweg: verschiedene Wege zählen, falsche nicht, und der Strahl hat Platz', () => {
    for (const { id, spiel: s } of von('spruenge')) {
      const ziel = s.op === '+' ? s.start + s.weite : s.start - s.weite
      expect(ziel).toBeGreaterThan(0)
      const z = s.op === '+' ? 1 : -1
      const weg = (...w: number[]) => { let h = s.start; return w.flatMap((x) => { h += x; return [x < 0 ? '−' : '+', String(Math.abs(x)), String(h)] }) }
      const w = z * s.weite
      expect(pruefeSpiel(s, weg(w - z * 7, z * 7)).richtig, id).toBe(true)
      expect(pruefeSpiel(s, weg(w + z * 5, -z * 5)).richtig, id).toBe(true)
      expect(pruefeSpiel(s, weg(w + z * 5, z * 5))).toMatchObject({ richtig: false, rueck: expect.stringContaining('zu weit') })
      expect(pruefeSpiel(s, weg(z * 3, z * 4)).richtig).toBe(false)
      const falsch = weg(z * 20, w - z * 20); falsch[2] = String(Number(falsch[2]) + 1)
      expect(pruefeSpiel(s, falsch).marken[2]).toBe('fast')
      expect(pruefeSpiel(s, [s.op, '0', String(s.start), s.op, String(s.weite), String(ziel)]).richtig).toBe(false)
      if (s.max > 2) expect(spielBereit(s, [...weg(z * 20, w - z * 20), s.op, '', '']) && pruefeSpiel(s, [...weg(z * 20, w - z * 20), s.op, '', '']).richtig).toBe(true)
      const { von: a, bis: b } = sprungStrahl(s)
      expect(Math.min(s.start, ziel)).toBeGreaterThanOrEqual(a)
      expect(Math.max(s.start, ziel)).toBeLessThanOrEqual(b)
    }
  })

  it('Gleich viel: jede passende einfachere Rechnung zählt, sonst keine', () => {
    for (const { id, spiel: s } of von('gleich')) {
      const w = s.op === '+' ? s.a + s.b : s.a - s.b
      expect(s.op === '+' ? s.neu[0] + s.neu[1] : s.neu[0] - s.neu[1], id).toBe(w)
      expect(s.neu.join(), id).not.toBe([s.a, s.b].join())
      expect(pruefeSpiel(s, [...s.neu, w + 10].map(String)).marken[2]).toBe('fast')
      if (s.gegeben === null) {
        const zweite = s.neu[1] - 100
        if (zweite > 0) expect(pruefeSpiel(s, [s.op === '+' ? w - zweite : w + zweite, zweite, w].map(String)).richtig, id).toBe(true)
        expect(pruefeSpiel(s, [s.a, s.b, w].map(String)).richtig).toBe(false)
      } else {
        const falsch = [...s.neu, w]; falsch[1 - s.gegeben] += 1
        expect(pruefeSpiel(s, falsch.map(String)).richtig).toBe(false)
      }
    }
  })

  it('Tintenklecks: genau eine Belegung stimmt', () => {
    for (const { id, spiel: s } of von('klecks')) {
      expect(s.offen).toHaveLength(alle.find((a) => a.id === id)!.schwierigkeit!)
      let n = 0
      for (let k = 0; k < 10 ** s.offen.length; k++) {
        const ein = String(k).padStart(s.offen.length, '0').split('')
        const stellen = s.zahlen.map((x) => String(x).split(''))
        s.offen.forEach(([r, sp], i) => { stellen[r][2 - sp] = ein[i] })
        if (stellen.some((x) => x[0] === '0')) continue
        const [a, b] = stellen.map((x) => Number(x.join('')))
        const stimmt = (s.op === '+' ? a + b : a - b) === s.ergebnis
        if (stimmt) n++
        expect(pruefeSpiel(s, ein).richtig, id).toBe(stimmt)
      }
      expect(n, id).toBe(1)
    }
  })

  it('Überschlag: Runden auf Hunderter führt immer zur richtigen Antwort, und genau zwei Ergebnisse sind falsch', () => {
    const wert = (k: { op: string; zahlen: number[] }, r = 1) => k.zahlen.map((x) => Math.round(x / r) * r).reduce((a, b) => (k.op === '+' ? a + b : a - b))
    for (const { id, spiel: s } of von('verteilen')) for (const [i, k] of s.karten.entries()) {
      expect(wert(k) > s.grenze, id).toBe(wert(k, 100) > s.grenze)
      expect(wert(k, 100), id).not.toBe(s.grenze)
      expect(spielLoesung(s)[i]).toBe(wert(k) > s.grenze ? 'g' : 'k')
    }
    for (const { id, spiel: s } of von('ordnen')) {
      const reihe = (r: number) => s.karten.map((_, i) => i).sort((a, b) => wert(s.karten[a], r) - wert(s.karten[b], r)).join()
      expect(reihe(1), id).toBe(reihe(100))
      expect(new Set(s.karten.map((k) => wert(k, 100))).size).toBe(4)
    }
    for (const { id, spiel: s } of von('falsche')) {
      const falsch = s.karten.filter((k) => wert(k) !== k.ergebnis)
      expect(falsch, id).toHaveLength(2)
      expect(falsch.filter((k) => (wert(k) - k.ergebnis!) % 10 === 0), id).toHaveLength(1)
      for (const k of s.karten) {
        const abstand = Math.abs(wert(k, 1000) - k.ergebnis!)
        const gross = wert(k) !== k.ergebnis && (wert(k) - k.ergebnis!) % 10 === 0
        if (gross) expect(abstand, id).toBeGreaterThan(650)
        else expect(abstand, id).toBeLessThan(350)
      }
    }
  })

  it('jede Runde in Level 2 mischt alle vier Typen und kann einen Stern geben', async () => {
    for (let i = 0; i < 30; i++) {
      const r = (await api.startRunde('1', 'mathe', 'm1', undefined, 2))!
      expect(r.aufgaben).toHaveLength(10)
      expect(new Set(r.aufgaben.map((a) => a.vorlage))).toEqual(new Set(GRUND2_VORLAGEN))
      expect(r.aufgaben.every((a) => a.stufe === 2)).toBe(true)
      expect(r.nurUebung).toBe(false)
    }
  })

  it('Live-Quiz und Wandtafel: vier verschiedene Antworten, nur die erste stimmt', () => {
    const fragen = grundStufe2Auswahl()
    expect(fragen).toHaveLength(480)
    for (const a of fragen) {
      const t = a.antworten.map((x) => x.text)
      const info = `${a.id} ${a.frage} ${t.join(' | ')}`
      expect(new Set(t).size, info).toBe(4)
      const s = alle.find((x) => `${x.id}-wahl` === a.id)!.spiel as GrundSpiel2
      let gut: boolean[]
      if (s.art === 'spruenge') gut = t.map((x) => rechne(x) === rechne(a.frage.match(/ist (.*)\?/)![1]))
      else if (s.art === 'gleich') {
        const r = a.frage.match(s.gegeben === null ? /wie (.*)\?/ : /viel: (.*)\. /)![1].split(' = ')
        gut = t.map((x) => rechne(s.gegeben === null ? x : r[1].replace('□', x)) === rechne(r[0]))
      } else if (s.art === 'klecks') {
        const [l, r] = a.frage.split('. ')[0].split(' = ')
        gut = t.map((x) => { const z = x.split(', '); return rechne(l.replace(/□/g, () => z.shift()!)) === Number(r) })
      } else if (s.art === 'verteilen') {
        const w = rechne(a.frage.match(/ist (.*) ungefähr/)![1])
        const abstand = t.map((x) => Math.abs(rechne(x) - w)); gut = abstand.map((x) => x === Math.min(...abstand))
      } else if (s.art === 'ordnen') { const w = t.map(rechne); const m = a.frage.includes('meisten') ? Math.max(...w) : Math.min(...w); gut = w.map((x) => x === m) }
      else gut = t.map((x) => { const [l, r] = x.split(' = '); return rechne(l) !== rechne(r) })
      expect(gut, info).toEqual([true, false, false, false])
    }
    expect(quizAufgabenVon('m1', 2)).toHaveLength(480)
    expect(tafelAuswahl().filter((a) => a.themaId === 'm1' && a.stufe === 2)).toHaveLength(480)
  })
})
