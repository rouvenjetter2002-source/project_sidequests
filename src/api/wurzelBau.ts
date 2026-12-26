/* Gemeinsame Helfer für die Aufgaben zu «Potenzen und Wurzeln». */
import type { ErkKarte } from './erklaerungKarte'
import { sammle as wuerfle } from './grundStufe1'
import type { TWahl, Zufall } from './teilerBau'
import type { TeilerSpiel } from './teilerSpiel'
import type { Schwierigkeit } from './types'
import type { PBrett, WurzelSpiel } from './wurzelSpiel'

/** Bilder der Mitmach-Erklärungen (WurzelBild.vue). Alles bewegt sich erst, wenn die Karte gelöst ist */
export type PBild =
  /** Quadrat aus Reihen. Vorher liegen «da» Reihen, danach alle. «hell»: Danach leuchten so viele Reihen, statt dass neue kommen */
  | { art: 'reihen'; n: number; da: number; hell?: number }
  /** Danach liegt das Quadrat mit «seite» pro Reihe, der Rest der n Plättchen bleibt orange daneben */
  | { art: 'rest'; n: number; seite: number }
  /** Danach steht «n² = n ⋅ n» da. «punkte»: Zuerst liegt nur das Quadrat aus Plättchen da */
  | { art: 'kurz'; n: number; punkte?: boolean }
  /** Umriss eines Quadrats mit n Plättchen. Danach steht an beiden Seiten das gleiche Kästchen */
  | { art: 'leer'; n: number }
  /** Danach leuchtet die letzte Ziffer von n ⋅ n */
  | { art: 'endet'; n: number }
  /** Zwei Balken. Danach wachsen sie auf ihre Länge */
  | { art: 'balken'; a: { text: string; wert: number }; b: { text: string; wert: number } }
  /** Quadrat mit n pro Reihe. Danach kommen rechts und unten Plättchen dazu, mit «ecke» auch die Ecke */
  | { art: 'winkel'; n: number; ecke?: boolean }
  /** Das Quadrat als Schichten: 1, 3, 5 und so weiter. Danach kommt die letzte Schicht dazu */
  | { art: 'schichten'; n: number }
  /** Die rechte Spalte wird zur Reihe. Was keinen Platz hat, bleibt orange */
  | { art: 'umlegen'; n: number; quer?: boolean }
  /** Fläche ohne einzelne Plättchen: ein Quadrat mit n pro Reihe. «teile»: 1 nur rechts, 2 rechts und unten, 3 auch die Ecke. «weg»: Diese Teile fallen weg */
  | { art: 'flaeche'; n: number; teile: 1 | 2 | 3; weg?: boolean }
  /** Fläche ohne einzelne Plättchen: k Spalten wandern nach unten */
  | { art: 'spalten'; n: number; k: number }
  /** Zahlenstrahl mit n − k, n und n + k. Danach leuchtet die Mitte */
  | { art: 'mitte'; n: number; k: number }
  /** n Behälter, danach gehen sie auf. In jedem liegen n Dinge */
  | { art: 'kisten'; n: number; ding: string; /** So viele gehen auf, sonst alle */ offen?: number }
  /** Kette aus h gleichen Zahlen. Danach rückt sie zur Potenz zusammen, bei «auf» wird umgekehrt die Potenz zur Kette */
  | { art: 'kette'; b: string; h: number; auf?: boolean }
  /** Karten hintereinander mit Pfeilen. Danach erscheint die letzte. «namen» steht darunter */
  | { art: 'schritte'; op: string; karten: string[]; namen?: string[] }
  /** Danach kommt ein weiteres Feld dazu */
  | ({ art: 'brett' } & PBrett)
  /** Rakete mit «von» gezündeten Stufen. Danach zündet die nächste und hängt eine Null an */
  | { art: 'stufe'; von: number }
  /** Bild «von». Danach zoomt es einmal hinaus */
  | { art: 'zoomen'; von: number }
  /** Kette aus h Zehnern und die Zahl. Danach leuchten die Nullen, ihre Anzahl springt nach oben */
  | { art: 'nullen'; h: number }
  /** «ziffern» mit «nach» Stellen nach dem Dezimalpunkt. Danach rückt der Punkt h Stellen nach rechts */
  | { art: 'punkt'; ziffern: string; nach: number; h: number }
  /** Zahlen in der Stellentafel. «zu»: Sie erscheinen erst danach */
  | { art: 'tafel'; zeilen: PZeile[]; zu?: boolean }

/** Zeile der Stellentafel */
export interface PZeile { text: string; wert: number }
export interface PRoh { wahl?: TWahl; /** Aufgaben mit der gleichen Situation (für «Jetzt du») */ sorte?: string; spiel?: WurzelSpiel | TeilerSpiel; frage: string; weg: string; hinweise: [string, string, string]; schritte: () => ErkKarte[] }
export type PErzeuger = (s: Schwierigkeit) => PRoh[]

const bild = (p: PBild): ErkKarte['bild'] => ({ art: 'wurzel', p })
/** Schritt der Erklärung: eine Zahl eintippen */
export const zk = (titel: string, auftrag: string, label: string, n: number, tipp: string, weg: string, b: PBild): ErkKarte => ({ titel, auftrag, bild: bild(b), label, art: 'zahl', richtig: String(n), tipp, loesung: weg, lob: weg })
/** Schritt der Erklärung: eine Antwort antippen */
export const wk = (titel: string, auftrag: string, wahl: string[], richtig: string, tipp: string, weg: string, b: PBild): ErkKarte => ({ titel, auftrag, bild: bild(b), label: '', art: 'wahl', wahl, richtig, tipp, loesung: weg, lob: weg })

/** Würfelt Aufgaben, jede nur einmal («schluessel») */
export function sammle(samen: number, wurf: (z: Zufall, i: number) => (PRoh & { schluessel: string }) | null): PRoh[] {
  const da = new Set<string>()
  return wuerfle<PRoh>(samen, (z, i) => {
    const r = wurf(z, i)
    if (!r || da.has(r.schluessel)) return null
    da.add(r.schluessel)
    const { schluessel, ...roh } = r
    void schluessel
    let k: ErkKarte[] | null = null
    return { ...roh, schritte: () => (k ??= r.schritte()) }
  }, 4000)
}
