import { describe, expect, it } from 'vitest'
import { einsetzenAufgaben } from './vorlagen'
import { lernzielVon } from './lernziele'

describe('Einsetzen (tv-2-4)', () => {
  const liste = einsetzenAufgaben('m6', 2)
  it('gehört zum Lernziel 2.4 und hat genug Aufgaben je Stufe', () => {
    expect(lernzielVon('einsetzen')?.id).toBe('tv-2-4')
    for (const s of [1, 2, 3]) expect(liste.filter((a) => a.schwierigkeit === s).length).toBeGreaterThanOrEqual(12)
    expect(new Set(liste.map((a) => a.id)).size).toBe(liste.length)
  })
  it('Ergebnis zwischen 2 und 40, Fehler verschieden und falsch, 3 Hinweise, Erklärung vorhanden', () => {
    for (const a of liste) {
      const z = a.zahl!
      expect(z.wert, a.id).toBeGreaterThanOrEqual(2)
      expect(z.wert, a.id).toBeLessThanOrEqual(40)
      const f = z.fehler!.map((x) => x.wert)
      expect(new Set(f).size, a.id).toBe(f.length)
      expect(f.includes(z.wert), a.id).toBe(false)
      expect(a.hinweise.length, a.id).toBe(3)
      expect(a.erklaerung?.einsetzenMitmach, a.id).toBeTruthy()
      expect(a.frage + a.antworten[0].feedback, a.id).not.toMatch(/[·*]|\dn\s*⋅|⋅\s*n\b.*⋅/)
    }
  })
  it('das Ergebnis passt zum Term im Fragetext', () => {
    for (const a of liste) {
      const n = Number(a.frage.match(/n = (\d+)/)![1])
      const t = a.frage.match(/Wie viel ist (.+)\?/)![1]
      const m = t.match(/^(\d+)n(?:([+−])(\d+|n))?$/)!
      const k = Number(m[1])
      const r = m[3] === 'n' ? n : Number(m[3] ?? 0)
      const erwartet = m[2] === '−' ? k * n - r : k * n + r
      expect(a.zahl!.wert, a.id).toBe(erwartet)
      if (a.zahl!.schachtel) expect(a.zahl!.schachtel.stifte, a.id).toBe(n)
    }
  })
})
