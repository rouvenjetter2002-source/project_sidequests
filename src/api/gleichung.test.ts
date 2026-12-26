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

const L1 = GLEICHUNG_VORLAGEN.filter((v) => v.startsWith('gleichung1-'))

describe('Gleichungen', () => {
  it('hat genug verschiedene Aufgaben', () => {
    for (const v of GLEICHUNG_VORLAGEN) for (const s of [1, 2, 3]) expect(new Set(von(v, s).map((a) => a.frage + JSON.stringify(a.spiel ?? a.antworten))).size, `${v} ${s}`).toBeGreaterThanOrEqual(30)
    for (const n of [1, 2, 3]) expect(alle.filter((a) => a.stufe === n).length).toBeGreaterThanOrEqual(400)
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
      if (s.art !== 'gZahl' && s.art !== 'gSchloss' && s.art !== 'gProbe') continue
      expect(new Set(s.fehler.map((f) => f.wert)).size).toBe(s.fehler.length)
      for (const f of s.fehler) { const p = pruefeSpielG(s, [String(f.wert)]); expect(p.richtig).toBe(false); expect(p.rueck).toBe(f.text) }
      for (const t of [...s.fehler.map((f) => f.text), ...(s.art === 'gZahl' ? [s.tipp] : []), ...a.hinweise!]) expect(zahlen(t), `${a.id}: ${t}`).not.toContain(s.wert)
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
      expect(k.length, a.id).toBeLessThanOrEqual(L1.includes(a.vorlage!) ? 4 : 5)
      expect(k[k.length - 1].auftrag).toBe(a.frage)
      for (const x of k) { if (x.wahl) { expect(x.wahl).toContain(x.richtig); expect(new Set(x.wahl).size).toBe(x.wahl.length) } if (x.art === 'zahl' && !/er-Reihe|^Rechne \d+ − |^Vergleiche /.test(x.tipp)) expect(zahlen(x.tipp), `${a.id}: ${x.tipp}`).not.toContain(Number(x.richtig)) }
    }
  })
  it('Quizfragen haben vier verschiedene Antworten', () => {
    for (const a of gleichungAuswahl()) { expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4); if (/Lücke\?$/.test(a.frage)) expect(a.frage).toContain('□') }
  })
})

/** Unabhängig vom Programm gerechnet: x einsetzen, Klammer zuerst, dann «rechne» */
const mit = (term: string, x: number) => rechne(term.replace(/\u00a0/g, ' ').replace(/(\d)\(x ([+−]) (\d+)\)/, (_, a, z, k) => `${a} ⋅ ${z === '+' ? x + Number(k) : x - Number(k)}`).replace(/x\(x ([+−]) (\d+)\)/, (_, z, k) => `${x} ⋅ ${z === '+' ? x + Number(k) : x - Number(k)}`).replace(/(\d)x/g, `$1 ⋅ ${x}`).replace(/x/g, String(x)))
const loest = (g: string, x: number) => { const [l, r] = g.split(/\s=\s/); return mit(l, x) === mit(r, x) }

describe('Gleichungen, Level 2', () => {
  it('Schloss: nur ein Schlüssel passt', () => {
    for (const a of von('gleichung2-schloss')) {
      const s = a.spiel!
      if (s.art !== 'gSchloss') throw new Error(a.id)
      expect(new Set(s.schluessel).size).toBe(4)
      expect(s.schluessel.filter((n) => loest(a.frage.split('? ')[1], n)), a.frage).toEqual([s.wert])
      for (const n of s.schluessel) if (n !== s.wert) expect(pruefeSpielG(s, [String(n)]).rueck, a.id).not.toBe('')
    }
  })
  it('Gleichung gesucht: genau die richtigen Gleichungen stimmen', () => {
    for (const a of von('gleichung2-gesucht', 1)) expect(a.antworten.map((x) => loest(x.text, Number(/x = (\d+)/.exec(a.frage)![1]))), a.id).toEqual([true, false, false, false])
    for (const a of von('gleichung2-gesucht', 2)) {
      const s = a.spiel!
      if (s.art !== 'gKreuz') throw new Error(a.id)
      const gut = s.gleichungen.map((g) => loest(g, s.wert))
      expect(spielLoesungG(s).map(Boolean), a.id).toEqual(gut)
      expect([2, 3]).toContain(gut.filter(Boolean).length)
      expect(pruefeSpielG(s, gut.map(() => 'x')).rueck).toContain('Mindestens eine')
      expect(pruefeSpielG(s, gut.map((g, i) => (g && gut.indexOf(true) === i ? 'x' : ''))).rueck).toContain('Es fehlt')
    }
    for (const a of von('gleichung2-gesucht', 3)) { const s = a.spiel as { rechnung: string }; expect(loest(s.rechnung.replace('□', String(wert(a))), Number(/Lösung x = (\d+)/.exec(a.frage)![1])), a.id).toBe(true) }
  })
  it('Ausprobieren: genau eine Lösung zwischen 1 und 200', () => {
    for (const a of von('gleichung2-probe')) {
      const s = a.spiel!, g = a.frage.split('Ausprobieren: ')[1].split('.')[0]
      if (s.art !== 'gProbe') throw new Error(a.id)
      expect(Array.from({ length: 200 }, (_, i) => i + 1).filter((n) => loest(g, n)), a.frage).toEqual([s.wert])
      expect(s.start).not.toBe(s.wert)
    }
  })
  it('Probeversuche zählen nicht als Antwort', () => {
    const s = { art: 'gProbe' as const, term: '2x + 3', ziel: 17, wert: 7, start: 5, fehler: [] }
    expect(spielBereitG(s, ['', '7', '', '', ''])).toBe(false)
    expect(pruefeSpielG(s, ['14', '7', '', '', '']).rueck).toBe('Mit 14 gibt es 2 ⋅ 14 + 3 = 31. Das ist zu hoch.')
    expect(pruefeSpielG(s, ['7', '5', '9', '', '']).richtig).toBe(true)
  })
  it('Treffen: beide Terme sind nur bei der Lösung gleich', () => {
    for (const a of von('gleichung2-treffen')) {
      const [, l, r] = /sind (.+) und (.+) gleich gross/.exec(a.frage)!
      expect(Array.from({ length: 100 }, (_, i) => i + 1).filter((n) => mit(l, n) === mit(r, n)), a.frage).toEqual([wert(a)])
      expect((a.spiel as { tabelle: { zeilen: number[] } }).tabelle.zeilen).not.toContain(wert(a))
    }
  })
  it('die Erklärungen setzen nie die gesuchte Zahl ein', () => {
    for (const a of [...von('gleichung2-schloss'), ...von('gleichung2-probe'), ...von('gleichung2-treffen'), ...von('gleichung3-taste')]) {
      const w = (a.spiel as { wert: number }).wert
      for (const k of gleichungWeg(a).slice(0, -1)) { const g = k.bild?.art === 'gleichung' ? k.bild.g : null; if (g?.art === 'einsetzen') expect(g.x, a.id).not.toBe(w); if (g?.art === 'strahl') expect([g.x, g.x2]).not.toContain(w); if (g?.art === 'tabelle') expect(g.zeilen).not.toContain(w) }
    }
  })
})

/** Alle Lösungen zwischen 1 und 400 */
const loesungen = (g: string) => Array.from({ length: 400 }, (_, i) => i + 1).filter((n) => loest(g.replace(/\u00a0/g, ' '), n))
/** Die Gleichung mit x aus dem Fragetext */
const gleichungIn = (a: Aufgabe) => /((?:\d+ [−÷] x|\d*x|\d+\(x)[^.?]*? = \d+)/.exec(a.frage.replace(/\u00a0/g, ' '))![1]
const GEGEN: Record<string, string> = { '+': '−', '−': '+', '⋅': '÷', '÷': '⋅' }

describe('Gleichungen, Level 3', () => {
  it('jede Gleichung aus dem Fragetext hat genau eine Lösung, und die Rechnung im Rückweg stimmt', () => {
    for (const a of [...von('gleichung3-taste'), ...von('gleichung3-kette'), ...von('gleichung3-socken')]) {
      expect(loesungen(gleichungIn(a)), a.frage).toEqual([(a.spiel as { wert: number }).wert])
      for (const r of a.erklaerung!.schritte[0].text.replace(/\u00a0/g, ' ').matchAll(/([\d.]+ [+−⋅÷] [\d.]+) = ([\d.]+)/g)) if (!/÷ \d+ [+−]/.test(r[0])) expect(rechne(r[1]), `${a.id}: ${r[0]}`).toBeCloseTo(Number(r[2]))
    }
  })
  it('Schritte: Die Karten passen zur Gleichung und führen zurück zu x', () => {
    for (const a of alle.filter((x) => x.spiel?.art === 'gWeg')) {
      const s = a.spiel!
      if (s.art !== 'gWeg') continue
      const rechneMit = (start: number, l: string[]) => l.reduce((n, op) => rechne(`${n} ${op}`), start), ziel = Number(s.gleichung.split(' = ')[1])
      expect(rechneMit(s.wert, s.hin), a.id).toBe(ziel)
      expect(new Set(s.karten).size).toBe(s.karten.length)
      for (const p of s.plaetze) expect(s.karten).toContain(p)
      if (s.zeig === 'hin') expect(s.plaetze).toEqual(s.hin)
      else if (s.zeig === 'schuhe') expect(s.plaetze).toEqual([s.hin[1]])
      else { expect(s.plaetze).toEqual([...s.hin].reverse().map((op) => GEGEN[op[0]] + op.slice(1))); expect(rechneMit(ziel, s.plaetze)).toBe(s.wert) }
      // Jede falsche Karte hat einen Tipp, auch bei der richtigen Zahl
      s.plaetze.forEach((_, i) => s.karten.filter((k) => !s.plaetze.slice(0, i + 1).includes(k)).forEach((k) => {
        const p = pruefeSpielG(s, [...s.plaetze.map((x, j) => (j === i ? k : x)), String(s.wert)])
        expect(p.richtig).toBe(false); expect(p.rueck, `${a.id} ${i}|${k}`).not.toBe('')
      }))
    }
  })
  it('Domino: Zu jeder Gleichung passt genau ein Stein', () => {
    for (const a of von('gleichung3-domino', 1)) {
      const w = loesungen(gleichungIn(a))[0]
      expect(a.antworten.map((x) => rechne(x.text.split(' = ')[1]) === w), a.frage).toEqual([true, false, false, false])
    }
    for (const a of von('gleichung3-domino', 2)) { const s = a.spiel!; if (s.art !== 'gDomino') throw new Error(a.id); expect(s.gleichungen.map((g) => s.steine.filter((n) => loest(g, n))), a.id).toEqual(s.werte.map((w) => [w])) }
    for (const a of von('gleichung3-domino', 3)) {
      const s = a.spiel!
      if (s.art !== 'gZahlen') throw new Error(a.id)
      expect(a.frage.replace(/\u00a0/g, ' ')).toBe(`Löse beide Gleichungen: ${s.gleichungen.join(' und ')}`)
      s.gleichungen.forEach((g, i) => { const [l, r] = g.split(' = '); expect(mit(l, s.werte[i]), g).toBeCloseTo(Number(r)) })
      expect(pruefeSpielG(s, s.werte.map((w) => String(w).replace('.', ','))).richtig).toBe(true)
      const falsch = pruefeSpielG(s, ['1', '1'])
      expect(falsch.marken).toEqual(['fast', 'fast']); expect(falsch.rueck).toContain('Setze ein')
    }
  })
  it('Tipps zu anderen Zahlen setzen die Zahl ein', () => {
    const s = { art: 'gZahl' as const, name: 'x', wert: 42, einheit: '', tipp: '', gleichung: 'x ÷ 6 = 7', fehler: [] }
    expect(pruefeSpielG(s, ['36']).rueck).toBe('Setze ein: 36 ÷ 6 = 6, nicht\u00a07.')
    expect(pruefeSpielG({ ...s, gleichung: '4(x + 3) − 2 = 34', wert: 6 }, ['5']).rueck).toBe('Setze ein: 4 ⋅ (5 + 3) − 2 = 30, nicht\u00a034.')
    expect(pruefeSpielG({ ...s, gleichung: '50 − x = 18', wert: 32 }, ['60']).rueck).toContain('kleiner als null')
  })
})
