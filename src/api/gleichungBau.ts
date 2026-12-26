/* Gemeinsame Helfer für die Aufgaben zu «Gleichungen». */
import type { ErkKarte } from './erklaerungKarte'
import { sammle as wuerfle, von } from './grundStufe1'
import type { GBand, GFehler, GleichungSpiel } from './gleichungSpiel'
import type { Schwierigkeit } from './types'

/** Was in einer Schale liegt: ein Gewicht (Zahl) oder eine Karte mit einer Rechnung (Text) */
export type GDing = number | string
/** Murmeln einer Person: k Schachteln und einzelne Murmeln */
export interface GReihe { name?: string; k: number; lose: number }
/** Bilder der Mitmach-Erklärungen (GleichungBild.vue). Alles bewegt sich erst, wenn die Karte gelöst ist */
export type GlBild =
  /** Waage. «neu»: Dieses Ding fällt danach in die rechte Schale. «weg»: Dieses Gewicht rutscht danach von links nach rechts. «summen»: Das steht danach unter den Schalen (vorher «davor»).
      «neigung»: links minus rechts, vorher und nachher. null: Die Waage wird noch gehalten */
  | { art: 'waage'; links: GDing[]; rechts: GDing[]; neu?: GDing; weg?: number; davor?: [string, string]; summen?: [string, string]; neigung: [number | null, number | null] }
  /** Murmelschachteln. «weg»: Das fliegt danach überall weg. «verteilen»: Danach fällt eine Murmel in jede Schachtel. «zaehlen»: Danach zählen sich die Schachteln. «offen»: Danach gehen die Schachteln auf, so viele Murmeln sind in jeder */
  | { art: 'murmeln'; reihen: GReihe[]; ganz?: number; weg?: { k: number; lose: number }; verteilen?: boolean; zaehlen?: boolean; offen?: number }
  /** Streifen. «zahlen»: ohne cm, das gesuchte Stück heisst x. «ohne»: Die Stücke mit fester Länge fallen danach weg. «teilen»: Danach zählen sich die gleichen Stücke. «wert»: Das steht in jedem gleichen Stück */
  | { art: 'band'; zeilen: GBand[]; zusammen?: number; ohne?: boolean; teilen?: boolean; wert?: number; zahlen?: boolean }
  /** Gleichung oder Term mit x. Danach fällt die Zahl auf jedes x, und das Ergebnis steht darunter */
  | { art: 'einsetzen'; term: string; x: number; gibt: number }
  /** «4x»: Danach erscheinen vier Karten mit x */
  | { art: 'mal'; k: number }
  /** Zahlenstrahl mit Ziel. Der Punkt steht bei «von». «nach»: Danach rückt er dorthin. Sonst zeigt danach ein Pfeil zum Ziel */
  | { art: 'strahl'; ziel: number; von: number; nach?: number; x: number; x2?: number }
  /** Tabelle mit zwei Termen. «offen»: Diese Zelle der letzten Zeile steht erst danach da. «unterschied»: mit einer Spalte dafür */
  | { art: 'tabelle'; terme: [string, string]; zeilen: number[]; offen?: 0 | 1; unterschied?: boolean }
  /** Maschine mit einem Schritt. Danach fährt x hindurch, und «ziel» kommt heraus. «zurueck»: Danach fährt «ziel» zurück */
  | { art: 'maschine'; op: string; ziel: number; zurueck?: boolean }
  /** Pfeilkette. «werte»: die Zahl nach jedem Schritt. «hin»: Danach erscheinen die Pfeile. «zuerst»: Danach erscheint der erste Pfeil zurück, mit Socken und Schuhen. «zurueck»: k Schritte sind schon gemacht, danach rückt die nächste Zahl nach */
  | { art: 'kette'; hin: string[]; werte: number[]; stand: 'hin' | 'zuerst' | 'zurueck'; k: number }

/** Frage mit fertigen Antworten. Jede falsche hat ihren eigenen Tipp */
export interface GWahl { antworten: { text: string; feedback: string }[]; richtig: number; tipp: string }
export interface GRoh { /** Aufgaben mit der gleichen Situation (für «Jetzt du») */ sorte?: string; wahl?: GWahl; spiel?: GleichungSpiel; frage: string; weg: string; hinweise: [string, string, string]; schritte: () => ErkKarte[] }
export type GErzeuger = (s: Schwierigkeit) => GRoh[]

/** Zahl und Einheit und die Rechnung am Schluss bleiben auf der gleichen Zeile */
export const zusammen = (t: string) => t.replace(/(\d) (?=kg|cm)/g, '$1\u00a0').replace(/\? (.+ = …)$/, (_, r: string) => `? ${r.replace(/ /g, '\u00a0')}`)
const bild = (g: GlBild): ErkKarte['bild'] => ({ art: 'gleichung', g })
/** Schritt der Erklärung: eine Zahl eintippen */
export const zk = (titel: string, auftrag: string, label: string, n: number, tipp: string, weg: string, b: GlBild): ErkKarte => ({ titel, auftrag: zusammen(auftrag), bild: bild(b), label, art: 'zahl', richtig: String(n), tipp: zusammen(tipp), loesung: zusammen(weg), lob: zusammen(weg) })
/** Schritt der Erklärung: eine Antwort antippen */
export const wk = (titel: string, auftrag: string, wahl: string[], richtig: string, tipp: string, weg: string, b: GlBild): ErkKarte => ({ titel, auftrag: zusammen(auftrag), bild: bild(b), label: '', art: 'wahl', wahl, richtig, tipp: zusammen(tipp), loesung: zusammen(weg), lob: zusammen(weg) })

export type Zufall = Parameters<typeof von>[0]
const zahlenIn = (t: string) => (t.match(/\d+/g) ?? []).map(Number)
/** Kein Tipp und kein Hinweis darf die gesuchte Zahl nennen */
function verraet(r: GRoh): boolean {
  const s = r.spiel
  if (s?.art === 'gZahlen') return [...s.fehler.map((f) => f.text), ...r.hinweise].some((t) => (t.match(/\d+(\.\d+)?/g) ?? []).some((n) => s.werte.includes(Number(n))))
  if (s?.art === 'gDomino') return r.hinweise.some((t) => zahlenIn(t).some((n) => s.werte.includes(n)))
  if (s?.art !== 'gZahl' && s?.art !== 'gSchloss' && s?.art !== 'gProbe' && s?.art !== 'gWeg') return false
  return [s.art === 'gZahl' ? s.tipp : '', ...(s.art === 'gWeg' ? Object.values(s.falsch) : []), ...s.fehler.map((f) => f.text), ...r.hinweise].some((t) => zahlenIn(t).includes(s.wert))
}
/** Würfelt Aufgaben, jede nur einmal («schluessel») */
export function sammle(samen: number, wurf: (z: Zufall, i: number) => (GRoh & { schluessel: string }) | null): GRoh[] {
  const da = new Set<string>()
  return wuerfle<GRoh>(samen, (z, i) => {
    const r = wurf(z, i)
    if (!r || da.has(r.schluessel) || verraet(r)) return null
    da.add(r.schluessel)
    const { schluessel, ...roh } = r
    void schluessel
    let k: ErkKarte[] | null = null
    return { ...roh, schritte: () => (k ??= r.schritte()) }
  }, 6000)
}
/** Typische Fehler: nur ganze Zahlen, nie die Lösung selbst und jede Zahl nur einmal */
export const fehler = (wert: number, l: [number, string][]): GFehler[] => l.filter(([w], i) => Number.isInteger(w) && w > 0 && w !== wert && l.findIndex((x) => x[0] === w) === i).map(([w, text]) => ({ wert: w, text }))
export const waehle = <T,>(z: Zufall, l: readonly T[]): T => l[von(z, 0, l.length - 1)]
export function mische<T>(z: Zufall, l: readonly T[]): T[] { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = von(z, 0, i);[a[i], a[j]] = [a[j], a[i]] } return a }
