/* Gemeinsame Helfer für die Aufgaben zu «Teilbarkeit und Primzahlen». */
import type { ErkKarte } from './erklaerungKarte'
import { sammle as wuerfle, von } from './grundStufe1'
import type { TeilerSpiel, TFehler } from './teilerSpiel'
import type { Schwierigkeit } from './types'

/** Bilder der Mitmach-Erklärungen (TeilerBild.vue). Alles bewegt sich erst, wenn die Karte gelöst ist */
export type TBild =
  /** Lampen bei den Vielfachen ab «ab»-mal k. Danach geht die nächste an. «grenze»: Dort endet die Aufgabe */
  | { art: 'reihe'; k: number; ab: number; da: number; grenze?: number }
  /** Zahlenstrahl ab 0. «gross»: Danach (oder vorher, wenn «klein» da ist) springt ein grosser Bogen zu gross ⋅ k. «klein»: Danach folgen so viele kleine Schritte bis kurz vor «ziel» */
  | { art: 'sprung'; k: number; gross: number; ziel: number; klein?: number }
  /** Stück Zahlenstrahl zwischen zwei Vielfachen. Danach leuchtet x auf */
  | { art: 'zwischen'; a: number; b: number; x: number }
  /** Danach ordnen sich die Plättchen vom Haufen in Reihen. «erste»: Nur das erste Plättchen jeder Reihe fällt an seinen Platz */
  | { art: 'platten'; n: number; reihen: number; erste?: boolean }
  /** Teiler-Regenbogen. Danach füllt sich die Lücke «neu», und ihr Bogen leuchtet. «hell»: Dieser Bogen leuchtet danach (Nummer von aussen) */
  | { art: 'bogen'; zahlen: number[]; zu: number[]; neu?: number; hell?: number }
  /** Ziffern einer Zahl. Danach leuchten die letzten «hinten» Ziffern. «weg»: Das vordere Stück wird abgeschnitten und fliegt weg */
  | { art: 'ziffern'; zahl: number; hinten: number; weg?: boolean }
  /** 100 Plättchen. Danach rutscht eines weg, 99 bleiben */
  | { art: 'eins' }
  /** Stellentafel. «sammeln»: Danach kommen alle Plättchen in eine Reihe. «wandern»: Danach wechseln k Plättchen die Spalte */
  | { art: 'tafel'; stellen: number[]; sammeln?: boolean; wandern?: { von: number; zu: number; k: number } }
  /** Zwei Reihen Lampen, bei den Vielfachen von a und von b. Danach leuchten beim ersten gemeinsamen Vielfachen beide */
  | { art: 'lampen'; a: number; b: number; ziel: number }
  /** Ein Balken wird halbiert: die Zahl, ihre Hälfte und so weiter */
  | { art: 'haelften'; zahlen: number[] }
  /** Zahlensieb von 1 bis 30. «weg»: Deren Vielfache sind schon gefallen. Danach fallen die Vielfachen von «neu» */
  | { art: 'sieb'; weg: number[]; neu: number }
  /** Zahlenbaum (Plätze wie bei tBaum). «neu»: Diese Plätze sind bis dahin verdeckt. «dazu»: Diese Äste wachsen erst danach */
  | { art: 'baum'; baum: string[]; neu?: number[]; dazu?: number[] }
  /** Alle Teiler jeder Zahl. Danach leuchten die gemeinsamen, der grösste am stärksten */
  | { art: 'listen'; zahlen: number[] }
  /** Haufen und k leere Säckli. Danach verteilt sich alles */
  | { art: 'fuellen'; namen: string[]; mengen: number[]; k: number }
  /** Boden, b breit und l lang. Danach legen sich die Platten */
  | { art: 'boden'; b: number; l: number; seite: number }
  /** Pro Takt ein Zahlenstrahl. Danach hüpfen alle bis zum ersten Treffpunkt */
  | { art: 'huepfen'; takte: number[] }
  /** Zwei Zahnräder. Danach drehen sie sich, bis beide Punkte wieder am Anfang stehen */
  | { art: 'raeder'; a: number; b: number }
  /** Zeigeruhr. Danach laufen die Zeiger so viele Minuten weiter */
  | { art: 'uhr'; start: number; dazu: number }
  /** Zwei Kreise mit den Primfaktoren von a und b. Danach rutschen die gemeinsamen in die Mitte. «voll»: Dort liegen sie schon, danach leuchtet «hell» */
  | { art: 'kreise'; a: number; b: number; voll?: boolean; namen?: boolean; hell?: 'mitte' | 'links' | 'rechts' | 'alles' }
  /** Reihe von Primbausteinen. Danach heben sich diese (Nummern) ab, darüber steht ihr Produkt. «ohne»: kein Produkt */
  | { art: 'steine'; steine: number[]; hell: number[]; ohne?: boolean }
  /** Kreis mit Wochentagen oder den Bildern einer Reihe. Der Punkt läuft von Schritt «von» bis «bis» */
  | { art: 'runde'; teile: string[]; start: number; von: number; bis: number; ding: string }
  /** n Stück in Schachteln zu k. «vorher»: So viele Schachteln sind schon voll, danach sind es alle */
  | { art: 'schachteln'; name: string; n: number; k: number; vorher: number }
  /** Eine Schranktür, die Kinder 1 bis k gehen vorbei. Danach leuchten die, die drehen, und die Tür geht auf und zu */
  | { art: 'tuer'; nr: number; k: number }
  /** Danach zeigt sich die Tür nach jedem Drehen */
  | { art: 'drehen'; mal: number }
  /** Schränke 1 bis n. Danach geht Schrank «neu» auf */
  | { art: 'schraenke'; n: number; offen: number[]; neu: number }
  /** Ein Balken der Länge n, davon p. Danach steht der Rest da */
  | { art: 'summe'; n: number; p: number }
  /** Zwei ungerade Zahlen als Zweierreihen. Danach finden die einzelnen Plättchen zusammen */
  | { art: 'einzeln'; a: number; b: number }
  /** Spalten «stimmt» und «stimmt nicht». Danach rutscht Beispiel «neu» in seine Spalte */
  | { art: 'spalten'; l: { t: string; ok: boolean }[]; neu: number }
  /** Zahl mit den Ziffern a und b (null ist noch unbekannt). Danach wandert eine davon in die andere Spalte */
  | { art: 'tausch'; a: number; b: number | null; wer: 'a' | 'b' }
  /** Zahlenstrahl von 0 bis 9 mit der Ziffer a. Danach geht es zurück bis b */
  | { art: 'abstand'; a: number; b: number }

/** Frage mit fertigen Antworten. Jede falsche hat ihren eigenen Tipp */
export interface TWahl { antworten: { text: string; feedback: string }[]; richtig: number; tipp: string }
export interface TRoh { wahl?: TWahl;  /** Aufgaben mit der gleichen Situation (für «Jetzt du») */ sorte?: string; spiel?: TeilerSpiel; frage: string; weg: string; hinweise: [string, string, string]; schritte: () => ErkKarte[] }
export type TErzeuger = (s: Schwierigkeit) => TRoh[]

const bild = (t: TBild): ErkKarte['bild'] => ({ art: 'teiler', t })
/** Schritt der Erklärung: eine Zahl eintippen */
export const zk = (titel: string, auftrag: string, label: string, n: number, tipp: string, weg: string, b: TBild): ErkKarte => ({ titel, auftrag, bild: bild(b), label, art: 'zahl', richtig: String(n), tipp, loesung: weg, lob: weg })
/** Schritt der Erklärung: eine Antwort antippen */
export const wk = (titel: string, auftrag: string, wahl: string[], richtig: string, tipp: string, weg: string, b: TBild): ErkKarte => ({ titel, auftrag, bild: bild(b), label: '', art: 'wahl', wahl, richtig, tipp, loesung: weg, lob: weg })

export type Zufall = Parameters<typeof von>[0]
/** Würfelt Aufgaben, jede nur einmal («schluessel») */
export function sammle(samen: number, wurf: (z: Zufall, i: number) => (TRoh & { schluessel: string }) | null): TRoh[] {
  const da = new Set<string>()
  return wuerfle<TRoh>(samen, (z, i) => {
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
export const fehler = (wert: number, l: [number, string][]): TFehler[] => l.filter(([w], i) => w > 0 && w !== wert && l.findIndex((x) => x[0] === w) === i).map(([w, text]) => ({ wert: w, text }))
export const waehle = <T,>(z: Zufall, l: readonly T[]): T => l[von(z, 0, l.length - 1)]
export function mische<T>(z: Zufall, l: readonly T[]): T[] { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = von(z, 0, i);[a[i], a[j]] = [a[j], a[i]] } return a }
