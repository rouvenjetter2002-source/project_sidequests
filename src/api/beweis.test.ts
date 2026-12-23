import { describe, expect, it } from 'vitest'
import { beweisUebersetzenAufgaben, beweisErgebnisAufgaben, beweisTeilbarAufgaben, beweisPruefenAufgaben } from './vorlagenBeweis7'
import { termWert } from './termWert'

const alle = () => [...beweisUebersetzenAufgaben('m6', 7), ...beweisErgebnisAufgaben('m6', 7), ...beweisTeilbarAufgaben('m6', 7), ...beweisPruefenAufgaben('m6', 7)]
const pools = [['beweis-uebersetzen', beweisUebersetzenAufgaben], ['beweis-ergebnis', beweisErgebnisAufgaben], ['beweis-teilbar', beweisTeilbarAufgaben], ['beweis-pruefen', beweisPruefenAufgaben]] as const

describe('Lernziel 7.1: Aufbau', () => {
  for (const [name, f] of pools) {
    it(`${name}: je Schwierigkeit mindestens 12 Aufgaben`, () => {
      const l = f('m6', 7)
      for (const s of [1, 2, 3]) expect(l.filter((a) => a.schwierigkeit === s).length, `${name} s${s}`).toBeGreaterThanOrEqual(name === 'beweis-teilbar' && s === 1 ? 12 : 12)
    })
  }
  it('Auswahl hat 4 Antworten, Bild nur bei leicht', () => {
    for (const a of alle()) {
      if (!a.zahl) expect(a.antworten.length).toBe(4)
      if (a.bild) expect(a.schwierigkeit).toBe(1)
    }
  })
})

describe('Lernziel 7.1: Nachrechnen', () => {
  it('Terme der Zahlenrätsel stimmen für mehrere Startzahlen', () => {
    for (const a of beweisUebersetzenAufgaben('m6', 7).filter((x) => (x.schwierigkeit ?? 1) > 1)) {
      const L = /Zahl (\w)\./.exec(a.frage)![1]
      const schritte = a.frage.slice(a.frage.indexOf('.') + 2).replace(/ Schreibe.*$/, '').replace(/\.$/, '').split(/, | und /)
      for (const s of [3, 7, 10]) {
        let w = s
        for (const t of schritte) {
          const k = Number(/\d+/.exec(t)![0])
          if (/^Addiere/i.test(t)) w += k
          else if (/abziehen|^Ziehe/i.test(t) || /ziehe/i.test(t)) w -= k
          else if (/mal/.test(t)) w *= k
          else w /= k
        }
        expect(termWert(a.zahl!.term!.richtig.replaceAll(L, 'n'), s), a.id).toBeCloseTo(w)
      }
    }
  })

  it('«Was kommt immer heraus?» (mittel): Ergebnis stimmt', () => {
    for (const a of beweisErgebnisAufgaben('m6', 7).filter((x) => x.schwierigkeit === 2)) {
      const s = Number(/Du startest mit (\d+)/.exec(a.frage)![1])
      const m = /Addiere (\d+), rechne mal (\d+)/.exec(a.frage)
      const soll = m ? s : Number(/rechne mal (\d+)/.exec(a.frage)![1]) * Number(/Addiere (\d+)/.exec(a.frage)![1])
      expect(a.zahl!.wert, a.id).toBe(soll)
    }
  })
  it('Summe aufeinanderfolgender Zahlen (schwer): Ergebnis stimmt', () => {
    const wort: Record<string, number> = { zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6 }
    for (const a of beweisPruefenAufgaben('m6', 7).filter((x) => x.schwierigkeit === 3)) {
      const k = wort[/addierst (\S+) /.exec(a.frage)![1]]
      const n = Number(/erste Zahl ist (\d+)/.exec(a.frage)![1])
      let sum = 0
      for (let j = 0; j < k; j++) sum += n + j
      expect(a.zahl!.wert, a.id).toBe(sum)
    }
  })
  it('Teilbarkeit (mittel): Term der Summe stimmt für mehrere n', () => {
    for (const a of beweisTeilbarAufgaben('m6', 7).filter((x) => x.schwierigkeit === 2)) {
      const L = /Zahlen (\w)[,+]/.exec(a.frage)![1]
      const teile = a.frage.slice(a.frage.indexOf('Zahlen ') + 7, a.frage.indexOf(' zusammen. ')).split(', ')
      for (const s of [2, 5, 9]) {
        const sum = teile.reduce((acc, z) => acc + termWert(z.replaceAll(L, 'n'), s), 0)
        expect(termWert(a.zahl!.term!.richtig.replaceAll(L, 'n'), s), a.id).toBeCloseTo(sum)
      }
    }
  })
})
