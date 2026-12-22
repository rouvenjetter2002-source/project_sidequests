/* Truhen: nur verdient, nie gekauft. Bei echten Kindern vergibt und zieht die Datenbank (20270202_truhen.sql);
   hier steht dieselbe Regel für die Beispiel-Kinder. */
import type { BoosterFaktor } from './booster'

export const TRUHEN_ARTEN = ['holz', 'silber', 'gold'] as const
export type TruhenArt = (typeof TRUHEN_ARTEN)[number]
export interface Truhe { id: string; art: TruhenArt }
export interface TruhenInhalt { coins: number; gegenstand: string | null; booster: BoosterFaktor | null; kontostand: number }

export const TRUHEN_NAME: Record<TruhenArt, string> = { holz: 'Holztruhe', silber: 'Silbertruhe', gold: 'Goldtruhe' }
export const TRUHEN_GRUND: Record<TruhenArt, string> = { holz: 'Alle drei Quests geschafft!', silber: 'Wochenziel geschafft!', gold: 'Deine Flamme ist gewachsen!' }

const REGEL: Record<TruhenArt, { von: number; bis: number; schritt: number; chance: number; wert: [number, number] }> = {
  holz: { von: 100, bis: 300, schritt: 10, chance: 0, wert: [0, 0] },
  silber: { von: 800, bis: 1500, schritt: 50, chance: 0.15, wert: [1, 10000] },
  gold: { von: 3000, bis: 5000, schritt: 100, chance: 0.5, wert: [5000, 35000] },
}
/** Inhalt ziehen. «waren» sind Gegenstände mit Preis, die das Kind noch nicht hat. */
export function truheZiehen(art: TruhenArt, waren: { id: string; preis: number }[], zufall: () => number = Math.random): { coins: number; gegenstand: string | null } {
  const r = REGEL[art]
  const coins = r.von + r.schritt * Math.floor(zufall() * ((r.bis - r.von) / r.schritt + 1))
  if (zufall() >= r.chance) return { coins, gegenstand: null }
  const passend = waren.filter((w) => w.preis >= r.wert[0] && w.preis <= r.wert[1])
  return { coins, gegenstand: passend[Math.floor(zufall() * passend.length)]?.id ?? null }
}
/** Bei wie vielen Wochen es eine Goldtruhe gibt */
export const gibtGold = (wochen: number): boolean => [1, 3, 6, 10].includes(wochen) || (wochen > 10 && wochen % 5 === 0)
