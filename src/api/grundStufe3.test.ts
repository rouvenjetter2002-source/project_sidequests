import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { pruefeSpiel, spielBereit, spielLoesung, spielStart, spielText } from './grundSpiel'
import { grundStufe3, grundStufe3Auswahl, GRUND3_VORLAGEN } from './grundStufe3'
import { api, quizAufgabenVon, tafelAuswahl } from './index'
import type { Aufgabe, GrundSpiel3 } from './types'

const alle = GRUND3_VORLAGEN.flatMap((v) => grundStufe3(v))
const von = <A extends GrundSpiel3['art']>(art: A) => alle.filter((a) => a.spiel?.art === art) as (Aufgabe & { spiel: Extract<GrundSpiel3, { art: A }> })[]
/** Unabhängiger Rechner: liest den angezeigten Text, Punkt vor Strich */
const rechne = (text: string) => {
  const teile = text.replace(/'/g, '').replace(/\u00a0/g, ' ').trim().split(' ')
  const summe: number[] = [Number(teile[0])]
  for (let i = 1; i < teile.length; i += 2) {
    const n = Number(teile[i + 1])
    if (teile[i] === '·') summe[summe.length - 1] *= n
    else if (teile[i] === ':') summe[summe.length - 1] /= n
    else summe.push(teile[i] === '−' ? -n : n)
  }
  return summe.reduce((a, b) => a + b, 0)
}
const text = (l: (number | string)[]) => l.map(String)

describe('Grundoperationen Stufe 3', () => {
  it('480 verschiedene Aufgaben: 40 pro Vorlage und Schwierigkeit, das alte Level 3 ist ganz ersetzt', () => {
    for (const v of GRUND3_VORLAGEN) for (const s of [1, 2, 3]) expect(grundStufe3(v).filter((a) => a.schwierigkeit === s), `${v} ${s}`).toHaveLength(40)
    expect(new Set(alle.map((a) => JSON.stringify(a.spiel))).size).toBe(480)
    const level = aufgabenPool.filter((a) => a.themaId === 'm1' && a.stufe === 3)
    expect(level).toHaveLength(480)
    expect(new Set(level.map((a) => a.vorlage))).toEqual(new Set(GRUND3_VORLAGEN))
  })

  it('die Lösung wird angenommen, die leere Aufgabe ist nicht bereit, und jede Rechnung im Lösungsweg stimmt', () => {
    for (const a of alle) {
      const s = a.spiel!
      expect(spielBereit(s, spielStart(s)), a.id).toBe(false)
      expect(spielBereit(s, spielLoesung(s)), a.id).toBe(true)
      expect(pruefeSpiel(s, spielLoesung(s)).richtig, a.id).toBe(true)
      expect(spielText(s, spielLoesung(s))).not.toMatch(/undefined|NaN|\?|□/)
      const weg = a.antworten[0].feedback.replace(/\u00a0/g, ' ').replace(/(\d): /g, '$1; ')
      expect(weg).not.toMatch(/\d{4}/)
      for (const m of weg.matchAll(/\d[\d' +−·:=]*=[\d' +−·:=]*\d/g)) expect(new Set(m[0].split('=').map(rechne)).size, `${a.id} ${m[0]}`).toBe(1)
    }
  })

  it('Feld: jeder Schnitt zählt, jeder Fehler wird gefunden, rückwärts gibt es nur eine Lösung', () => {
    for (const { id, spiel: s } of von('feld')) {
      if (s.form === 'schnitt') {
        for (let x = 1; x < s.a; x++) expect(pruefeSpiel(s, text([x, s.a - x, x * s.b, (s.a - x) * s.b, s.a * s.b])).richtig, id).toBe(true)
        expect(pruefeSpiel(s, text([5, s.a - 4, 5 * s.b, (s.a - 4) * s.b, s.a * s.b])).marken.slice(0, 2)).toEqual(['fast', 'fast'])
      }
      if (s.form === 'rueck') {
        const st = (a: number, b: number) => [Math.floor(a / 10) * 10 * Math.floor(b / 10) * 10, (a % 10) * Math.floor(b / 10) * 10, Math.floor(a / 10) * 10 * (b % 10), (a % 10) * (b % 10)].join()
        let n = 0
        for (let a = 11; a < 100; a++) for (let b = 11; b < 100; b++) if (st(a, b) === st(s.a, s.b)) n++
        expect(n, id).toBe(1)
        /* Auch falsche Eingaben ausserhalb der Regel geben einen Tipp */
        for (const x of [2, 10, 20, 40]) for (const e of [1, 4, 12, 18]) {
          const ein = text([x, e, x * 2, e])
          const p = pruefeSpiel(s, ein)
          if (!p.richtig) expect(p.marken, id).toContain('fast')
          else expect(ein).toEqual(spielLoesung(s))
        }
      }
      const l = spielLoesung(s)
      l.forEach((_, i) => { const x = [...l]; x[i] = String(Number(x[i]) + 1); const p = pruefeSpiel(s, x); expect(p.richtig, id).toBe(false); expect(p.marken).toContain('fast') })
    }
  })

  it('Ziffern: ohne Ausnahme alle Möglichkeiten durchprobiert', () => {
    for (const { id, spiel: s } of von('ziffern')) {
      const k = s.karten
      const alleArten: { ein: string[]; wert: number }[] = []
      for (const a of k) for (const b of k) {
        if (a === b) continue
        const zahl = 10 * a + b
        if (s.ziel === 'gleich') alleArten.push({ ein: text([a, b]), wert: zahl * s.faktor })
        else for (const c of k) {
          if (c === a || c === b) continue
          if (k.length === 3) alleArten.push({ ein: text([a, b, c]), wert: zahl * c })
          else { const d = k.find((x) => ![a, b, c].includes(x))!; alleArten.push({ ein: text([a, b, c, d]), wert: zahl * (10 * c + d) }) }
        }
      }
      const werte = alleArten.map((x) => x.wert)
      const bestes = s.ziel === 'gross' ? Math.max(...werte) : s.ziel === 'klein' ? Math.min(...werte) : s.ziel === 'gleich' ? s.wert : [...werte].sort((x, y) => Math.abs(x - s.wert) - Math.abs(y - s.wert))[0]
      for (const x of alleArten) expect(pruefeSpiel(s, x.ein).richtig, `${id} ${x.ein}`).toBe(x.wert === bestes)
      expect(alleArten.filter((x) => x.wert === bestes)).toHaveLength(s.ziel === 'nahe' ? 2 : 1)
    }
  })

  it('Rest: volle, nötige und letzte stimmen; die Zahlentafel hat genau eine Lösung', () => {
    for (const { id, spiel: s } of von('rest')) {
      const l = spielLoesung(s).map(Number)
      const [voll, rest] = [l[0], l[l.length - 1]]
      expect(voll * s.pro + rest, id).toBe(s.menge)
      expect(rest).toBeGreaterThan(1)
      expect(rest).toBeLessThan(s.pro)
      if (l.length === 3) expect(l[1]).toBe(voll + 1)
      expect(new Set(l).size, id).toBe(l.length)
      expect(pruefeSpiel(s, text([voll + 1, ...l.slice(1)])).marken[0]).toBe('fast')
    }
    for (const { id, spiel: s } of von('tafel')) {
      const zahlen = Array.from({ length: 20 }, (_, i) => s.ab + i)
      const gut = zahlen.filter((n) => s.regeln.every(([m, r]) => n - Math.floor(n / m) * m === r))
      expect(gut, id).toHaveLength(1)
      for (const n of [...zahlen, 3]) expect(pruefeSpiel(s, [String(n)]).richtig).toBe(n === gut[0])
    }
  })

  it('Etappen: jeder richtige Weg zählt, Wegnehmen bei beiden Zahlen nicht', () => {
    for (const { id, spiel: s } of von('etappen')) {
      const q = s.a / s.b
      expect(Number.isInteger(q), id).toBe(true)
      if (s.ziel === 'einstellig') {
        for (let y = 1; y <= 9; y++) if (s.b % y === 0) expect(pruefeSpiel(s, text([q, q * y, y])).richtig, id).toBe(true)
        expect(pruefeSpiel(s, text([q, s.a - 2, s.b - 2])).rueck).toContain('Wegnehmen')
        expect(pruefeSpiel(s, text([q, 2 * s.a, 2 * s.b])).richtig).toBe(false)
        expect(pruefeSpiel(s, text([q, s.a, s.b])).richtig).toBe(false)
        const l = spielLoesung(s)
        if (l.length < 7) { expect(spielBereit(s, [...l, '', ''])).toBe(true); expect(pruefeSpiel(s, [...l, '', '']).richtig).toBe(true) }
      }
      if (s.ziel === 'rund') for (const y of [10, 100, 1000]) expect(pruefeSpiel(s, text([q, q * y, y])).richtig, id).toBe(y !== s.b)
      const l = spielLoesung(s); l[0] = String(q + 1)
      expect(pruefeSpiel(s, l).marken[0]).toBe('fast')
    }
  })

  it('jede Runde in Level 3 mischt alle vier Typen und kann einen Stern geben', async () => {
    for (let i = 0; i < 30; i++) {
      const r = (await api.startRunde('1', 'mathe', 'm1', undefined, 3))!
      expect(r.aufgaben).toHaveLength(10)
      expect(new Set(r.aufgaben.map((a) => a.vorlage))).toEqual(new Set(GRUND3_VORLAGEN))
      expect(r.aufgaben.every((a) => a.stufe === 3)).toBe(true)
      expect(r.nurUebung).toBe(false)
    }
  })

  it('Live-Quiz und Wandtafel: vier verschiedene Antworten, nur die erste stimmt', () => {
    const fragen = grundStufe3Auswahl()
    expect(fragen).toHaveLength(480)
    for (const a of fragen) {
      const t = a.antworten.map((x) => x.text)
      const info = `${a.id} ${a.frage} ${t.join(' | ')}`
      expect(new Set(t).size, info).toBe(4)
      const s = alle.find((x) => `${x.id}-wahl` === a.id)!.spiel as GrundSpiel3
      const w = t.map(rechne)
      let gut: boolean[]
      if (s.art === 'feld' && s.form === 'rueck') {
        const stuecke = a.frage.match(/sind (.*) gross/)![1].replace(/'/g, '').split(/, | und /).map(Number).reduce((x, y) => x + y)
        gut = w.map((x) => x === stuecke)
      } else if (s.art === 'feld' || (s.art === 'etappen' && s.ziel === 'einstellig')) gut = w.map((x) => x === rechne(a.frage.match(/ist (.*)\?/)![1]))
      else if (s.art === 'ziffern') {
        if (s.ziel === 'gleich') gut = w.map((x) => x * s.faktor === s.wert)
        else { const g = w.map((x) => (s.ziel === 'gross' ? -x : s.ziel === 'klein' ? x : Math.abs(x - s.wert))); gut = g.map((x) => x === Math.min(...g)) }
      } else if (s.art === 'rest') {
        const soll = /übrig\?|sind /.test(a.frage) ? s.menge % s.pro : /braucht es\?/.test(a.frage) ? Math.ceil(s.menge / s.pro) : Math.floor(s.menge / s.pro)
        gut = w.map((x) => x === soll)
      } else if (s.art === 'tafel') gut = w.map((x) => s.regeln.every(([m, r]) => x % m === r))
      else if (s.ziel === 'luecke') { const r = a.frage.match(/viel: (.*)\. /)![1].split(' = '); gut = t.map((x) => rechne(r[1].replace('□', x)) === rechne(r[0])) }
      else gut = w.map((x) => x === s.a / s.b)
      expect(gut, info).toEqual([true, false, false, false])
    }
    expect(quizAufgabenVon('m1', 3)).toHaveLength(480)
    expect(tafelAuswahl().filter((a) => a.themaId === 'm1' && a.stufe === 3)).toHaveLength(480)
  })
})
