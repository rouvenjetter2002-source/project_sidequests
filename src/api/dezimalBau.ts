/* Gemeinsame Helfer für die Aufgaben zu «Dezimalzahlen». */
import type { ErkKarte } from './erklaerungKarte'
import { sammle as wuerfle, von } from './grundStufe1'
import { dez, type DezimalSpiel, type DFehler, type DSchoko, type DSkala } from './dezimalSpiel'
import type { Schwierigkeit } from './types'

/** Bilder der Mitmach-Erklärungen (DezimalBild.vue). Alles bewegt sich erst, wenn die Karte gelöst ist */
export type DBild =
  /** n lose Stückchen (oder Reihen). Danach rücken je zehn zu einer Reihe (oder Tafel) zusammen */
  | { art: 'buendeln'; was: 'stueckchen' | 'reihe'; n: number }
  /** Schokolade und Stellentafel. Danach stehen die Ziffern in den Spalten. «hell»: nach dieser Spalte ist gefragt */
  | { art: 'einordnen'; schoko: DSchoko; hell: number }
  /** Stellentafel mit Ziffern ab den Einern. «neu»: Diese Spalten sind bis dahin verdeckt. «hell»: Diese Spalte leuchtet danach */
  | { art: 'ziffern'; ziffern: string[]; neu: number[]; hell?: number; /** Danach fallen die Ziffern rechts von «hell» weg */ weg?: true }
  /** Stellentafel mit Plättchen. Danach wandern k Plättchen, oder die Spalte «hell» leuchtet */
  | { art: 'tafel'; stellen: number[]; wandern?: { von: number; zu: number; k: number }; hell?: number }
  /** Zwei Zahlen stehen in der Stellentafel untereinander. Danach leuchtet die Spalte «hell», leere Stellen am Schluss bekommen eine 0 */
  | { art: 'vergleich'; zahlen: [number, number]; hell?: number; stellen: number }
  /** Zahlenstrahl mit dem Ziel und zwei Zahlen. Danach wachsen die Abstände, der kürzere leuchtet */
  | { art: 'naehe'; ziel: number; zahlen: [number, number] }
  /** Der Zähler rollt danach von einer Zahl zur nächsten */
  | { art: 'zaehler'; von: number; nach: number; stellen: number }
  /** Hügel zwischen zwei Zahlen. Danach steht oben die Mitte, und die Kugel rollt zur Zahl «zu» */
  | { art: 'huegel'; a: number; b: number; kugel?: { x: number; zu: number } }
  /** Zahlenstrahl: Danach leuchtet alles, was auf «ziel» gerundet wird («schritt»: Abstand zur Nachbarzahl) */
  | { art: 'bereich'; ziel: number; schritt: number }
  /** Hunderterfeld mit n gefärbten Kästchen, danach leer oder in einer zweiten Farbe «dazu». «teil»: So gross ist ein Teil. «namen»: Das steht danach unter dem Feld */
  | { art: 'feld'; n: number; dazu?: number; teil?: number; namen: string[] }
  /** Die Lupe zeigt einen Abschnitt gross. «teile»: Danach zählen sich die Teile. «strich»: Danach steht am ersten Strich seine Zahl. Bei «ohne» fehlt die Marke */
  | { art: 'lupe'; skala: DSkala; zeig: 'teile' | 'strich'; ohne?: true }

/** Frage mit fertigen Antworten. Jede falsche hat ihren eigenen Tipp */
export interface DWahl { antworten: { text: string; feedback: string }[]; richtig: number; tipp: string }
export interface DRoh { wahl?: DWahl; /** Aufgaben mit der gleichen Situation (für «Jetzt du») */ sorte?: string; spiel?: DezimalSpiel; frage: string; weg: string; hinweise: [string, string, string]; schritte: () => ErkKarte[] }
export type DErzeuger = (s: Schwierigkeit) => DRoh[]

const bild = (d: DBild): ErkKarte['bild'] => ({ art: 'dezimal', d })
/** Schritt der Erklärung: eine Zahl eintippen, in Tausendsteln. Bei Dezimalzahlen zählt auch eine Null am Schluss */
export const zk = (titel: string, auftrag: string, label: string, t: number, tipp: string, weg: string, b: DBild): ErkKarte => {
  const x = dez(t), punkt = x.includes('.')
  return { titel, auftrag, bild: bild(b), label, art: 'zahl', richtig: x, ...(punkt ? { auch: [`${x}0`, `${x}00`, ...(t < 1000 ? [x.slice(1)] : [])] } : {}), tipp, loesung: weg, lob: weg }
}
/** Schritt der Erklärung: eine Antwort antippen */
export const wk = (titel: string, auftrag: string, wahl: string[], richtig: string, tipp: string, weg: string, b: DBild): ErkKarte => ({ titel, auftrag, bild: bild(b), label: '', art: 'wahl', wahl, richtig, tipp, loesung: weg, lob: weg })

export type Zufall = Parameters<typeof von>[0]
/** Würfelt Aufgaben, jede nur einmal («schluessel») */
export function sammle(samen: number, wurf: (z: Zufall, i: number) => (DRoh & { schluessel: string }) | null): DRoh[] {
  const da = new Set<string>()
  return wuerfle<DRoh>(samen, (z, i) => {
    const r = wurf(z, i)
    if (!r || da.has(r.schluessel)) return null
    da.add(r.schluessel)
    const { schluessel, ...roh } = r
    void schluessel
    let k: ErkKarte[] | null = null
    return { ...roh, schritte: () => (k ??= r.schritte()) }
  }, 4000)
}
/** Typische Fehler in Tausendsteln: nie die Lösung selbst und jede Zahl nur einmal */
export const fehler = (wert: number, l: [number, string][]): DFehler[] => l.filter(([w], i) => w > 0 && w !== wert && l.findIndex((x) => x[0] === w) === i).map(([w, text]) => ({ wert: w, text }))
