import { describe, expect, it } from 'vitest'
import { satzTermAufgaben } from './vorlagen'
import { LERNZIELE_TERME } from './lernziele'
import { termStimmt } from './termEingabe'

describe('Satz zu Term (tv-2-3)', () => {
  const liste = satzTermAufgaben('m6', 2)
  it('gehört zum Lernziel 2.3', () => {
    expect(LERNZIELE_TERME.find((l) => l.id === 'tv-2-3')?.vorlagen).toContain('satz-term')
  })
  it('hat genug verschiedene Aufgaben je Schwierigkeit', () => {
    for (const s of [1, 2, 3]) expect(liste.filter((x) => x.schwierigkeit === s).length).toBeGreaterThanOrEqual(24)
    expect(new Set(liste.map((x) => x.id)).size).toBe(liste.length)
  })
  it('Fragen höchstens 90 Zeichen, ohne «Hier» und ohne langen Vorsatz', () => {
    for (const a of liste) {
      expect(a.frage.length, a.id).toBeLessThanOrEqual(90)
      expect(/Hier |Das n ist/.test(a.frage), a.id).toBe(false)
    }
  })
  it('Auswahl: 5 verschiedene Antworten, 3 Hinweise, Erklärung, Rückmeldungen; Term eintippen: richtiger Term, Fehler mit Rückmeldung', () => {
    for (const a of liste) {
      expect(a.hinweise.length, a.id).toBe(3)
      expect(a.erklaerung?.satzTermMitmach, a.id).toBeTruthy()
      if (a.zahl?.term) {
        const t = a.zahl.term
        expect(termStimmt(t.richtig, a.antworten[0].text), a.id).toBe(true)
        for (const f of t.fehler) {
          expect(termStimmt(f.term, t.richtig), `${a.id} ${f.term}`).toBe(false)
          expect(f.text.length, a.id).toBeGreaterThan(5)
        }
        expect(new Set(t.fehler.map((f) => f.term)).size, a.id).toBe(t.fehler.length)
      } else {
        expect(a.antworten.length, a.id).toBe(5)
        expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(5)
        for (const x of a.antworten) expect(x.feedback.length, a.id).toBeGreaterThan(5)
      }
    }
  })
  it('keine Malzeichen, richtige Einzahl und Mehrzahl', () => {
    for (const a of liste) {
      const texte = [a.frage, ...a.antworten.flatMap((x) => [x.text, x.feedback]), ...(a.zahl?.term?.fehler ?? []).flatMap((f) => [f.term, f.text])]
      for (const t of texte) {
        expect(t, a.id).not.toMatch(/[·*]/)
        expect(t, a.id).not.toMatch(/\b1 Stifte\b|\b1 Schachteln\b|-\d/)
      }
    }
  })
  it('Bild nur in Stufe 1 und bei einem Teil von Stufe 2; es zeigt höchstens 6 Schachteln und passt zur Antwort', () => {
    for (const a of liste) {
      const bild = a.schachtelBild ?? a.zahl?.schachtel
      if (a.schwierigkeit === 3) expect(bild, a.id).toBeFalsy()
      if (a.schwierigkeit === 1) expect(bild, a.id).toBeTruthy()
      if (bild) {
        expect(bild.anzahl, a.id).toBeLessThanOrEqual(6)
        const richtig = a.antworten[a.richtig].text
        expect(richtig, a.id).toBe(`${bild.anzahl}n+${bild.lose}`)
      }
    }
    expect(liste.filter((a) => a.schwierigkeit === 2 && a.zahl?.schachtel).length).toBeGreaterThanOrEqual(12)
    expect(liste.filter((a) => a.schwierigkeit === 2 && a.zahl && !a.zahl.schachtel).length).toBeGreaterThanOrEqual(12)
    expect(liste.filter((a) => a.schwierigkeit === 2 && !a.zahl).length).toBeGreaterThanOrEqual(12)
  })
  it('Zahlen im Satz passen zum richtigen Term', () => {
    for (const a of liste) {
      const richtig = a.zahl?.term?.richtig ?? a.antworten[a.richtig].text
      const m = richtig.match(/^(\d+)n([+−])(\d+)$/)
      if (!m) continue
      const [, k, , r] = m
      if (/Welcher Satz/.test(a.frage)) continue
      expect(a.frage, a.id).toContain(`${k} Schachtel`)
      expect(a.frage, a.id).toMatch(new RegExp(`\\b${r} (einzelne|Stifte|Stift)`))
    }
  })
})
