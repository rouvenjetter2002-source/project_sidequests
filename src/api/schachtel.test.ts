import { describe, it, expect } from 'vitest'
import { schachtelAufgaben } from './vorlagen'
import { lernzielVon } from './lernziele'

describe('Schachtel mit n Stiften', () => {
  const liste = schachtelAufgaben('m6', 2)
  it('gehört zu Lernziel tv-2-1 und hat genug Aufgaben in allen drei Stufen', () => {
    expect(lernzielVon('schachtel')?.id).toBe('tv-2-1')
    for (const s of [1, 2, 3]) expect(liste.filter((a) => a.schwierigkeit === s).length).toBeGreaterThanOrEqual(24)
  })
  it('eindeutige Nummern, 3 Hinweise, Erklärung, Zahlen bis 99', () => {
    expect(new Set(liste.map((a) => a.id)).size).toBe(liste.length)
    for (const a of liste) {
      expect(a.hinweise.length, a.id).toBe(3)
      expect(a.stufe).toBe(2)
      expect(a.erklaerung?.schachtelMitmach, a.id).toBeTruthy()
      if (a.zahl) {
        expect(a.zahl.wert, a.id).toBeGreaterThanOrEqual(2)
        expect(a.zahl.wert, a.id).toBeLessThanOrEqual(99)
        const f = a.zahl.fehler!.map((x) => x.wert)
        expect(new Set(f).size, a.id).toBe(f.length)
        expect(f.includes(a.zahl.wert), a.id).toBe(false)
      }
    }
  })
  it('Stufe 1 hat immer ein Bild, Stufe 2 und 3 nie', () => {
    for (const a of liste) expect(!!a.zahl?.schachtel, a.id).toBe(a.schwierigkeit === 1)
  })
  it('Aufgaben ohne Bild sagen nie «Hier stehen», Aufgaben mit Bild schon', () => {
    for (const a of liste.filter((x) => x.zahl)) {
      expect(/Hier stehen|Hier steht|Hier gilt|Heute gilt|Jetzt gilt/.test(a.vorsatz + ' ' + a.frage), a.id).toBe(!!a.zahl!.schachtel)
    }
  })
  it('die Frage selbst ist kurz (höchstens 50 Zeichen), die Vorgeschichte steht im Vorsatz', () => {
    for (const a of liste) {
      expect(a.frage.length, a.id).toBeLessThanOrEqual(50)
      expect(a.vorsatz, a.id).toBeTruthy()
    }
  })
  it('es gibt in Stufe 3 Eingabe- und Auswahlaufgaben, Auswahl hat 5 verschiedene Antworten und eine richtige', () => {
    const schwer = liste.filter((a) => a.schwierigkeit === 3)
    expect(schwer.some((a) => a.zahl)).toBe(true)
    const wahl = schwer.filter((a) => !a.zahl)
    expect(wahl.length).toBeGreaterThanOrEqual(12)
    for (const a of wahl) {
      expect(a.antworten.length, a.id).toBe(5)
      expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(5)
      const k = Number((a.vorsatz + ' ' + a.frage).match(/In (\d+) gleich/)![1])
      const r = Number((a.vorsatz + ' ' + a.frage).match(/und (\d+) einzelnen/)?.[1] ?? 0)
      const gesamt = Number((a.vorsatz + ' ' + a.frage).match(/zusammen (\d+) Stifte/)![1])
      const n = Number(a.antworten[a.richtig].text.replace('n = ', ''))
      expect(k * n + r, a.id).toBe(gesamt)
    }
  })
  it('die Rechnung zum Fragetext stimmt', () => {
    for (const a of liste.filter((x) => x.zahl)) {
      const z = a.zahl!
      const k = Number((a.vorsatz + ' ' + a.frage).match(/(\d+) (?:gleich volle )?Schachtel/)![1])
      const r = Number((a.vorsatz + ' ' + a.frage).match(/und (\d+) einzelne/)?.[1] ?? 0)
      if (z.etikett === 'n =') {
        expect(k * z.wert + r, a.id).toBe(Number((a.vorsatz + ' ' + a.frage).match(/Zusammen sind es (\d+) Stifte/)![1]))
      } else if (a.id.includes('-weg-')) {
        expect(k * Number((a.vorsatz + ' ' + a.frage).match(/n = (\d+)/)![1]) - Number((a.vorsatz + ' ' + a.frage).match(/werden (\d+) Stifte verschenkt/)![1]), a.id).toBe(z.wert)
      } else {
        expect(Number((a.vorsatz + ' ' + a.frage).match(/n = (\d+)/)![1]) * k + r, a.id).toBe(z.wert)
      }
    }
  })
})
