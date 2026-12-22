/* Coin-Booster: Die nächsten 30 richtigen Aufgaben geben doppelte (×2) oder dreifache (×3) Coins. Das Kind startet ihn selbst.
   Bei echten Kindern vergibt und zählt die Datenbank (20270206_booster.sql); hier steht dieselbe Regel für die Beispiel-Kinder. */
export type BoosterFaktor = 2 | 3
export interface BoosterStand { aktiv: { faktor: BoosterFaktor; rest: number } | null; bereit: BoosterFaktor[] }

export const BOOSTER_AUFGABEN = 30
export const BOOSTER_PLATZ = 3
export const BOOSTER_NAME: Record<BoosterFaktor, string> = { 2: 'Doppelte Coins', 3: 'Dreifache Coins' }
/** Chance auf ×3 in einer Goldtruhe */
export const BOOSTER_CHANCE = 0.25
export const keinBooster = (): BoosterStand => ({ aktiv: null, bereit: [] })
/** Sind schon 3 da, kommt kein neuer dazu */
export const boosterPlatz = (b: BoosterStand): boolean => b.bereit.length < BOOSTER_PLATZ

const istFaktor = (f: unknown): f is BoosterFaktor => f === 2 || f === 3
/** Stand aus der Datenbank prüfen; Unbekanntes fällt weg */
export function boosterAusDb(roh: unknown): BoosterStand {
  const r = roh as { aktiv?: { faktor?: unknown; rest?: unknown } | null; bereit?: unknown } | null
  const rest = Number(r?.aktiv?.rest) || 0
  return {
    aktiv: istFaktor(r?.aktiv?.faktor) && rest > 0 ? { faktor: r.aktiv.faktor, rest } : null,
    bereit: Array.isArray(r?.bereit) ? r.bereit.filter(istFaktor) : [],
  }
}

export function boosterGeben(b: BoosterStand, faktor: BoosterFaktor): boolean {
  if (!boosterPlatz(b)) return false
  b.bereit = [...b.bereit, faktor].sort((x, y) => x - y)
  return true
}
export function boosterStarten(b: BoosterStand, faktor: BoosterFaktor): void {
  const i = b.bereit.indexOf(faktor)
  if (b.aktiv || i < 0) return
  b.bereit.splice(i, 1)
  b.aktiv = { faktor, rest: BOOSTER_AUFGABEN }
}
/** Eine richtige Aufgabe: gibt den Faktor zurück und verbraucht eine Aufgabe */
export function boosterNutzen(b: BoosterStand): number {
  if (!b.aktiv) return 1
  const { faktor } = b.aktiv
  b.aktiv.rest -= 1
  if (b.aktiv.rest <= 0) b.aktiv = null
  return faktor
}
