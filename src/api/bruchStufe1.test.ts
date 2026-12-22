import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'

const von = (v: string, s: number) => aufgabenPool.filter((a) => a.vorlage === v && a.schwierigkeit === s)
const brueche = (t: string) => [...t.matchAll(/\{(\d+)\|(\d+)\}/g)].map((m) => [Number(m[1]), Number(m[2])])

describe('Brüche, Level 1: Bruch färben und Zähler und Nenner', () => {
  it('jede Schwierigkeit hat genug verschiedene Aufgaben', () => {
    for (const v of ['bruch-faerben', 'zaehler-nenner']) for (const s of [1, 2, 3]) {
      const l = von(v, s)
      expect(new Set(l.map((a) => a.frage)).size, `${v} ${s}`).toBe(l.length)
      expect(l.length, `${v} ${s}`).toBeGreaterThanOrEqual(36)
    }
  })
  it('Bruch färben: Die Lösung lässt genau so viele Teile weiss, wie in der Frage steht', () => {
    for (const a of [...von('bruch-faerben', 2), ...von('bruch-faerben', 3)]) {
      const f = a.faerben!, b = brueche(a.frage), [w, n] = b[b.length - 1]
      expect([n, n - f.k], a.id).toEqual([f.n, w])
      expect(f.fest ?? 0, a.id).toBe(b.length > 1 ? b[0][0] : 0)
      /* Der typische Denkfehler darf nie zufällig stimmen */
      expect(f.k - (f.fest ?? 0), a.id).not.toBe(w)
    }
  })
  it('Zähler und Nenner: Die Antworten stimmen, sind verschieden und verraten die Lösung nicht', () => {
    for (const a of von('zaehler-nenner', 1)) {
      const [[k, n]] = brueche(a.frage)
      expect(a.antworten[a.richtig].text, a.id).toBe(String(a.frage.includes('Nenner') ? n : k))
      expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4)
      for (const x of a.antworten) if (x !== a.antworten[a.richtig]) expect(x.feedback!.match(/\d+/g) ?? [], a.id).not.toContain(a.antworten[a.richtig].text)
    }
    for (const a of von('zaehler-nenner', 2)) { const [[k, n]] = brueche(a.frage), x = Number(/die (\d+)\?/.exec(a.frage)![1]); expect(a.antworten[a.richtig].text, a.id).toBe(x === n ? `Das Bild hat ${n} gleich grosse Teile.` : `${k} Teile sind gefärbt.`) }
    for (const a of von('zaehler-nenner', 3)) {
      const e = a.eingabe!, z = a.frage.match(/\d+/g)!.map(Number)
      if (a.frage.includes('kleiner')) expect([e.nenner, e.zaehler], a.id).toEqual([z[0], z[0] - z[1]])
      else expect([e.zaehler, e.nenner], a.id).toEqual([z[0], z[0] * (a.frage.includes('doppelt') ? 2 : a.frage.includes('dreimal') ? 3 : 4)])
    }
  })
})
