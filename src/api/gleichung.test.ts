import { describe, expect, it } from 'vitest'
import { GLEICHUNG_VORLAGEN, gleichungAufgaben, gleichungAuswahl, gleichungWeg } from './gleichungAufgaben'
import { pruefeSpielG, spielBereitG, spielLoesungG, summe, waageLoesungen } from './gleichungSpiel'
import { pruefeSpiel } from './grundSpiel'
import type { Aufgabe } from './types'

const alle = GLEICHUNG_VORLAGEN.flatMap((v) => gleichungAufgaben(v))
const von = (v: string, s?: number) => alle.filter((a) => a.vorlage === v && (!s || a.schwierigkeit === s))
const zahlen = (t: string) => (t.match(/\d+/g) ?? []).map(Number)
/** Rechnet einen Term aus: zuerst ⋅ und ÷, dann + und − */
const rechne = (t: string): number => t.replace(/−/g, '+ -').split('+').reduce((a, teil) => a + teil.trim().split(/\s*(?=[⋅÷])/).reduce((p, f, i) => { const n = Number(f.replace(/[⋅÷\s]/g, '')); return i ? (f[0] === '÷' ? p / n : p * n) : n }, 1), 0)
const wert = (a: Aufgabe) => (a.spiel?.art === 'gZahl' ? a.spiel.wert : NaN)

describe('Gleichungen, Level 1', () => {
  it('hat genug verschiedene Aufgaben', () => {
    for (const v of GLEICHUNG_VORLAGEN) for (const s of [1, 2, 3]) expect(new Set(von(v, s).map((a) => a.frage + JSON.stringify(a.spiel ?? a.antworten))).size, `${v} ${s}`).toBeGreaterThanOrEqual(30)
    expect(alle.length).toBeGreaterThanOrEqual(400)
  })
  it('Waage: Lösungen aus dem Fragetext nachgerechnet', () => {
    for (const a of von('gleichung1-waage', 1)) { const [l1, l2, r] = zahlen(a.frage); expect(r + wert(a)).toBe(l1 + l2) }
    for (const a of [...von('gleichung1-waage', 2), ...von('gleichung1-waage', 3)]) {
      const s = a.spiel!
      if (s.art !== 'gLegen' && s.art !== 'gSchieben') throw new Error(a.id)
      expect(zahlen(a.frage)).toEqual([...s.links, ...s.rechts])
      expect(waageLoesungen(s), a.id).toHaveLength(1)
      expect(s.links.length).toBeLessThanOrEqual(3)
      if (s.art === 'gSchieben') { const d = summe(s.links) - summe(s.rechts); expect(s.links).toContain(d); expect(s.links).toContain(d / 2) }
    }
  })
  it('Links wie rechts: genau eine Antwort passt, und die Lücke stimmt', () => {
    for (const a of von('gleichung1-gleich', 1)) {
      const links = rechne(a.frage.split('? ')[1].split('=')[0])
      expect(a.antworten.map((x) => rechne(x.text) === links), a.frage).toEqual([true, false, false, false])
      expect(new Set(a.antworten.map((x) => x.text)).size).toBe(4)
    }
    for (const a of [...von('gleichung1-gleich', 2), ...von('gleichung1-gleich', 3)]) {
      const [l, r] = (a.spiel as { rechnung: string }).rechnung.split(' = ')
      expect(rechne(r.replace('□', String(wert(a)))), a.id).toBe(rechne(l))
    }
  })
  it('Murmeln und Streifen: Lösungen aus dem Fragetext nachgerechnet', () => {
    for (const a of von('gleichung1-murmeln')) {
      const z = zahlen(a.frage), w = wert(a)
      if (a.schwierigkeit === 1) expect(z[0] * w).toBe(z[1])
      else if (a.schwierigkeit === 2) expect(z[0] * w + z[1]).toBe(z[2])
      else expect(z[0] * w + z[1], a.frage).toBe(z[2] * w + z[3])
    }
    for (const a of von('gleichung1-streifen')) {
      const z = zahlen(a.frage), w = wert(a)
      if (a.schwierigkeit === 1) expect(z[0] * w + z[1]).toBe(z[2])
      else if (a.schwierigkeit === 2) expect(w + w + z[1]).toBe(z[0])
      else expect(w + (a.frage.includes('dreimal') ? 3 : 2) * w + w + z[1]).toBe(z[0])
    }
  })
  it('prüft richtig, und die Tipps verraten nichts', () => {
    for (const a of alle) {
      const s = a.spiel
      if (!s) continue
      expect(pruefeSpiel(s, spielLoesungG(s as never)).richtig, a.id).toBe(true)
      if (s.art !== 'gZahl') continue
      expect(new Set(s.fehler.map((f) => f.wert)).size).toBe(s.fehler.length)
      for (const f of s.fehler) { const p = pruefeSpielG(s, [String(f.wert)]); expect(p.richtig).toBe(false); expect(p.rueck).toBe(f.text) }
      for (const t of [...s.fehler.map((f) => f.text), s.tipp, ...a.hinweise!]) expect(zahlen(t), `${a.id}: ${t}`).not.toContain(s.wert)
    }
  })
  it('die Waage sagt nach einem Fehler, wohin sie kippt', () => {
    const s = { art: 'gLegen' as const, links: [10, 5], rechts: [6], auswahl: [2, 4, 5, 8] }
    expect(spielBereitG(s, ['x', '', '', ''])).toBe(false)
    expect(pruefeSpielG(s, ['', '', 'x', 'x']).rueck).toBe('Links liegen 15 kg, rechts jetzt 19 kg. Die Waage kippt nach rechts.')
    expect(pruefeSpielG(s, ['', 'x', 'x', '']).richtig).toBe(true)
  })
  it('Erklärungen: höchstens vier Karten, am Schluss die eigene Aufgabe', () => {
    for (const a of alle) {
      const k = gleichungWeg(a)
      expect(k.length, a.id).toBeLessThanOrEqual(4)
      expect(k[k.length - 1].auftrag).toBe(a.frage)
      for (const x of k) { if (x.wahl) { expect(x.wahl).toContain(x.richtig); expect(new Set(x.wahl).size).toBe(x.wahl.length) } if (x.art === 'zahl' && !/er-Reihe|^Rechne \d+ − /.test(x.tipp)) expect(zahlen(x.tipp), `${a.id}: ${x.tipp}`).not.toContain(Number(x.richtig)) }
    }
  })
  it('Quizfragen haben vier verschiedene Antworten', () => {
    for (const a of gleichungAuswahl()) { expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4); expect(a.frage).not.toMatch(/Lücke\?$/) }
  })
})
