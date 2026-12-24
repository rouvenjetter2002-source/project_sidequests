import { describe, expect, it } from 'vitest'
import { hoechsterRang, rangThemen, themenBisRang } from './weiter'
import { KOPF_TYPEN, kopfrechnen, KOPF_VORLAGEN } from './kopfrechnen'
import { ohneGleiche } from './gleicheAufgabe'
import { api } from './index'
import type { ThemaStand } from './types'

const alle = KOPF_VORLAGEN.flatMap(kopfrechnen)

/** Rechnet einen Text wie «6 ⋅ 7 + 8» aus, Punkt vor Strich */
function rechne(text: string): number {
  const teile = text.replaceAll("'", '').trim().split(' ')
  const punkt = [Number(teile[0])], zeichen: string[] = []
  for (let i = 1; i < teile.length; i += 2) {
    const n = Number(teile[i + 1]), letzte = punkt.length - 1
    if (teile[i] === '⋅') punkt[letzte] *= n
    else if (teile[i] === ':') punkt[letzte] /= n
    else { zeichen.push(teile[i]); punkt.push(n) }
  }
  return punkt.slice(1).reduce((s, n, i) => (zeichen[i] === '+' ? s + n : s - n), punkt[0])
}

describe('Kopfrechnen', () => {
  it('jede Lösung stimmt, wenn man sie einsetzt', () => {
    const falsch = alle.filter((a) => {
      const [links, rechts] = a.frage.split(' = ')
      const w = String(a.zahl!.wert)
      return rechne(links.replace('?', w)) !== rechne(rechts.replace('?', w)) || !Number.isInteger(a.zahl!.wert) || a.zahl!.wert < 1
    })
    expect(falsch.map((a) => `${a.frage} → ${a.zahl!.wert}`)).toEqual([])
  })

  it('jede Gleichung in Hinweisen, Rückmeldungen und Lösungsweg stimmt', () => {
    const falsch: string[] = []
    for (const a of alle) for (const s of [...a.hinweise, a.zahl!.weg!, ...a.zahl!.fehler!.map((f) => f.text)]) {
      for (const satz of s.split(/, dann |, also |, denn | und |, zusammen |\. |: (?=\d+ [⋅+])/)) {
        const seiten = satz.replace(/\.$/, '').split(' = ')
        if (seiten.length < 2 || seiten.some((x) => !/^[\d']+( [⋅:+−] [\d']+)*$/.test(x))) continue
        if (new Set(seiten.map(rechne)).size > 1) falsch.push(`${a.frage}: ${satz}`)
      }
    }
    expect(falsch).toEqual([])
  })

  it('pro Typ und Schwierigkeit mindestens 12 Aufgaben, jede Frage im Typ nur einmal', () => {
    for (const typ of KOPF_TYPEN) {
      const l = kopfrechnen(typ.vorlage)
      for (const s of [1, 2, 3]) expect(l.filter((a) => a.schwierigkeit === s).length, `${typ.vorlage} ${s}`).toBeGreaterThanOrEqual(12)
      expect(new Set(l.map((a) => a.frage)).size, typ.vorlage).toBe(l.length)
    }
    for (const stufe of [1, 2, 3, 4, 5, 6, 7]) expect(KOPF_TYPEN.filter((x) => x.stufe === stufe)).toHaveLength(2)
  })

  it('kein Hinweis und kein Tipp nach dem ersten Fehler nennt die Lösung', () => {
    const verraet = (text: string, w: number) => new RegExp(`(=|sind es|gehört zu) ${w}(?![\\d'])`).test(text.replaceAll("'", ''))
    expect(alle.flatMap((a) => [...a.hinweise, a.zahl!.rueck.sonst, ...a.zahl!.fehler!.map((f) => f.text)].filter((x) => verraet(x, a.zahl!.wert)).map((x) => `${a.frage}: ${x}`))).toEqual([])
  })

  it('die gleiche Rechnung in anderer Form kommt in einer Runde nicht zweimal', () => {
    const l = kopfrechnen('kopf2-drei'), a = l.find((x) => x.frage === '4 ⋅ 9 = ?')!
    expect(ohneGleiche(l, [a]).map((x) => x.frage).filter((f) => ['4 ⋅ 9 = ?', '9 ⋅ 4 = ?', '4 ⋅ ? = 36', '? ⋅ 9 = 36'].includes(f))).toEqual([])
  })

  it('jede Runde hat 10 verschiedene Rechnungen aus dem gewählten Level', async () => {
    for (const stufe of [1, 2, 3, 4, 5, 6, 7] as const) for (let i = 0; i < 5; i++) {
      const r = await api.startRunde('1', 'mathe', 'm21', undefined, stufe)
      expect(r?.aufgaben.map((a) => a.stufe)).toEqual(Array(10).fill(stufe))
      expect(new Set(r?.aufgaben.map((a) => /^kopf\d-[a-z]+-([^_]+)_/.exec(a.id)?.[1])).size, `Level ${stufe}`).toBe(10)
    }
  })

  it('Kopfrechnen zählt für den Rang wie jedes Thema mit Aufgaben', () => {
    const themen = [{ themaId: 'm1', sterne: 3 }, { themaId: 'm21', sterne: 0 }] as ThemaStand[]
    expect(rangThemen(themen)).toHaveLength(2)
    expect(themenBisRang(themen, 3)).toBe(1)
    expect(hoechsterRang(themen)).toBe(7)
  })
})
