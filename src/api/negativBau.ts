/* Gemeinsame Helfer für die Aufgaben zu «Negative Zahlen». */
import type { ErkKarte } from './erklaerungKarte'
import { sammle as wuerfle, von } from './grundStufe1'
import type { NegativSpiel, NFehler, NSzene } from './negativSpiel'
import type { Schwierigkeit } from './types'

/** Bilder der Mitmach-Erklärungen (NegativBild.vue). Alles bewegt sich erst, wenn die Karte gelöst ist */
export type NBild =
  /** Die Säule steht bei «wert» und geht danach Grad für Grad zu «zu» */
  | { art: 'thermo'; von: number; bis: number; jede: number; wert: number; zu: number }
  /** Die Null leuchtet. Danach läuft ein Punkt von der Null zur Zeile «ziel» und zählt mit. «still»: Er läuft, zählt aber nicht */
  | { art: 'skala'; szene?: NSzene; zeilen: string[]; null: number; ziel: number; wert: number; still?: boolean }
  /** Nur die rechte Seite des Strahls ist da. Danach klappt sie nach links auf. Beim Strich «gesucht» steht ein Fragezeichen */
  | { art: 'spiegel'; schritt: number; gesucht: number }
  /** Danach hüpft der Frosch Strich für Strich von «start» zu «ziel». «sitzt»: Am Ziel sitzt schon ein Frosch */
  | { art: 'huepfen'; von: number; bis: number; strich: number; schrift: number[]; start: number; ziel: number; sitzt?: boolean }
  /** Danach fallen die Kärtchen an ihre Haken */
  | { art: 'leine'; von: number; bis: number; schritt: number; da: number[]; karten: number[] }
  /** Strecke von a (unter null) bis b (über null). Danach leuchten die zwei Stücke bis zur Null auf, oder zwei Frösche hüpfen zur Mitte */
  | { art: 'mitte'; a: number; b: number; zeigt: 'abstand' | 'treffen' }

/** Eine Aufgabe mit ihrem Rechenweg, drei Hinweisen und den Schritten der Mitmach-Erklärung */
export interface NRoh { /** Aufgaben mit der gleichen Situation (für «Jetzt du») */ sorte?: string; spiel: NegativSpiel; frage: string; weg: string; hinweise: [string, string, string]; schritte: () => ErkKarte[] }
export type NErzeuger = (s: Schwierigkeit) => NRoh[]

const bild = (n: NBild): ErkKarte['bild'] => ({ art: 'negativ', n })
/** Schritt der Erklärung: eine Zahl eintippen */
export const zk = (titel: string, auftrag: string, label: string, n: number, tipp: string, weg: string, b: NBild): ErkKarte => ({ titel, auftrag, bild: bild(b), label, art: 'zahl', richtig: String(n), tipp, loesung: weg, lob: weg })
/** Schritt der Erklärung: eine Antwort antippen */
export const wk = (titel: string, auftrag: string, wahl: string[], richtig: string, tipp: string, weg: string, b: NBild): ErkKarte => ({ titel, auftrag, bild: bild(b), label: '', art: 'wahl', wahl, richtig, tipp, loesung: weg, lob: weg })
/** Schritt der Erklärung: etwas einstellen oder antippen */
export const sk = (titel: string, auftrag: string, spiel: NegativSpiel, richtig: string, weg: string): ErkKarte => ({ titel, auftrag, bild: null, label: '', art: 'spiel', spiel, richtig, tipp: '', loesung: weg, lob: weg })

export type Zufall = Parameters<typeof von>[0]
/** Würfelt Aufgaben, jede nur einmal («schluessel») */
export function sammle(samen: number, wurf: (z: Zufall, i: number) => (NRoh & { schluessel: string }) | null): NRoh[] {
  const da = new Set<string>()
  return wuerfle<NRoh>(samen, (z, i) => {
    const r = wurf(z, i)
    if (!r || da.has(r.schluessel)) return null
    da.add(r.schluessel)
    const { schluessel, ...roh } = r
    void schluessel
    let k: ErkKarte[] | null = null
    return { ...roh, schritte: () => (k ??= r.schritte()) }
  }, 4000)
}
/** Typische Fehler: nie die Lösung selbst und jede Zahl nur einmal */
export const fehler = (wert: number, l: [number, string][]): NFehler[] => l.filter(([w], i) => w !== wert && l.findIndex((x) => x[0] === w) === i).map(([w, text]) => ({ wert: w, text }))
export const waehle = <T,>(z: Zufall, l: readonly T[]): T => l[von(z, 0, l.length - 1)]
/** 1 Strich, 3 Striche */
export const zahlwort = (n: number, eins: string, viele: string) => `${n} ${n === 1 ? eins : viele}`
