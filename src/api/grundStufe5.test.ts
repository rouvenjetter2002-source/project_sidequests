import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { pruefeSpiel, spielBereit, spielLoesung, spielStart, spielText } from './grundSpiel'
import { grundStufe5, grundStufe5Auswahl, GRUND5_VORLAGEN, textStuecke } from './grundStufe5'
import { api, quizAufgabenVon, tafelAuswahl } from './index'
import type { Aufgabe, GrundSpiel5 } from './types'

const alle = GRUND5_VORLAGEN.flatMap((v) => grundStufe5(v))
const von = <A extends GrundSpiel5['art']>(art: A) => alle.filter((a) => a.spiel?.art === art) as (Aufgabe & { spiel: Extract<GrundSpiel5, { art: A }> })[]
/** Unabhängiger Rechner: JavaScript rechnet selbst */
const rechne = (text: string): number => {
  const t = text.replace(/\u00a0/g, ' ').replace(/−/g, '-').replace(/·/g, '*').replace(/:/g, '/')
  if (!/^[\d\s+\-*/()]+$/.test(t)) throw new Error(text)
  return new Function(`return ${t}`)() as number
}
const zahlen = (t: string) => (t.match(/\d+/g) ?? []).map(Number).sort((a, b) => a - b)
const mit = (l: string[], i: number, x: string) => l.map((y, k) => (k === i ? x : y))

describe('Grundoperationen Stufe 5', () => {
  it('480 verschiedene Aufgaben: 40 pro Vorlage und Schwierigkeit, das alte Level 5 ist ganz ersetzt', () => {
    for (const v of GRUND5_VORLAGEN) for (const s of [1, 2, 3]) expect(grundStufe5(v).filter((a) => a.schwierigkeit === s), `${v} ${s}`).toHaveLength(40)
    expect(new Set(alle.map((a) => JSON.stringify(a.spiel))).size).toBe(480)
    const level = aufgabenPool.filter((a) => a.themaId === 'm1' && a.stufe === 5)
    expect(level).toHaveLength(480)
    expect(new Set(level.map((a) => a.vorlage))).toEqual(new Set(GRUND5_VORLAGEN))
  })

  it('die Lösung wird angenommen, die leere Aufgabe ist nicht bereit, und jede Rechnung im Lösungsweg stimmt', () => {
    for (const a of alle) {
      const s = a.spiel!
      expect(spielBereit(s, spielStart(s)), a.id).toBe(false)
      expect(spielLoesung(s).length === spielStart(s).length || s.art === 'bauen', a.id).toBe(true)
      expect(spielBereit(s, spielLoesung(s)), a.id).toBe(true)
      expect(pruefeSpiel(s, spielLoesung(s)).richtig, a.id).toBe(true)
      expect(spielText(s, spielLoesung(s))).not.toMatch(/undefined|NaN|: \?|\[/)
      const weg = a.antworten[0].feedback.replace(/\u00a0/g, ' ')
      expect(weg).not.toMatch(/undefined|NaN|\[|\.\./)
      const ketten = weg.match(/[\d(][\d +−·:()]*=[\d +−·:()=]*\d/g) ?? []
      expect(ketten.length, `${a.id} ${weg}`).toBeGreaterThan(0)
      for (const k of ketten) expect(new Set(k.split('=').map(rechne)).size, `${a.id} ${k}`).toBe(1)
    }
  })

  it('Detektiv: gerechnet wird genau mit den Angaben, die übrig bleiben', () => {
    for (const { id, spiel: s, schwierigkeit } of von('detektiv')) {
      const angaben = textStuecke(s.text).filter((t) => t.nr >= 0)
      expect(s.unnoetig).toHaveLength(schwierigkeit!)
      expect(zahlen(angaben.filter((t) => !s.unnoetig.includes(t.nr)).map((t) => t.text).join(' ')), id).toEqual(zahlen(s.rechnung))
      expect(zahlen(s.text), id).toHaveLength(angaben.length)
      const l = spielLoesung(s)
      expect(l[1]).toBe(String(rechne(s.rechnung)))
      for (const t of angaben) expect(pruefeSpiel(s, [String(t.nr), l[1]]).richtig, id).toBe(schwierigkeit === 1 && s.unnoetig.includes(t.nr))
      expect(pruefeSpiel(s, mit(l, 1, '1')).marken).toEqual(['', 'fast'])
    }
  })

  it('Fehlende Angabe: ohne sie geht die Rechnung nicht, zwei Fragen sind schon beantwortet', () => {
    for (const { id, spiel: s } of von('luecke')) {
      expect(zahlen(`${s.text} ${s.fragen[s.fehlt].angabe}`), id).toEqual(zahlen(s.rechnung))
      for (const i of s.schon) expect(zahlen(s.text), id).toEqual(expect.arrayContaining(zahlen(s.fragen[i].angabe)))
      expect(new Set([s.fehlt, ...s.schon]).size).toBe(3)
      const l = spielLoesung(s)
      for (let i = 0; i < 4; i++) expect(pruefeSpiel(s, mit(l, 0, String(i))).richtig).toBe(i === s.fehlt)
    }
  })

  it('Plan: nur eine Reihenfolge stimmt, und alle Zahlen der Geschichte werden gebraucht', () => {
    for (const { id, spiel: s, schwierigkeit } of von('plan')) {
      expect(zahlen(s.text), id).toEqual(zahlen(s.rechnung))
      expect(s.karten).toHaveLength(schwierigkeit! + 3)
      const l = spielLoesung(s)
      let richtig = 0
      const geh = (p: number[]) => {
        if (p.length === s.loesung.length) { const r = pruefeSpiel(s, [...p.map(String), l.at(-1)!]); if (r.richtig) richtig++; else expect(r.rueck.length).toBeGreaterThan(10); return }
        s.karten.forEach((_, k) => { if (!p.includes(k)) geh([...p, k]) })
      }
      geh([])
      expect(richtig, id).toBe(1)
    }
  })

  it('Rechnung bauen: jede passende Schreibweise zählt, ohne Klammer nie', () => {
    for (const { id, spiel: s } of von('bauen')) {
      expect(zahlen(s.text), id).toEqual(zahlen(s.muster))
      const l = spielLoesung(s)
      expect(pruefeSpiel(s, l.filter((x) => !'()'.includes(x))).rueck, id).toContain('Reihenfolge')
      const v = l.indexOf('+')
      if (v > 0 && /\d/.test(l[v - 1]) && /\d/.test(l[v + 1]) && l[v - 2] === '(') { const t = [...l]; [t[v - 1], t[v + 1]] = [t[v + 1], t[v - 1]]; expect(pruefeSpiel(s, t).richtig, id).toBe(true) }
      l.forEach((x, i) => { const t: Record<string, string> = { '+': '−', '−': '+', '·': ':', ':': '·' }; if (t[x]) expect(pruefeSpiel(s, mit(l, i, t[x])).richtig, id).toBe(false) })
    }
    const s: GrundSpiel5 = { art: 'bauen', text: '', frage: '', zahlen: [6, 15, 8, 7], muster: '(6 · 15 + 8) : 7', einheit: 'Stifte' }
    expect(pruefeSpiel(s, ['(', '8', '+', '15', '·', '6', ')', ':', '7']).richtig).toBe(true)
  })

  it('Kassenzettel: neu nachgerechnet, Stück für Stück', () => {
    for (const { id, spiel: s } of von('kasse')) {
      const betraege = s.posten.map((p, i) => {
        let b = 0
        for (let n = 1; n <= p.anzahl; n++) if (!(i === 0 && s.aktion === 'dritte' && n % 3 === 0)) b += p.preis - (i === 0 && s.aktion === 'abfuenf' && p.anzahl >= 5 ? 1 : 0)
        return b
      })
      const summe = betraege.reduce((a, b) => a + b, 0) - s.rabatt
      const l = spielLoesung(s)
      if (s.fleck) expect(l).toEqual([String(s.posten[s.fleckBei][s.fleck])])
      else expect(l.map(Number), id).toEqual([...betraege, summe, ...(s.bezahlt ? [s.bezahlt - summe] : [])])
      if (s.aktion === 'abfuenf') expect(s.posten[0].anzahl).toBeGreaterThanOrEqual(5)
      if (s.bezahlt) expect(s.bezahlt).toBeGreaterThan(summe)
      l.forEach((x, i) => { const r = pruefeSpiel(s, mit(l, i, String(+x + 1))); expect(r.richtig).toBe(false); expect(r.marken[i]).toBe('fast') })
    }
  })

  it('Schulreise: Kosten, Vergleich mit der Kasse und eindeutige Auswahl', () => {
    const wahl = new Set<string>()
    for (const { spiel: s, id } of von('ausflug')) {
      const kosten = rechne(s.rechnung)
      expect(zahlen(s.text), id).toEqual([...zahlen(s.rechnung), s.kasse].sort((a, b) => a - b))
      const l = spielLoesung(s)
      expect(Number(l[0])).toBe(s.genau ? Math.abs(s.kasse - kosten) : kosten)
      expect(l[1]).toBe(kosten <= s.kasse ? '0' : '1')
      wahl.add(`${s.genau}${l[1]}`)
      for (const [w] of s.irr) if (String(w) !== l[0]) expect(pruefeSpiel(s, [String(w), l[1]]).richtig, id).toBe(false)
      expect(pruefeSpiel(s, [l[0], l[1] === '0' ? '1' : '0']).marken).toEqual(['', 'fast'])
    }
    expect(wahl.size).toBe(4)
    for (const { spiel: s, id } of von('auswahl')) {
      let n = 0
      for (let m = 1; m < 32; m++) {
        const e = s.angebote.map((_, i) => ((m >> i) & 1 ? '1' : ''))
        const ok = s.angebote.reduce((a, x, i) => a + (e[i] ? x.preis * s.kinder : 0), 0) === s.kasse
        if (ok) n++
        expect(pruefeSpiel(s, e).richtig, id).toBe(ok)
      }
      expect(n, id).toBe(1)
    }
  })

  it('jede Runde in Level 5 mischt alle vier Typen und kann einen Stern geben', async () => {
    for (let i = 0; i < 30; i++) {
      const r = (await api.startRunde('1', 'mathe', 'm1', undefined, 5))!
      expect(r.aufgaben).toHaveLength(10)
      expect(new Set(r.aufgaben.map((a) => a.vorlage))).toEqual(new Set(GRUND5_VORLAGEN))
      expect(r.aufgaben.every((a) => a.stufe === 5)).toBe(true)
      expect(r.nurUebung).toBe(false)
    }
  })

  it('Live-Quiz und Wandtafel: vier verschiedene Antworten, die richtige steht zuerst', () => {
    const fragen = grundStufe5Auswahl()
    expect(fragen).toHaveLength(480)
    for (const a of fragen) {
      const t = a.antworten.map((x) => x.text)
      expect(new Set(t).size, `${a.id} ${a.frage} ${t.join(' | ')}`).toBe(4)
      expect(a.frage).not.toMatch(/\[|undefined|\.\./)
      if (a.vorlage !== 'grund5-reise' || a.schwierigkeit !== 2) expect(a.antworten[0].feedback, a.id).toContain(t[0])
    }
    expect(quizAufgabenVon('m1', 5)).toHaveLength(480)
    expect(tafelAuswahl().filter((a) => a.themaId === 'm1' && a.stufe === 5)).toHaveLength(480)
  })
})
