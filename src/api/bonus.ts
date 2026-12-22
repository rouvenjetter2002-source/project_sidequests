/* Der wöchentliche Bonusstern: Wer in einem Thema alle Sterne hat (7, oder so viele, wie die Klasse eingestellt hat), kann dort jede Woche einen Bonusstern holen.
   Gerechnet wird in ganzen Tagen nach Schweizer Zeit, genau wie in der Datenbank (20270131_bonusstern.sql). */
import { ohneGleiche } from './gleicheAufgabe'
import type { Aufgabe, ThemaStand } from './types'

/** So viele Sterne gibt es in diesem Thema (die Lehrperson kann für die Klasse weniger als 7 einstellen) */
export const sterneMax = (t: { max?: number }): number => t.max ?? 7
/** So viele Tage dauert es bis zum nächsten Bonusstern */
export const BONUS_TAGE = 7
const TAG_MS = 86_400_000

/** Das heutige Datum in der Schweiz, zum Beispiel «2026-12-22» */
export const heuteSchweiz = (jetzt: Date = new Date()): string => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Zurich' }).format(jetzt)

/** Datum + Tage (ohne Uhrzeit, darum ohne Ärger mit der Sommerzeit) */
export const tagPlus = (tag: string, tage: number): string => new Date(Date.parse(`${tag}T00:00:00Z`) + tage * TAG_MS).toISOString().slice(0, 10)

/** Tage bis zum nächsten Bonusstern: 0 = jetzt bereit, null = noch nicht alle Sterne */
export function bonusTage(t: Pick<ThemaStand, 'sterne' | 'bonusAb' | 'max'>, heute: string = heuteSchweiz()): number | null {
  if (t.sterne < sterneMax(t) || !t.bonusAb) return null
  return Math.max(0, Math.round((Date.parse(`${t.bonusAb}T00:00:00Z`) - Date.parse(`${heute}T00:00:00Z`)) / TAG_MS))
}

/** «Bonus morgen», «Bonus in 4 Tagen» */
export const bonusText = (tage: number): string => (tage === 1 ? 'Bonus morgen' : `Bonus in ${tage} Tagen`)

/** Wähle die Aufgaben der Bonusrunde: aus jedem Level mindestens eine, vom leichtesten zum schwersten Level.
    Aufgaben, die das Kind schon hatte, kommen nur, wenn es keine neuen mehr gibt. */
export function bonusAufgaben(pool: Aufgabe[], gesehen: ReadonlySet<string>, anzahl: number, zufall: () => number = Math.random): Aufgabe[] {
  const mische = <T>(l: T[]) => l.map((x) => ({ x, z: zufall() })).sort((a, b) => a.z - b.z).map((e) => e.x)
  const stufen = [...new Set(pool.map((a) => a.stufe))]
  const proStufe = new Map(stufen.map((s) => {
    const eigene = mische(pool.filter((a) => a.stufe === s))
    return [s, [...eigene.filter((a) => !gesehen.has(a.id)), ...eigene.filter((a) => gesehen.has(a.id))]]
  }))
  const genommen: Aufgabe[] = []
  while (genommen.length < anzahl) {
    const offen = mische(stufen.filter((s) => proStufe.get(s)!.length > 0))
    if (offen.length === 0) break
    for (const s of offen.slice(0, anzahl - genommen.length)) {
      const liste = proStufe.get(s)!
      /* Lieber eine Aufgabenart, die in dieser Runde noch nicht dran war */
      const frei = ohneGleiche(liste, genommen)
      if (frei.length === 0) { proStufe.set(s, []); continue }
      const neu = frei.find((a) => !gesehen.has(a.id) && !genommen.some((g) => g.vorlage && g.vorlage === a.vorlage)) ?? frei[0]!
      genommen.push(liste.splice(liste.indexOf(neu), 1)[0]!)
    }
  }
  return genommen.sort((a, b) => a.stufe - b.stufe)
}
