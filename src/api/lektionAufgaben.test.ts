import { describe, expect, it } from 'vitest'
import { lek1ErarbeitenAufgaben } from './lektionAufgaben'
import { hoelzchenAnzahl, hoelzchenZuwachs } from './hoelzchen'

describe('Lektion 1: Erarbeiten (mehrere Teile)', () => {
  const l = lek1ErarbeitenAufgaben('m6', 1)
  it('je Schwierigkeit mindestens 12 Aufgaben, 2, 4 oder 5 Teile', () => {
    for (const s of [1, 2, 3]) {
      const x = l.filter((a) => a.schwierigkeit === s)
      expect(x.length, `s${s}`).toBeGreaterThanOrEqual(12)
      for (const a of x) expect(a.teile!.teile.length).toBe([0, 2, 4, 5][s])
    }
    expect(new Set(l.map((a) => a.id)).size).toBe(l.length)
  })
  it('Lösungen nachrechnen', () => {
    for (const a of l) {
      const form = a.folge!.form
      const z = hoelzchenZuwachs(form)
      for (const t of a.teile!.teile) {
        const m = t.frage.match(/Figur (\d+)\?$/)
        if (m && t.art === 'zahl') expect(Number(t.richtig), a.id).toBe(hoelzchenAnzahl(form, Number(m[1])))
        if (t.frage.startsWith('Wie viele Hölzchen kommen')) expect(Number(t.richtig)).toBe(z)
        const r = t.frage.match(/^Eine Figur hat (\d+) Hölzchen/)
        if (r) expect(hoelzchenAnzahl(form, Number(t.richtig)), a.id).toBe(Number(r[1]))
        if (t.art === 'wahl') {
          expect(new Set(t.antworten).size).toBe(4)
          expect(t.antworten![Number(t.richtig)]).toContain(`bei jeder neuen Figur kommen ${z} dazu`)
        }
        for (const f of t.fehler ?? []) expect(f.antwort, a.id).not.toBe(t.richtig)
      }
      expect(a.folge!.zeige.every((k) => k <= 3)).toBe(true)
      if (a.schwierigkeit === 1) for (const t of a.teile!.teile) if (t.art === 'zahl') expect(Number(t.richtig)).toBeLessThanOrEqual(20)
    }
  })
  it('Terme und Zahlen: keine Malzeichen-Fehler im Text', () => {
    for (const a of l) for (const t of a.teile!.teile) expect(t.frage).not.toMatch(/ [?.,]/)
  })
})
