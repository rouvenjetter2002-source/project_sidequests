import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { pruefeSpiel, spielBereit, spielLoesung, spielStart, spielText } from './grundSpiel'
import { behauptung, grundStufe7, grundStufe7Auswahl, GRUND7_VORLAGEN, immerText, lueckeText, summenText } from './grundStufe7'
import { api, quizAufgabenVon, tafelAuswahl } from './index'
import type { Aufgabe, GrundSpiel7 } from './types'

const alle = GRUND7_VORLAGEN.flatMap((v) => grundStufe7(v))
const von = <A extends GrundSpiel7['art']>(art: A) => alle.filter((a) => a.spiel?.art === art) as (Aufgabe & { spiel: Extract<GrundSpiel7, { art: A }> })[]
/** Unabhängiger Rechner: JavaScript rechnet selbst */
const rechne = (text: string): number => {
  const t = text.replace(/−/g, '-').replace(/·/g, '*').replace(/:/g, '/').replace(/'/g, '')
  if (!/^[\d\s+\-*/().]+$/.test(t)) throw new Error(text)
  return new Function(`return ${t}`)() as number
}
const zahlen = (t: string) => (t.match(/\d+/g) ?? []).map(Number)
const quer = (x: number) => [...String(x)].reduce((a, b) => a + +b, 0)
/** Liest die Behauptung als Text: [Spricht sie von dieser Zahl?, Stimmt sie dort?] */
function liest(t: string, x: number): [boolean, boolean] {
  const z = zahlen(t)
  if (t.includes(' mal ')) return [x > 9 && x < 100, String(x * z[0]).length === 3]
  if (t.includes(' plus ')) return [x > 9 && x < 100, x + z[0] < 100]
  if (t.includes('ist gerade')) return [x % z[0] === 0, x % 2 === 0]
  if (t.includes('Quersumme')) return [quer(x) % z[0] === 0, x % z[0] === 0]
  if (t.startsWith('Jede Zahl, die auf')) return [String(x).endsWith(String(z[0])), x % z[1] === 0]
  if (t.includes('und auf')) return [x % z[0] === 0 && String(x).endsWith(String(z[1])), x % z[2] === 0]
  return [x % z[0] === 0 && x % z[1] === 0, x % z[2] === 0]
}
const WORT = ['', '', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben']
/** Rechnet «immer, manchmal oder nie» aus dem Text neu aus */
function stimmt(t: string, x: number): boolean {
  const z = zahlen(t)
  const k = WORT.findIndex((w) => w && t.includes(` ${w} aufeinander`))
  let wert = x * z[0] + z[1]
  if (k > 0) { wert = 0; for (let i = 0; i < k; i++) wert += x + i }
  return wert % z.at(-1)! === 0
}
const urteil = (t: string) => { const n = Array.from({ length: 200 }, (_, i) => stimmt(t, i + 1)); return n.every(Boolean) ? 'immer' : n.some(Boolean) ? 'manchmal' : 'nie' }

describe('Grundoperationen Stufe 7', () => {
  it('480 verschiedene Aufgaben: 40 pro Vorlage und Schwierigkeit, das alte Level 7 ist ganz ersetzt', () => {
    for (const v of GRUND7_VORLAGEN) for (const s of [1, 2, 3]) expect(grundStufe7(v).filter((a) => a.schwierigkeit === s), `${v} ${s}`).toHaveLength(40)
    expect(new Set(alle.map((a) => JSON.stringify(a.spiel))).size).toBe(480)
    const level = aufgabenPool.filter((a) => a.themaId === 'm1' && a.stufe === 7)
    expect(level).toHaveLength(480)
    expect(new Set(level.map((a) => a.vorlage))).toEqual(new Set(GRUND7_VORLAGEN))
  })

  it('die Lösung wird angenommen, eine veränderte nicht, und jede Rechnung im Lösungsweg stimmt', () => {
    for (const a of alle) {
      const s = a.spiel!
      const l = spielLoesung(s)
      expect(spielBereit(s, spielStart(s)), a.id).toBe(false)
      expect(spielBereit(s, l), a.id).toBe(true)
      expect(pruefeSpiel(s, l).richtig, a.id).toBe(true)
      if (s.art !== 'widerlege' && s.art !== 'immer') l.forEach((x, i) => {
        if (!/^\d+$/.test(x)) return
        for (const d of [1, 2, 5]) {
          const r = pruefeSpiel(s, l.map((y, k) => (k === i ? String(+x + d) : y)))
          expect(r.richtig, `${a.id} ${i}`).toBe(false)
          expect(r.rueck).not.toMatch(/undefined|NaN|\d\.\d/)
        }
      })
      const weg = a.antworten[0].feedback.replace(/\u00a0/g, ' ')
      expect(`${weg} ${spielText(s, l)} ${a.hinweise.join(' ')}`).not.toMatch(/undefined|NaN|\d\.\d/)
      for (const k of weg.match(/[\d']+(?: [+−·] [\d']+)+ = [\d']+/g) ?? []) expect(rechne(k.split(' = ')[0]), `${a.id} ${k}`).toBe(rechne(k.split(' = ')[1]))
    }
  })

  it('Was passiert, wenn …?: Die Änderung stimmt, auch rückwärts', () => {
    for (const { id, spiel: s } of von('wenn')) {
      const n = rechne(`${s.a + s.da} ${s.op} ${s.b + s.db}`) - rechne(`${s.a} ${s.op} ${s.b}`)
      expect(spielLoesung(s), id).toEqual(n ? [n > 0 ? 'grösser' : 'kleiner', String(Math.abs(n))] : ['gleich', ''])
      for (const r of ['grösser', 'kleiner', 'gleich']) if (r !== spielLoesung(s)[0]) expect(pruefeSpiel(s, [r, String(Math.abs(n))]).richtig).toBe(false)
    }
    expect(new Set(von('wenn').map((a) => spielLoesung(a.spiel)[0])).size).toBe(3)
    for (const a of von('wennLuecke')) {
      const [alt, neu] = lueckeText(a.spiel)
      const um = +zahlen(a.frage)[0] * (a.frage.includes('grösser') ? 1 : -1)
      const passt = Array.from({ length: 200 }, (_, x) => x).filter((x) => rechne(neu.replace('□', String(x))) - rechne(alt.replace('□', String(x))) === um)
      expect(passt.map(String), a.id).toEqual(spielLoesung(a.spiel))
    }
  })

  it('Ohne langes Rechnen: nachgerechnet, auch die letzte Ziffer', () => {
    for (const { id, spiel: s } of von('nachbar')) expect(Number(spielLoesung(s)[0]), id).toBe((s.a + s.d) * s.b)
    for (const { id, spiel: s } of von('zusammen')) expect(Number(spielLoesung(s)[0]), id).toBe(rechne(`${s.x} · ${s.n} ${s.op} ${s.y} · ${s.n}`))
    for (const { id, spiel: s } of von('endziffer')) expect(spielLoesung(s), id).toEqual([2, 3, 4, s.anzahl].map((n) => String(BigInt(s.basis) ** BigInt(n)).slice(-1)))
  })

  it('Widerlege es!: Jedes Gegenbeispiel zählt, alles andere nicht', () => {
    expect(new Set(von('widerlege').map((a) => behauptung(a.spiel))).size).toBe(80)
    for (const { id, spiel: s } of von('widerlege')) {
      const t = behauptung(s)
      let ja = 0
      for (let x = 0; x < 400; x++) {
        const [teil, dann] = liest(t, x)
        const gut = teil && !dann && x > 0
        if (gut) ja++
        expect(pruefeSpiel(s, [String(x)]).richtig, `${id} ${t} ${x}`).toBe(gut)
      }
      expect(ja, id).toBeGreaterThan(0)
    }
  })

  it('Immer, manchmal oder nie?: Urteil, Beispiele und Begründung stimmen', () => {
    const zaehler: Record<string, number> = {}
    expect(new Set(von('immer').map((a) => immerText(a.spiel))).size).toBe(40)
    for (const { id, spiel: s } of von('immer')) {
      const t = immerText(s)
      const u = urteil(t)
      zaehler[u] = (zaehler[u] ?? 0) + 1
      expect(spielLoesung(s)[0], `${id} ${t}`).toBe(u)
      expect(new Set(s.gruende).size, id).toBe(4)
      for (const v of ['immer', 'nie']) for (let g = 0; g < 4; g++) expect(pruefeSpiel(s, [v, String(g), '']).richtig, id).toBe(v === u && g === s.grund)
      for (let x = 1; x < 12; x++) for (let y = 1; y < 12; y++) expect(pruefeSpiel(s, ['manchmal', String(x), String(y)]).richtig, id).toBe(stimmt(t, x) && !stimmt(t, y))
      if (u !== 'manchmal') {
        const wert = (x: number) => (s.k ? Array.from({ length: s.k }, (_, i) => x + i).reduce((a, b) => a + b) : x * zahlen(t)[0] + zahlen(t)[1])
        const wahr = s.gruende.map((g) => {
          const z = zahlen(g)
          if (g.includes('wächst')) return wert(2) - wert(1) === z[0] && z[0] % z[1] === 0
          if (g.startsWith('Eine Zahl mal')) return z[0] % z[1] === 0 && (z[2] % z[1] === 0) === g.includes('auch')
          return false
        })
        expect(wahr.map((w, i) => (w ? i : -1)).filter((i) => i >= 0), `${id} ${s.gruende.join(' | ')}`).toEqual([s.grund])
      }
    }
    expect(Math.min(...['immer', 'manchmal', 'nie'].map((u) => zaehler[u]))).toBeGreaterThanOrEqual(13)
  })

  it('Lange Summen: einzeln zusammengezählt', () => {
    for (const { id, spiel: s } of von('summe')) {
      let [summe, x] = [0, 0]
      for (let i = 0; i < s.anzahl; i++) { x = s.start + i * s.schritt; summe += x }
      expect(summenText(s), id).toMatch(new RegExp(` ${x}$`))
      expect(spielLoesung(s).at(-1), id).toBe(String(s.frage === 'bis' ? x : summe))
      if (s.frage === 'paare') expect(+spielLoesung(s)[0] * +spielLoesung(s)[1]).toBe(summe)
    }
  })

  it('jede Runde in Level 7 mischt alle vier Typen und kann einen Stern geben', async () => {
    for (let i = 0; i < 30; i++) {
      const r = (await api.startRunde('1', 'mathe', 'm1', undefined, 7))!
      expect(r.aufgaben).toHaveLength(10)
      expect(new Set(r.aufgaben.map((a) => a.vorlage))).toEqual(new Set(GRUND7_VORLAGEN))
      expect(r.aufgaben.every((a) => a.stufe === 7)).toBe(true)
      expect(r.nurUebung).toBe(false)
    }
  })

  it('Live-Quiz und Wandtafel: vier verschiedene Antworten, genau die erste stimmt', () => {
    const fragen = grundStufe7Auswahl()
    expect(fragen).toHaveLength(480)
    fragen.forEach((a, nr) => {
      const t = a.antworten.map((x) => x.text)
      const s = alle[nr].spiel as GrundSpiel7
      expect(new Set(t).size, `${a.id} ${a.frage} ${t.join(' | ')}`).toBe(4)
      expect(a.frage + t.join()).not.toMatch(/undefined|NaN/)
      const wahr = t.map((x) => {
        if (s.art === 'immer') { const u = urteil(immerText(s)); if (!x.startsWith('manchmal')) return x === u; const [j, n] = zahlen(x); return stimmt(immerText(s), j) && !stimmt(immerText(s), n) }
        if (s.art === 'wenn') return x === 'Es bleibt gleich' ? spielLoesung(s)[0] === 'gleich' : x === `${spielLoesung(s)[1]} ${spielLoesung(s)[0]}`
        if (s.art === 'widerlege') { const [teil, dann] = liest(behauptung(s), rechne(x)); return teil && !dann }
        return rechne(x) === Number(spielLoesung(s).at(-1))
      })
      expect(wahr, `${a.id} ${a.frage} ${t.join(' | ')}`).toEqual([true, false, false, false])
    })
    expect(quizAufgabenVon('m1', 7)).toHaveLength(480)
    expect(tafelAuswahl().filter((a) => a.themaId === 'm1' && a.stufe === 7)).toHaveLength(480)
  })
})
