/*
  «Als Schüler ansehen» (nur Lehrperson): merkt sich pro Browser-Tab, wessen Ansicht gerade offen ist.
  Die Seite wird beim Öffnen und Beenden ganz neu geladen, damit sich nichts mit den Test-Daten vermischt.
  Ob man den Schüler ansehen darf, entscheidet allein die Datenbank (hub_ansicht).
*/
import { echtesKindTrennen } from '../api'
import { lehrpersonModus, testSchuelerId } from './testSchueler'

const SCHLUESSEL = 'sidequests-schueler-ansicht'

export interface SchuelerAnsicht {
  schuelerId: string
  /** Seite im Lehrer-Hub, zu der «Zurück» führt */
  zurueck: string
  /** Die Einstellungen zum Testen, die nachher wieder gelten */
  testId: string
  testLehrperson: boolean
}

export function schuelerAnsicht(): SchuelerAnsicht | null {
  try {
    const a = JSON.parse(sessionStorage.getItem(SCHLUESSEL) ?? 'null') as SchuelerAnsicht | null
    return a && typeof a.schuelerId === 'string' && typeof a.zurueck === 'string' ? a : null
  } catch {
    return null
  }
}

export function ansichtOeffnen(schuelerId: string, zurueck: string) {
  const a: SchuelerAnsicht = { schuelerId, zurueck, testId: testSchuelerId.value, testLehrperson: lehrpersonModus.value }
  sessionStorage.setItem(SCHLUESSEL, JSON.stringify(a))
  window.location.assign('/schueler')
}

/** Entfernt die Daten des Schülers aus dem Browser und stellt die Test-Einstellungen wieder her */
export function ansichtAufraeumen() {
  const a = schuelerAnsicht()
  if (!a) return
  echtesKindTrennen()
  testSchuelerId.value = a.testId
  lehrpersonModus.value = a.testLehrperson
}

export function ansichtVergessen() {
  ansichtAufraeumen()
  sessionStorage.removeItem(SCHLUESSEL)
}

export function ansichtBeenden() {
  const zurueck = schuelerAnsicht()?.zurueck
  ansichtVergessen()
  /* Nur eigene Seiten: kein Weg nach aussen */
  window.location.assign(zurueck?.startsWith('/lehrperson') ? zurueck : '/lehrperson')
}
