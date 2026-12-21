import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { termStimmt } from './termEingabe'
import { termWert } from './termWert'
import { fq, qt } from './quadrat'

/* Rechnet alle Aufgaben «Quadratisch wachsende Folgen» (Lernziel 6.1) aus den Zahlen im Text neu nach. */
const von = (vorlage: string, s?: number) => aufgabenPool.filter((a) => a.vorlage === vorlage && (s === undefined || a.schwierigkeit === s))
const VORLAGEN = ['quadrat-wachstum', 'quadrat-zuwachs', 'quadrat-term', 'quadrat-fliesen']
const richtigText = (a: (typeof aufgabenPool)[number]) => (a.zahl?.term ? a.zahl.term.richtig : a.antworten[a.richtig].text)
const zahlen = (t: string) => (t.match(/\d+/g) ?? []).map(Number)
const nachbar = (w: number[]) => w.slice(1).map((x, j) => x - w[j])

describe('Quadrat: Anzahl und Aufbau', () => {
  for (const v of VORLAGEN) {
    it(`${v}: mindestens 12 Aufgaben je Schwierigkeit, eindeutige Kennungen, Bilder nur bei leicht, Eingabe vorhanden`, () => {
      const l = von(v)
      for (const s of [1, 2, 3]) expect(l.filter((a) => a.schwierigkeit === s).length, `${v} ${s}`).toBeGreaterThanOrEqual(12)
      expect(new Set(l.map((a) => a.id)).size).toBe(l.length)
      expect(l.filter((a) => a.schwierigkeit && a.schwierigkeit >= 2 && a.bild).length).toBe(0)
      expect(l.some((a) => !!a.zahl)).toBe(true)
      for (const a of l.filter((x) => !x.zahl)) expect(a.antworten.length, a.id).toBe(4)
      /* Eingabe-Felder müssen die Lösung fassen */
      for (const a of l.filter((x) => x.zahl && !x.zahl.term)) expect(String(a.zahl!.wert).length, a.id).toBeLessThanOrEqual(a.zahl!.stellen ?? 2)
    })
  }
  it('Hilfsfunktionen', () => {
    expect(qt(1, 0)).toBe('n²')
    expect(qt(2, 3)).toBe('2n²+3')
    expect(qt(3, -2)).toBe('3n²−2')
    expect(fq(2, 3, 4)).toBe(35)
  })
})

describe('Quadrat: Wächst es gleichmässig?', () => {
  it('leicht: Bild und Antwort passen', () => {
    for (const a of von('quadrat-wachstum', 1)) {
      const s = a.plaettchenFolge!.reihen[0].figuren[0].seite!
      if (a.frage.startsWith('Was geschieht')) expect(richtigText(a), a.id).toBe('Er wird grösser.')
      else {
        expect(richtigText(a), a.id).toBe(String((s + 1) ** 2 - s * s))
        for (const [i, x] of a.antworten.entries()) if (i !== a.richtig) expect(x.text).not.toBe(richtigText(a))
      }
    }
  })
  it('mittel: nur die richtige Folge wächst gleichmässig', () => {
    for (const a of von('quadrat-wachstum', 2)) {
      for (const [i, x] of a.antworten.entries()) {
        const w = x.text.split(', ').map(Number)
        const d = nachbar(w)
        const gleich = d.every((z) => z === d[0])
        expect(gleich, a.id + x.text).toBe(i === a.richtig)
      }
    }
  })
  it('schwer: nächster Zuwachs', () => {
    for (const a of von('quadrat-wachstum', 3)) {
      const w = zahlen(a.frage.split('Der Zuwachs')[0])
      const d = nachbar(w)
      expect(d[2] - d[1], a.id).toBe(d[1] - d[0])
      expect(a.zahl!.wert, a.id).toBe(d[2] + (d[2] - d[1]))
      expect(a.zahl!.fehler!.every((f) => f.wert !== a.zahl!.wert)).toBe(true)
    }
  })
})

describe('Quadrat: Wie viel kommt dazu?', () => {
  it('leicht', () => {
    for (const a of von('quadrat-zuwachs', 1)) {
      const m = zahlen(a.frage)[0]
      expect(a.plaettchenFolge!.reihen[0].figuren[1].seite, a.id).toBe(m + 1)
      expect(a.zahl!.wert, a.id).toBe((m + 1) ** 2 - m * m)
    }
  })
  it('mittel', () => {
    for (const a of von('quadrat-zuwachs', 2)) {
      const t = /hat (\S+) Plättchen/.exec(a.frage)![1]
      const n = Number(/Figur (\d+) zu/.exec(a.frage)![1])
      expect(a.zahl!.wert, a.id).toBe(termWert(t, n + 1) - termWert(t, n))
    }
  })
  it('schwer', () => {
    for (const a of von('quadrat-zuwachs', 3)) {
      const z = zahlen(a.frage.split('. Die Zuwächse')[0].replace('Die ersten Zuwächse einer Folge sind', ''))
      const j = Number(/Figur (\d+) zu/.exec(a.frage)![1])
      const d = z[1] - z[0]
      expect(z[2] - z[1], a.id).toBe(d)
      expect(a.zahl!.wert, a.id).toBe(z[0] + (j - 1) * d)
    }
  })
})

describe('Quadrat: Term aufstellen', () => {
  it('leicht Auswahl: Term passt zur Beschreibung', () => {
    for (const a of von('quadrat-term', 1).filter((x) => !x.zahl)) {
      const k = /aus (einem|(\d+)) Quadrat/.exec(a.frage)!
      const kk = k[1] === 'einem' ? 1 : Number(k[2])
      const c = /Dazu komm\w+ (\d+) einzeln/.exec(a.frage)
      const cc = c ? Number(c[1]) : 0
      expect(richtigText(a), a.id).toBe(qt(kk, cc))
      for (const [i, x] of a.antworten.entries()) if (i !== a.richtig) expect([1, 2, 3, 4].every((n) => termWert(x.text, n) === fq(kk, cc, n)), a.id + x.text).toBe(false)
    }
  })
  it('Einsetzen (leicht und schwer)', () => {
    for (const a of von('quadrat-term').filter((x) => x.zahl && !x.zahl.term)) {
      const t = /hat (\S+) Plättchen/.exec(a.frage)![1]
      const m = Number(/Figur (\d+)\?/.exec(a.frage)![1])
      expect(a.zahl!.wert, a.id).toBe(termWert(t, m))
      expect(a.zahl!.fehler!.every((f) => f.wert !== a.zahl!.wert)).toBe(true)
    }
  })
  it('Term eintippen: richtiger Term passt zu allen Figuren, falsche nicht', () => {
    for (const a of von('quadrat-term').filter((x) => x.zahl?.term)) {
      const teile = a.frage.split(' haben ')
      const ns = a.frage.startsWith('Die Figuren 1') ? [1, 2, 3, 4] : [3, 4, 5]
      const w = zahlen(teile[1].split(' Plättchen')[0])
      const r = a.zahl!.term!.richtig
      expect(w.length).toBe(ns.length)
      ns.forEach((n, i) => expect(termWert(r, n), a.id).toBe(w[i]))
      for (const f of a.zahl!.term!.fehler) {
        expect(ns.every((n, i) => termWert(f.term, n) === w[i]), a.id + f.term).toBe(false)
        expect(termStimmt(f.term, r), a.id + f.term).toBe(false)
      }
      expect(termStimmt(r, r)).toBe(true)
    }
  })
})

describe('Quadrat: Fliesen und Rand', () => {
  it('leicht', () => {
    for (const a of von('quadrat-fliesen', 1)) expect(a.zahl!.wert, a.id).toBe(zahlen(a.bild!.alt)[0] ** 2)
  })
  it('mittel', () => {
    for (const a of von('quadrat-fliesen', 2)) {
      const [n, m] = zahlen(a.frage)
      expect(n).toBe(m)
      expect(richtigText(a), a.id).toBe(String(n * n))
      for (const [i, x] of a.antworten.entries()) if (i !== a.richtig) expect(Number(x.text)).not.toBe(n * n)
    }
  })
  it('schwer', () => {
    for (const a of von('quadrat-fliesen', 3)) {
      const [n, m] = zahlen(a.frage)
      expect(n).toBe(m)
      expect(a.zahl!.wert, a.id).toBe(n * n - (n - 2) * (n - 2))
      expect(a.zahl!.fehler!.every((f) => f.wert !== a.zahl!.wert)).toBe(true)
    }
  })
})
