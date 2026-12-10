import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'

describe('Mitmach-Erklärung zum Addieren und Subtrahieren', () => {
  const vorlagen = ['addieren-bild', 'addieren-eingabe', 'subtrahieren-bild', 'subtrahieren-eingabe']
  it('alle Aufgaben dieser Vorlagen haben sie, mit kleinen gültigen Zahlen', () => {
    for (const v of vorlagen) {
      const alle = aufgabenPool.filter((a) => a.vorlage === v)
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
      const alle = aufgabenPool.filter((a) => a.vorlage === v)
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
    const alle = aufgabenPool.filter((a) => a.vorlage === 'teilen-ganze-bild' && a.erklaerung.rechnenMitmach)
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

describe('Mitmach-Erklärung zu Bruch mal Bruch', () => {
  it('kleine Zahlen, Ergebnis nicht kürzbar', () => {
    for (const v of ['mal-bruch-bild', 'mal-bruch-eingabe']) {
      const alle = aufgabenPool.filter((a) => a.vorlage === v)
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
      const alle = aufgabenPool.filter((a) => a.vorlage === v)
      expect(alle.length, v).toBeGreaterThan(0)
      for (const a of alle) {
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
