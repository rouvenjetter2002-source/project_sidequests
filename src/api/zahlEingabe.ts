/* Aufgabenart «Zahl eingeben»: Zahlen lesen, prüfen und zeigen */

export const ZAHL_MAX = 1_000_000
export const ZAHL_STELLEN = 3
export const EINHEIT_MAX = 10
export const FEHLER_ZAHLEN_MAX = 3
export const FEHLERTEXT_MAX = 200

/** Text in eine Zahl umwandeln. Punkt und Komma gelten beide (0.75 und 0,75). Gibt null zurück, wenn es keine Zahl ist. */
export function liesZahl(text: string): number | null {
  const t = text.trim().replace(',', '.')
  if (!/^-?\d+(\.\d+)?$/.test(t)) return null
  const n = Number(t)
  return Number.isFinite(n) ? n : null
}

/** Zahl für die Oberfläche: immer mit Punkt, ohne Tausenderzeichen */
export function zahlText(n: number): string {
  return String(n)
}

/** Zahl mit Einheit, zum Beispiel «12 cm» */
export function zahlMitEinheit(n: number, einheit: string): string {
  const e = einheit.trim()
  return e ? `${zahlText(n)} ${e}` : zahlText(n)
}

/** Stimmt die Eingabe? «toleranz» = wie weit daneben noch richtig ist (0 = genau) */
export function zahlStimmt(eingabe: number, wert: number, toleranz: number): boolean {
  return Math.abs(eingabe - wert) <= toleranz + 1e-9
}

/** Fehler bei einer Zahl, die die Lehrperson eingibt (leer = in Ordnung) */
export function zahlFeldFehler(text: string): string | undefined {
  if (!text.trim()) return 'Bitte gib eine Zahl ein.'
  const n = liesZahl(text)
  if (n === null) return 'Das ist keine Zahl. Beispiele: 12, -3 oder 0.75.'
  const nachkomma = text.trim().split(/[.,]/)[1] ?? ''
  if (nachkomma.length > ZAHL_STELLEN) return `Höchstens ${ZAHL_STELLEN} Stellen nach dem Punkt.`
  if (Math.abs(n) > ZAHL_MAX) return `Die Zahl darf höchstens ${ZAHL_MAX} gross sein (oder -${ZAHL_MAX}).`
  return undefined
}

/** «Ungefähr reicht»: leer = genau; sonst eine Zahl ab 0 */
export function toleranzFehler(text: string): string | undefined {
  if (!text.trim()) return undefined
  const fehler = zahlFeldFehler(text)
  if (fehler) return fehler
  if ((liesZahl(text) ?? 0) < 0) return 'Bitte gib eine Zahl ab 0 ein.'
  return undefined
}
