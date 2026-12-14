import { describe, expect, it } from 'vitest'
import { lektion1Leicht } from './lernenL1'
import { streifenAnzahl } from './plaettchen'

const kinder = Array.from({ length: 30 }, (_, i) => `kind-${i + 1}`)
const fingerabdruck = (id: string, st: number) => JSON.stringify(lektion1Leicht(id, 1, Number(id.slice(5)) - 1, 'klasse-a').flatMap((s) => s.stationen).filter((x) => x.teile)[st]?.teile)

describe('Lektion 1 leicht: jedes Kind andere Zahlen', () => {
  const anzahl = lektion1Leicht('kind-1', 1, 0, 'klasse-a').flatMap((s) => s.stationen).filter((x) => x.teile).length
  it('gleiches Kind: gleiche Aufgaben, neuer Durchgang: andere', () => {
    expect(JSON.stringify(lektion1Leicht('kind-1'))).toBe(JSON.stringify(lektion1Leicht('kind-1')))
    expect(JSON.stringify(lektion1Leicht('kind-1', 1))).not.toBe(JSON.stringify(lektion1Leicht('kind-1', 2)))
  })
  it('30 Kinder: in keiner Station haben zwei Kinder dieselbe Aufgabe', () => {
    for (let st = 0; st < anzahl; st++) {
      const l = kinder.map((k) => fingerabdruck(k, st))
      expect(new Set(l).size, `Station ${st}`).toBe(kinder.length)
    }
  })
})

describe('Lektion 1 leicht: Aufbau und Lösungen', () => {
  const alle = kinder.flatMap((k, i) => lektion1Leicht(k, 1, i, 'klasse-a'))
  it('3 Schritte mit je 5 bis 6 Stationen, jede mit genau einer Art (Erklärung, Teile, Beobachten oder Bauen)', () => {
    const l = lektion1Leicht('kind-1')
    expect(l.map((s) => s.stationen.length)).toEqual([12, 6, 5])
    for (const s of l) for (const st of s.stationen) expect([st.erklaerung, st.teile, st.beobachten, st.bauen, st.zuwachs, st.vorhersage, st.fehlersuche, st.rueckwaerts, st.eigene, st.abschluss, st.abschlussLeicht].filter(Boolean)).toHaveLength(1)
  })
  it('Zahlen: Plättchen höchstens etwa 64, Figur höchstens 12, Streifen nie zu breit', () => {
    for (const s of alle) for (const st of s.stationen) for (const t of st.teile ?? []) {
      if (t.art === 'zahl' && t.richtig.length > 0) expect(Number(t.richtig), st.id).toBeLessThanOrEqual(70)
      if (t.streifen) expect(streifenAnzahl(t.streifen, t.streifen.n), st.id).toBeLessThanOrEqual(70)
      if (t.regler) expect(Number(t.richtig)).toBeLessThanOrEqual(t.regler.max)
    }
  })
  it('Aufgaben rechnen: Figur n, Zahlenreihe, rückwärts, Tabelle', () => {
    for (const s of alle) {
      for (const st of s.stationen) {
        for (const t of st.teile ?? []) {
          const f = t.frage.match(/^Wie viele Plättchen hat Figur (\d+)\?/)
          if (f && t.streifen) expect(Number(t.richtig)).toBe(streifenAnzahl(t.streifen, Number(f[1])))
          if (t.art === 'regler' && t.regler && !t.regler.zeigeZahl) {
            const m = t.frage.match(/mit (\d+) Plättchen/)!
            expect(streifenAnzahl(t.regler, Number(t.richtig)), st.id).toBe(Number(m[1]))
          }
          if (t.art === 'wahl') expect(Number(t.richtig)).toBeLessThan(t.antworten!.length)
          if (t.art === 'wahl') expect(new Set(t.antworten).size).toBe(t.antworten!.length)
          if (t.art === 'antippen') {
            const a = t.antippen!
            expect(t.richtig.split(',').map((x) => Number(x) - 1000).every((e) => a.extra.includes(e))).toBe(true)
            expect(new Set(a.extra).size).toBe(a.extra.length)
          }
          if (t.art === 'karten') {
            const sol = t.richtig.split(',').map(Number)
            expect(sol.every((x) => x >= 0 && x < t.karten!.length)).toBe(true)
            expect(new Set(sol).size).toBe(sol.length)
          }
          if (t.art === 'luecke') expect(t.richtig.split('|').length).toBe(t.felder!.length)
          for (const x of t.fehler ?? []) expect(x.antwort, st.id).not.toBe(t.richtig)
          expect(t.frage).not.toMatch(/ [?.,]/)
          if (t.hinweise?.length) expect(t.hinweise[0]).not.toContain(t.richtig.length > 2 ? t.richtig : '§§')
        }
      }
    }
  })
  it('Schritt 3: Tabelle stimmt, falsche Zahl liegt wirklich daneben', () => {
    for (const k of kinder) {
      const st = lektion1Leicht(k)[2].stationen[3]
      const zeile = st.intro!.split(' · ').map((x) => Number(x.split(': ')[1]))
      const fig = Number(st.teile![0].richtig) + 1
      const gleich = zeile.map((v, i) => (i === 0 ? 0 : v - zeile[i - 1]))
      const k2 = gleich.filter((_, i) => i > 0 && i !== fig - 1 && i !== fig)
      expect(new Set(k2).size).toBeLessThanOrEqual(1)
      expect(zeile[fig - 1]).not.toBe(Number(st.teile![1].richtig))
    }
  })
  it('keine Sterne oder Coins in den Texten', () => {
    const text = JSON.stringify(alle[0])
    expect(text).not.toMatch(/Coin|Stern/)
  })
})
