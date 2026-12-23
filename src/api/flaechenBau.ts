/* Gemeinsame Helfer für die Aufgaben zu «Flächen und Umfang». */
import type { ErkKarte } from './erklaerungKarte'
import type { FFigur, FTeppich, Z } from './flaechenFigur'
import type { FlaechenSpiel } from './flaechenSpiel'
import type { Schwierigkeit } from './types'

/** Bilder der Mitmach-Erklärungen. Alles bewegt sich erst, wenn die Karte gelöst ist. */
export type FBild =
  /** Die hellen Seiten sind gesucht, danach läuft die Ameise sie ab */
  | { art: 'seiten'; figur: FFigur; hell: number[] }
  /** Der Rand löst sich von der Figur und legt sich gerade hin */
  | { art: 'faden'; figur: FFigur }
  /** Zwei Kästchen: getrennt oder zusammengeschoben */
  | { art: 'paar'; zusammen: boolean }
  /** So viele einzelne Kästchen. «zu»: Danach rücken sie zu dieser Figur zusammen */
  | { art: 'einzeln'; anzahl: number; zu?: Z[] }
  /** Ein Rechteck, dessen Länge und Breite leuchten */
  | { art: 'halb'; b: number; h: number }
  /** Kästchen, die leuchten. «hebt»: Danach fliegt der Teppich weg */
  | { art: 'reihen'; figur: FFigur; hell: Z[]; teppich?: FTeppich; hebt?: boolean }
  /** Danach setzen sich je zwei halbe Kästchen zu einem ganzen zusammen */
  | { art: 'halbe'; figur: FFigur }
  /** Danach ordnen sich die Kästchen der Figuren in «neu» zu Reihen mit 5. «schon»: Sie liegen bereits so */
  | { art: 'umlegen'; muster?: FFigur; figuren: FFigur[]; namen: string[]; neu: number[]; schon?: number[] }

/** Vier Bilder zur Auswahl (gewöhnliche Aufgabe mit Antworten) */
export interface FWahl { muster: FFigur; figuren: { f: FFigur; text: string }[]; richtig: number; tipp: string }
/** Eine Aufgabe mit ihrem Rechenweg, drei Hinweisen und den Schritten der Mitmach-Erklärung */
export interface FRoh { spiel?: FlaechenSpiel; wahl?: FWahl; frage: string; weg: string; hinweise: [string, string, string]; schritte: () => ErkKarte[] }
export type FErzeuger = (s: Schwierigkeit) => FRoh[]

const bild = (f: FBild): ErkKarte['bild'] => ({ art: 'flaechen', f })
/** Schritt der Erklärung: eine Zahl eintippen */
export const zk = (titel: string, auftrag: string, label: string, n: number, tipp: string, weg: string, f: FBild): ErkKarte => ({ titel, auftrag, bild: bild(f), label, art: 'zahl', richtig: String(n), tipp, loesung: weg, lob: weg })
/** Schritt der Erklärung: eine Antwort antippen */
export const wk = (titel: string, auftrag: string, wahl: string[], richtig: string, tipp: string, weg: string, f: FBild): ErkKarte => ({ titel, auftrag, bild: bild(f), label: '', art: 'wahl', wahl, richtig, tipp, loesung: weg, lob: weg })
