/* Regeln für die Anmeldedaten von Lehrpersonen (Registrierung). */

export interface PasswortRegel {
  text: string
  erfuellt: boolean
}

/** Alle Passwort-Regeln mit dem Hinweis, ob sie schon erfüllt sind (für die Liste unter dem Feld) */
export function passwortRegeln(passwort: string): PasswortRegel[] {
  return [
    { text: 'Mindestens 8 Zeichen', erfuellt: [...passwort].length >= 8 },
    { text: 'Ein Grossbuchstabe', erfuellt: /\p{Lu}/u.test(passwort) },
    { text: 'Ein Kleinbuchstabe', erfuellt: /\p{Ll}/u.test(passwort) },
    { text: 'Eine Zahl', erfuellt: /\p{Nd}/u.test(passwort) },
    { text: 'Ein Sonderzeichen (zum Beispiel ! ? # %)', erfuellt: /[^\p{L}\p{Nd}\s]/u.test(passwort) },
  ]
}

export function passwortGueltig(passwort: string): boolean {
  return passwortRegeln(passwort).every((r) => r.erfuellt)
}

/** Einfache Prüfung, ob es wie eine E-Mail-Adresse aussieht */
export function emailGueltig(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())
}

/** Vor- und Nachname: nicht leer, höchstens 50 Zeichen */
export function nameGueltig(name: string): boolean {
  const n = name.trim()
  return n.length >= 1 && n.length <= 50
}
