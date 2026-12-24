/* Gemeinsame Helfer für die Aufgaben zu «Flächen und Umfang». */
import type { ErkKarte } from './erklaerungKarte'
import type { FFigur, FKreis, FSkizze, FTeppich, FZusammen, Z } from './flaechenFigur'
import type { FlaechenSpiel } from './flaechenSpiel'
import { sammle as wuerfle, von } from './grundStufe1'
import type { Schwierigkeit } from './types'
import type { WinkelSpiel } from './winkelSpiel'

/** Bilder zu Parallelogramm, Dreieck und weiteren Vielecken (FlaechenBild4.vue). Alles bewegt sich erst, wenn die Karte gelöst ist */
export type FBild4 =
  /** Parallelogramm mit Schnitt: Danach gleitet das linke Dreieck nach rechts («da»: Es ist schon dort). «kippt»: Danach wird es schräger */
  | { art: 'schieben'; g: number; h: number; v: number; da?: boolean; kippt?: number; lab: [string, string] }
  /** Danach dreht sich das Parallelogramm, bis die andere Seite unten liegt */
  | { art: 'drehen'; g: number; h: number; v: number; lab: [string, string] }
  /** Danach schwenkt eine Linie um die Spitze, bis sie senkrecht auf der Grundseite steht */
  | { art: 'lot'; ecken: Z[]; grund: [Z, Z]; spitze: Z; von: Z; weiter?: Z; netz?: boolean }
  /** Danach dreht sich ein zweites, gleiches Dreieck dazu («da»: Es liegt schon da). Grundseite g, Höhe h, Spitze bei v */
  | { art: 'doppelt'; g: number; h: number; v: number; da?: boolean; lab?: [string, string] }
  /** Danach gleitet C parallel zu AB nach «bis» */
  | { art: 'wandert'; g: number; h: number; v: number; bis: number }
  /** Dreieck im Rechteck. Danach erscheint das Rechteck, oder die Ecken fallen weg («weg») */
  | { art: 'rundherum'; ecken: Z[]; weg?: boolean; /** Ohne die Buchstaben A, B und C */ ohneNamen?: boolean }
  /** Danach dreht sich ein zweites, gleiches Trapez dazu («da»: Es liegt schon da). lab: Seite unten, Seite oben, Höhe */
  | { art: 'trapez'; a: number; c: number; h: number; v: number; da?: boolean; lab: [string, string, string] }
  /** Drachen im Rechteck b mal h, die waagrechte Diagonale liegt bei k. Danach drehen sich die vier Ecken hinein. lab: Breite, Höhe */
  | { art: 'falten'; b: number; h: number; k: number; /** Danach erscheint nur das Rechteck */ rahmen?: boolean; lab: [string, string] }
  /** Danach rücken die Teile auseinander («auf»: Sie sind es schon). Der Teil «hell» leuchtet */
  | { art: 'zerlegt'; teile: Z[][]; hell: number; auf?: boolean }
  /** Insel: Danach rücken je zwei angeschnittene Kästchen zu einem ganzen zusammen («da»: schon geschehen, «still»: gar nicht) */
  | { art: 'paaren'; rand: Z[]; ganz: Z[]; teil: Z[]; da?: boolean; still?: boolean }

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
  /** Ein Rechteck aus Quadraten. «reihen»: So viele liegen schon, «bis»: So viele liegen danach. «zaun»: Er wächst danach oder ist schon da.
      «zu»: Danach verändert sich das Rechteck. «lab»: Schrift oben und links.
      «offen»: Leere Reihen haben noch keine Linien, damit das Bild die Zahl nicht verrät */
  | { art: 'feld'; b: number; h: number; reihen?: number; bis?: number; zaun?: 'danach' | 'da'; zu?: [number, number]; lab?: [string, string]; offen?: boolean }
  /** Danach lösen sich die vier Seiten und legen sich zu zwei gleichen Paaren. «ohne»: Zahlen erst danach oder nie.
      «reihe»: Sie liegen schon als Paare und werden danach eine einzige Strecke. «weg»: Diese Seite ist bekannt und tritt danach zurück */
  | { art: 'paare'; b: number; h: number; ohne?: 'zuerst' | 'immer'; reihe?: boolean; weg?: 'lang' | 'kurz' }
  /** Rechtecke, aus denen eine Figur besteht. Danach reisst sie auf («auf»: sie ist schon offen), und das helle Stück füllt sich.
      «flug»: Das helle Stück fehlt und fliegt danach herein, oder es fliegt danach weg */
  | { art: 'stuecke'; teile: FTeppich[]; hell: number; auf?: boolean; flug?: 'herein' | 'weg' }
  /** Ein Rechteck mit einem Rand rundherum. «waechst»: Der Rand kommt erst danach dazu. «hell»: Was gesucht ist */
  | { art: 'rahmen'; b: number; h: number; w: number; hell: 'alles' | 'innen'; waechst?: boolean; lab?: [string, string] }
  /** Danach schieben sich die Stufen auf eine Linie. «hoch»: Die waagrechten sind schon oben */
  | { art: 'stufen'; ecken: Z[]; hell: 'waagrecht' | 'senkrecht'; hoch?: boolean }
  /** Umriss, danach läuft die Ameise den hellen Seiten entlang */
  | { art: 'umriss'; ecken: Z[]; hell: number[]; lab?: FSkizze['lab'] }
  /** Schnipp: «alt» zeigt die Randstücke, die verschwinden, «neu» danach die neuen, «flaeche» nur das Stück */
  | { art: 'schnipp'; vorher: Z[]; nachher: Z[]; zeigt: 'alt' | 'neu' | 'flaeche' }
  | FBild4
  | { art: 'kreis'; k: FKreis }
  | { art: 'zusammen'; z: FZusammen }

/** Vier Bilder zur Auswahl (gewöhnliche Aufgabe mit Antworten) */
export interface FWahl { muster: FFigur; figuren: { f: FFigur; text: string }[]; richtig: number; tipp: string }
/** Eine Aufgabe mit ihrem Rechenweg, drei Hinweisen und den Schritten der Mitmach-Erklärung */
export interface FRoh { spiel?: FlaechenSpiel | Extract<WinkelSpiel, { art: 'wSortieren' }>; wahl?: FWahl; frage: string; weg: string; hinweise: [string, string, string]; schritte: () => ErkKarte[] }
export type FErzeuger = (s: Schwierigkeit) => FRoh[]

const bild = (f: FBild): ErkKarte['bild'] => ({ art: 'flaechen', f })
/** Schritt der Erklärung: eine Zahl eintippen */
export const zk = (titel: string, auftrag: string, label: string, n: number, tipp: string, weg: string, f: FBild): ErkKarte => ({ titel, auftrag, bild: bild(f), label, art: 'zahl', richtig: String(n), tipp, loesung: weg, lob: weg })
/** Schritt der Erklärung: eine Antwort antippen */
export const wk = (titel: string, auftrag: string, wahl: string[], richtig: string, tipp: string, weg: string, f: FBild): ErkKarte => ({ titel, auftrag, bild: bild(f), label: '', art: 'wahl', wahl, richtig, tipp, loesung: weg, lob: weg })

export type Zufall = Parameters<typeof von>[0]
/** Würfelt Aufgaben, jede nur einmal. Gedrehte und gespiegelte Figuren zählen als gleich («schluessel») */
export function sammle(samen: number, wurf: (z: Zufall, i: number) => (FRoh & { schluessel: string }) | null): FRoh[] {
  const da = new Set<string>()
  return wuerfle<FRoh>(samen, (z, i) => {
    const r = wurf(z, i)
    if (!r || da.has(r.schluessel)) return null
    da.add(r.schluessel)
    const { schluessel, ...roh } = r
    void schluessel
    let k: ReturnType<FRoh['schritte']> | null = null
    return { ...roh, schritte: () => (k ??= r.schritte()) }
  }, 4000)
}
/** Typische Fehler: nie die Lösung selbst und jede Zahl nur einmal */
export const fehler = (wert: number, l: [number, string][]) => l.filter(([w], i) => w !== wert && w > 0 && l.findIndex((x) => x[0] === w) === i).map(([w, text]) => ({ wert: w, text }))
export const gemischt = <T,>(z: Zufall, l: T[]): T[] => { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const j = von(z, 0, i); [r[i], r[j]] = [r[j], r[i]] } return r }
