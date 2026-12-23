/* Die Runde, die gerade läuft. Lädt das Kind die Seite neu, geht es an derselben Stelle weiter (gleiche Aufgaben, gleiche Fehler und Hinweise).
   Das liegt nur in diesem Browser-Tab: Wer den Tab schliesst oder die Runde beendet, beginnt neu. Coins und Sterne stehen wie immer in der Datenbank. */
import type { Aufgabe, TeileStand } from './types'

export interface LaufendeRunde {
  /** Kennung des Kindes: An einem gemeinsamen Gerät bekommt nie ein anderes Kind die Runde */
  kind: string
  fach: string
  thema: string
  /** Letzte Änderung in Millisekunden */
  seit: number
  stufe: number
  istBonus: boolean
  /** Nur die Aufgaben der Runde: Der Vorrat zum Austauschen ist viel zu gross und wird beim Laden neu geholt */
  aufgaben: Aufgabe[]
  nr: number
  phase: 'frage' | 'antwort'
  /** Zahlen der Runde (Coins, richtige Aufgaben, Serie …) */
  zahlen: Record<string, unknown>
  /** Eingaben und Markierungen der Aufgabe, die gerade dran ist */
  eingaben: Record<string, unknown>
  versuche: unknown[]
  teile?: TeileStand
}

const SCHLUESSEL = 'sidequests-laufende-runde'
const ALT_NACH_MS = 3 * 3_600_000

export function laufendeRundeSichern(r: LaufendeRunde): void {
  try {
    sessionStorage.setItem(SCHLUESSEL, JSON.stringify(r))
  } catch {
    /* Kein Platz oder nicht erlaubt: lieber gar keine Runde als eine veraltete */
    laufendeRundeVergessen()
  }
}

export function laufendeRundeVergessen(): void {
  try {
    sessionStorage.removeItem(SCHLUESSEL)
  } catch {
    /* Der Browser speichert nichts */
  }
}

/** Die angefangene Runde dieses Kindes in diesem Thema, sonst null */
export function laufendeRundeVon(kind: string, fach: string, thema: string): LaufendeRunde | null {
  try {
    const r = JSON.parse(sessionStorage.getItem(SCHLUESSEL) ?? 'null') as LaufendeRunde | null
    if (!r || r.kind !== kind || r.fach !== fach || r.thema !== thema || Date.now() - r.seit > ALT_NACH_MS) return null
    return Array.isArray(r.aufgaben) && r.nr >= 0 && r.nr < r.aufgaben.length ? r : null
  } catch {
    return null
  }
}
