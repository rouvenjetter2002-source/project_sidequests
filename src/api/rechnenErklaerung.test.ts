import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'

/* Die Aufgaben mit «-neu-» haben nur die neuen Erklärungen (geprüft in erklaerungHeft.test.ts und bruchDazu.test.ts) */
const alte = aufgabenPool.filter((a) => !a.id.includes('-neu-'))

describe('Mitmach-Erklärung zum Addieren und Subtrahieren', () => {
  const vorlagen = ['addieren-bild', 'addieren-eingabe', 'subtrahieren-bild', 'subtrahieren-eingabe']
  it('alle Aufgaben dieser Vorlagen haben sie, mit kleinen gültigen Zahlen', () => {
    for (const v of vorlagen) {
      const alle = alte.filter((a) => a.vorlage === v)
      expect(alle.length, v).toBeGreaterThan(0)
      for (const a of alle) {
        const m = a.erklaerung.rechnenMitmach
        expect(m, a.id).toBeDefined()
        expect(m!.op).toBe(v.startsWith('subtrahieren') ? 'minus' : 'plus')
        for (const x of [m!, m!.frage]) {
          expect(x.n).toBeGreaterThanOrEqual(3)
          expect(x.n).toBeLessThanOrEqual(8)
          expect(x.a).toBeGreaterThanOrEqual(1)
          expect(x.b).toBeGreaterThanOrEqual(1)
          if (m!.op === 'plus') expect(x.a + x.b).toBeLessThan(x.n)
          else expect(x.a).toBeGreaterThan(x.b)
          expect(x.a).toBeLessThan(x.n)
        }
        expect(m!.frage.n === m!.n && m!.frage.a === m!.a && m!.frage.b === m!.b).toBe(false)
      }
    }
  })
})

describe('Mitmach-Erklärung zu Bruch mal Zahl und Bruch geteilt durch Zahl', () => {
  it('mal: gültige kleine Zahlen', () => {
    for (const v of ['mal-ganze-bild', 'mal-ganze-eingabe']) {
      const alle = alte.filter((a) => a.vorlage === v)
      expect(alle.length, v).toBeGreaterThan(0)
      for (const a of alle) {
        const m = a.erklaerung.rechnenMitmach!
        expect(m.op).toBe('mal')
        for (const x of [m, m.frage]) {
          expect(x.b).toBeGreaterThanOrEqual(2)
          expect(x.a * x.b).toBeLessThan(x.n)
          expect(x.n).toBeLessThanOrEqual(9)
        }
      }
    }
  })
  it('geteilt: Zähler durch Zahl teilbar', () => {
    const alle = aufgabenPool.filter((a) => a.vorlage === 'teilen-ganze-bild' && a.erklaerung.rechnenMitmach && a.erklaerung.rechnenMitmach.op === 'geteilt')
    expect(alle.length).toBeGreaterThan(0)
    for (const a of alle) {
      const m = a.erklaerung.rechnenMitmach!
      for (const x of [m, m.frage]) {
        expect(x.a % x.b).toBe(0)
        expect(x.a).toBeLessThan(x.n)
      }
    }
  })
})

describe('Mitmach-Erklärung zu Zähler 1 geteilt durch Zahl und ungleiche Nenner', () => {
  it('schnitt: Zähler 1, kleine Zahlen', () => {
    const alle = aufgabenPool.filter((a) => a.erklaerung.rechnenMitmach?.op === 'schnitt')
    expect(alle.length).toBeGreaterThan(0)
    for (const a of alle) {
      const m = a.erklaerung.rechnenMitmach!
      for (const x of [m, m.frage]) {
        expect(x.a).toBe(1)
        expect(x.b).toBeGreaterThanOrEqual(2)
        expect(x.n * x.b).toBeLessThanOrEqual(18)
      }
    }
  })
  it('ungleiche Nenner: drei Karten, richtige Antwort vorhanden', () => {
    const alle = aufgabenPool.filter((a) => a.vorlage?.startsWith('teilen-bruch') && a.erklaerung.wahlMitmach)
    expect(alle.length).toBeGreaterThan(0)
    for (const a of alle) {
      const k = a.erklaerung.wahlMitmach!.karten
      expect(k).toHaveLength(3)
      for (const c of k) {
        expect(new Set(c.optionen).size).toBe(c.optionen.length)
        expect(c.optionen[c.richtig]).toBeTruthy()
      }
    }
  })
})

describe('Mitmach-Erklärung zu Bruch mal Bruch', () => {
  it('kleine Zahlen, Ergebnis nicht kürzbar', () => {
    for (const v of ['mal-bruch-bild', 'mal-bruch-eingabe']) {
      const alle = alte.filter((a) => a.vorlage === v)
      expect(alle.length, v).toBeGreaterThan(0)
      for (const a of alle) {
        const m = a.erklaerung.flaecheMitmach!
        for (const x of [m, m.frage]) {
          expect(x.n1).toBeLessThanOrEqual(6)
          expect(x.n2).toBeLessThanOrEqual(6)
          expect(x.z1).toBeLessThan(x.n1)
          expect(x.z2).toBeLessThan(x.n2)
        }
      }
    }
  })
})

describe('Mitmach-Erklärung zu Bruch durch Bruch', () => {
  it('alle vier Vorlagen: gleicher Nenner, Zähler ein Vielfaches', () => {
    for (const v of ['teilen-bruch-bild', 'teilen-bruch-eingabe', 'kehrbruch-bilden', 'teilen-kehrbruch-wahl']) {
      const alle = alte.filter((a) => a.vorlage === v)
      expect(alle.length, v).toBeGreaterThan(0)
      for (const a of alle) {
        if (a.erklaerung.wahlMitmach) continue
        const m = a.erklaerung.teilenMitmach!
        for (const x of [m, m.frage]) {
          expect(x.b).toBeGreaterThanOrEqual(2)
          expect(x.a % x.b).toBe(0)
          expect(x.a).toBeLessThan(x.n)
          expect(x.n).toBeLessThanOrEqual(9)
        }
      }
    }
  })
})

describe('Mitmach-Erklärung mit Auswahlfragen (Level 7)', () => {
  it('Rechenart erkennen, Punkt vor Strich und Prozent haben drei gültige Karten', () => {
    for (const v of ['rechenart-erkennen', 'mehrere-rechnungen', 'bruch-dezimal-prozent']) {
      const alle = alte.filter((a) => a.vorlage === v)
      expect(alle.length, v).toBeGreaterThan(0)
      for (const a of alle) {
        const k = a.erklaerung.wahlMitmach!.karten
        expect(k.length, a.id).toBe(3)
        for (const x of k) {
          expect(x.optionen.length).toBeGreaterThanOrEqual(3)
          expect(x.richtig).toBeGreaterThanOrEqual(0)
          expect(x.richtig).toBeLessThan(x.optionen.length)
          expect(new Set(x.optionen).size).toBe(x.optionen.length)
        }
      }
    }
  })
})

describe('Mitmach-Erklärung gemischte Zahl und unechter Bruch', () => {
  it('beide Vorlagen: kleine gültige Zahlen', () => {
    for (const [v, art] of [['gemischte-unechte', 'unecht'], ['unechte-gemischte', 'gemischt']] as const) {
      const alle = alte.filter((a) => a.vorlage === v)
      expect(alle.length, v).toBeGreaterThan(0)
      for (const a of alle) {
        const m = a.erklaerung.umwandelnMitmach!
        expect(m.art).toBe(art)
        for (const x of [m, m.frage]) {
          expect(x.g).toBeGreaterThanOrEqual(1)
          expect(x.g).toBeLessThanOrEqual(3)
          expect(x.z).toBeGreaterThanOrEqual(1)
          expect(x.z).toBeLessThan(x.n)
          expect(x.n).toBeLessThanOrEqual(6)
        }
      }
    }
  })
})

describe('Mitmach-Erklärung mit Auswahlfragen: restliche Level-7-Vorlagen', () => {
  it('gemischte Zahlen rechnen, Textaufgabe, Gleichung, Fehler finden', () => {
    for (const v of ['gemischte-rechnen', 'textaufgabe', 'gleichung-brueche', 'fehler-finden']) {
      const alle = alte.filter((a) => a.vorlage === v)
      expect(alle.length, v).toBeGreaterThan(0)
      for (const a of alle) {
        const k = a.erklaerung.wahlMitmach!.karten
        expect(k.length, a.id).toBe(3)
        for (const x of k) {
          expect(x.optionen.length).toBe(3)
          expect(x.richtig).toBeLessThan(3)
          expect(new Set(x.optionen).size).toBe(3)
        }
      }
    }
  })
})

describe('Mitmach-Erklärung mit Auswahlfragen: Level 4', () => {
  it('alle fünf Vorlagen haben drei gültige Karten', () => {
    for (const v of ['gleichen-nenner', 'gleichnennerig-eingabe', 'bruch-vergleichen-verschieden', 'bruch-ordnen-verschieden', 'zahlenstrahl-anderer-nenner']) {
      const alle = alte.filter((a) => a.vorlage === v)
      expect(alle.length, v).toBeGreaterThan(0)
      for (const a of alle) {
        const k = a.erklaerung.wahlMitmach!.karten
        expect(k.length, a.id).toBe(3)
        for (const x of k) {
          expect(x.richtig).toBeLessThan(x.optionen.length)
          expect(new Set(x.optionen).size).toBe(x.optionen.length)
        }
      }
    }
  })
})

describe('Mitmach-Erklärung zu Brüche sagen und schreiben', () => {
  it('jede Aufgabe hat drei Karten mit gültiger Antwort', () => {
    const alle = alte.filter((a) => a.vorlage === 'bruch-sprechen')
    expect(alle.length).toBeGreaterThan(0)
    for (const a of alle) {
      const k = a.erklaerung.wahlMitmach!.karten
      expect(k).toHaveLength(3)
      for (const c of k) {
        expect(new Set(c.optionen).size).toBe(c.optionen.length)
        expect(c.optionen[c.richtig]).toBeTruthy()
      }
    }
  })
})

describe('Mitmach-Erklärung zu Kleiner oder grösser als die Hälfte', () => {
  it('drei Karten, gültige Antworten', () => {
    const alle = aufgabenPool.filter((a) => a.vorlage === 'bruch-haelfte')
    expect(alle.length).toBeGreaterThan(0)
    for (const a of alle) {
      const k = a.erklaerung.wahlMitmach!.karten
      expect(k).toHaveLength(3)
      for (const c of k) {
        expect(new Set(c.optionen).size).toBe(c.optionen.length)
        expect(c.optionen[c.richtig]).toBeTruthy()
      }
    }
  })
})

describe('Mitmach-Erklärung zum Ordnen mit der Hälfte', () => {
  it('Hälfte und gemischt: drei Karten; gleicher Nenner/Zähler behalten ihre Erklärung', () => {
    const alle = aufgabenPool.filter((a) => a.vorlage === 'bruch-ordnen')
    expect(alle.length).toBeGreaterThan(0)
    for (const a of alle) {
      if (a.id.startsWith('bruch-ordnen-haelfte') || a.id.startsWith('bruch-ordnen-gemischt')) {
        const k = a.erklaerung.wahlMitmach!.karten
        expect(k).toHaveLength(3)
        for (const c of k) expect(c.optionen[c.richtig]).toBeTruthy()
      } else {
        expect(a.erklaerung.mitmachVergleich).toBeTruthy()
      }
    }
  })
})

describe('Mitmach-Erklärung zu Verschieden rechnen und Ergebnis kürzen', () => {
  it('drei Karten, gültige Antworten', () => {
    for (const v of ['verschieden-rechnen', 'ergebnis-kuerzen']) {
      const alle = alte.filter((a) => a.vorlage === v)
      expect(alle.length, v).toBeGreaterThan(0)
      for (const a of alle) {
        const k = a.erklaerung.wahlMitmach!.karten
        expect(k).toHaveLength(3)
        for (const c of k) {
          expect(new Set(c.optionen).size).toBe(c.optionen.length)
          expect(c.optionen[c.richtig]).toBeTruthy()
        }
      }
    }
  })
})
