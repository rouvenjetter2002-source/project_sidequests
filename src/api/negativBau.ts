/* Gemeinsame Helfer für die Aufgaben zu «Negative Zahlen». */
import type { ErkKarte } from './erklaerungKarte'
import { sammle as wuerfle, von } from './grundStufe1'
import type { NegativSpiel, NFehler, NFeld, NSzene } from './negativSpiel'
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
  | { art: 'mitte'; a: number; b: number; zeigt: 'abstand' | 'treffen'; /** Die beiden Enden sind erst nach dem Lösen angeschrieben */ verdeckt?: boolean }
  /** Das Thermometer kippt um und wird zum Zahlenstrahl. Die Zahlen bleiben angeschrieben */
  | { art: 'kippen'; von: number; bis: number; zahlen: number[] }
  /** Danach wächst von der Null aus zu jeder Zahl ein Balken und zählt mit */
  | { art: 'weit'; von: number; bis: number; zahlen: number[] }
  /** Danach fällt die nächste Karte an ihren Platz (Minus, Zehner, Einer). «neu»: Nummer des Platzes. */
  | { art: 'plaetze'; karten: [string, string, string]; neu: 0 | 1 | 2 }
  /** Zahlen als Punkte neben der Zielzahl. Danach leuchtet eine davon auf */
  | { art: 'nahe'; ziel: number; zahlen: number[]; richtig: number }
  /** Danach klappt der Zahlenstrahl bei der Null zusammen und die Zahl landet auf ihrer Gegenzahl */
  | { art: 'falten'; zahl: number }
  /** Danach wächst die Strecke von a nach b */
  | { art: 'strecke'; a: number; b: number; von: number; bis: number; schrift: number[]; /** Ohne Zahl über der Strecke, wenn sie die Lösung verraten würde */ still?: boolean }
  /** Danach fährt der Lift von «start» nach «ziel» */
  | { art: 'lift'; von: number; bis: number; start: number; ziel: number }
  /** Danach macht der Frosch einen grossen Sprung. «vorher»: Von dort ist er schon hergesprungen */
  | { art: 'satz'; von: number; bis: number; schrift: number[]; start: number; ziel: number; vorher?: number }
  /** Danach zeigt ein Pfeil, wohin der Frosch springt */
  | { art: 'richtung'; von: number; bis: number; schrift: number[]; start: number; nach: 1 | -1 }
  /** Plättchen. Danach fallen p Plus und m Minus herein, fliegen weg, oder alle Paare rücken zusammen und verschwinden */
  | { art: 'plaettchen'; plus: number; minus: number; tut: 'dazu' | 'weg' | 'paare' | 'ruhig'; p?: number; m?: number }
  /** Zahlenmauer wie bei «nZahlen». Danach füllt sich der Stein «neu» und seine Nachbarn leuchten */
  | { art: 'mauer'; steine: (number | null)[]; neu: number; wert: number; /** Diese Steine leuchten */ dabei: number[] }
  /** Rechnungen untereinander, links die Rechnung, rechts das Ergebnis. Zeilen ab Nummer «ab» erscheinen erst danach. «plus»: Danach steht zwischen den Zeilen, wie viel dazukommt.
      «zu»: Die Ergebnisse sind zuerst verdeckt. «loch»: Diese Zeile sieht zuerst anders aus. «gut»: Diese Zeile leuchtet am Schluss */
  | { art: 'tafel'; zeilen: [string, string][]; ab?: number; plus?: string; zu?: boolean; loch?: [number, string]; gut?: number }
  /** Lampe auf Plus. Danach leuchten die Minus der Rechnung auf («zaehlen»), oder die Lampe schaltet n-mal um. «fertig»: Sie steht schon richtig */
  | { art: 'schalter'; term: string; n: number; tut: 'zaehlen' | 'schalten' | 'fertig'; /** Der Term erscheint erst nach der Antwort */ zu?: boolean }
  /** Danach läuft eine Zahl durch die Maschine: vorwärts, oder rückwärts von rechts nach links. «still»: Es läuft nichts, und die gesuchte Zahl bleibt verdeckt */
  | { art: 'maschine'; rechnung: string; ein: number; aus: number; gesucht: 'ein' | 'aus'; lauf: 'vor' | 'rueck' | 'still' }

  /** Zahlenstrahl mit ganzen Zahlen, darunter das Stück ab «stueck» unter der Lupe. «stueck»: Danach leuchtet das Stück und wird gross. «huepfen»: Danach hüpft der Frosch vom rechten Rand Strich für Strich zu «wert» */
  | { art: 'lupe'; von: number; bis: number; stueck: number; teile: number; wert: number; tut: 'stueck' | 'huepfen' }
  /** Danach rutschen Karten auf ihre Plätze auf dem Zahlenstrahl. «da»: Diese liegen schon. Ein Bruch steht als {3|4} */
  | { art: 'punkte'; von: number; bis: number; strich: number; schrift: number[]; da: [string, number][]; neu: [string, number][] }
  /** Eine Rechnung, die Zeile für Zeile kürzer wird: vor dem Teil, der Teil, nach dem Teil. Danach leuchtet der Teil der letzten Zeile auf, oder die Zeile «neu» rutscht herunter */
  | { art: 'schritt'; zeilen: [string, string, string][]; neu?: boolean; /** So viele Zeilen haben Platz */ platz: number }

  /** Magisches Quadrat, null ist ein leeres Feld. Danach leuchten die Felder «dabei» auf, und «wert» rutscht in das Feld «neu». «ganz»: Die Felder leuchten von Anfang an */
  | { art: 'quadrat'; zahlen: (number | null)[]; dabei: number[]; neu?: number; wert?: number; ganz?: true }
  /** Zwei Spalten «stimmt» und «stimmt nicht». Danach fällt das Beispiel Nummer «neu» in seine Spalte, die früheren liegen schon dort */
  | { art: 'spalten'; l: { t: string; ok: boolean }[]; neu: number }
  /** Alle möglichen Vorzeichen, eine Zeile pro Möglichkeit («+−»). «weg»: schon durchgestrichen. Danach werden die Zeilen «neu» durchgestrichen */
  | { art: 'zeichen'; farben: string[]; reihen: string[]; weg: number[]; neu: number[]; /** Diese Farbe leuchtet danach */ hell?: number }

/** Antworten einer Auswahl-Aufgabe. «tipp»: Tipp in der Erklärung */
export interface NWahl { antworten: { text: string; feedback: string }[]; richtig: number; tipp: string }

/** Eine Aufgabe mit ihrem Rechenweg, drei Hinweisen und den Schritten der Mitmach-Erklärung */
export interface NRoh { /** Aufgaben mit der gleichen Situation (für «Jetzt du») */ sorte?: string; spiel?: NegativSpiel; /** Gewöhnliche Aufgabe mit Antworten statt einer Handlung */ wahl?: NWahl; frage: string; weg: string; hinweise: [string, string, string]; schritte: () => ErkKarte[] }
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
/** Ein Feld für einen Abstand oder eine Zahl ohne Einheit */
export const feld = (name: string, wert: number, vorzeichen: string, l: [number, string][] = []): NFeld => ({ name, wert, einheit: '', vorzeichen, fehler: fehler(wert, l) })
/** 1 Strich, 3 Striche */
export const zahlwort = (n: number, eins: string, viele: string) => `${n} ${n === 1 ? eins : viele}`
