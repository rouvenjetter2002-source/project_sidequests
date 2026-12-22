import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { erklaerungFuer } from './erklaerungAufgabe'
import { LERNZIELE_BRUECHE } from './lernziele'
import type { Aufgabe } from './types'

type B = [number, number]
const ggt = (a: number, b: number): number => (b ? ggt(b, a % b) : a)
const brueche = (t: string): B[] => [...t.matchAll(/\{(\d+)\|(\d+)\}/g)].map((m) => [Number(m[1]), Number(m[2])])
const gleich = (a: B, b: B) => a[0] * b[1] === b[0] * a[1]
const wert = (b: B) => b[0] / b[1]
const rechne = (p: B, z: string, q: B): B => (z === '+' ? [p[0] * q[1] + q[0] * p[1], p[1] * q[1]] : z === '−' ? [p[0] * q[1] - q[0] * p[1], p[1] * q[1]] : z === '·' ? [p[0] * q[0], p[1] * q[1]] : [p[0] * q[1], p[1] * q[0]])
const von = (v: string): Aufgabe[] => aufgabenPool.filter((a) => a.vorlage === v)
const neu = (v: string) => { const l = von(v).filter((a) => a.id.includes('-neu-')); expect(l.length, v).toBeGreaterThanOrEqual(12); return l }
const eingabe = (a: Aufgabe): B => [a.eingabe!.zaehler, a.eingabe!.nenner]
const gekuerzt = (b: B) => ggt(b[0], b[1]) === 1

describe('Brüche: genug Aufgaben in jeder Schwierigkeit', () => {
  it('mindestens 12 leichte, mittlere und schwere pro Aufgabentyp, jede Kennung nur einmal', () => {
    for (const l of LERNZIELE_BRUECHE) for (const v of l.vorlagen) for (const s of [1, 2, 3]) expect(von(v).filter((a) => a.schwierigkeit === s).length, `${v} ${s}`).toBeGreaterThanOrEqual(12)
    const ids = aufgabenPool.filter((a) => a.themaId === 'm2').map((a) => a.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('Brüche: neue Aufgaben neu nachgerechnet', () => {
  it('Brüche sagen', () => {
    const Z = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf']
    const N = ['Siebtel', 'Achtel', 'Neuntel', 'Zehntel', 'Elftel', 'Zwölftel', 'Dreizehntel', 'Vierzehntel', 'Fünfzehntel', 'Sechzehntel']
    for (const a of neu('bruch-sprechen')) { const [, z, n] = /«(\S+) (\S+)»/.exec(a.frage)!; expect(eingabe(a), a.id).toEqual([Z.indexOf(z), N.indexOf(n) + 7]) }
  })
  it('jede neue Aufgabe hat einen eigenen Weg, der bei ihrer Antwort endet', () => {
    for (const a of aufgabenPool.filter((x) => x.themaId === 'm2' && x.id.includes('-neu-'))) {
      const k = erklaerungFuer(a)!.karten
      expect(k.length, a.id).toBeGreaterThanOrEqual(4)
      expect(k[k.length - 2].richtig, a.id).toBe(a.eingabe ? eingabe(a).join('|') : a.antworten[a.richtig].text)
      expect(k[k.length - 1].neu, a.id).toBe(true)
      expect(k[k.length - 1].auftrag, a.id).not.toBe(k[k.length - 2].auftrag)
    }
  })
  it('keine Antwort hat den Zähler 0', () => {
    for (const a of aufgabenPool.filter((x) => x.themaId === 'm2')) for (const x of a.antworten) expect(x.text, a.id).not.toMatch(/\{0\|/)
  })
  it('dazwischen: genau eine Zahl passt', () => {
    for (const v of ['bruch-vergleichen', 'bruch-vergleichen-zaehler']) for (const a of neu(v)) {
      const passt = (x: number) => { const l = brueche(a.frage.replace('{?', `{${x}`).replace('?}', `${x}}`)).map(wert); return a.frage.includes('<') ? l[0] < l[1] && l[1] < l[2] : l[0] > l[1] && l[1] > l[2] }
      expect(Array.from({ length: 40 }, (_, i) => i + 1).filter(passt), a.id).toEqual([a.zahl!.wert])
    }
  })
  it('gleichwertig, Grenze und Prozent', () => {
    for (const a of neu('gleichwertig')) { const N = Number(/\{\?\|(\d+)\}/.exec(a.frage)![1]), [p] = brueche(a.frage); expect(gleich(p, [a.zahl!.wert, N]), a.id).toBe(true); expect(N % p[1] && p[1] % N, a.id).toBeTruthy() }
    for (const a of neu('bruch-vergleichen-verschieden')) {
      const N = Number(/\{\?\|(\d+)\}/.exec(a.frage)![1]), [b] = brueche(a.frage), r = a.zahl!.wert, kleiner = a.frage.includes('ist kleiner')
      const passt = (x: number) => (kleiner ? x * b[1] < b[0] * N : x * b[1] > b[0] * N)
      expect([passt(r), passt(kleiner ? r + 1 : r - 1)], a.id).toEqual([true, false])
    }
    for (const a of neu('bruch-dezimal-prozent')) {
      if (a.zahl) expect(gleich(brueche(a.frage)[0], [a.zahl.wert, 100]), a.id).toBe(true)
      else { expect(gleich(eingabe(a), [Number(/(\d+) %/.exec(a.frage)![1]), 100]), a.id).toBe(true); expect(gekuerzt(eingabe(a)), a.id).toBe(true) }
    }
  })
  it('rechnen, Kehrbruch und Fehler verbessern', () => {
    for (const a of neu('ergebnis-kuerzen')) { const [p, q] = brueche(a.frage); expect(gleich(eingabe(a), rechne(p, '+', q)) && gekuerzt(eingabe(a)), a.id).toBe(true) }
    for (const a of neu('teilen-kehrbruch-wahl')) { const [p, q] = brueche(a.frage); expect(gleich(rechne(p, ':', eingabe(a)), rechne(p, '·', q)), a.id).toBe(true) }
    for (const a of neu('fehler-finden')) {
      const [p, q, falsch] = brueche(a.frage), z = /\} (.) \{/.exec(a.frage)![1], r = rechne(p, z, q)
      expect(gleich(eingabe(a), r) && gekuerzt(eingabe(a)), a.id).toBe(true)
      expect(gleich(falsch, r), a.id).toBe(false)
    }
  })
  it('Geschichten: das Ergebnis passt zur Geschichte, und keine falsche Antwort ist gleich viel', () => {
    for (const a of neu('rechenart-erkennen')) {
      const [p, q] = brueche(a.frage)
      const werte = a.antworten.map((x) => { const [r, s] = brueche(x.text); return wert(rechne(r, /\} (.) \{/.exec(x.text)![1], s)) })
      const z = /füllt?|Stücke/.test(a.frage) && !/Krug/.test(a.frage) ? ':' : /davon|dieser Wiese/.test(a.frage) ? '·' : /ab\.|trinkt/.test(a.frage) ? '−' : '+'
      expect(werte[a.richtig], a.id).toBeCloseTo(wert(rechne(p, z, q)), 9)
      if (z === ':') expect(Math.abs(werte[a.richtig] - Math.round(werte[a.richtig])), a.id).toBeLessThan(1e-9)
      if (z === '−') expect(werte[a.richtig], a.id).toBeGreaterThan(0)
      expect(new Set(werte.map((x) => x.toFixed(6))).size, a.id).toBe(4)
    }
  })
  it('keine Rückmeldung nach dem ersten Fehler nennt die Lösung', () => {
    for (const a of aufgabenPool.filter((x) => x.themaId === 'm2' && x.id.includes('-neu-'))) {
      const loesung = a.antworten[a.richtig].text
      const texte = a.eingabe ? Object.values(a.eingabe.rueck) : a.zahl ? [a.zahl.rueck.sonst] : a.antworten.filter((_, i) => i !== a.richtig).map((x) => x.feedback ?? '')
      for (const t of [...texte, ...a.hinweise]) if (a.zahl) expect(t, a.id).not.toMatch(new RegExp(`(= |Lösung ist )${loesung}\\b`)); else expect(t, a.id).not.toContain(loesung)
    }
  })
})
