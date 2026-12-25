import { describe, expect, it } from 'vitest'
import { DAUER, kachelDauerText, kontrolleDauerText, lektionDauerText, schrittDauerText, type LektionDauer } from './lernDauer'
import { LEKTIONEN } from './lektionen'
import { lektionKontrolle, lektionSchritte, lektionSeedsFuerPlatz } from './lektionSchritte'
import type { Station } from './lernenL1'
import type { Niveau } from './types'

/* ---------- Schätzung aus dem Inhalt ---------- */
const SEK_PRO_AUFGABE = 40
const SEK_PRO_KONTROLLFRAGE = 50
const WOERTER_PRO_SEK = 1.7
/** Diese Felder liest ein Kind. Tipps, Hinweise und Lob sieht es nur manchmal. */
const LESBAR = new Set(['text', 'frage', 'rede', 'auftrag', 'saetze', 'teile', 'antworten', 'karten', 'aussagen', 'optionen', 'sagt'])

const objekte = (x: unknown): Record<string, unknown>[] =>
  Array.isArray(x) ? x.flatMap(objekte) : x && typeof x === 'object' ? [x as Record<string, unknown>, ...Object.values(x).flatMap(objekte)] : []
const woerter = (x: unknown, lesbar = false): number =>
  typeof x === 'string' ? (lesbar ? x.split(/\s+/).filter(Boolean).length : 0)
  : Array.isArray(x) ? x.reduce((a: number, y) => a + woerter(y, lesbar), 0)
  : x && typeof x === 'object' ? Object.entries(x).reduce((a, [k, v]) => a + woerter(v, LESBAR.has(k)), 0) : 0
/** Alles, wozu es Hinweise gibt, ist eine Aufgabe */
const aufgaben = (s: Station) => Math.max(3, objekte(s).filter((o) => 'hinweise' in o || 'hinweis' in o || 'legenHinweise' in o).length)
function sekunden(s: Station): number {
  if (s.theorie) return s.theorie.schritte.length * 15 + woerter(s.theorie.schritte) / WOERTER_PRO_SEK
  return aufgaben(s) * SEK_PRO_AUFGABE + woerter(s) / WOERTER_PRO_SEK
}
const runden = (sek: number) => Math.max(5, Math.round(sek / 300) * 5)
function schaetzen(id: string, n: Niveau): LektionDauer {
  const schritte = lektionSchritte(id, n, 'kind', 3, 3, 'klasse', lektionSeedsFuerPlatz(id, n, 'klasse', 3))
  const fragen = lektionKontrolle(id, n, 'kind', 3, 3, 'klasse').reduce((a, k) => a + k.teile.length, 0)
  return {
    schritte: schritte.map((s) => runden(s.stationen.reduce((a, st) => a + sekunden(st), 0))),
    kontrolle: fragen ? runden(fragen * SEK_PRO_KONTROLLFRAGE) : 0,
    stationen: schritte.reduce((a, s) => a + s.stationen.length, 0),
  }
}
const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const zeile = (id: string) => `  '${id}': { ${NIVEAUS.map((n) => { const s = schaetzen(id, n); return `${n}: d([${s.schritte.join(', ')}], ${s.kontrolle}, ${s.stationen})` }).join(', ')} },`

describe('Dauer der Lektionen', () => {
  /* Gilt auch für jede zukünftige Lektion, schon während sie gebaut wird */
  for (const { id } of LEKTIONEN.filter((l) => !l.ersetzt)) {
    it(`${id} hat passende Zeiten`, () => {
      const hilfe = `Diese Zeile gehört in DAUER (src/api/lernDauer.ts):\n${zeile(id)}\n`
      expect(DAUER[id], hilfe).toBeTruthy()
      for (const n of NIVEAUS) {
        const soll = schaetzen(id, n)
        const ist = DAUER[id][n]
        expect(ist.stationen, hilfe).toBe(soll.stationen)
        expect(ist.schritte.length, hilfe).toBe(soll.schritte.length)
        expect(ist.kontrolle > 0, hilfe).toBe(soll.kontrolle > 0)
        /* Kleine Textänderungen dürfen die Rundung kippen */
        ist.schritte.forEach((m, i) => expect(Math.abs(m - soll.schritte[i]), hilfe).toBeLessThanOrEqual(5))
        expect(Math.abs(ist.kontrolle - soll.kontrolle), hilfe).toBeLessThanOrEqual(5)
      }
    })
  }

  const id = 'm6-7-folgen-darstellen'
  it('zeigt immer eine Spanne', () => {
    for (const l of Object.keys(DAUER)) {
      const texte = [kachelDauerText(l, []), ...NIVEAUS.flatMap((n) => [lektionDauerText(l, n), ...DAUER[l][n].schritte.map((_, i) => schrittDauerText(l, n, i, 0, 5)), ...(DAUER[l][n].kontrolle ? [kontrolleDauerText(l, n)] : [])])]
      for (const t of texte) {
        const m = /^(\d+)–(\d+) Min\.$/.exec(t)
        expect(m, `${l}: ${t}`).toBeTruthy()
        expect(Number(m![1])).toBeLessThan(Number(m![2]))
      }
    }
  })
  it('zeigt nach dem Anfangen nur, was noch fehlt, und am Schluss nichts', () => {
    expect(schrittDauerText(id, 'mittel', 1, 2, 5)).toMatch(/^noch \d+–\d+ Min\.$/)
    expect(schrittDauerText(id, 'mittel', 1, 5, 5)).toBe('')
    expect(kachelDauerText(id, [{ lektionId: id, niveau: 'mittel', prozent: 33 }])).toBe(lektionDauerText(id, 'mittel', 33))
    expect(kachelDauerText(id, [{ lektionId: id, niveau: 'mittel', prozent: 100 }])).toBe('')
  })
  it('zählt nach allen Schritten nur noch die Lernkontrolle', () => {
    const { stationen } = DAUER[id].mittel
    expect(lektionDauerText(id, 'mittel', Math.round((stationen / (stationen + 1)) * 100))).toBe(`noch ${kontrolleDauerText(id, 'mittel')}`)
  })
  it('ohne Zeiten bleibt die Anzeige leer', () => {
    expect(kachelDauerText('gibt-es-nicht', [])).toBe('')
    expect(lektionDauerText('gibt-es-nicht', 'leicht')).toBe('')
  })
})
