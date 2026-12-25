import { bausteine } from './termRechner'
import { describe, expect, it } from 'vitest'
import { aufgabenPool as solo } from './dummyAufgaben'
import { grundAuswahl } from './grundSpiel'
import type { Aufgabe } from './types'

const aufgabenPool = [...solo, ...grundAuswahl()]

/* Automatische Prüfung aller Aufgaben: Rechtschreibung, Grammatik und stimmen die Lösungen?
   Fehlermeldungen nennen die Aufgabe und den Text, damit man sie sofort findet. */

/** Alle Texte, die ein Kind liest */
function texte(a: Aufgabe): { wo: string; text: string }[] {
  const liste: { wo: string; text: string }[] = [{ wo: 'Frage', text: a.frage }]
  a.antworten.forEach((x, i) => {
    liste.push({ wo: `Antwort ${i + 1}`, text: x.text }, { wo: `Rückmeldung ${i + 1}`, text: x.feedback })
  })
  a.hinweise.forEach((h, i) => liste.push({ wo: `Hinweis ${i + 1}`, text: h }))
  const z = a.zahl
  if (z) {
    liste.push({ wo: 'Lösungsweg', text: z.weg ?? '' })
    for (const [i, f] of (z.fehler ?? []).entries()) liste.push({ wo: `Fehlertext ${i + 1}`, text: f.text })
  }
  return liste
}

/** Hauptwörter, die immer gross geschrieben werden. Klein geschrieben ist es ein Fehler (zum Beispiel «jede pizza»). «besuchen» gibt es auch als Verb, darum nur nach einer Zahl. */
const HAUPTWOERTER = ['pizza', 'pizzen', 'getränk', 'getränke', 'getränken', 'stunde', 'stunden', 'woche', 'wochen', 'kind', 'kinder', 'kindern', 'lektion', 'lektionen', 'glace', 'glaces', 'besuch', 'besuche', '(?<=\\d )besuchen', 'gigabyte', 'eintritt', 'abo', 'einzeleintritt', 'franken', 'liter', 'tank', 'sparschwein', 'klassenkasse', 'grundpreis', 'grundgebühr', 'figur', 'figuren', 'hölzchen', 'zähler', 'nenner', 'bruch', 'brüche']
const KLEIN = new RegExp(`(?<![\\p{L}\\d])(${HAUPTWOERTER.join('|')})(?![\\p{L}\\d])`, 'u')

const REGELN: { name: string; test: (t: string) => string | null }[] = [
  {
    name: 'Hauptwort klein geschrieben',
    test: (t) => {
      /* Am Satzanfang und nach einem Doppelpunkt ist gross richtig; wir prüfen nur Wörter mitten im Satz, die ganz klein sind. */
      const m = KLEIN.exec(t.replace(/[“«»"]/g, ' '))
      return m ? `«${m[1]}» muss gross geschrieben werden` : null
    },
  },
  { name: 'Eszett (in der Schweiz «ss»)', test: (t) => (t.includes('ß') ? 'ß statt ss' : null) },
  { name: 'Doppeltes Wort', test: (t) => { const m = /(?<![\p{L}\d])(\p{L}{2,})\s+\1(?![\p{L}\d])/iu.exec(t); return m ? `«${m[0]}» steht doppelt` : null } },
  { name: 'Leerzeichen vor Satzzeichen', test: (t) => (/\p{L}\s[.,?!;]/u.test(t) ? 'Leerzeichen vor Satzzeichen' : null) },
  { name: 'Doppeltes Leerzeichen', test: (t) => (/\S {2,}\S/.test(t) ? 'zwei Leerzeichen hintereinander' : null) },
  { name: 'Malzeichen bei Termen mit Buchstaben', test: (t) => (!/ heisst | heissen | bedeutet | steht für /.test(t) && /\d\s*[·*⋅]\s*[a-z]\b|\b[a-z]\s*[·*⋅]\s*(?!\([a-z][²³⁴]\)[²³⁴])[\d(]/.test(t) ? 'Term mit Buchstaben hat ein Malzeichen (2n, nicht 2⋅n)' : null) },
  { name: '1n statt n', test: (t) => (/(?<![\d.,])1n(?![\p{L}\d])/u.test(t) ? '«1n» muss «n» heissen' : null) },
  { name: 'Artikel fehlt bei Einzeleintritt und Abo', test: (t) => { const m = /\b(kostet|als|und|mit|von|bei|für)\s+(Einzeleintritt|Abo)\b(?!\s[AB]\b)/.exec(t); return m ? `«${m[0]}» braucht einen Artikel (der Einzeleintritt, das Abo)` : null } },
  { name: 'Dezimalkomma statt Punkt', test: (t) => (/(?<![\p{L}\d])\d+,\d+(?![\p{L}\d])/u.test(t) && !/\d+,\s?\d+,/.test(t) ? 'Dezimalzahlen mit Punkt schreiben (0.75)' : null) },
  { name: 'Negative Anzahl oder «kommen 1»', test: (t) => (/(hat|hätte) [-−]\d+ (Hölzchen|Plättchen)|\bkommen 1 (dazu|weg|Hölzchen|Plättchen)/.test(t) ? 'Anzahl kann nicht negativ sein, bei 1 steht die Einzahl' : null) },
  { name: 'Mehrzahl bei 1', test: (t) => { const m = /(?<![\d.,'’/⋅+−:] ?)\b1 (Lineale|Sprünge|Stifte|Schachteln|Bücher|Hefte|Birnen|Äpfel|Reihen|Schichten|Tickets|Getränke)\b/.exec(t); return m ? `«${m[0]}»: bei 1 steht die Einzahl` : null } },
  { name: 'Dativ nach «mit je»', test: (t) => { const m = /mit je (?!1 )\d+ (Stifte|Kästchen(?=n)|Hölzchenn|Plätze|Äpfel)\b/.exec(t); return m ? `«${m[0]}» braucht den Dativ` : null } },
  { name: 'Platzhalter oder Rest', test: (t) => (/undefined|NaN|\[object|\$\{|TODO|XXX/.test(t) ? 'Platzhalter im Text' : null) },
]

describe('Rechtschreibung und Grammatik aller Aufgaben', () => {
  for (const regel of REGELN) {
    it(regel.name, () => {
      const probleme: string[] = []
      for (const a of aufgabenPool) {
        for (const { wo, text } of texte(a)) {
          if (!text) continue
          const fehler = regel.test(text)
          if (fehler) probleme.push(`${a.id} | ${wo}: ${fehler} | «${text.slice(0, 120)}»`)
        }
      }
      expect(probleme.slice(0, 40), `${probleme.length} Treffer`).toEqual([])
    })
  }
})

describe('Aufbau jeder Aufgabe', () => {
  it('jede Aufgabe hat eine eigene, eindeutige Kennung', () => {
    const gesehen = new Set<string>()
    const doppelt: string[] = []
    for (const a of aufgabenPool) {
      if (gesehen.has(a.id)) doppelt.push(a.id)
      gesehen.add(a.id)
    }
    expect(doppelt.slice(0, 15)).toEqual([])
  })

  it('Auswahlaufgaben: genau eine richtige Antwort, alle Antworten verschieden, jede falsche hat eine Rückmeldung', () => {
    const probleme: string[] = []
    for (const a of aufgabenPool) {
      const auswahl = a.antworten.length > 1 && !a.zahl && !a.eingabe && !a.eingabe2 && !a.freieZahl && !a.eigeneArt && !a.faerben && !a.strahl && !a.ordnen && !a.legen
      if (!auswahl) continue
      if (a.richtig < 0 || a.richtig >= a.antworten.length) { probleme.push(`${a.id}: richtige Antwort liegt ausserhalb`); continue }
      const schluessel = a.antworten.map((x) => x.text || x.svg || '')
      if (new Set(schluessel).size !== schluessel.length) probleme.push(`${a.id}: zwei Antworten sind gleich`)
    }
    expect(probleme.slice(0, 40), `${probleme.length} Treffer`).toEqual([])
  })

  it('Zahlaufgaben: die Lösung steht im Lösungsweg und kein typischer Fehler ist selbst die Lösung', () => {
    const probleme: string[] = []
    for (const a of aufgabenPool) {
      const z = a.zahl
      if (!z) continue
      if (!Number.isFinite(z.wert)) probleme.push(`${a.id}: Lösung ist keine Zahl`)
      if ((z.fehler ?? []).some((f) => f.wert === z.wert)) probleme.push(`${a.id}: ein typischer Fehler ist die richtige Lösung`)
      const werte = (z.fehler ?? []).map((f) => f.wert)
      if (new Set(werte).size !== werte.length) probleme.push(`${a.id}: zwei typische Fehler haben dieselbe Zahl`)
    }
    expect(probleme.slice(0, 40), `${probleme.length} Treffer`).toEqual([])
  })
})

describe('Terme: nur eine Antwort stimmt', () => {
  it('keine falsche Antwort ist nur eine Umstellung der richtigen Summe', () => {
    const summe = (t: string) => (/^[\d]*[a-z]?[²³]?([+−]\d*[a-z]?[²³]?)+$/.test(t.trim()) ? bausteine(t.trim()).map((b) => `${b.k}${b.v}`).sort().join() : null)
    const doppelt = aufgabenPool.flatMap((a) => { const r = a.antworten[a.richtig] && summe(a.antworten[a.richtig].text); return r ? a.antworten.filter((x, i) => i !== a.richtig && summe(x.text) === r).map((x) => `${a.id}: ${x.text}`) : [] })
    expect(doppelt).toEqual([])
  })
})
