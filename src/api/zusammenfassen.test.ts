import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { termWert } from './zaehlweise'

/* Rechnet die Aufgaben «Gleichartige Bausteine zusammenfassen» (Lernziel 4.2) neu nach. */
const von = (vorlage: string) => aufgabenPool.filter((a) => a.vorlage === vorlage)
const gleich = (a: string, b: string) => [0, 1, 2, 3, 5, 8].every((n) => termWert(a, n) === termWert(b, n))

describe('Zusammenfassen: Aufgaben stimmen', () => {
  it('Fasse zusammen: genau die markierte Antwort ist gleichwertig', () => {
    const falsch: string[] = []
    for (const a of [...von('zusammen-fassen'), ...von('zusammen-minus')]) {
      const t = /Fasse zusammen: (.+)$/.exec(a.frage)
      if (!t) { falsch.push(`${a.id}: Term nicht lesbar`); continue }
      a.antworten.forEach((x, i) => {
        const g = gleich(t[1], x.text)
        if (i === a.richtig && !g) falsch.push(`${a.id}: markierte Antwort ${x.text} ist nicht gleich ${t[1]}`)
        if (i !== a.richtig && g) falsch.push(`${a.id}: ${x.text} ist ebenfalls richtig`)
      })
    }
    expect(falsch).toEqual([])
  })

  it('Welche Bausteine gehören zusammen?', () => {
    const falsch: string[] = []
    for (const a of von('zusammen-welche')) {
      const t = /in (\S+) kann/.exec(a.frage)
      const r = /^(\d+)n und (\d+)n$/.exec(a.antworten[a.richtig].text)
      if (!t || !r) { falsch.push(`${a.id}: nicht lesbar`); continue }
      const teile = t[1].split('+')
      if (!teile.includes(`${r[1]}n`) || !teile.includes(`${r[2]}n`)) falsch.push(`${a.id}: ${a.antworten[a.richtig].text} steht nicht im Term`)
    }
    expect(falsch).toEqual([])
  })

  it('Welche Zahl steht dann da?', () => {
    const falsch: string[] = []
    for (const a of von('zusammen-zahl')) {
      const t = /Fasse (\S+) zusammen/.exec(a.frage)
      if (!t) { falsch.push(`${a.id}: Term nicht lesbar`); continue }
      const vorn = termWert(t[1], 1) - termWert(t[1], 0)
      const allein = termWert(t[1], 0)
      const soll = a.frage.includes('vor dem n') ? vorn : allein
      if (a.zahl?.wert !== soll) falsch.push(`${a.id}: Lösung ${a.zahl?.wert}, richtig wäre ${soll}`)
    }
    expect(falsch).toEqual([])
  })
})
