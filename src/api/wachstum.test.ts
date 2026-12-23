import { describe, expect, it } from 'vitest'
import { wachstumErkennenAufgaben, wachstumZuwachsAufgaben } from './vorlagen'
import { lernzielVon } from './lernziele'
import { hoelzchenAnzahl, hoelzchenPlaetze, waechstSchneller } from './hoelzchen'

describe('Wachstum (Lernziel 1.5)', () => {
  it('Winkel und Gitter: die Plätze stimmen mit der Zahl überein, jedes Hölzchen nur einmal', () => {
    for (const f of ['winkel', 'gitter'] as const) {
      for (let m = 1; m <= 4; m++) {
        const pl = hoelzchenPlaetze(f, m)
        expect(pl.length, `${f} ${m}`).toBe(hoelzchenAnzahl(f, m))
        const keys = new Set(pl.map((p) => [p.x1, p.y1, p.x2, p.y2].join(',')))
        expect(keys.size, `${f} ${m}`).toBe(pl.length)
        if (m > 1) expect(pl.filter((p) => p.fig === m).length, `${f} neu ${m}`).toBe(hoelzchenAnzahl(f, m) - hoelzchenAnzahl(f, m - 1))
      }
    }
    expect(waechstSchneller('winkel')).toBe(true)
  })
  it('Auswahl: vier verschiedene Antworten, genau eine richtige, Lernziel 1.5, höchstens 25 Hölzchen zum Zählen im Bild', () => {
    const liste = wachstumErkennenAufgaben('m6', 1)
    expect(liste.length).toBeGreaterThanOrEqual(35)
    for (const a of liste) {
      expect(a.antworten, a.id).toHaveLength(4)
      expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4)
      expect(a.antworten[a.richtig], a.id).toBeDefined()
      expect(lernzielVon(a.vorlage)?.id, a.id).toBe('tv-1-5')
      if (a.folge && !a.folge.nurHilfe) expect(hoelzchenAnzahl(a.folge.form, Math.max(...a.folge.zeige)), a.id).toBeLessThanOrEqual(25)
    }
  })
  it('Eingabe: Rückmeldungen nie für die richtige Zahl und jede nur einmal', () => {
    const liste = wachstumZuwachsAufgaben('m6', 1)
    expect(liste.length).toBeGreaterThanOrEqual(35)
    for (const a of liste) {
      const werte = a.zahl!.fehler!.map((f) => f.wert)
      expect(new Set(werte).size, a.id).toBe(werte.length)
      expect(werte, a.id).not.toContain(a.zahl!.wert)
      expect(a.zahl!.wert, a.id).toBeGreaterThan(0)
      expect(lernzielVon(a.vorlage)?.id, a.id).toBe('tv-1-5')
    }
  })
})
