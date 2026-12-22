import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { pruefeSpiel, spielBereit, spielLoesung, spielStart, spielText } from './grundSpiel'
import { grundStufe6, grundStufe6Auswahl, GRUND6_VORLAGEN, satzText } from './grundStufe6'
import { api, quizAufgabenVon, tafelAuswahl } from './index'
import type { Aufgabe, GrundSpiel6 } from './types'

const alle = GRUND6_VORLAGEN.flatMap((v) => grundStufe6(v))
const von = <A extends GrundSpiel6['art']>(art: A) => alle.filter((a) => a.spiel?.art === art) as (Aufgabe & { spiel: Extract<GrundSpiel6, { art: A }> })[]
/** Unabhängiger Rechner: JavaScript rechnet selbst */
const rechne = (text: string): number => {
  const t = text.replace(/−/g, '-').replace(/·/g, '*').replace(/:/g, '/')
  if (!/^[\d\s+\-*/().]+$/.test(t)) throw new Error(text)
  return new Function(`return ${t}`)() as number
}
/** Liest einen Satz des Schlosses als Text und prüft ihn neu */
function satzStimmt(t: string, n: number): boolean {
  const z = (t.match(/\d+/g) ?? []).map(Number)
  const [a, b] = [...String(n)].map(Number)
  if (t.includes('zwischen')) return n > z[0] && n < z[1]
  if (t.includes('teilbar')) return n % z[0] === 0
  if (t.includes('Rest')) return n % z[0] === z[1]
  if (t.includes('Quadratzahl')) return [16, 25, 36, 49, 64, 81].includes(n)
  if (t.includes('ungerade')) return n % 2 === 1
  if (t.includes('gerade')) return n % 2 === 0
  if (t.includes('zusammen')) return a + b === z[0]
  const [erst, zweit] = t.startsWith('Die erste') ? [a, b] : [b, a]
  if (t.includes('doppelt')) return erst === 2 * zweit
  if (t.includes('dreimal')) return erst === 3 * zweit
  if (t.includes('Vertauschst')) return Number(`${b}${a}`) === n + (t.includes('grösser') ? z[0] : -z[0])
  if (t.includes('grösser')) return erst === zweit + z[0]
  throw new Error(t)
}
const ZWEISTELLIG = Array.from({ length: 90 }, (_, i) => i + 10)

describe('Grundoperationen Stufe 6', () => {
  it('480 verschiedene Aufgaben: 40 pro Vorlage und Schwierigkeit, das alte Level 6 ist ganz ersetzt', () => {
    for (const v of GRUND6_VORLAGEN) for (const s of [1, 2, 3]) expect(grundStufe6(v).filter((a) => a.schwierigkeit === s), `${v} ${s}`).toHaveLength(40)
    expect(new Set(alle.map((a) => JSON.stringify(a.spiel))).size).toBe(480)
    const level = aufgabenPool.filter((a) => a.themaId === 'm1' && a.stufe === 6)
    expect(level).toHaveLength(480)
    expect(new Set(level.map((a) => a.vorlage))).toEqual(new Set(GRUND6_VORLAGEN))
  })

  it('die Lösung wird angenommen, jede kleine Änderung nicht, und jede Rechnung im Lösungsweg stimmt', () => {
    for (const a of alle) {
      const s = a.spiel!
      const l = spielLoesung(s)
      expect(spielBereit(s, spielStart(s)), a.id).toBe(false)
      expect(l.every((x) => /^\d+$/.test(x)), a.id).toBe(true)
      expect(pruefeSpiel(s, l).richtig, a.id).toBe(true)
      l.forEach((x, i) => {
        const r = pruefeSpiel(s, l.map((y, k) => (k === i ? String((+x + 1) % (s.art === 'schloss' ? 10 : 9999)) : y)))
        expect(r.richtig, `${a.id} ${i}`).toBe(false)
        expect(r.rueck).not.toMatch(/undefined|NaN|\d\.\d/)
      })
      const weg = a.antworten[0].feedback.replace(/\u00a0/g, ' ')
      expect(`${weg} ${spielText(s, l)} ${a.hinweise.join(' ')}`).not.toMatch(/undefined|NaN|\d\.\d/)
      const ketten = weg.match(/\d+(?: [+−·:] \d+)+ = \d+/g) ?? []
      if (s.art !== 'schloss') expect(ketten.length, `${a.id} ${weg}`).toBeGreaterThan(0)
      for (const k of ketten) expect(rechne(k.split(' = ')[0]), `${a.id} ${k}`).toBe(Number(k.split(' = ')[1]))
    }
  })

  it('Rechenmaschine: vorwärts gerechnet kommt man ans Ziel, die Regel ist eindeutig', () => {
    for (const { id, spiel: s, schwierigkeit } of von('maschine')) {
      const l = spielLoesung(s).map(Number)
      expect(s.stationen).toHaveLength(schwierigkeit! + 1)
      s.stationen.forEach((st, i) => { if (i < l.length - 1) expect(rechne(`${l[i]} ${st.zeichen} ${st.zahl}`), id).toBe(l[i + 1]) })
      expect(spielText(s, spielLoesung(s))).toContain(String(rechne(`${l.at(-1)} ${s.stationen.at(-1)!.zeichen} ${s.stationen.at(-1)!.zahl}`)))
    }
    for (const { id, spiel: s } of von('regel')) {
      let n = 0
      for (let m = 1; m < 30; m++) for (let k = 0; k < 60; k++) if (s.paare.every(([x, y]) => rechne(`${x} · ${m} ${s.zeichen} ${k}`) === y)) n++
      expect(n, id).toBe(1)
    }
  })

  it('Zahlenschloss: genau ein Code passt, kein Satz ist überflüssig', () => {
    const arten = new Set<string>()
    for (const { id, spiel: s } of von('schloss')) {
      const t = s.saetze.map(satzText)
      s.saetze.forEach((k) => arten.add(k.art))
      const passt = ZWEISTELLIG.filter((n) => t.every((x) => satzStimmt(x, n)))
      expect(passt.map(String), `${id} ${t.join(' ')}`).toEqual([spielLoesung(s).join('')])
      t.forEach((_, i) => expect(ZWEISTELLIG.filter((n) => t.every((x, k) => k === i || satzStimmt(x, n))).length, `${id} Satz ${i + 1}`).toBeGreaterThan(1))
      for (const n of ZWEISTELLIG) expect(pruefeSpiel(s, [...String(n)]).richtig).toBe(n === passt[0])
    }
    expect(arten.size).toBe(9)
  })

  it('Waage: beide Seiten sind wirklich gleich schwer', () => {
    for (const { id, spiel: s, schwierigkeit } of von('waage')) {
      const w = Number(spielLoesung(s)[0])
      expect(s.links.wuerfel * w + s.links.kg, id).toBe(s.rechts.wuerfel * w + s.rechts.kg)
      expect(Math.min(s.links.wuerfel, s.rechts.wuerfel) > 0, id).toBe(schwierigkeit === 2)
      for (let n = 1; n < 80; n++) if (n !== w) expect(pruefeSpiel(s, [String(n)]).richtig, id).toBe(false)
    }
    for (const { id, spiel: s } of von('tausch')) {
      const [k, w] = spielLoesung(s).map(Number)
      expect(w, id).toBe(s.kugeln * k + s.plus)
      expect(s.wuerfel * w + s.kugelnDazu * k, id).toBe(s.kg)
    }
  })

  it('Symbolrätsel: es gibt genau eine Lösung', () => {
    for (const { id, spiel: s } of von('symbole')) {
      const wert = (z: (typeof s.zeilen)[number], w: number[]) => rechne(z.zeichen.map((x) => w[x]).join(` ${z.op} `))
      const l = spielLoesung(s).map(Number)
      expect(s.zeilen.every((z) => wert(z, l) === z.ergebnis), id).toBe(true)
      expect(new Set(s.zeilen.flatMap((z) => z.zeichen)).size).toBe(l.length)
      let n = 0
      const rek = (w: number[]) => {
        if (w.length === l.length) { if (pruefeSpiel(s, w.map(String)).richtig) n++; return }
        for (let x = 0; x <= 30; x++) rek([...w, x])
      }
      if (l.length === 2 || Number(id.split('-').at(-1)) < 8) { rek([]); expect(n, id).toBe(1) }
    }
  })

  it('jede Runde in Level 6 mischt alle vier Typen und kann einen Stern geben', async () => {
    for (let i = 0; i < 30; i++) {
      const r = (await api.startRunde('1', 'mathe', 'm1', undefined, 6))!
      expect(r.aufgaben).toHaveLength(10)
      expect(new Set(r.aufgaben.map((a) => a.vorlage))).toEqual(new Set(GRUND6_VORLAGEN))
      expect(r.aufgaben.every((a) => a.stufe === 6)).toBe(true)
      expect(r.nurUebung).toBe(false)
    }
  })

  it('Live-Quiz und Wandtafel: vier verschiedene Antworten, die richtige steht zuerst', () => {
    const fragen = grundStufe6Auswahl()
    expect(fragen).toHaveLength(480)
    for (const a of fragen) {
      const t = a.antworten.map((x) => x.text)
      expect(new Set(t).size, `${a.id} ${a.frage} ${t.join(' | ')}`).toBe(4)
      expect(a.frage).not.toMatch(/undefined|NaN/)
      if (a.vorlage === 'grund6-schloss') {
        const saetze = a.frage.split(/(?<=[.?]) /).slice(1)
        expect(t.map((x) => saetze.every((y) => satzStimmt(y, Number(x))) && Number(x) > 9), a.id).toEqual([true, false, false, false])
      } else if (!t[0].includes('dann')) expect(a.antworten[0].feedback, a.id).toContain(t[0])
      else for (const x of t) { const [m, k] = x.match(/\d+/g)!; const z = x.includes('+') ? '+' : '−'; const p = [...a.frage.matchAll(/(\d+) wird (\d+)/g)]; expect(p.every((q) => rechne(`${q[1]} · ${m} ${z} ${k}`) === Number(q[2])), a.id).toBe(x === t[0]) }
    }
    expect(quizAufgabenVon('m1', 6)).toHaveLength(480)
    expect(tafelAuswahl().filter((a) => a.themaId === 'm1' && a.stufe === 6)).toHaveLength(480)
  })
})
