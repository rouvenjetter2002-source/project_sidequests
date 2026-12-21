import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { grundStufe1Auswahl } from './grundStufe1Auswahl'
import { api, quizAufgabenVon, tafelAuswahl } from './index'
import { GRUND1_VORLAGEN, gitterLoesungen, grundStufe1, PUNKTEFELD, pruefeSpiel, spielBereit, spielLoesung, spielStart, zeichenErgebnis } from './grundStufe1'
import type { Aufgabe, GrundSpiel1, GrundSpiel1 as GrundSpiel } from './types'

const alle = GRUND1_VORLAGEN.flatMap(grundStufe1)
const von = <A extends GrundSpiel['art']>(art: A) => alle.filter((a) => a.spiel?.art === art) as (Aufgabe & { spiel: Extract<GrundSpiel, { art: A }> })[]
/** Alle Auswahlen als 0/1-Listen */
const bits = (n: number) => Array.from({ length: 2 ** n }, (_, k) => Array.from({ length: n }, (_, i) => (k >> i) & 1))

describe('Grundoperationen Stufe 1 ', () => {
  it('480 verschiedene Aufgaben: 40 pro Vorlage und Schwierigkeit', () => {
    for (const v of GRUND1_VORLAGEN) for (const s of [1, 2, 3]) expect(grundStufe1(v).filter((a) => a.schwierigkeit === s), `${v} ${s}`).toHaveLength(40)
    expect(new Set(alle.map((a) => JSON.stringify(a.spiel))).size).toBe(480)
  })

  it('ersetzen die alten Aufgaben von Level 1 ganz, und das Thema bleibt m1', () => {
    const level1 = aufgabenPool.filter((a) => a.themaId === 'm1' && a.stufe === 1)
    expect(new Set(level1.map((a) => a.vorlage))).toEqual(new Set(GRUND1_VORLAGEN))
    expect(level1).toHaveLength(480)
    expect(level1.some((a) => a.ohneLevel)).toBe(false)
  })

  it('jede Runde in Level 1 mischt alle vier Typen, von leicht bis schwer, und kann einen Stern geben', async () => {
    for (let i = 0; i < 40; i++) {
      const r = (await api.startRunde('1', 'mathe', 'm1', undefined, 1))!
      expect(r.aufgaben).toHaveLength(10)
      expect(new Set(r.aufgaben.map((a) => a.id)).size).toBe(10)
      expect(new Set(r.aufgaben.map((a) => a.vorlage))).toEqual(new Set(GRUND1_VORLAGEN))
      expect(r.aufgaben.every((a) => a.stufe === 1)).toBe(true)
      const grade = r.aufgaben.map((a) => a.schwierigkeit!)
      expect(grade).toEqual([...grade].sort())
      expect(r.nurUebung).toBe(false)
    }
  })

  it('kommt auch im Duell vor, für beide Kinder gleich', async () => {
    const [x, y] = await Promise.all(['1', '2'].map((k) => api.startDuellRunde(k, 'mathe', 'm1', 1, 8, 77)))
    expect(x!.aufgaben.map((a) => a.id)).toEqual(y!.aufgaben.map((a) => a.id))
    expect(new Set(x!.aufgaben.map((a) => a.vorlage)).size).toBe(4)
  })

  it('Live-Quiz und Wandtafel: vier verschiedene Antworten, genau eine ist richtig', () => {
    const fragen = grundStufe1Auswahl()
    expect(fragen).toHaveLength(480)
    const spiele = new Map(alle.map((a) => [`${a.id}-wahl`, (a.spiel as GrundSpiel1)]))
    const rechne = (t: string) => t.split(' ').reduce(([sum, op], x) => (/\d/.test(x) ? [op === '−' ? sum - +x : sum + +x, op] : [sum, x]) as [number, string], [0, '+'] as [number, string])[0]
    for (const a of fragen) {
      const s = spiele.get(a.id)!
      const t = a.antworten.map((x) => x.text)
      expect(t, a.id).toHaveLength(4)
      expect(new Set(t).size, a.id).toBe(4)
      expect(a.spiel).toBeUndefined()
      const paare = t.map((x) => x.match(/\d+/g)!.map(Number))
      let passt: boolean[]
      if (s.art === 'ziel' || s.art === 'zeichen') passt = t.map((x) => rechne(x) === s.ziel)
      else if (s.art === 'rechteck') {
        passt = paare.map(([r, p]) => s.form === 'reihen' ? r === s.reihen * s.punkte : s.form === 'anzahl' ? r * s.reihen === s.gesamt : r * p === s.gesamt && (s.form === 'zwei' || p - r === s.mehr))
      } else {
        const felder = [...a.bild!.svg!.matchAll(/<rect[^>]*>(?:<text[^>]*>([^<]*)<)?/g)].map((m) => m[1] ?? '')
        expect(felder.filter((x) => x === '?'), a.id).toHaveLength(1)
        /* Alles Sichtbare stimmt, und das Gesuchte ist die richtige Zahl */
        felder.forEach((x, i) => { if (x && x !== '?') expect(Number(x), a.id).toBe(s.werte[i]) })
        const ziel = felder.indexOf('?')
        expect(s.gegeben[ziel], a.id).toBe(false)
        passt = t.map((x) => Number(x) === s.werte[ziel])
      }
      expect(passt, `${a.id} ${a.frage} ${t.join(' | ')}`).toEqual([true, false, false, false])
    }
    expect(quizAufgabenVon('m1', 1)).toHaveLength(480)
    expect(tafelAuswahl().filter((a) => a.themaId === 'm1' && a.stufe === 1)).toHaveLength(480)
  })

  it('die Lösung wird angenommen, die leere Aufgabe ist noch nicht bereit', () => {
    for (const a of alle) {
      const s = (a.spiel as GrundSpiel1)
      /* «21. 7 ist …» liest ein Kind als 21.7 */
      expect(a.antworten[0].feedback, a.id).not.toMatch(/\d\. \d/)
      expect(spielBereit(s, spielStart(s)), a.id).toBe(false)
      expect(spielBereit(s, spielLoesung(s)), a.id).toBe(true)
      expect(pruefeSpiel(s, spielLoesung(s)).richtig, a.id).toBe(true)
    }
  })

  it('Zahlenmauer: jeder Stein ist die Summe der zwei darunter, genau eine Lösung, höchstens 100', () => {
    for (const a of von('mauer')) {
      const { werte: w, gegeben: g } = a.spiel
      expect([w[1] + w[2], w[3] + w[4], w[4] + w[5]], a.id).toEqual([w[0], w[1], w[2]])
      expect(Math.max(...w)).toBeLessThanOrEqual(100)
      let n = 0
      for (let x = 1; x < 100; x++) for (let y = 1; y < 100 - x; y++) {
        if ((g[3] && x !== w[3]) || (g[4] && y !== w[4])) continue
        for (let z = g[5] ? w[5] : 1; z <= (g[5] ? w[5] : 100); z++) {
          const m = [x + 2 * y + z, x + y, y + z, x, y, z]
          if (m.every((v, i) => !g[i] || v === w[i])) n++
        }
      }
      expect(n, a.id).toBe(1)
    }
  })

  it('Karten und Zeichen: genau eine Lösung', () => {
    for (const a of von('ziel')) {
      const s = a.spiel
      expect(bits(s.karten.length).filter((b) => b.filter(Boolean).length === s.anzahl && s.karten.reduce((t, k, i) => t + k * b[i], 0) === s.ziel), a.id).toHaveLength(1)
    }
    for (const a of von('zeichen')) expect(bits(3).filter((b) => zeichenErgebnis(a.spiel.zahlen, b.map((x) => (x ? '+' : '−'))) === a.spiel.ziel), a.id).toHaveLength(1)
  })

  it('Rechtecke passen ins Feld und sind lösbar', () => {
    for (const a of von('rechteck')) {
      const s = a.spiel
      expect(s.form === 'reihen' ? s.reihen * s.punkte : s.gesamt, a.id).toBeLessThanOrEqual(100)
      const paare = Array.from({ length: PUNKTEFELD ** 2 }, (_, i) => [Math.floor(i / PUNKTEFELD) + 1, (i % PUNKTEFELD) + 1])
      const gut = paare.filter(([r, p]) => (s.form === 'reihen' ? r === s.reihen && p === s.punkte : r * p === s.gesamt && (s.form === 'anzahl' ? r === s.reihen : s.form === 'mehr' ? p - r === s.mehr : r >= 2 && r <= p)))
      if (s.form === 'zwei') expect(gut.length, a.id).toBeGreaterThanOrEqual(2)
      else expect(gut, a.id).toHaveLength(1)
    }
  })

  it('Mal-Gitter: alles stimmt, bei schwer gibt es genau einen Rand', () => {
    for (const a of von('gitter')) {
      const w = a.spiel.werte
      expect([w[2] * w[0], w[2] * w[1], w[3] * w[0], w[3] * w[1]], a.id).toEqual(w.slice(4))
      if (a.schwierigkeit === 3) expect(gitterLoesungen(w.slice(4)), a.id).toBe(1)
    }
  })

  it('jede falsche Eingabe bekommt einen Tipp, der keine gesuchte Zahl nennt', () => {
    const schlecht: string[] = []
    for (const a of alle) {
      const s = (a.spiel as GrundSpiel1)
      const l = spielLoesung(s)
      if (s.art === 'mauer' || s.art === 'gitter') {
        s.gegeben.forEach((g, i) => {
          if (g) return
          for (let v = 0; v <= 120; v++) {
            if (v === s.werte[i]) continue
            const p = pruefeSpiel(s, l.map((t, k) => (k === i ? String(v) : t)))
            if (p.richtig || !p.rueck || new RegExp(`(^|\\D)${s.werte[i]}(\\D|$)`).test(p.rueck)) schlecht.push(`${a.id} ${v}: ${p.rueck}`)
          }
        })
      } else if (s.art === 'rechteck') {
        for (let r = 1; r <= 12; r++) for (let q = 1; q <= 12; q++) {
          const p = pruefeSpiel(s, l.map((t, k) => (k === 0 ? String(r) : k === 1 ? String(q) : t)))
          if (!p.richtig && !p.rueck) schlecht.push(`${a.id} ${r}/${q}`)
        }
      }
    }
    expect(schlecht.slice(0, 10), `${schlecht.length}`).toEqual([])
  })

  it('typische Fehler bekommen ihren eigenen Tipp', () => {
    const mauer: GrundSpiel = { art: 'mauer', werte: [80, 37, 43, 17, 20, 23], gegeben: [true, false, false, true, false, true] }
    expect(pruefeSpiel(mauer, ['80', '57', '63', '17', '40', '23']).rueck).toContain('zählt also zweimal')
    const feld: GrundSpiel = { art: 'rechteck', form: 'reihen', reihen: 4, punkte: 6 }
    expect(pruefeSpiel(feld, ['4', '6', '10']).rueck).toContain('4 und 6 zusammengezählt')
    expect(pruefeSpiel(feld, ['6', '4', '24']).rueck).toContain('Reihen gehen von links')
    const zwei: GrundSpiel = { art: 'rechteck', form: 'zwei', gesamt: 36 }
    expect(pruefeSpiel(zwei, ['4', '9', '9', '4']).rueck).toContain('nur gedreht')
    expect(pruefeSpiel(zwei, ['4', '9', '6', '6']).richtig).toBe(true)
  })
})
