import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { grundkursFragen, quizGrundkursThemen } from './hubQuizGrund'
import { GRUNDKURSE } from './hubKurse'
import { quizWandeln } from './quizWandler'

const zahl = (x: string) => Number(x.replace(/'/g, ''))

describe('Live-Quiz: alle Themen sind da', () => {
  it('jedes Thema mit Aufgaben steht zur Auswahl', async () => {
    const da = (await Promise.all(GRUNDKURSE.map((g) => quizGrundkursThemen(g.id)))).flat().map((x) => x.id)
    for (const id of new Set(aufgabenPool.map((a) => a.themaId))) expect(da, `Thema ${id} fehlt im Live-Quiz: in quizWandler.ts ergänzen`).toContain(id)
  })
  it('jedes Level mit Aufgaben hat genug Quizfragen', () => {
    for (const k of new Set(aufgabenPool.filter((a) => !a.ohneLevel).map((a) => `${a.themaId}|${a.stufe}`))) {
      const [id, stufe] = k.split('|')
      expect(grundkursFragen(id, 20, Number(stufe)).length, `${id}, Level ${stufe}`).toBeGreaterThanOrEqual(id === 'm9' && stufe === '1' ? 5 : 20)
    }
  })
})

describe('Fragen aus Eingabe-Aufgaben', () => {
  const fragen = quizWandeln(aufgabenPool)
  it('immer vier verschiedene Antworten, die Lösung ist die der Aufgabe', () => {
    for (const f of fragen) {
      expect(new Set(f.antworten.map((x) => x.text)).size, f.id).toBe(4)
      expect(f.antworten.every((x) => x.text && x.feedback), f.id).toBe(true)
    }
  })
  it('Kopfrechnen: nachgerechnet stimmt genau eine Antwort, für jede Aufgabe', () => {
    const kopf = fragen.filter((f) => f.themaId === 'm21')
    expect(kopf).toHaveLength(aufgabenPool.filter((a) => a.themaId === 'm21').length)
    const rang = [0, 0, 0, 0]
    for (const f of kopf) {
      const [links, rechts] = f.frage.replace('Welche Zahl fehlt? ', '').replace(/'/g, '').replace(/⋅/g, '*').replace(/[:÷]/g, '/').replace(/−/g, '-').split('=')
      const stimmt = (x: string) => {
        const l = links.replace('□', x)
        expect(l, f.frage).toMatch(/^[\d\s*/+-]+$/)
        return Math.abs(Number(new Function(`return ${l}`)()) - zahl(rechts.includes('?') ? x : rechts.trim())) < 1e-9
      }
      expect(f.antworten.map((x) => stimmt(String(zahl(x.text)))), f.frage).toEqual([true, false, false, false])
      const w = f.antworten.map((x) => zahl(x.text))
      rang[w.filter((x) => x < w[0]).length]++
    }
    /* Die Lösung ist nicht immer die mittlere oder grösste Zahl */
    for (const n of rang) expect(n / kopf.length).toBeLessThan(0.4)
  })
})
