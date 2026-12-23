/* Gemeinsames für die Lektionen der 2. Sek: Reihen aus Plättchen und kleine Helfer.
   Eine Reihe hat s feste Plättchen und bei jeder Figur k mehr: Figur n hat s + k⋅n Plättchen. Alle Zahlen hängen vom Kind ab. */
import type { zufall } from './plaettchen'
import type { Station } from './lernenL1'

export type Niveau = 'leicht' | 'mittel' | 'schwer'
export type Zufall = ReturnType<typeof zufall>
export const NAMEN = ['Ben', 'Mia', 'Lena', 'Noah', 'Jana', 'Luca', 'Sara', 'Timo']
export const VON: Record<Niveau, number> = { leicht: 0, mittel: 1, schwer: 2 }
export const ZUWACHS = [[2, 3, 4, 5], [2, 3, 4, 5, 6, 7], [3, 4, 5, 6, 7, 8, 9]]

export interface TabReihe { s: number; k: number }
export const tabWert = (r: TabReihe, n: number) => r.s + r.k * n

export const bis = (n: number) => Array.from({ length: n }, (_, i) => i + 1)
export const ohne = (l: number[], weg: number[]) => l.filter((x) => !weg.includes(x))
export const und = (l: number[]) => (l.length === 1 ? String(l[0]) : `${l.slice(0, -1).join(', ')} und ${l.at(-1)}`)
/** Zuwachs und Startstück sind nie gleich gross, damit klar ist, was woher kommt */
export function reihe(r: Zufall, niveau: Niveau, meide: number[] = []): TabReihe {
  const k = r.wahl(ohne(ZUWACHS[VON[niveau]], meide))
  return { k, s: r.wahl(ohne([[1, 2, 3, 4, 5, 6], [1, 2, 3, 4, 5, 6, 7, 8], [1, 2, 3, 4, 5, 6, 7, 8, 9]][VON[niveau]], [k])) }
}
export interface Bauplan { id: string; titel: string; bau: (r: Zufall, n: Niveau) => Pick<Station, 'tabelle' | 'sprung'> }

/** Strahl mit Figurnummern: Ein Punkt springt von Figur zu Figur. Liegen zwei Orte nicht nebeneinander, ist die Linie dazwischen gestrichelt */
export interface StrahlBild {
  orte: number[]
  /** Figur → Zahl oder «?» */
  werte: Record<number, number | string>
  /** Einzelne Sprünge: 2 heisst von Figur 2 zu Figur 3 */
  boegen?: number[]
  /** Steht über jedem einzelnen Sprung */
  plus?: string
  /** Ein grosser Bogen für viele Sprünge */
  gross?: { von: number; bis: number; text: string }
  punkt?: number
  hell?: number[]
}

/** Der Weg von der Figurnummer zur Anzahl Plättchen und zurück. Drei Felder: Figur, dazwischen, Plättchen. hin und rueck: Rechenschritte von links nach rechts, undefined = noch leer */
export interface WegBild { art: 'weg'; term: string; werte: [number | '?' | undefined, number | '?' | undefined, number | '?' | undefined]; hin?: [string | undefined, string | undefined]; rueck?: [string | undefined, string | undefined] }
/** Ein Vorrat aus Plättchen im Punktefeld. figur: Diese Figur ist daraus gelegt */
export interface VorratBild { art: 'vorrat'; vorrat: number; reihe: TabReihe; figur?: number }
/** Zwei Reihen im Wettrennen. max: so viele Plättchen haben auf der Bahn Platz. ohne «figur» stehen nur die Terme da */
export interface RennBild { art: 'rennen'; a: TabReihe; b: TabReihe; max: number; figur?: number }
export type WegBilder = WegBild | VorratBild | RennBild
export const termVon = (r: TabReihe) => `${r.k}n+${r.s}`
