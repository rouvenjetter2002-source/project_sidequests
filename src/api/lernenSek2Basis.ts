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
/** Typische falsche Zahlen mit ihrem Tipp. Kommt eine Zahl zweimal vor, zählt der erste Tipp */
export const fallen = (richtig: number, l: [number, string][]): Record<number, string> => Object.fromEntries(l.filter(([z]) => z !== richtig && z > 0).reverse())
/** Alle Zahlenreihen aus den Bereichen, für die die Bedingung gilt */
export function kombis(bereiche: [number, number][], passt: (...z: number[]) => boolean): number[][] {
  let l: number[][] = [[]]
  for (const [von, bis] of bereiche) l = l.flatMap((x) => Array.from({ length: bis - von + 1 }, (_, i) => [...x, von + i]))
  return l.filter((x) => passt(...x))
}
export const verschieden = (...z: number[]) => new Set(z).size === z.length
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

/** Graph aus Punkten: nach rechts die Figur, nach oben die Plättchen. Nie eine Linie dazwischen */
export interface GraphBild {
  art: 'graph'
  /** So viele Figuren haben nach rechts Platz, so viele Plättchen nach oben */
  figuren: number
  max: number
  /** Figur → Höhe. Figur 0 ist der Schritt zurück vor Figur 1 (hohler Punkt) */
  punkte: Record<number, number>
  /** Über diesen Figuren steht ein Turm aus Plättchen */
  tuerme?: Record<number, number>
  /** Stufen von dieser Figur zur nächsten, angeschrieben mit «+ Zuwachs» */
  stufen?: number[]
  /** Gestrichelte Linie von diesem Punkt zu beiden Achsen */
  hell?: number
  /** Term oder Tabelle dazu */
  term?: string
  /** Höheres Gitter: Beim Ziehen trifft auch ein Finger die richtige Zahl */
  hoch?: boolean
  tabelle?: Record<number, number>
}
/** Mehrere kleine Graphen nebeneinander, angeschrieben mit A, B, C, D */
export interface GraphenBild { art: 'graphen'; reihen: TabReihe[]; figuren: number; max: number }
/** Figur 1 bis 3 von zwei Reihen */
export interface ReihenBild { art: 'reihen'; a: TabReihe; b: TabReihe }
export type GraphBilder = GraphBild | GraphenBild | ReihenBild
/** Höhe der Achse: Vielfaches von 5, über dem höchsten Punkt bleibt Platz */
export const graphMax = (l: TabReihe[], figuren: number) => Math.ceil((Math.max(...l.map((r) => tabWert(r, figuren))) + 1) / 5) * 5
export const graphPunkte = (r: TabReihe, figuren: number[]) => Object.fromEntries(figuren.map((n) => [n, tabWert(r, n)]))
export type KartenArt = 'tabelle' | 'term' | 'regel' | 'graph'
