import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { termeGleichAufgaben, termeGegenbeispielAufgaben, termeBehauptungAufgaben } from './vorlagenTerme4'
import { BASIS, formen, gleichPaar, lin, partner, stellenPaar } from './gleichwertig'
import { termWert } from './termWert'

/* Rechnet alle Aufgaben «Gleichwertige Terme» (Lernziel 4.1) aus den Termen neu nach. */
/* Diese Typen kommen beim Üben nicht mehr vor, sollen aber weiter stimmen */
const FRUEHER = [...termeGleichAufgaben('m6', 4), ...termeGegenbeispielAufgaben('m6', 4), ...termeBehauptungAufgaben('m6', 4)]
const von = (vorlage: string) => [...aufgabenPool, ...FRUEHER].filter((a) => a.vorlage === vorlage)
const N = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
const sauber = (t: string) => t.replace(/[.,;?]$/, '')
const paar = (frage: string): [string, string] | null => { const m = /(\S+) und (\S+)/.exec(frage); return m ? [sauber(m[1]), sauber(m[2])] : null }
const immer = (l: string, r: string) => N.every((n) => termWert(l, n) === termWert(r, n))
const gleichBei = (l: string, r: string, n: number) => termWert(l, n) === termWert(r, n)

describe('Gleichwertige Terme: Bausteine stimmen', () => {
  it('Alle Schreibweisen von an+b haben denselben Wert', () => {
    const falsch: string[] = []
    for (const [a, b] of BASIS) for (const s of [1, 2, 3] as const) for (const f of formen(a, b, s)) if (!immer(f, lin(a, b))) falsch.push(`${f} ist nicht ${lin(a, b)}`)
    for (const [a, b] of BASIS) for (const s of [1, 2, 3] as const) for (let i = 0; i < 6; i++) { const [x, y] = gleichPaar(a, b, s, i); if (x === y || !immer(x, y)) falsch.push(`gleichPaar ${x} / ${y}`) }
    expect(falsch).toEqual([])
  })
  it('Stellenpaare sind nur bei genau einem n gleich', () => {
    const falsch: string[] = []
    for (const [a, b] of BASIS) for (const t of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) for (const s of [1, 2, 3] as const) {
      const p = partner(a, b, t)
      const sp = stellenPaar(a, b, t, s, 1)
      if (!p || !sp) continue
      const g = N.filter((n) => n >= 1 && gleichBei(sp[0], sp[1], n))
      if (g.length !== 1 || g[0] !== t) falsch.push(`${sp[0]} und ${sp[1]}: gleich bei ${g.join(',')}, gewollt ${t}`)
    }
    expect(falsch).toEqual([])
  })
})

describe('Gleichwertige Terme: Anzahl und Schwierigkeit', () => {
  for (const v of ['terme-gleich', 'terme-gegenbeispiel', 'terme-behauptung', 'terme-gleiche-stelle']) {
    it(`${v}: mindestens 12 Aufgaben je Schwierigkeit, ab mittel ohne Bild, eindeutige Kennungen`, () => {
      const l = von(v)
      for (const s of [1, 2, 3]) expect(l.filter((a) => a.schwierigkeit === s).length, `${v} Schwierigkeit ${s}`).toBeGreaterThanOrEqual(12)
      expect(l.filter((a) => (a.schwierigkeit ?? 2) >= 2 && a.bild).map((a) => a.id)).toEqual([])
      expect(new Set(l.map((a) => a.id)).size).toBe(l.length)
    })
  }
  it('Es gibt Aufgaben mit Eingabe', () => {
    expect(von('terme-gleiche-stelle').filter((a) => a.zahl).length).toBeGreaterThanOrEqual(30)
  })
})

describe('Gleichwertige Terme: Aufgaben stimmen', () => {
  it('Stimmt das? Genau die markierte Antwort ist wahr', () => {
    const falsch: string[] = []
    for (const a of von('terme-gleich')) {
      const p = paar(a.frage)
      if (!p) { falsch.push(`${a.id}: Terme nicht lesbar`); continue }
      const [l, r] = p
      const wahr = (t: string): boolean => {
        if (t === 'Ja, die Terme sind immer gleich.') return immer(l, r)
        if (t === 'Nein, die Terme sind nicht immer gleich.') return !immer(l, r)
        let m = /^Nein, bei n = (\d+) sind sie verschieden\.$/.exec(t)
        if (m) return !gleichBei(l, r, Number(m[1]))
        if (t === 'Sie sind nur bei n = 1 gleich.') return gleichBei(l, r, 1) && N.slice(2).every((n) => !gleichBei(l, r, n))
        if (t === 'Das kann man nicht wissen.') return false
        throw new Error(`Antwort unbekannt: ${t}`)
      }
      a.antworten.forEach((x, i) => { if (wahr(x.text) !== (i === a.richtig)) falsch.push(`${a.id}: «${x.text}» ist ${wahr(x.text) ? 'wahr' : 'falsch'}, markiert: ${i === a.richtig}`) })
    }
    expect(falsch).toEqual([])
  })

  it('Bei welchem n? und Welche Behauptung stimmt nicht?', () => {
    const falsch: string[] = []
    for (const a of von('terme-gegenbeispiel')) {
      if (a.frage.includes('Nur bei einem n')) {
        const [l, r] = paar(a.frage)!
        a.antworten.forEach((x, i) => { if (gleichBei(l, r, Number(x.text)) !== (i === a.richtig)) falsch.push(`${a.id}: n = ${x.text}`) })
      } else {
        const p = Number(/n = (\d+) ein/.exec(a.frage)![1])
        a.antworten.forEach((x, i) => {
          const [l, r] = paar(x.text)!
          if (gleichBei(l, r, p) === (i === a.richtig)) falsch.push(`${a.id}: ${x.text} bei n = ${p}`)
        })
      }
    }
    expect(falsch).toEqual([])
  })

  it('Was darf man sagen?', () => {
    const falsch: string[] = []
    for (const a of von('terme-behauptung')) {
      const [l, r] = paar(a.frage)!
      const richtig = a.antworten[a.richtig].text
      if (a.id.includes('-1-ja-')) {
        for (const x of /mit n = (\d+) und n = (\d+)/.exec(a.frage)!.slice(1).map(Number)) if (!gleichBei(l, r, x)) falsch.push(`${a.id}: bei ${x} nicht gleich`)
        if (!immer(l, r) || !richtig.startsWith('Es stimmt für diese Zahlen')) falsch.push(`${a.id}: falsche Antwort markiert`)
      } else if (a.id.includes('-1-nein-')) {
        const m = /Bei n = (\d+) sind sie gleich, bei n = (\d+) nicht/.exec(a.frage)!
        if (!gleichBei(l, r, Number(m[1])) || gleichBei(l, r, Number(m[2]))) falsch.push(`${a.id}: Zahlen stimmen nicht`)
        if (!richtig.startsWith('Es stimmt nicht immer')) falsch.push(`${a.id}: falsche Antwort markiert`)
      } else if (a.id.includes('-terme-behauptung-2-') || a.id.startsWith('terme-behauptung-2-')) {
        const m = /Bei n = (\d+) ergeben \S+ und \S+ beide (\d+)\./.exec(a.frage)!
        if (termWert(l, Number(m[1])) !== Number(m[2]) || termWert(r, Number(m[1])) !== Number(m[2])) falsch.push(`${a.id}: Wert stimmt nicht`)
        if (!richtig.startsWith('Nein. Ein Beispiel')) falsch.push(`${a.id}: falsche Antwort markiert`)
      } else {
        for (const z of a.frage.matchAll(/n = (\d+): (\d+) und (\d+)/g)) if (termWert(l, Number(z[1])) !== Number(z[2]) || termWert(r, Number(z[1])) !== Number(z[3])) falsch.push(`${a.id}: Zeile n = ${z[1]} falsch gerechnet`)
        if (a.id.includes('-3-ja-')) {
          if (!immer(l, r) || !richtig.startsWith('Für diese Zahlen stimmt es')) falsch.push(`${a.id}: falsche Antwort markiert`)
        } else {
          if (immer(l, r) || richtig !== 'Die Terme sind nicht immer gleich.') falsch.push(`${a.id}: falsche Antwort markiert`)
          for (const x of a.antworten) { const m = /bei n = (\d+) gleich sind/.exec(x.text); if (m && !gleichBei(l, r, Number(m[1]))) falsch.push(`${a.id}: bei ${m[1]} nicht gleich`) }
        }
      }
    }
    expect(falsch).toEqual([])
  })

  it('Eingabe: Für welches n? Unterschied? Wert?', () => {
    const falsch: string[] = []
    for (const a of von('terme-gleiche-stelle')) {
      const [l, r] = paar(a.frage)!
      const w = a.zahl!.wert
      if (a.frage.startsWith('Für welches n')) { if (!gleichBei(l, r, w) || N.filter((n) => n >= 1 && gleichBei(l, r, n)).length !== 1) falsch.push(`${a.id}: bei ${w}`) }
      else if (a.frage.startsWith('Wie gross ist der Unterschied')) { const m = Number(/bei n = (\d+)\?/.exec(a.frage)![1]); if (Math.abs(termWert(l, m) - termWert(r, m)) !== w) falsch.push(`${a.id}: Unterschied`) }
      else { const g = N.filter((n) => n >= 1 && gleichBei(l, r, n)); if (g.length !== 1 || termWert(l, g[0]) !== w) falsch.push(`${a.id}: Wert`) }
    }
    expect(falsch).toEqual([])
  })
})
