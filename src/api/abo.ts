/*
  Abo der Lehrperson (Vorschau, noch ohne Zahlung).
  Heute: feste Beispieldaten. Später: Stripe und die Datenbank. Nur diese Datei muss sich dann ändern.
*/

export type AboZeitraum = 'monat' | 'jahr'

export interface AboPlan {
  id: 'lehrperson'
  name: string
  /** Preis in Franken pro Zeitraum */
  preis: Record<AboZeitraum, number>
  leistungen: string[]
}

export interface AboStand {
  /** «gratis» = kein bezahltes Abo, «aktiv» = Abo läuft */
  status: 'gratis' | 'aktiv'
  zeitraum?: AboZeitraum
  /** Datum der nächsten Verlängerung (nur bei «aktiv») */
  verlaengertAm?: string
}

export interface AboRechnung {
  id: string
  datum: string
  betrag: number
  titel: string
}

export const ABO_PLAN: AboPlan = {
  id: 'lehrperson',
  name: 'Sidequests für Lehrpersonen',
  preis: { monat: 20, jahr: 200 },
  leistungen: [
    'Beliebig viele Klassen und Kinder',
    'Alle Grundkurse mit allen Aufgaben',
    'Eigene Kurse, Themen und Aufgaben erstellen',
    'Live-Quiz für die ganze Klasse',
    'Fortschritt, Rangliste und Aktivität jedes Kindes',
  ],
}

/** Was man im Jahresabo gegenüber 12 Monaten spart, in Franken */
export function jahresErsparnis(plan: AboPlan = ABO_PLAN): number {
  return plan.preis.monat * 12 - plan.preis.jahr
}

/** Preis als Text, zum Beispiel «CHF 20.–» */
export function preisText(betrag: number): string {
  return `CHF ${betrag}.–`
}

/** Datum der nächsten Verlängerung, ein Monat oder ein Jahr nach dem Start */
export function naechsteVerlaengerung(start: Date, zeitraum: AboZeitraum): Date {
  const d = new Date(start.getTime())
  if (zeitraum === 'monat') d.setMonth(d.getMonth() + 1)
  else d.setFullYear(d.getFullYear() + 1)
  return d
}

export function datumText(d: Date): string {
  return d.toLocaleDateString('de-CH', { day: 'numeric', month: 'long', year: 'numeric' })
}

/** Heute: jede Lehrperson hat noch kein bezahltes Abo. Später kommt der Stand von Stripe. */
export async function ladeAboStand(): Promise<AboStand> {
  return { status: 'gratis' }
}

/** Heute: keine Rechnungen. Später: Liste von Stripe. */
export async function ladeRechnungen(): Promise<AboRechnung[]> {
  return []
}
