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
  it('Stufe 1 hat immer ein Bild, Stufe 3 nie, in Stufe 2 gibt es beides (Rückwärts-Aufgaben ohne Bild)', () => {
    for (const a of liste.filter((x) => x.schwierigkeit === 1)) expect(!!a.zahl?.schachtel, a.id).toBe(true)
    for (const a of liste.filter((x) => x.schwierigkeit === 3)) expect(!!a.zahl?.schachtel, a.id).toBe(false)
    const mittel = liste.filter((x) => x.schwierigkeit === 2)
    expect(mittel.filter((a) => a.zahl?.schachtel).length).toBeGreaterThanOrEqual(20)
    expect(mittel.filter((a) => !a.zahl?.schachtel).length).toBeGreaterThanOrEqual(20)
    for (const a of mittel.filter((x) => x.zahl?.etikett === 'n =')) expect(!!a.zahl?.schachtel, a.id).toBe(false)
  })
  it('Fragen sind kurz (höchstens 90 Zeichen, sonst wird die Schrift klein) und zeigen nie auf ein Bild, das es nicht gibt', () => {
    for (const a of liste) {
      expect(a.frage.length, a.id).toBeLessThanOrEqual(90)
      expect(/Hier |Heute gilt|Jetzt gilt/.test(a.frage), a.id).toBe(false)
      expect(/ 0 /.test(a.frage), a.id).toBe(false)
      if (!a.zahl?.schachtel && a.zahl) expect(a.frage, a.id).toMatch(/\d/)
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
      const k = Number(a.frage.match(/In (\d+) Schachteln/)![1])
      const r = Number(a.frage.match(/und (\d+) einzelnen/)?.[1] ?? 0)
      const gesamt = Number(a.frage.match(/liegen (\d+) Stifte/)![1])
      const n = Number(a.antworten[a.richtig].text.replace('n = ', ''))
      expect(k * n + r, a.id).toBe(gesamt)
    }
  })
  it('die Rechnung zum Fragetext oder Bild stimmt', () => {
    for (const a of liste.filter((x) => x.zahl)) {
      const z = a.zahl!
      const bild = z.schachtel
      if (bild) {
        expect(bild.anzahl * bild.stifte! + (bild.lose ?? 0), a.id).toBe(z.wert)
        continue
      }
      const k = Number(a.frage.match(/(\d+) Schachtel/)![1])
      if (z.etikett === 'n =') {
        const r = Number(a.frage.match(/und (?:(\d+)|einem) einzelnen/)?.[1] ?? (/einem einzelnen/.test(a.frage) ? 1 : 0))
        expect(k * z.wert + r, a.id).toBe(Number(a.frage.match(/liegen (\d+) Stifte/)![1]))
      } else if (a.id.includes('-weg-')) {
        expect(k * Number(a.frage.match(/n = (\d+)/)![1]) - Number(a.frage.match(/verschenkt (\d+) Stifte/)![1]), a.id).toBe(z.wert)
      } else {
        const r = /und 1 einzelnen Stift/.test(a.frage) ? 1 : Number(a.frage.match(/und (\d+) einzelne/)?.[1] ?? 0)
        expect(Number(a.frage.match(/n = (\d+)/)![1]) * k + r, a.id).toBe(z.wert)
      }
    }
  })
})
