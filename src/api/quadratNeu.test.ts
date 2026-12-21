import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { termWert } from './termWert'
import { termStimmt } from './termEingabe'
import { lernzielVon } from './lernziele'
import { ersteFigurQuadratVorne } from './vorlagenQuadrat6'

/* Rechnet die neuen Aufgaben (Lernziele «Linear und quadratisch unterscheiden» und «Quadrate mit Zusatzreihen») aus den Zahlen im Text neu nach. */
const von = (vorlage: string, s?: number) => aufgabenPool.filter((a) => a.vorlage === vorlage && (s === undefined || a.schwierigkeit === s))
const richtigText = (a: (typeof aufgabenPool)[number]) => (a.zahl?.term ? a.zahl.term.richtig : a.antworten[a.richtig].text)
const zahlen = (t: string) => (t.match(/\d+/g) ?? []).map(Number)

describe('Neue Quadrat-Vorlagen: Aufbau', () => {
  for (const v of ['quadrat-vergleich', 'quadrat-zusatz']) {
    it(`${v}: mindestens 12 Aufgaben je Schwierigkeit, Bilder nur bei leicht, Eingabe vorhanden, 4 Antworten bei Auswahl`, () => {
      const l = von(v)
      for (const s of [1, 2, 3]) expect(l.filter((a) => a.schwierigkeit === s).length, `${v} ${s}`).toBeGreaterThanOrEqual(12)
      expect(new Set(l.map((a) => a.id)).size).toBe(l.length)
      expect(l.filter((a) => (a.schwierigkeit ?? 1) >= 2 && a.bild).length).toBe(0)
      for (const s of [1, 2, 3]) expect(l.filter((a) => a.schwierigkeit === s && a.zahl).length, `${v} Eingabe ${s}`).toBeGreaterThanOrEqual(s === 1 ? 0 : 12)
      for (const a of l.filter((x) => !x.zahl)) expect(a.antworten.length, a.id).toBe(4)
      for (const a of l.filter((x) => x.zahl && !x.zahl.term)) {
        expect(String(a.zahl!.wert).length, a.id).toBeLessThanOrEqual(a.zahl!.stellen ?? 2)
        expect(a.zahl!.fehler!.every((f) => f.wert !== a.zahl!.wert), a.id).toBe(true)
      }
    })
  }
  it('Lernziele: Vergleich gehört zu tv-6-8, Zusatzreihen zu tv-6-7', () => {
    expect(lernzielVon('quadrat-vergleich')?.id).toBe('tv-6-8')
    expect(lernzielVon('quadrat-wachstum')?.id).toBe('tv-6-8')
    expect(lernzielVon('quadrat-zusatz')?.id).toBe('tv-6-7')
  })
})

describe('Zwei Folgen vergleichen: Lösungen nachgerechnet', () => {
  it('leicht: richtige Antwort passt zum Zuwachs', () => {
    for (const a of von('quadrat-vergleich', 1)) {
      const d = zahlen(a.frage.match(/Folge A hat ([\d, ]+) Plättchen/)![1])[0]
      if (a.frage.includes('schneller')) expect(richtigText(a), a.id).toBe('Folge B: Es kommt jedes Mal mehr dazu.')
      else expect(richtigText(a), a.id).toBe(`Immer ${d}.`)
    }
  })
  it('mittel', () => {
    for (const a of von('quadrat-vergleich', 2)) {
      const d = Number(/genau (\d+)n/.exec(a.frage)![1])
      const m = Number(/bei Figur (\d+)/.exec(a.frage)![1])
      expect(a.zahl!.wert, a.id).toBe(a.frage.includes(' mehr als') ? m * m - d * m : m * m)
    }
  })
  it('schwer', () => {
    for (const a of von('quadrat-vergleich', 3)) {
      const t = /genau (\d+)n(?:\+(\d+))?/.exec(a.frage)!
      const d = Number(t[1]), c = Number(t[2] ?? 0)
      if (a.frage.includes('gleich viele')) { expect(d * a.zahl!.wert + c, a.id).toBe(a.zahl!.wert ** 2); continue }
      let n = 1
      while (n * n <= d * n + c) n++
      expect(a.zahl!.wert, a.id).toBe(n)
      expect(ersteFigurQuadratVorne(d, c)).toBe(n)
      expect((n - 1) ** 2, a.id).toBeLessThanOrEqual(d * (n - 1) + c)
    }
  })
})

describe('Quadrat und Zusatzreihen: Lösungen nachgerechnet', () => {
  it('leicht: Bild und Antwort passen', () => {
    for (const a of von('quadrat-zusatz', 1)) {
      const [m, z] = zahlen(a.bild!.alt.replace('Eine Figur: ein Quadrat aus Plättchen mit ', '').replace(' Plättchen pro Seite und ', ' ').replace(/ Zusatzreih.*/, ''))
      expect(a.frage, a.id).toContain(z === 1 ? '1 Zusatzreihe' : `${z} Zusatzreihen`)
      if (a.zahl) expect(a.zahl.wert, a.id).toBe(m * (m + z))
      else expect(richtigText(a), a.id).toBe(String(m * z))
    }
  })
  it('mittel: der Term passt zu den Zahlen im Text', () => {
    for (const a of von('quadrat-zusatz', 2)) {
      const richtig = a.zahl!.term!.richtig
      const z = /\+(\d*)n$/.exec(richtig)![1] === '' ? 1 : Number(/\+(\d*)n$/.exec(richtig)![1])
      const folge = /Figuren ([\d, und]+) haben ([\d, und]+) Plättchen/.exec(a.frage)
      if (folge) {
        const figuren = zahlen(folge[1]); const werte = zahlen(folge[2])
        figuren.forEach((n, i) => expect(termWert(richtig, n), a.id).toBe(werte[i]))
      } else {
        const k = zahlen(a.frage.split(' mit je ')[0].replace(/^.*und /, ''))[0] ?? 1
        expect(z, a.id).toBe(k)
      }
      expect(termStimmt(richtig, richtig), a.id).toBe(true)
      expect(termStimmt(`${richtig.split('+')[1]}+n²`, richtig), a.id).toBe(true)
      for (const f of a.zahl!.term!.fehler) expect(termStimmt(f.term, richtig), `${a.id} ${f.term}`).toBe(false)
    }
  })
  it('schwer: einsetzen und rückwärts', () => {
    for (const a of von('quadrat-zusatz', 3)) {
      const z = Number(/n²\+(\d*)n/.exec(a.frage)![1] || 1)
      if (a.frage.includes('Welche Figur')) {
        const t = zahlen(a.frage.split('Welche Figur')[1])[0]
        expect(a.zahl!.wert ** 2 + z * a.zahl!.wert, a.id).toBe(t)
      } else {
        const m = Number(/Figur (\d+)\?/.exec(a.frage)![1])
        expect(a.zahl!.wert, a.id).toBe(m * m + z * m)
      }
    }
  })
})
