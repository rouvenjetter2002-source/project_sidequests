import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { eingabeStimmt, erklaerungFuer, HEFT_WEGE } from './erklaerungAufgabe'
import type { ErkKarte } from './erklaerungKarte'
import type { Aufgabe } from './types'
import { buchstaben, stuecke, wertVon } from './termRechner'

/* Beim Kind sind die Antworten gemischt: Die richtige steht hier nie vorne */
const alle = aufgabenPool.filter((a) => (a.vorlage ?? '') in HEFT_WEGE).map((a) => (a.antworten.length > 1 ? { ...a, antworten: [...a.antworten.slice(1), a.antworten[0]], richtig: (a.richtig + a.antworten.length - 1) % a.antworten.length } : a))
const wege = alle.map((a) => { const karten = erklaerungFuer(a)!.karten; return { a, karten, weg: karten.slice(0, -1) } })
const heft = (k: ErkKarte) => (k.bild?.art === 'heft' ? k.bild.h : null)

/** Rechnet eine Seite einer Gleichung aus. null: Das ist keine reine Rechnung (Worte, Buchstaben, «?») */
function wert(t: string): number | null {
  const s = t.trim().replace(/(\d+) (?=\{)/g, '$1+').replace(/\{(\d+)\|(\d+)\}/g, '($1/$2)').replace(/ und /g, '+').replace(/ %/g, '/100').replace(/⋅/g, '*').replace(/−/g, '-').replace(/:/g, '/')
  if (!/^[\d+\-*/(). ]+$/.test(s) || !/\d/.test(s)) return null
  try { return Function(`return (${s})`)() as number } catch { return null }
}
/** Mit Buchstaben: Kommen auf beiden Seiten dieselben vor, müssen beide Seiten für jede Zahl gleich sein */
function falscherTerm(t: string): string | null {
  /* Was Mia, Ben usw. behaupten, darf falsch sein */
  if (/^(Lena|Ben|Mia|Noah|Tim|Sara): /.test(t)) return null
  for (const satz of t.split(/[.,;] |: |«|»|\n| und (?=.*=)| mit | bei |ergibt/)) {
    const s = satz.replace(/[.,]$/, '').split('=').map((x) => x.trim())
    for (let i = 1; i < s.length; i++) {
      const [x, y] = [s[i - 1], s[i]]
      if (/\?|…|[a-zäöü]{3}|\(\(/i.test(x + y) || !stuecke(x) || !stuecke(y)) continue
      const b = buchstaben(x).sort().join()
      if (!b || b !== buchstaben(y).sort().join()) continue
      for (const n of [2, 7]) { const w = Object.fromEntries(buchstaben(x).map((c, k) => [c, n * 12 + k * 60])); if (!(Math.abs(wertVon(x, w) - wertVon(y, w)) < 1e-6)) return satz }
    }
  }
  return null
}
function falscheGleichung(t: string): string | null {
  for (const satz of t.split(/[.,] |(?<=\}) und | und (?=\d+ [:−⋅+=])|: (?=\d+ [⋅:])|\n/)) {
    const seiten = satz.replace(/\.$/, '').replace(/ sind .*$/, '').split('=').map(wert)
    if (seiten.length > 1) for (let i = 1; i < seiten.length; i++) if (seiten[i] !== null && seiten[i - 1] !== null && Math.abs(seiten[i]! - seiten[i - 1]!) > 1e-9) return satz
  }
  return null
}
const antwort = (a: Aufgabe) => (a.eingabe ? `${a.eingabe.zaehler}|${a.eingabe.nenner}` : a.strahl ? String(a.strahl.z) : a.zahl?.term ? a.zahl.term.richtig : a.zahl ? String(a.zahl.wert) : a.antworten[a.richtig].svg ? `Bild ${'ABCD'[a.richtig]}` : a.antworten[a.richtig].text)

describe('Erklärungen mit Bild und Rechenzeilen', () => {
  it('jeder Weg hat 2 bis 5 Schritte und am Schluss eine andere Aufgabe', () => {
    for (const { a, karten } of wege) {
      /* Kopfrechnen: Ganz leichte Rechnungen haben nur eine Karte */
      expect(karten.length, a.id).toBeGreaterThanOrEqual(a.vorlage?.startsWith('kopf') ? 2 : 3)
      expect(karten.length, a.id).toBeLessThanOrEqual(6)
      expect(karten.map((k) => !!k.neu), a.id).toEqual(karten.map((_, i) => i === karten.length - 1))
      expect(karten[karten.length - 1].auftrag + karten[karten.length - 1].richtig + JSON.stringify(karten[karten.length - 1].bild), a.id).not.toBe(karten[karten.length - 2].auftrag + karten[karten.length - 2].richtig + JSON.stringify(karten[karten.length - 2].bild))
      for (const k of karten) {
        expect(eingabeStimmt(k, k.richtig), `${a.id} ${k.titel}`).toBe(true)
        if (k.wahl) { expect(k.wahl, `${a.id} ${k.titel}`).toContain(k.richtig); expect(k.wahl.length, `${a.id} ${k.titel}`).toBeGreaterThan(1); expect(new Set(k.wahl).size).toBe(k.wahl.length) }
        if (k.art === 'zahl') expect(k.richtig, `${a.id} ${k.titel}`).toMatch(/^-?\d+(\.\d+)?$/)
        if (k.art === 'bruch') expect(k.richtig, `${a.id} ${k.titel}`).toMatch(/^\d+\|\d+$/)
      }
    }
  })
  it('der Weg endet bei der Antwort der Aufgabe', () => {
    for (const { a, weg } of wege) if (!a.ordnen && !a.eingabe2 && !a.tabelle && !a.tabelleFehler) expect(weg[weg.length - 1].richtig, a.id).toBe(antwort(a))
  })
  it('jede Rechnung stimmt: in Zeilen, Lob und Lösung', () => {
    for (const { a, karten } of wege) for (const k of karten) for (const t of [k.loesung, k.lob, ...(heft(k)?.zeilen ?? []).flatMap((z) => [z.t, z.d ?? ''])]) {
      expect(falscheGleichung(t), `${a.id} ${k.titel}: ${t}`).toBeNull()
      expect(falscherTerm(t), `${a.id} ${k.titel}: ${t}`).toBeNull()
      expect(t, a.id).not.toMatch(/undefined|NaN|Infinity|\d\.\d{5}/)
    }
  }, 30_000)
  it('kein Tipp, kein Auftrag und keine offene Zeile verrät die Antwort', () => {
    for (const { a, weg } of wege) for (const k of weg) {
      if (k.art !== 'zahl' && k.art !== 'bruch') continue
      const r = k.art === 'bruch' ? `{${k.richtig}}` : k.richtig
      const falsch = k.art === 'bruch' ? ['98|99', k.richtig.split('|').reverse().join('|')] : ['99', '997']
      for (const e of falsch.filter((x) => x !== k.richtig)) {
        const t = k.tippZu?.(e) ?? k.tipp
        expect(t.length, `${a.id} ${k.titel}`).toBeGreaterThan(9)
        if (k.art === 'bruch') expect(t, `${a.id} ${k.titel}`).not.toContain(r)
        /* «gibt 12»: Ein Ergebnis steht nie im Tipp */
        else expect(t, `${a.id} ${k.titel}`).not.toMatch(new RegExp(`(= |ergibt |sind es |Antwort ist )${r.replace('.', '\\.')}\\b`))
      }
      for (const z of heft(k)?.zeilen ?? []) if (z.d) expect(z.t, `${a.id} ${k.titel}`).toMatch(/\?/)
    }
  })
  it('Wachstum erkennen: die Sprünge im Weg sind die Sprünge der Aufgabe', () => {
    for (const a of aufgabenPool.filter((x) => x.vorlage === 'wachstum-erkennen')) {
      const liste = /Die Sprünge sind ([\d, ]+)\./.exec(a.antworten[a.richtig].feedback)![1].split(', ')
      const k = erklaerungFuer(a)!.karten
      expect([k[0].richtig, k[1].richtig], a.id).toEqual([liste[0], liste.at(-1)])
    }
  })
  it('Sprache: keine doppelten Leerzeichen, richtige Satzzeichen, kein ß', () => {
    for (const { a, karten } of wege) for (const k of karten) for (const t of [k.auftrag, k.tipp, k.lob, k.loesung]) {
      expect(t, `${a.id} ${k.titel}`).not.toMatch(/ß| {2}|\.\.(?!\.)| [.,!?](?!\d)(?=\s|$)(?<! \?)/)
      expect(t, `${a.id} ${k.titel}`).not.toMatch(/\b1 (Teile|Abschnitte|Gruppen|Kästchen sind|Spalten|Zeilen)\b/)
    }
  })
})
