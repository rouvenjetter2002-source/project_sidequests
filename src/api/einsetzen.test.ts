import { describe, expect, it } from 'vitest'
import { einsetzenAufgaben } from './vorlagen'
import { lernzielVon } from './lernziele'

describe('Einsetzen (tv-2-4)', () => {
  const liste = einsetzenAufgaben('m6', 2)
  it('gehört zum Lernziel 2.4 und hat genug Aufgaben je Stufe', () => {
    expect(lernzielVon('einsetzen')?.id).toBe('tv-2-4')
    for (const s of [1, 2, 3]) expect(liste.filter((a) => a.schwierigkeit === s).length).toBeGreaterThanOrEqual(24)
    expect(new Set(liste.map((a) => a.id)).size).toBe(liste.length)
  })
  it('Fragen kurz (höchstens 90 Zeichen), kein «Das n ist», kein «Hier»', () => {
    for (const a of liste) {
      expect(a.frage.length, a.id).toBeLessThanOrEqual(90)
      expect(/Das n ist|Hier |Heute |Jetzt /.test(a.frage), a.id).toBe(false)
    }
  })
  it('Eingabe: Ergebnis 2 bis 99, Fehler verschieden und falsch; Auswahl: 5 verschiedene Antworten; immer 3 Hinweise und Erklärung', () => {
    for (const a of liste) {
      expect(a.hinweise.length, a.id).toBe(3)
      expect(a.erklaerung?.einsetzenMitmach, a.id).toBeTruthy()
      if (a.zahl) {
        expect(a.zahl.wert, a.id).toBeGreaterThanOrEqual(2)
        expect(a.zahl.wert, a.id).toBeLessThanOrEqual(99)
        const f = a.zahl.fehler!.map((x) => x.wert)
        expect(new Set(f).size, a.id).toBe(f.length)
        expect(f.includes(a.zahl.wert), a.id).toBe(false)
        expect(a.frage + a.antworten[0].feedback, a.id).not.toMatch(/[·*]/)
      } else {
        expect(a.antworten.length, a.id).toBe(5)
        expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(5)
        for (const x of a.antworten) expect(x.feedback.length, a.id).toBeGreaterThan(5)
      }
    }
  })
  it('das Ergebnis passt zum Term im Fragetext, das Bild zu n', () => {
    for (const a of liste.filter((x) => x.zahl)) {
      const n = Number(a.frage.match(/n = (\d+)/)![1])
      const t = a.frage.match(/Wie viel ist (.+), wenn/)![1]
      const m = t.match(/^(\d+)n(?:([+−])(\d+|n))?$/)!
      const k = Number(m[1])
      const r = m[3] === 'n' ? n : Number(m[3] ?? 0)
      expect(a.zahl!.wert, a.id).toBe(m[2] === '−' ? k * n - r : k * n + r)
      if (a.zahl!.schachtel) {
        expect(a.zahl!.schachtel.stifte, a.id).toBe(n)
        expect(a.zahl!.schachtel.anzahl, a.id).toBe(k)
        expect(a.zahl!.schachtel.anzahl, a.id).toBeLessThanOrEqual(6)
      }
    }
  })
  it('Bilder: Stufe 1 immer, Stufe 3 nie, Stufe 2 gemischt; es gibt Eingabe und Auswahl', () => {
    for (const a of liste.filter((x) => x.schwierigkeit === 1)) expect(!!a.zahl?.schachtel, a.id).toBe(true)
    for (const a of liste.filter((x) => x.schwierigkeit === 3)) expect(!!a.zahl?.schachtel, a.id).toBe(false)
    const mittel = liste.filter((x) => x.schwierigkeit === 2)
    expect(mittel.some((a) => a.zahl?.schachtel)).toBe(true)
    expect(mittel.some((a) => a.zahl && !a.zahl.schachtel)).toBe(true)
    expect(mittel.some((a) => !a.zahl)).toBe(true)
    expect(liste.filter((x) => x.schwierigkeit === 3).some((a) => !a.zahl)).toBe(true)
  })
  it('Auswahl «Welcher Term gibt …?»: genau der richtige Term ergibt die Zahl', () => {
    for (const a of liste.filter((x) => x.id.includes('-wahl-'))) {
      const gesucht = Number(a.frage.match(/gibt (\d+),/)![1])
      const n = Number(a.frage.match(/n = (\d+)/)![1])
      const wert = (t: string) => {
        const m = t.match(/^(\d+)n(?:([+−])(\d+))?$/)!
        return Number(m[1]) * n + (m[2] === '−' ? -1 : 1) * Number(m[3] ?? 0)
      }
      a.antworten.forEach((x, i) => expect(wert(x.text) === gesucht, `${a.id} ${x.text}`).toBe(i === a.richtig))
    }
  })
  it('Fehler finden: die richtige Antwort nennt das wahre Ergebnis, die Behauptung ist falsch', () => {
    for (const a of liste.filter((x) => x.id.includes('-fehler-'))) {
      const [, n, k, r, beh] = a.frage.match(/n = (\d+) ist (\d+)n\+(\d+) gleich (\d+)/)!.map(Number) as number[]
      const wahr = k * n + r
      expect(beh, a.id).not.toBe(wahr)
      expect(a.antworten[a.richtig].text, a.id).toBe(`Nein, es ist ${wahr}`)
    }
  })
})
