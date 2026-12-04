/* Wie lange die Animation einer Erklärungs-Karte dauert. Der Countdown vor «Weiter» ist genau so lang. */
import type { ErklaerungsBild, ErklaerungsVergleich } from '../../api'

/** Zeit pro Teil beim Zählen (Sekunden) */
export const SCHRITT = 0.13
/** Pause vor dem ersten Teil */
export const START = 0.15
/** Wie lange eine Zahl zum Einblenden braucht */
export const EINBLENDEN = 0.25
/** Kürzer wird der Countdown nie, sonst blitzt er nur kurz auf */
export const MINDESTENS = 1.0

/** Wann das letzte Zählen fertig ist (Sekunden ab Kartenwechsel) */
export const endeAlle = (n: number) => START + n * SCHRITT + 0.05
export const endeGefaerbt = (k: number) => START + k * (SCHRITT + 0.05) + 0.05

/** Dauer der Animation dieser Karte in Sekunden */
export function bildDauer(bild: ErklaerungsBild | null): number {
  if (!bild) return MINDESTENS
  const roh =
    bild.phase === 'alle' ? endeAlle(bild.n) + EINBLENDEN : bild.phase === 'gefaerbt' ? endeGefaerbt(bild.k) + EINBLENDEN : bild.phase === 'bruch' ? 0.5 + EINBLENDEN : 0.6
  return Math.max(MINDESTENS, roh)
}

/** Vergleichsbild: Zeit pro gefärbtem Teil (kürzer, wenn viele Teile gezählt werden) */
export const vergleichSchritt = (v: ErklaerungsVergleich) => Math.min(0.15, 2.0 / Math.max(1, v.zahlen.reduce((a, b) => a + b, 0)))
/** Dauer des Vergleichsbilds in Sekunden */
export function vergleichDauer(v: ErklaerungsVergleich): number {
  if (v.ruhig) return MINDESTENS
  const summe = v.zahlen.reduce((a, b) => a + b, 0)
  return Math.max(MINDESTENS, START + summe * vergleichSchritt(v) + 1.0)
}
