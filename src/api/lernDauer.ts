/*
  Wie lange dauert eine Lektion oder ein Schritt ungefähr? Die Kinder sehen immer eine Spanne («15–25 Min.»).
  Die Minuten sind aus Anzahl Aufgaben und Textmenge geschätzt und auf 5 gerundet, nicht gemessen.
  Neue Lektion oder neuer Schritt: lernDauer.test.ts wird rot und nennt die fertige Zeile zum Einfügen.
*/
import type { Id, LektionLauf, Niveau } from './types'

export interface LektionDauer {
  /** Minuten pro Schritt */
  schritte: number[]
  /** Minuten der Lernkontrolle, 0 = es gibt noch keine */
  kontrolle: number
  /** Anzahl Stationen über alle Schritte */
  stationen: number
}
const d = (schritte: number[], kontrolle: number, stationen: number): LektionDauer => ({ schritte, kontrolle, stationen })

export const DAUER: Record<Id, Record<Niveau, LektionDauer>> = {
  'm6-1-figurenfolgen-terme': { leicht: d([5, 30, 25, 25], 5, 27), mittel: d([10, 35, 30, 30, 25], 15, 33), schwer: d([10, 40, 35, 35, 30], 15, 33) },
  'm6-2-wachsende-muster': { leicht: d([15, 15, 10], 5, 17), mittel: d([15, 15, 15, 10], 15, 21), schwer: d([15, 15, 10, 10], 15, 21) },
  'm6-3-summen-klammern': { leicht: d([15, 15, 15], 5, 15), mittel: d([15, 15, 15, 10], 15, 20), schwer: d([15, 15, 15, 15], 15, 20) },
  'm6-5-terme-alltag': { leicht: d([15, 15, 15], 5, 17), mittel: d([20, 20, 15, 10], 15, 21), schwer: d([20, 20, 15, 10], 15, 21) },
  'm6-6-rechtecke-zahlentricks': { leicht: d([15, 15, 20], 5, 15), mittel: d([15, 20, 20, 20], 15, 20), schwer: d([20, 20, 20, 25], 15, 20) },
  'm6-7-folgen-darstellen': { leicht: d([15, 15, 15], 5, 15), mittel: d([15, 20, 20, 20], 15, 20), schwer: d([20, 20, 20, 20], 15, 20) },
  'm6-8-besondere-folgen': { leicht: d([20, 20, 20], 5, 15), mittel: d([20, 20, 20, 20], 15, 20), schwer: d([20, 25, 25, 25], 15, 20) },
  'm6-9-mehrere-buchstaben': { leicht: d([20, 15, 15], 5, 15), mittel: d([20, 15, 15, 20], 15, 20), schwer: d([20, 20, 20, 20], 15, 20) },
  'm6-10-flaechen-volumen': { leicht: d([15, 15, 15], 5, 15), mittel: d([20, 15, 20, 20], 15, 20), schwer: d([20, 20, 20, 25], 15, 20) },
  'm6-11-klammern-formeln': { leicht: d([15, 15, 15], 5, 15), mittel: d([15, 15, 15, 15], 15, 20), schwer: d([20, 20, 20, 20], 15, 20) },
  'm6-12-potenzen': { leicht: d([15, 15, 15], 5, 15), mittel: d([20, 15, 15, 15], 15, 20), schwer: d([20, 20, 15, 20], 15, 20) },
  'm6-13-brueche': { leicht: d([15, 15, 15], 5, 15), mittel: d([15, 15, 15, 20], 10, 20), schwer: d([20, 20, 20, 25], 15, 20) },
  'm6-14-formeln-umstellen': { leicht: d([15, 15, 15], 5, 15), mittel: d([20, 20, 20, 15], 15, 20), schwer: d([20, 20, 20, 20], 15, 20) },
  'd15-1-einfach-zusammengesetzt': { leicht: d([10, 15, 10], 5, 15), mittel: d([15, 15, 15, 15], 15, 20), schwer: d([15, 15, 15, 15], 15, 20) },
  'm6-16-begruenden': { leicht: d([15, 15, 15], 5, 15), mittel: d([20, 20, 20, 15], 15, 20), schwer: d([20, 20, 20, 15], 15, 20) },
  'm6-15-flaechen-koerper': { leicht: d([15, 20, 15], 5, 15), mittel: d([20, 20, 20, 15], 15, 20), schwer: d([20, 20, 20, 15], 15, 20) },
}

const runden = (m: number) => Math.max(5, Math.round(m / 5) * 5)
const summe = (z: number[]) => z.reduce((a, b) => a + b, 0)

/** Schnelle und langsamere Kinder: kurze Zeiten 5 Minuten, lange 15 Prozent nach unten und nach oben */
function grenzen(m: number): [number, number] {
  const ab = Math.max(5, m * 0.15)
  return [runden(m - ab), runden(m + ab)]
}
const text = (von: number, bis: number) => `${von}–${bis} Min.`
const spanne = (m: number) => text(...grenzen(m))

/** Ein Schritt: ganz («15–25 Min.»), angefangen («noch 5–15 Min.») oder fertig (leer) */
export function schrittDauerText(lektionId: Id, niveau: Niveau, nr: number, fertig: number, stationen: number): string {
  const m = DAUER[lektionId]?.[niveau].schritte[nr]
  if (!m || fertig >= stationen) return ''
  return fertig ? `noch ${spanne(runden(m * (1 - fertig / stationen)))}` : spanne(m)
}

export function kontrolleDauerText(lektionId: Id, niveau: Niveau): string {
  const m = DAUER[lektionId]?.[niveau].kontrolle
  return m ? spanne(m) : ''
}

/** Die ganze Lektion in einem Niveau. `prozent` ist der gespeicherte Stand des Kindes. Was fertig ist, zählt nicht mehr. */
export function lektionDauerText(lektionId: Id, niveau: Niveau, prozent = 0): string {
  const x = DAUER[lektionId]?.[niveau]
  if (!x || prozent >= 100) return ''
  const teile = x.stationen + (x.kontrolle ? 1 : 0)
  const offen = Math.max(0, 1 - Math.round((prozent / 100) * teile) / x.stationen)
  const m = runden(summe(x.schritte) * offen + x.kontrolle)
  return prozent > 0 ? `noch ${spanne(m)}` : spanne(m)
}

/** Kachel einer Lektion: neu = von «leicht» bis «schwer», angefangen = was im weitesten Niveau noch fehlt, geschafft = leer */
export function kachelDauerText(lektionId: Id, laeufe: Pick<LektionLauf, 'lektionId' | 'niveau' | 'prozent'>[]): string {
  const x = DAUER[lektionId]
  if (!x) return ''
  const weitester = laeufe.filter((l) => l.lektionId === lektionId && l.prozent > 0).sort((a, b) => b.prozent - a.prozent)[0]
  if (weitester) return lektionDauerText(lektionId, weitester.niveau, weitester.prozent)
  const m = Object.values(x).map((n) => summe(n.schritte) + n.kontrolle)
  return text(grenzen(Math.min(...m))[0], grenzen(Math.max(...m))[1])
}
