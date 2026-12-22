import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'

/* Rechnet die Lösungen der Alltags-Aufgaben (Lernziel 3.5) aus den Zahlen in der Kennung neu nach. */
const MINUS = ['tank', 'karte']
const von = (vorlage: string) => aufgabenPool.filter((a) => a.vorlage === vorlage)

describe('Situationen: Lösungen stimmen', () => {
  it('Rechne mit der Situation', () => {
    const falsch: string[] = []
    for (const a of von('situation-rechnen')) {
      const m = /^situation-rechnen-(vor|rueck)-([a-z]+)-(\d+)-(\d+)-(\d+)$/.exec(a.id)
      if (!m) { falsch.push(`${a.id}: Kennung unlesbar`); continue }
      const [, art, sit, a1, b1, n1] = m
      const x = Number(a1), b = Number(b1), n = Number(n1)
      const ab = MINUS.includes(sit)
      const g = ab ? b - x * n : x * n + b
      const soll = art === 'vor' ? g : n
      if (a.zahl?.wert !== soll) falsch.push(`${a.id}: Lösung ${a.zahl?.wert}, richtig wäre ${soll}`)
      if (g <= 0) falsch.push(`${a.id}: Ergebnis nicht positiv`)
    }
    expect(falsch).toEqual([])
  })

  it('Welches Angebot ist günstiger?', () => {
    const falsch: string[] = []
    const preis = (a: number, b: number, n: number) => a * n + b
    for (const a of von('angebot-vergleichen')) {
      let m = /^angebot-vergleichen-wahl-([a-z]+)-(\d+)-(\d+)-(\d+)-(\d+)-(\d+)$/.exec(a.id)
      if (m) {
        const [a1, b1, a2, b2, n] = m.slice(2).map(Number)
        const pA = preis(a1, b1, n), pB = preis(a2, b2, n)
        const richtig = a.antworten[a.richtig].text
        const soll = pA === pB ? 'gleich' : 'verschieden'
        const namen = /^([^:]+): .*?\. ([^:]+): /.exec(a.frage)
        if (!namen) falsch.push(`${a.id}: Namen in der Frage nicht lesbar`)
        if (namen && soll !== 'gleich') {
          const erwartet = pA < pB ? namen[1] : namen[2]
          if (richtig !== erwartet) falsch.push(`${a.id}: günstiger ist ${erwartet}, markiert ist ${richtig}`)
        }
        if (soll === 'gleich' && richtig !== 'Beide gleich teuer') falsch.push(`${a.id}: müsste «gleich» sein`)
        if (soll !== 'gleich' && richtig === 'Beide gleich teuer') falsch.push(`${a.id}: «gleich» ist falsch`)
        continue
      }
      m = /^angebot-vergleichen-unterschied-([a-z]+)-(\d+)-(\d+)-(\d+)-(\d+)-(\d+)$/.exec(a.id)
      if (m) {
        const [a1, b1, a2, b2, n] = m.slice(2).map(Number)
        const d = Math.abs(preis(a1, b1, n) - preis(a2, b2, n))
        if (a.zahl?.wert !== d) falsch.push(`${a.id}: Lösung ${a.zahl?.wert}, richtig wäre ${d}`)
        if (d === 0) falsch.push(`${a.id}: Unterschied ist 0`)
        continue
      }
      m = /^angebot-vergleichen-gleich-([a-z]+)-(\d+)-(\d+)-(\d+)-(\d+)$/.exec(a.id)
      if (m) {
        const [a1, b1, a2, b2] = m.slice(2).map(Number)
        const n = a.zahl?.wert ?? -1
        if (preis(a1, b1, n) !== preis(a2, b2, n)) falsch.push(`${a.id}: bei ${n} sind die Preise nicht gleich`)
        continue
      }
      falsch.push(`${a.id}: Kennung unlesbar`)
    }
    expect(falsch).toEqual([])
  })

  it('Welcher Term passt zur Situation?', () => {
    const falsch: string[] = []
    for (const a of von('situation-term')) {
      const m = /^situation-term-([a-z]+)-(\d+)-(\d+)$/.exec(a.id)
      if (!m) { falsch.push(`${a.id}: Kennung unlesbar`); continue }
      const x = Number(m[2]), b = Number(m[3])
      const soll = MINUS.includes(m[1]) ? `${b}−${x}n` : `${x}n+${b}`
      if (a.antworten[a.richtig].text !== soll) falsch.push(`${a.id}: richtig wäre ${soll}, markiert ist ${a.antworten[a.richtig].text}`)
    }
    expect(falsch).toEqual([])
  })

  it('Ab mittel tippt das Kind den Term ein, mit einem Tipp, der zur Situation passt', () => {
    for (const a of von('situation-term')) {
      expect(!!a.zahl?.term, a.id).toBe(a.schwierigkeit !== 1)
      if (a.zahl?.term) expect(a.zahl.term.tipp, a.id).toMatch(/vor dem n/)
    }
    for (const v of ['situation-term', 'situation-rechnen', 'situation-bedeutung', 'angebot-vergleichen']) for (const s of [1, 2, 3]) expect(von(v).filter((a) => a.schwierigkeit === s).length, `${v} ${s}`).toBeGreaterThanOrEqual(12)
  })

  it('Was bedeutet die Zahl im Term? (Änderung)', () => {
    const falsch: string[] = []
    for (const a of von('situation-bedeutung')) {
      const m = /^situation-bedeutung-aenderung-([a-z]+)-(\d+)-(\d+)$/.exec(a.id)
      if (!m) continue
      const x = Number(m[2]), b = Number(m[3])
      const soll = MINUS.includes(m[1]) ? `${b}−${x + 1}n` : `${x + 1}n+${b}`
      if (a.antworten[a.richtig].text !== soll) falsch.push(`${a.id}: richtig wäre ${soll}, markiert ist ${a.antworten[a.richtig].text}`)
    }
    expect(falsch).toEqual([])
  })
})
