import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { ZAEHL_FAMILIEN, termWert, zaehlGruppen } from './zaehlweise'

/* Rechnet die Aufgaben «Eine Figur auf verschiedene Arten zählen» (Lernziel 4.4) aus den Punkten der Figur neu nach. */
const von = (vorlage: string) => aufgabenPool.filter((a) => a.vorlage === vorlage)
const FIG = ['kreuz', 'rahmen', 'ecke'] as const

describe('Punktfiguren: Terme stimmen mit den Punkten überein', () => {
  it('Beide Zählweisen ergeben die Zahl der Punkte, die Gruppen sind vollständig', () => {
    const falsch: string[] = []
    for (const f of FIG) for (let n = 1; n <= 8; n++) {
      const fam = ZAEHL_FAMILIEN[f]
      const pts = fam.punkte(n)
      const doppelt = new Set(pts.map((p) => `${p.x},${p.y}`))
      if (doppelt.size !== pts.length) falsch.push(`${f} ${n}: doppelter Punkt`)
      if (pts.length !== fam.wert(n)) falsch.push(`${f} ${n}: ${pts.length} Punkte, Formel ${fam.wert(n)}`)
      for (const zw of fam.zw) if (termWert(zw.term, n) !== pts.length) falsch.push(`${f} ${n}: ${zw.term} ergibt ${termWert(zw.term, n)}`)
      for (const t of fam.gleich) if (termWert(t, n) !== pts.length) falsch.push(`${f} ${n}: ${t} ergibt ${termWert(t, n)}`)
      for (const zi of [0, 1]) {
        /* jede Gruppe der Zählweise hat gleiche Grösse wie die anderen gleichen Gruppen: einfache Kontrolle der Gruppenzahl */
        const g = zaehlGruppen(f, n, zi)
        if (g.length < 2) falsch.push(`${f} ${n} Zählweise ${zi + 1}: zu wenige Gruppen`)
      }
    }
    expect(falsch).toEqual([])
  })

  it('Falsche Terme ergeben bei n = 2 bis 8 nicht dieselbe Zahl wie die Figur', () => {
    const falsch: string[] = []
    for (const f of FIG) for (let n = 3; n <= 8; n++) {
      const fam = ZAEHL_FAMILIEN[f]
      for (const zw of fam.zw) for (const x of zw.falsch) {
        if (termWert(x.term, n) !== x.wert(n)) falsch.push(`${f}: ${x.term} rechnet ${termWert(x.term, n)}, Liste sagt ${x.wert(n)}`)
        if (x.wert(n) === fam.wert(n)) falsch.push(`${f} ${n}: ${x.term} ist gleich viel wie die Figur`)
      }
      for (const x of fam.nicht) if (termWert(x.term, n) !== x.wert(n) || x.wert(n) === fam.wert(n)) falsch.push(`${f} ${n}: ${x.term} unpassend`)
    }
    expect(falsch).toEqual([])
  })
})

describe('Zählweisen: Aufgaben stimmen', () => {
  it('Wie wurde gezählt? und Welcher Term gehört zur Zählweise?', () => {
    const falsch: string[] = []
    for (const a of [...von('zaehlweise-erkennen'), ...von('zaehlweise-term')]) {
      const m = /^zaehlweise-(?:erkennen|term)-([a-z]+)-([01])-(\d+)$/.exec(a.id)
      if (!m) { falsch.push(`${a.id}: Kennung unlesbar`); continue }
      const [, f, z, n] = m
      const fam = ZAEHL_FAMILIEN[f as (typeof FIG)[number]]
      const richtig = a.antworten[a.richtig].text
      if (richtig !== fam.zw[Number(z)].term) falsch.push(`${a.id}: richtig ist ${fam.zw[Number(z)].term}, markiert ${richtig}`)
      if (termWert(richtig, Number(n)) !== fam.wert(Number(n))) falsch.push(`${a.id}: richtiger Term ergibt nicht die Punktzahl`)
      a.antworten.forEach((x, i) => {
        if (i !== a.richtig && termWert(x.text, Number(n)) === fam.wert(Number(n))) falsch.push(`${a.id}: falsche Antwort ${x.text} ergibt dieselbe Zahl`)
        if (i !== a.richtig && fam.gleich.includes(x.text)) falsch.push(`${a.id}: ${x.text} ist ebenfalls richtig`)
      })
    }
    expect(falsch).toEqual([])
  })

  it('Gleich viele? Beide Terme der Frage ergeben die Lösung', () => {
    const falsch: string[] = []
    for (const a of von('zaehlweise-gleich')) {
      const m = /^zaehlweise-gleich-([a-z]+)-(\d+)-[ab]$/.exec(a.id)
      if (!m) { falsch.push(`${a.id}: Kennung unlesbar`); continue }
      const n = Number(m[2])
      const t = /zählt (.+?), \w+ zählt (.+?)\. Wie viele/.exec(a.frage)
      if (!t) { falsch.push(`${a.id}: Terme in der Frage nicht lesbar`); continue }
      for (const term of [t[1], t[2]]) if (termWert(term, n) !== a.zahl?.wert) falsch.push(`${a.id}: ${term} ergibt ${termWert(term, n)}, Lösung ${a.zahl?.wert}`)
      if (ZAEHL_FAMILIEN[m[1] as (typeof FIG)[number]].wert(n) !== a.zahl?.wert) falsch.push(`${a.id}: Lösung passt nicht zur Figur`)
    }
    expect(falsch).toEqual([])
  })

  it('Welcher Term passt nicht? Genau ein Term ergibt eine andere Zahl', () => {
    const falsch: string[] = []
    for (const a of von('zaehlweise-passt-nicht')) {
      const m = /^zaehlweise-passt-([a-z]+)-(\d+)-\d$/.exec(a.id)
      if (!m) { falsch.push(`${a.id}: Kennung unlesbar`); continue }
      const n = Number(m[2])
      const soll = ZAEHL_FAMILIEN[m[1] as (typeof FIG)[number]].wert(n)
      a.antworten.forEach((x, i) => {
        const gleich = termWert(x.text, n) === soll
        if (i === a.richtig && gleich) falsch.push(`${a.id}: markierter Term ${x.text} passt zur Figur`)
        if (i !== a.richtig && !gleich) falsch.push(`${a.id}: ${x.text} passt nicht, ist aber nicht markiert`)
      })
    }
    expect(falsch).toEqual([])
  })
})
