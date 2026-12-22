import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { zusammenWelcheAufgaben, zusammenFassenAufgaben, zusammenFehlerAufgaben } from './vorlagenTerme4'
import { koef, lin } from './gleichwertig'
import { termWert } from './termWert'

/* Rechnet alle Aufgaben «Gleichartige Bausteine zusammenfassen» (Lernziel 4.2) neu nach. */
/* Diese Typen kommen beim Üben nicht mehr vor, sollen aber weiter stimmen */
const FRUEHER = [...zusammenWelcheAufgaben('m6', 4), ...zusammenFassenAufgaben('m6', 4), ...zusammenFehlerAufgaben('m6', 4)]
const von = (vorlage: string) => [...aufgabenPool, ...FRUEHER].filter((a) => a.vorlage === vorlage)
const gleich = (a: string, b: string) => [0, 1, 2, 3, 5, 8].every((n) => termWert(a, n) === termWert(b, n))
const koeff = (t: string) => ({ a: termWert(t, 1) - termWert(t, 0), b: termWert(t, 0) })

describe('Zusammenfassen: Anzahl und Schwierigkeit', () => {
  for (const v of ['zusammen-welche', 'zusammen-fassen', 'zusammen-eingabe', 'zusammen-fehler']) {
    it(`${v}: mindestens 12 Aufgaben je Schwierigkeit, ab mittel ohne Bild, eindeutige Kennungen`, () => {
      const l = von(v)
      for (const s of [1, 2, 3]) expect(l.filter((a) => a.schwierigkeit === s).length, `${v} Schwierigkeit ${s}`).toBeGreaterThanOrEqual(12)
      expect(l.filter((a) => (a.schwierigkeit ?? 2) >= 2 && a.bild).map((a) => a.id)).toEqual([])
      expect(new Set(l.map((a) => a.id)).size).toBe(l.length)
    })
  }
  it('Eingabe: Der Term wird getippt, schwer hat Eingabe', () => {
    const e = von('zusammen-eingabe')
    expect(e.filter((a) => a.zahl?.term && a.schwierigkeit === 3).length).toBeGreaterThanOrEqual(12)
  })
})

describe('Zusammenfassen: Aufgaben stimmen', () => {
  it('Fasse zusammen (Auswahl und Eingabe)', () => {
    const falsch: string[] = []
    for (const a of [...von('zusammen-fassen'), ...von('zusammen-eingabe').filter((x) => x.zahl?.term)]) {
      const t = /Fasse zusammen: (\S+)$/.exec(a.frage)
      if (!t) { falsch.push(`${a.id}: Term nicht lesbar`); continue }
      if (a.zahl?.term) {
        if (!gleich(t[1], a.zahl.term.richtig)) falsch.push(`${a.id}: ${a.zahl.term.richtig} ist nicht ${t[1]}`)
        for (const f of a.zahl.term.fehler) if (gleich(t[1], f.term)) falsch.push(`${a.id}: Fehlerterm ${f.term} ist richtig`)
        continue
      }
      a.antworten.forEach((x, i) => {
        const g = gleich(t[1], x.text)
        if (g !== (i === a.richtig)) falsch.push(`${a.id}: ${x.text} ${g ? 'ist richtig' : 'ist falsch'}, markiert ${i === a.richtig}`)
      })
    }
    expect(falsch).toEqual([])
  })

  it('Welche Bausteine gehören zusammen?', () => {
    const falsch: string[] = []
    for (const a of von('zusammen-welche')) {
      const richtig = a.antworten[a.richtig].text
      if (a.id.startsWith('zusammen-welche-3')) {
        const t = /bei (\S+) übrig/.exec(a.frage)![1]
        const { a: k, b } = koeff(t)
        const soll = b > 0 ? `${k} n und die Zahl ${b}` : `${k} n`
        if (richtig !== soll) falsch.push(`${a.id}: ${richtig}, richtig wäre ${soll}`)
        continue
      }
      const t = /in (\S+) kann/.exec(a.frage)![1]
      const teile = t.split('+')
      const ns = teile.filter((x) => x.endsWith('n'))
      const soll = a.id.startsWith('zusammen-welche-1') ? `${ns[0]} und ${ns[1]}` : ns.length === 1 ? ns[0] : `${ns.slice(0, -1).join(', ')} und ${ns[ns.length - 1]}`
      if (richtig !== soll) falsch.push(`${a.id}: ${richtig}, richtig wäre ${soll}`)
    }
    expect(falsch).toEqual([])
  })

  it('Zahl vor dem n und Wert bei n', () => {
    const falsch: string[] = []
    for (const a of von('zusammen-eingabe').filter((x) => !x.zahl?.term)) {
      const t = /Fasse (\S+) zusammen/.exec(a.frage)![1]
      const { a: k, b } = koeff(t)
      const n = /bei n = (\d+)/.exec(a.frage)
      const soll = n ? k * Number(n[1]) + b : k
      if (a.zahl?.wert !== soll) falsch.push(`${a.id}: Lösung ${a.zahl?.wert}, richtig wäre ${soll}`)
    }
    expect(falsch).toEqual([])
  })

  it('Was ist passiert?', () => {
    const falsch: string[] = []
    for (const a of von('zusammen-fehler')) {
      const m = /fasst (\S+) zu (\S+) zusammen/.exec(a.frage)
      if (!m) { falsch.push(`${a.id}: nicht lesbar`); continue }
      const { a: k, b } = koeff(m[1])
      const richtig = a.antworten[a.richtig].text
      const ok = m[2] === lin(k, b)
      if (ok !== (richtig === 'Es wurde richtig zusammengefasst.')) falsch.push(`${a.id}: ${m[2]} ${ok ? 'ist' : 'ist nicht'} richtig, markiert: ${richtig}`)
      if (richtig.startsWith('Die Zahl ohne n wurde zu den n') && m[2] !== `${k + b}n`) falsch.push(`${a.id}: «alles» passt nicht zu ${m[2]}`)
      if (richtig.startsWith('Die Zahl ohne n wurde weggelassen') && m[2] !== lin(k, 0)) falsch.push(`${a.id}: «vergessen» passt nicht zu ${m[2]}`)
      if (richtig.startsWith('Sie hat die Zahl vor dem n und die einzelne') && m[2] !== `${koef(b)}n+${k}`) falsch.push(`${a.id}: «vertauscht» passt nicht zu ${m[2]}`)
    }
    expect(falsch).toEqual([])
  })
})
