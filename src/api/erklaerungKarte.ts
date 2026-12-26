/* Die Bausteine der Mitmach-Erklärungen: Karten und Bilder. */
import type { AlltagSpiel, AufgabeLegen, GrundSpiel, PlaettchenReihen } from './types'
import type { GrundBild } from './erklaerungGrund1'
import type { KopfBild } from './erklaerungKopf'
import type { GrundBild2 } from './erklaerungGrund2'
import type { GrundBild3 } from './erklaerungGrund3'
import type { GrundBild4 } from './erklaerungGrund4'
import type { GrundBild5 } from './erklaerungGrund5'
import type { GrundBild6 } from './erklaerungGrund6'
import type { GrundBild7 } from './erklaerungGrund7'
import type { BruchBild, BruchFeld } from './erklaerungBruch1'
import type { UmformBild } from './erklaerungUmform'
import type { RechteckBild } from './erklaerungRechteck'
import type { HeftBild } from './erklaerungHeft'
import type { FBild } from './flaechenBau'
import type { GlBild } from './gleichungBau'
import type { DBild } from './dezimalBau'
import type { PBild } from './wurzelBau'
import type { TBild } from './teilerBau'
import type { NBild } from './negativBau'
import type { HoelzchenForm } from './hoelzchen'
import type { SpracheSpiel } from './spracheSpiel'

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
  /** Grundoperationen: Zahlenmauer, Karten, Punktefeld, Mal-Gitter */
  | { art: 'grund'; g: GrundBild }
  /** Level 2: Zahlenstrahl, Balken, schriftliche Rechnung, Überschlag */
  | { art: 'grund2'; g: GrundBild2 }
  /** Level 3: Feld, Ziffernkarten, Schachteln, Busse, Zahlentafel, Gruppen, Etappen */
  | { art: 'grund3'; g: GrundBild3 }
  /** Level 4: Stifteschachteln, Bus, Rechnung mit Tüten, Heft, Zahlenlinie, rückwärts denken */
  | { art: 'grund4'; g: GrundBild4 }
  /** Level 5: Geschichte mit Streifen, Kassenzettel, Kosten und Kasse */
  | { art: 'grund5'; g: GrundBild5 }
  /** Level 6: Maschine rückwärts, Zahlenpaare, Sieb und Schloss, Waage, Zeichen */
  | { art: 'grund6'; g: GrundBild6 }
  /** Level 7: Rechteck, Kreis der letzten Ziffern, Tore, Gruppen mit Rest, Paare */
  | { art: 'grund7'; g: GrundBild7 }
  /** Brüche, Level 1: Figur mit antippbaren Teilen, daneben der Bruch */
  | { art: 'bruch'; b: BruchBild }
  /** Lektion «Terme umformen»: Latte, zwei Balken, Sortieren, Pakete, Wegnehmen */
  | { art: 'umform'; u: UmformBild }
  /** Lektion «Rechtecke und Zahlentricks»: Rechteck, Beutel und Kugeln, Streifen, Probe */
  | { art: 'recht'; r: RechteckBild }
  /** Brüche ab Level 2 und Terme: ein Bild und Rechenzeilen, die mitwachsen */
  | { art: 'heft'; h: HeftBild }
  /** Flächen und Umfang: Figuren aus Kästchen, die sich nach der Antwort bewegen */
  | { art: 'flaechen'; f: FBild }
  /** Negative Zahlen: Thermometer, Höhen über und unter der Null, Zahlenstrahl */
  | { art: 'negativ'; n: NBild }
  /** Teilbarkeit: Lampen bei den Vielfachen, Sprünge, Plättchen in Reihen, Teiler-Regenbogen */
  | { art: 'teiler'; t: TBild }
  /** Dezimalzahlen: Schokolade, Stellentafel, Lupe auf einer Skala */
  | { art: 'dezimal'; d: DBild }
  /** Gleichungen: Waage, Murmelschachteln, Streifen */
  | { art: 'gleichung'; g: GlBild }
  /** Potenzen und Wurzeln: Quadrate aus Plättchen, Winkel, Reihe umlegen */
  | { art: 'wurzel'; p: PBild }
  /** Kopfrechnen: Punktefeld und Schachteln */
  | { art: 'kopf'; k: KopfBild }
  /** Wortarten: Die Wortkarte gleitet in den Testsatz. form: so steht das Wort im Satz. wortart null: Es passt nicht. still: nur die Lücke zeigen */
  | { art: 'wortprobe'; wort: string; satz: [string, string]; form: string; wortart: number | null; still?: boolean; /** Text auf dem Schild, wenn es passt (sonst die Wortart) */ schild?: string; /** Das Kind wählt das Wort: Vorher steht nur «?» da */ raten?: boolean; /** Das Kind sucht das Wort im Satz: Nach der Antwort leuchtet es auf */ finde?: boolean; /** Bild über dem Satz */ svg?: string; alt?: string }
  /** Wörter aus zwei Teilen: Nach der Antwort leuchtet der hintere Teil. weg: Der vordere gleitet zusätzlich weg */
  | { art: 'wortteile'; /** Der zweite Teil leuchtet auf. Ein dritter steht dahinter («r-u-fe») */ zeilen: ([string, string] | [string, string, string])[]; weg?: boolean; /** Die Teile rücken nach der Antwort auseinander */ auf?: boolean; /** Der vordere Teil leuchtet auf statt der hintere */ vorne?: boolean }
  /** Wortbildung: Karten gleiten zu einem Wort zusammen. weg und vor fallen weg, fuge steht danach zwischen den ersten zwei. davor: Dieser Begleiter bleibt */
  | { art: 'wortbau'; teile: { t: string; vor?: string; weg?: string }[]; fuge?: string; davor?: string; ganz?: string }
  /** Vorsilbe, Stamm und Nachsilbe (f: Farbe aus WORTFARBEN). vorher: So stand der Teil vor der Antwort da. modus: siehe BausteinBild.vue */
  | { art: 'bausteine'; teile: { t: string; f?: number; vorher?: string }[]; modus: 'farbe' | 'zu' | 'auf' | 'ganz' | 'dazu'; ohneNamen?: boolean }
  /** Wortfamilie: Wörter untereinander, v vor dem Stamm, s der Stamm, n danach. Ohne s gehört das Wort nicht dazu. an und raus: siehe FamilieBild.vue */
  | { art: 'familie'; zeilen: { v: string; s: string; n: string }[]; an?: boolean; raus?: number }
  /** Ein Wort in einem Satz: seine Bedeutung lesen, es ersetzen oder sein Gegenteil suchen. Siehe BedeutungBild.vue */
  | { art: 'bedeutung'; modus: 'lesen' | 'finden' | 'ersetzen' | 'linie'; satz: [string, string]; alt: string; neu: string }
  /** Wörter ordnen, siehe OrdnenBild.vue. dach: Der Oberbegriff senkt sich über die Wörter (an: Sie leuchten nur auf). treppe: Die Wörter «neu» steigen auf ihre Stufe. merkmale: Häkchen und Kreuze, «danach» ersetzt den Titel */
  | { art: 'dach'; karten: string[]; ober: string; an: boolean }
  | { art: 'treppe'; stufen: string[]; da: number[]; neu: number[] }
  | { art: 'merkmale'; titel: string; danach?: string; punkte: { t: string; ja?: boolean; neu?: boolean }[] }
  /** Zwei Bedeutungen und Redewendungen, siehe ZweiBild.vue. zweige: Wort mit zwei Bedeutungen (an: Der Weg zur richtigen leuchtet auf). zweisatz: ein Wort für zwei Sätze. wende: Die Karte dreht sich um */
  | { art: 'zweige'; satz: string; wort: string; hilfe: string; beide: string[]; nr: number; an: boolean }
  | { art: 'zweisatz'; saetze: [string, string][]; wort: string; beide: boolean }
  | { art: 'wende'; vorne: string; hinten?: string }
  /** Ein unbekanntes Wort ist zugedeckt (ZweiBild.vue). Zuerst leuchtet die Stelle, die hilft. Mit neu gleitet danach die Bedeutung an die Stelle des Worts */
  | { art: 'decke'; satz: string; wort: string; hilfe: string; neu: string }
  /** Satzglieder: Der Satz in Teilen (GliederBild.vue). vor und nach: So steht er vor und nach der Antwort da, die Teile gleiten an ihren Platz.
      folge: Reihenfolge der Teile, bis: nur so viele zeigen (dann «…»), verb: Das Verb leuchtet, rahmen: Diese Teile haben einen Rahmen, zahlen: Diese Rahmen sind nummeriert, frage: Fragezeichen am Schluss */
  | { art: 'glieder'; teile: string[]; verb: number[]; vor: GliederStand; nach: GliederStand; schluss: string; /** Ein einzelner Teilsatz: Der Anfang bleibt klein, und das Verb trägt die Farbe der Personalform */ klein?: boolean; /** Dieser Teil ist ein Nebensatz: Das Komma steht immer an der Grenze zum Hauptsatz */ nebensatz?: number; /** Dieser Bauplan steht darüber */ plan?: number[]; /** So viel Platz braucht der Name unter jedem Teil. Er ist von Anfang an reserviert, damit nichts springt und keine Namen übereinanderliegen */ platz?: Record<number, string> }
  /** Haupt- und Nebensätze: der Satz Wort für Wort (TeilsatzBild.vue). teile: Wörter und Nummer der Personalform. allein: ein einzelner Teilsatz, klein und ohne Punkt */
  | { art: 'teilsaetze'; /** «deshalb» ist keine Konjunktion: Der Name fehlt darüber */ ohneName?: boolean; /** Relativsätze: das Nomen zu jedem Relativpronomen, [Teilsatz, Wort]. Das erste Wort heisst «Relativpronomen», der Nebensatz «Relativsatz» */ relativ?: [number, number][]; teile: { w: string[]; v: number }[]; allein: boolean; vor: TeilsatzStand; nach: TeilsatzStand }
  /** Kommasetzung: ein Satz mit einer Aufzählung (AufzaehlungBild.vue). g: Nummer des Teils, r: Nummer der Aufzählung, sonst -1 */
  | { art: 'aufzaehlung'; /** Steht statt «Aufzählung» am Rahmen, leer: kein Schild. Liste: ein Name pro Farbe (r) */ name?: string | string[]; /** Satzzeichen am Schluss, sonst ein Punkt */ ende?: string; woerter: { t: string; g: number; r: number; binde: boolean }[]; vor: ReihenStand; nach: ReihenStand }
  /** Wortarten im Satz: der Satz auf Wortkarten. Nach der Antwort bekommen die Karten die Farben von «nachher» */
  | { art: 'satz'; spiel: Extract<SpracheSpiel, { art: 'sSatz' }>; vorher: string[]; nachher: string[] }
  /** Ein trennbares Verb teilt sich: aufstehen wird zu auf und stehen. Ohne teile bleibt es ganz */
  /** Pronomen: Die Karte mit dem Nomen dreht sich nach der Antwort um und zeigt das Pronomen (zurNomen: umgekehrt) */
  | { art: 'umdrehen'; satz?: [string, string]; vorn: string; hinten: string; zurNomen?: boolean; /** Beide Seiten in der Farbe dieser Wortart */ wortart?: 0 | 1 | 2 | 3 | 5 | 10 | 12 | 13 | 14 | 15 | 16 | 22 | 23 | 24; /** Die Vorderseite gehört zu einer anderen Wortart (4: noch offen) */ vonArt?: 0 | 1 | 2 | 4; /** Auch das letzte Wort des Satzes steht auf einer Karte. Sie bleibt, wie sie ist */ rahmen?: boolean }
  /** Partikeln: Das Wort liegt als Brücke zwischen zwei Teilen. gleitet: Dieser Teil kommt erst nach der Antwort. falsch: Das Wort passt nicht */
  | { art: 'bruecke'; links: string; wort: string; rechts: string; gleitet: 'wort' | 'links' | 'rechts' | 'keins'; falsch?: boolean }
  /** Der Bauplan eines Satzes: farbige Felder mit Nummer und Name */
  | { art: 'bauplan'; plan: number[] }
  /** Zwei Wortteile gleiten nach der Antwort zusammen, der zweite ist vorher unsichtbar */
  | { art: 'zusammen'; teile: [string, string] }
  /** Fälle: Nach der Antwort tauschen der erste und der letzte Satzteil die Plätze */
  | { art: 'tausch'; erst: string; mitte: string; zweit: string; /** Steht nach der Antwort in der Mitte */ dann?: string }
  /** Zeitstrahl mit gestern, heute und morgen: Der Punkt gleitet nach der Antwort an seine Stelle. 3: gilt immer, der ganze Strahl leuchtet */
  | { art: 'zeitstrahl'; satz: string; ziel: 0 | 1 | 2 | 3 }
  | { art: 'verbteilen'; ganz: string; teile?: [string, string] }
  /* Lektion «Terme im Alltag». Was gesucht ist, steht als «?» da, bis die Karte gelöst ist */
  | { art: 'zettel'; ware: AlltagWare; stueck: number; zeilen: { l: string; r: string; /** Ergebnis hinter der Rechnung */ summe?: string; offen?: boolean }[] }
  /** fuss: einmal (oder der Start), block: jedes Mal. minus: Blöcke gehen oben weg. «mehr»: So viele Blöcke sind gemeint. still: Die Zahlen im Bild würden die Antwort verraten */
  | { art: 'turm'; fuss: number; block: number; anzahl: number; namen: [string, string]; minus?: boolean; gesucht?: 'fuss' | 'block' | 'summe' | 'mehr'; mehr?: number; still?: boolean; ohneFuss?: boolean; /** So viele Blöcke kommen in dieser Erklärung noch: Der Massstab bleibt gleich */ platz?: number }
  /** werte: Anzahl, dazwischen, Schluss. rueck: Die Zahl fährt von rechts nach links */
  | { art: 'maschine'; kaesten: [string, string]; werte: [number, number, number]; gesucht: 0 | 1 | 2 | 'mal' | 'plus'; namen: [string, string]; rueck?: boolean; rest?: number }
  /** schieben: Das Kind tippt +1 bis zu dieser Anzahl. danach: Nach der Antwort wachsen die Balken bis hierhin */
  | { art: 'balken'; a: ErkAngebot; b: ErkAngebot; n: number; gesucht?: 'a' | 'b'; schieben?: number; danach?: number; viele: string; eins: string }

/** verben: In diesen Teilsätzen leuchtet die Personalform, schild: Das steht darunter. auf: Diese Teilsätze beginnen auf einer neuen Zeile. rahmen: goldener Rahmen, namen: Farbe und Name (WORTFARBEN). konj: Hier leuchtet das erste Wort als Konjunktion. luecke: Hier fehlt das erste Wort noch. leer: Hier fehlt die Personalform noch. komma: Nur nach diesen Teilsätzen steht schon ein Komma. bezug: Diese Nomen (Nummer in relativ) leuchten */
/** Aufzählung: Welche Aufzählungen haben schon Rahmen, bei welchen leuchtet das Bindewort, nach welchen Wörtern steht ein Komma */
export interface ReihenStand { reihen: number[]; binde: number[]; kommas: number[]; /** Der ganze Satz leuchtet: Er stimmt so */ ganz?: boolean; /** Jeder Teil steht noch in einem eigenen Satz */ einzeln?: boolean; /** Einschub: Alle Teile sind weggelassen, übrig bleibt der Rest des Satzes */ ohne?: boolean }
export interface TeilsatzStand { verben: number[]; schild?: 'name' | 'zahl' | 'stelle'; auf?: number[]; rahmen?: number[]; namen?: Record<number, 27 | 28>; konj?: number[]; luecke?: number; leer?: number[]; komma?: number[]; bezug?: number[] }
export interface GliederStand { folge: number[]; bis?: number; verb?: boolean; rahmen?: number[]; zahlen?: number[]; frage?: boolean; /** Nur der erste Verbteil leuchtet */ nurErst?: boolean; /** Eine Linie wächst vom ersten zum zweiten Verbteil */ klammer?: boolean; /** Diese Teile bekommen Farbe und Namen ihres Satzglieds (WORTFARBEN) */ namen?: Record<number, 20 | 21 | 22 | 23 | 24 | 25 | 26>; /** Attribute: Ein Bogen wächst vom Attribut (erste Nummer) zu seinem Nomen (zweite Nummer), beide stehen nebeneinander */ bogen?: [number, number][]; /** Steht statt des Namens unter dem Teil («Zeit») */ schilder?: Record<number, string>; /** Steht als Fragewort vor allen Teilen */ fragewort?: string; /** Der letzte Teil steht als Antwort hinter der Frage */ antwort?: boolean }
type AlltagWare = Extract<AlltagSpiel, { art: 'aSchild' }>['bild']
export interface ErkAngebot { name: string; preis: number; grund: number }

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
  art: 'zahl' | 'term' | 'wahl' | 'mehr' | 'spiel' | 'bruch'
  /** «bruch»: Zähler und Nenner schreiben oder legen, richtig ist «Zähler|Nenner» */
  bruchFeld?: BruchFeld
  /** «mehr»: Teile im Bild antippen, dann prüfen. «spiel»: das Spiel der Aufgabe selbst (Grundoperationen und Alltag) */
  spiel?: GrundSpiel
  /** Text auf jeder Karte des Spiels (Überschlag) */
  zusatz?: string[]
  /** Die Antworten zum Antippen (art «wahl») */
  wahl?: string[]
  richtig: string
  /** Gilt auch als richtig (zum Beispiel, wenn zwei Rechenzeichen zuerst drankommen dürfen) */
  auch?: string[]
  tipp: string
  /** Tipp, der auf die Antwort des Kindes eingeht */
  tippZu?: (eingabe: string) => string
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
