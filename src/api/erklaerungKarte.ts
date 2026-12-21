/* Die Bausteine der Mitmach-Erklärungen: Karten und Bilder. */
import type { AufgabeLegen, PlaettchenReihen } from './types'
import type { HoelzchenForm } from './hoelzchen'

export type ErkBild =
  | { art: 'figuren'; form: HoelzchenForm; figuren: number[]; neu?: number }
  | { art: 'zahlen'; zahlen: (number | null)[]; ersteFigur?: number; pille?: string; namen?: string[] }
  | { art: 'strahl'; von: number; schritt: number; vonFigur: number; anzahl: number }
  | { art: 'schachtel'; anzahl: number; stifte: number; lose?: number; weg?: number; verteilen?: boolean; schild: string }
  | { art: 'quadrat'; seiten: number[] }
  /** Genau das Bild der Aufgabe: die Hölzchen-Folge, die Plättchen-Folge oder die Zahlenreihe */
  | { art: 'hfolge'; folge: AufgabeLegen; ohneGesucht: boolean }
  | { art: 'pfolge'; folge: PlaettchenReihen }
  | { art: 'reihe'; zahlen: number[]; luecke: number; sprung: number }

export interface ErkKarte {
  titel: string
  auftrag: string
  bild: ErkBild | null
  /** Zuerst die neuen Hölzchen antippen (nur bei «Was kommt dazu?») */
  tippen?: { form: HoelzchenForm; von: number }
  /** Zuerst den neuen Rand antippen: Seitenlänge des kleineren Quadrats */
  tippenRand?: number
  label: string
  /** Zahl oder Term (Term: Leerzeichen und Minuszeichen werden nicht unterschieden) */
  art: 'zahl' | 'term' | 'wahl'
  /** Die Antworten zum Antippen (art «wahl») */
  wahl?: string[]
  richtig: string
  tipp: string
  loesung: string
  lob: string
  /** Die Karte mit der neuen Aufgabe */
  neu?: boolean
}

type Extra = Partial<Pick<ErkKarte, 'tippen' | 'tippenRand' | 'wahl'>>
/** Eine Karte mit Zahl-Eingabe */
export function zahlKarte(titel: string, auftrag: string, label: string, r: number, tipp: string, weg: string, bild: ErkBild | null = null, x: Extra = {}): ErkKarte {
  return { titel, auftrag, bild, label, art: 'zahl', richtig: String(r), tipp, loesung: weg, lob: weg, ...x }
}
