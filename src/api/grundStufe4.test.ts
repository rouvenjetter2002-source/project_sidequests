import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { pruefeSpiel, spielBereit, spielLoesung, spielStart, spielText } from './grundSpiel'
import { grundStufe4, grundStufe4Auswahl, GRUND4_VORLAGEN, klammerWahl, steinPasst } from './grundStufe4'
import { api, quizAufgabenVon, tafelAuswahl } from './index'
import type { Aufgabe, GrundSpiel4 } from './types'

const alle = GRUND4_VORLAGEN.flatMap((v) => grundStufe4(v))
const von = <A extends GrundSpiel4['art']>(art: A) => alle.filter((a) => a.spiel?.art === art) as (Aufgabe & { spiel: Extract<GrundSpiel4, { art: A }> })[]
/** Unabhängiger Rechner: JavaScript rechnet selbst (nur Ziffern und Rechenzeichen) */
const rechne = (text: string): number => {
  const t = text.replace(/\u00a0/g, ' ').replace(/−/g, '-').replace(/·/g, '*').replace(/:/g, '/')
  if (!/^[\d\s+\-*/()]+$/.test(t)) throw new Error(text)
  return new Function(`return ${t}`)() as number
}
const stimmt = (a: number, b: number) => Math.abs(a - b) < 1e-9

describe('Grundoperationen Stufe 4', () => {
  it('480 verschiedene Aufgaben: 40 pro Vorlage und Schwierigkeit, das alte Level 4 ist ganz ersetzt', () => {
    for (const v of GRUND4_VORLAGEN) for (const s of [1, 2, 3]) expect(grundStufe4(v).filter((a) => a.schwierigkeit === s), `${v} ${s}`).toHaveLength(40)
    expect(new Set(alle.map((a) => JSON.stringify(a.spiel))).size).toBe(480)
    const level = aufgabenPool.filter((a) => a.themaId === 'm1' && a.stufe === 4)
    expect(level).toHaveLength(480)
    expect(new Set(level.map((a) => a.vorlage))).toEqual(new Set(GRUND4_VORLAGEN))
  })

  it('die Lösung wird angenommen, die leere Aufgabe ist nicht bereit, und jede Rechnung im Lösungsweg stimmt', () => {
    for (const a of alle) {
      const s = a.spiel!
      expect(spielBereit(s, spielStart(s)), a.id).toBe(false)
      expect(spielBereit(s, spielLoesung(s)), a.id).toBe(true)
      expect(pruefeSpiel(s, spielLoesung(s)).richtig, a.id).toBe(true)
      expect(spielText(s, spielLoesung(s))).not.toMatch(/undefined|NaN|\?/)
      const weg = a.antworten[0].feedback.replace(/\u00a0/g, ' ')
      const ketten = [...weg.matchAll(/[\d(][\d +−·:()]*=[\d +−·:()=]*\d/g)].map((m) => m[0])
      expect(ketten.length, a.id).toBeGreaterThan(0)
      for (const k of ketten) {
        const w = k.split('=').map(rechne)
        expect(new Set(w).size, `${a.id} ${k}`).toBe(1)
        expect(Number.isInteger(w[0]) && w[0] >= 0).toBe(true)
      }
    }
  })

  it('Schrumpfen: jedes angenommene Zeichen lässt den Wert gleich, jede andere Wahl gibt einen Tipp', () => {
    for (const { id, spiel: s } of von('schrumpfen')) {
      const ziel = rechne(s.text)
      /* Alle Wege durchgehen. Der Text der Zeile zeigt, ob der Schritt erlaubt war. */
      let ganze = 0
      const geh = (ein: string[], i: number) => {
        if (i === ein.length) { ganze++; expect(pruefeSpiel(s, ein).richtig, id).toBe(true); expect(rechne(spielText(s, ein).split(' = ').at(-1)!)).toBe(ziel); return }
        const zeile = spielText(s, ein).split(' = ').at(-1)!
        const steine = zeile.match(/\d+|[+−·:()]/g)!
        steine.forEach((x, op) => {
          if (!'+−·:'.includes(x)) return
          const versuch = ein.map((t, k) => (k === i ? String(op) : t))
          const zahlen = /\d/.test(steine[op - 1]) && /\d/.test(steine[op + 1])
          if (!zahlen) { expect(spielBereit(s, versuch), id).toBe(true); expect(pruefeSpiel(s, versuch).rueck).toContain('Klammer'); return }
          const w = rechne(`${steine[op - 1]} ${x} ${steine[op + 1]}`)
          const neu = versuch.map((t, k) => (k === i + 1 ? String(w) : t))
          const gleicherWert = Number.isInteger(w) && stimmt(rechne(spielText(s, neu).split(' = ').at(-1)!.replace(/^−/, '0 −')), ziel)
          const p = pruefeSpiel(s, neu.map((t) => t || '9999'))
          const abgelehnt = p.marken[i] === 'fast'
          if (!abgelehnt) { expect(gleicherWert, `${id} ${zeile} ${op}`).toBe(true); geh(neu, i + 2) } else expect(p.rueck.length).toBeGreaterThan(10)
        })
      }
      geh(spielStart(s), 0)
      expect(ganze, id).toBeGreaterThan(0)
    }
  })

  it('Fehlerjagd: genau die genannte Zeile ist als erste falsch, danach geht es richtig weiter', () => {
    let gut = 0
    for (const { id, spiel: s, schwierigkeit } of von('fehler')) {
      const w = s.zeilen.map(rechne)
      const erste = w.findIndex((x) => !stimmt(x, w[0]))
      expect(Math.max(0, erste), id).toBe(s.falsch)
      if (s.falsch) expect(new Set(w.slice(s.falsch)).size, id).toBe(1)
      else { gut++; expect(schwierigkeit).toBeGreaterThan(1) }
      for (let z = 0; z < s.zeilen.length; z++) expect(pruefeSpiel(s, z ? [String(z), String(w[0])] : ['0', '']).richtig, id).toBe(z === s.falsch)
      if (s.falsch) expect(pruefeSpiel(s, [String(s.falsch), String(w.at(-1))]).marken[1]).toBe('fast')
    }
    expect(gut).toBe(16)
  })

  it('Klammern: ohne Klammer und mit zu wenigen stimmt es nie; alle Möglichkeiten geprüft', () => {
    for (const { id, spiel: s } of von('klammern')) {
      const bau = (p: string[]) => s.zahlen.map((n, i) => `${i ? s.ops[i - 1] : ''} ${p.filter((x) => x.startsWith(`${i}-`)).map(() => '(').join('')}${n}${p.filter((x) => x.endsWith(`-${i}`)).map(() => ')').join('')}`).join(' ')
      expect(stimmt(rechne(bau([])), s.ziel), id).toBe(false)
      const moeglich = klammerWahl(s)
      expect(moeglich.length).toBeGreaterThan(4)
      let n = 0
      for (const p of moeglich) {
        const ok = stimmt(rechne(bau(p)), s.ziel)
        if (ok) n++
        const r = pruefeSpiel(s, p)
        expect(r.richtig, `${id} ${p}`).toBe(ok)
        if (!ok) expect(r.rueck).not.toMatch(/NaN|Infinity|undefined/)
        if (s.anzahl === 2) for (const x of p) expect(stimmt(rechne(bau([x])), s.ziel), id).toBe(false)
      }
      expect(n).toBeGreaterThan(0)
      expect(n).toBeLessThan(3)
    }
  })

  it('Ziel-Zahl: die Lösung lässt sich mit den Tasten bauen, mittel und schwer gehen nur mit Klammer', () => {
    const ops = ['+', '−', '·', ':']
    const reihen = (l: number[]): number[][] => (l.length < 2 ? [l] : l.flatMap((x, i) => reihen(l.filter((_, k) => k !== i)).map((r) => [x, ...r])))
    for (const { id, spiel: s, schwierigkeit } of von('zielzahl')) {
      expect(stimmt(rechne(s.muster), s.ziel), id).toBe(true)
      const l = spielLoesung(s)
      l.forEach((x, i) => { expect(steinPasst(s, l.slice(0, i), x), id).toBe(true); expect(spielBereit(s, l.slice(0, i))).toBe(false) })
      expect([...s.zahlen].sort()).toEqual(l.filter((x) => /\d/.test(x)).map(Number).sort())
      const n = s.zahlen.length
      let flach = 0
      if (schwierigkeit! < 3 || Number(id.split('-').at(-1)) < 12) for (const r of reihen(s.zahlen)) for (let k = 0; k < 4 ** (n - 1); k++) {
        const ein = r.flatMap((x, i) => (i ? [ops[Math.floor(k / 4 ** (i - 1)) % 4], String(x)] : [String(x)]))
        let [summe, glied] = [0, r[0]]
        for (let i = 1; i < n; i++) { const o = ein[2 * i - 1]; if (o === '+' || o === '−') { summe += glied; glied = o === '+' ? r[i] : -r[i] } else glied = o === '·' ? glied * r[i] : glied / r[i] }
        const ok = stimmt(summe + glied, s.ziel)
        if (ok) flach++
        if (n === 3) expect(pruefeSpiel(s, ein).richtig, `${id} ${ein.join(' ')}`).toBe(ok)
      }
      if (schwierigkeit === 1) expect(flach, id).toBeGreaterThan(0)
      else expect(flach, id).toBe(0)
    }
  })

  it('jede Runde in Level 4 mischt alle vier Typen und kann einen Stern geben', async () => {
    for (let i = 0; i < 30; i++) {
      const r = (await api.startRunde('1', 'mathe', 'm1', undefined, 4))!
      expect(r.aufgaben).toHaveLength(10)
      expect(new Set(r.aufgaben.map((a) => a.vorlage))).toEqual(new Set(GRUND4_VORLAGEN))
      expect(r.aufgaben.every((a) => a.stufe === 4)).toBe(true)
      expect(r.nurUebung).toBe(false)
    }
  })

  it('Live-Quiz und Wandtafel: vier verschiedene Antworten, nur die erste stimmt', () => {
    const fragen = grundStufe4Auswahl()
    expect(fragen).toHaveLength(480)
    for (const a of fragen) {
      const t = a.antworten.map((x) => x.text)
      const info = `${a.id} ${a.frage} ${t.join(' | ')}`
      expect(new Set(t).size, info).toBe(4)
      const soll = rechne(a.frage.match(/(?:ist|gibt) (.*)\?/)![1])
      expect(t.map((x) => stimmt(rechne(x), soll)), info).toEqual([true, false, false, false])
    }
    expect(quizAufgabenVon('m1', 4)).toHaveLength(480)
    expect(tafelAuswahl().filter((a) => a.themaId === 'm1' && a.stufe === 4)).toHaveLength(480)
  })
})
