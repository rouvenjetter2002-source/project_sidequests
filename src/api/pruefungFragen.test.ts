import { describe, expect, it } from 'vitest'
import { PRUEFUNGEN, pruefungenBauen, vorschlag } from './pruefungFragen'
import type { Niveau } from './types'

const NIVEAUS: Niveau[] = ['leicht', 'mittel', 'schwer']
const LAEUFE = [1, 77, 4711, 991234567]

for (const p of PRUEFUNGEN) for (const niveau of NIVEAUS) {
  describe(`${p.name}, ${p.klasse}, ${niveau}`, () => {
    const klasse = LAEUFE.map((lauf) => pruefungenBauen(p.id, Array.from({ length: 30 }, () => niveau), lauf))
    const alle = klasse.flat(2)
    it('hat 10 Fragen mit 2 oder 3 Teilen', () => {
      for (const blatt of klasse.flat()) expect(blatt.map((f) => f.frage.teile.length).filter((n) => n === 2 || n === 3)).toHaveLength(10)
    })
    it('prüft jedes Lernziel-Paar mit Eingaben, nicht nur mit Auswahl', () => {
      for (const blatt of klasse.flat()) expect(blatt.flatMap((f) => f.frage.teile).filter((t) => t.art === 'wahl').length).toBeLessThanOrEqual(6)
    })
    it('zeigt dem Kind keine Lösung, keine Hinweise und keine Tipps', () => {
      const erlaubt = ['frage', 'art', 'punkte', 'antworten', 'etikett', 'feld', 'figuren', 'quadrate', 'beet', 'graph', 'folge', 'tabelle']
      for (const f of alle) for (const t of f.frage.teile) expect(Object.keys(t).filter((k) => !erlaubt.includes(k))).toEqual([])
    })
    it('nimmt nur Aufgaben, welche die Prüfungsseite zeigen kann', () => {
      for (const f of alle) for (const t of f.loesung) expect(['zahl', 'term', 'wahl']).toContain(t.art)
    })
    it('gibt der richtigen Antwort die vollen Punkte und einer leeren keine', () => {
      for (const f of alle) f.loesung.forEach((t, i) => {
        const max = f.frage.teile[i].punkte
        expect(vorschlag(t, max, t.richtig), `${t.frage} ${t.richtig}`).toEqual({ punkte: max, grund: 'Richtig' })
        expect(vorschlag(t, max, '').punkte).toBe(0)
      })
    })
    it('gibt falschen Antworten keine Punkte', () => {
      for (const f of alle) f.loesung.forEach((t, i) => {
        const falsch = t.art === 'wahl' ? String((Number(t.richtig) + 1) % 4) : t.gegenbeispiel || t.nichtTeilbar ? 'x' : t.art === 'zahl' ? String(Number(t.richtig) + 1) : `${t.richtig}+1`
        expect(vorschlag(t, f.frage.teile[i].punkte, falsch).punkte, `${t.frage} ${falsch}`).toBe(0)
      })
    })
    it('hat für 30 Kinder 30 verschiedene Blätter, auch bei jeder einzelnen Frage viele verschiedene', () => {
      for (const blaetter of klasse) {
        expect(new Set(blaetter.map((b) => JSON.stringify(b))).size).toBe(30)
        for (let i = 0; i < 10; i++) expect(new Set(blaetter.map((b) => JSON.stringify(b[i].frage))).size, `Frage ${i + 1}`).toBeGreaterThanOrEqual(12)
        /* Wer in der Liste nahe ist, hat nie genau dieselbe Frage */
        for (let k = 1; k < 30; k++) for (let i = 0; i < 10; i++) for (let n = 1; n <= 4 && n <= k; n++) expect(JSON.stringify(blaetter[k][i].frage), `Kind ${k}, Frage ${i + 1}`).not.toBe(JSON.stringify(blaetter[k - n][i].frage))
      }
    })
    it('hat bei einem neuen Lauf neue Zahlen (Nachprüfung)', () => {
      for (let k = 0; k < 30; k++) expect(JSON.stringify(klasse[0][k])).not.toBe(JSON.stringify(klasse[1][k]))
    })
    it('verrät keine Term-Lösung in einem anderen Teil derselben Frage', () => {
      for (const blatt of klasse.flat()) {
        const texte = blatt.flatMap((f, i) => f.frage.teile.map((t, j) => ({ wo: `${i}-${j}`, frage: i, text: t.frage })))
        blatt.forEach((f, i) => f.loesung.forEach((t, j) => {
          if (t.art !== 'term') return
          const treffer = texte.filter((x) => x.wo !== `${i}-${j}` && x.frage === i && x.text.includes(` ${t.richtig} `))
          expect(treffer.map((x) => `${t.frage} => ${t.richtig} steht in: ${x.text}`)).toEqual([])
        }))
      }
    })
    it('schreibt sauberes Deutsch', () => {
      for (const f of alle) for (const t of f.frage.teile) {
        expect(t.frage).not.toMatch(/ß|undefined|NaN|Ein anderes Beet: |(?<!\d)1n| {2}|\s[.,?!]/)
        for (const a of t.antworten ?? []) expect(a).not.toMatch(/(?<!\d)1n|undefined|NaN/)
        expect(t.frage).toMatch(/[.?…]$|=>|: .+$/)
      }
    })
  })
}

describe('Vorschlag der Korrektur', () => {
  it('gibt die halben Punkte, wenn der Term stimmt, aber nicht zusammengefasst ist', () => {
    const t = { frage: '', art: 'term', richtig: '7n+12', kurz: true } as const
    expect(vorschlag(t, 2, '6n+5+n+7').punkte).toBe(1)
    expect(vorschlag(t, 2, '12+7n').punkte).toBe(2)
    expect(vorschlag(t, 2, '7n+11').punkte).toBe(0)
  })
  it('nimmt Punkt und Komma', () => {
    expect(vorschlag({ frage: '', art: 'zahl', richtig: '0.75' }, 1, '0,75').punkte).toBe(1)
  })
})
