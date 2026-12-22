/* Lektion 1 «Muster und Folgen» (1. Sek), Niveau leicht: Schritte mit Stationen und die Lernkontrolle.
   Jede Station ist eine Erklärung zum Mitmachen oder eine Aufgabe mit mehreren Teilen (Eingabe, Lückentext, Regler, Antippen, Karten).
   Alle Zahlen hängen vom Kind ab (kindId): Plättchen-Streifen mit s festen Plättchen und Gruppen mit je k Plättchen, Figurnummern, Namen.
   Die Sätze sind kurz, die Zahlen anspruchsvoll (Figur bis 10, Zahlen bis etwa 60). */
import type { Auspacken, EigenTerm, Gegen, Laenge, Latte, Mauer, Paare, Packen, Rahmen, Rechenweg, Saege, Sortieren, Stimmt, Tuch, ZweiLatten } from './lernenL4'
import type { Aufgabe, AufgabeTeil } from './types'
import { termGleich } from './termPruefen'
import { hoelzchenErklaerung } from './vorlagen'
import { figurWort, hoelzchenAnzahl, hoelzchenZuwachs, LEICHTE_FORMEN, type HoelzchenForm } from './hoelzchen'
import { hash, streifenAnzahl, zufall, type Streifen } from './plaettchen'

export interface Station {
  id: string
  titel: string
  /** Erklärung zum Mitmachen (wie bisher) */
  erklaerung?: Aufgabe['erklaerung']
  /** Aufgabe mit mehreren Teilen */
  teile?: AufgabeTeil[]
  /** Station «Genau hinschauen»: Lehrperson spricht, Figuren erscheinen, Aussagen antippen */
  beobachten?: Beobachten
  /** Station «Die nächste Figur bauen»: Hölzchen legen und Zahlfragen */
  bauen?: Bauen
  /** Station «Was kommt dazu?»: neue Plättchen antippen, Zuwachs bestimmen und anwenden */
  zuwachs?: Zuwachs
  vorhersage?: Vorhersage
  fehlersuche?: Fehlersuche
  rueckwaerts?: Rueckwaerts
  eigene?: EigeneReihe
  abschluss?: Abschluss
  abschlussLeicht?: AbschlussLeicht
  /** Schritt 2: Satz mit Lücken (Auswahl oder Zahl) zu einer Reihe */
  regel?: Regel
  kasse?: Kasse
  maschine?: Maschine
  preisschilder?: Preisschilder
  doppelt?: Doppelt
  zettelFehler?: ZettelFehler
  turm?: Turm
  schilder?: Schilder
  angebot?: Angebot
  kunden?: Kunden
  rueckmaschine?: Rueckmaschine
  budget?: Budget
  termPasst?: TermPasst
  zweiStaende?: ZweiStaende
  kipppunkt?: Kipppunkt
  rat?: Rat
  latte?: Latte
  laenge?: Laenge
  tuch?: Tuch
  rahmen?: Rahmen
  zweiLatten?: ZweiLatten
  gegen?: Gegen
  paare?: Paare
  eigenTerm?: EigenTerm
  sortieren?: Sortieren
  saege?: Saege
  rechenweg?: Rechenweg
  mauer?: Mauer
  auspacken?: Auspacken
  packen?: Packen
  stimmt?: Stimmt
  /** Satz über den Teilen */
  intro?: string
  lernziel: string
}
export interface Beobachten {
  form: HoelzchenForm
  bis: number
  bildText: string
  rede: [string, string]
  auftrag: string
  aussagen: { text: string; richtig: boolean; warum: string }[]
  hinweise: string[]
  lob: string
  loesung: string
}
export interface Bauen {
  form: HoelzchenForm
  /** Figuren, die oben gezeigt werden */
  zeige: number[]
  /** Nummer der Figur, die das Kind legt */
  n: number
  bildText: string
  rede: string
  auftrag: string
  legenTipp: string
  /** Führung der Lehrperson (nur mittel und schwer) und ein Beispiel mit anderen Zahlen */
  fuehrung?: 'zeigen' | 'zusammen' | 'allein'
  beispiel?: string
  hinweise: string[]
  legenLob: string
  legenLoesung: string
  fragen: { text: string; etikett: string; richtig: number; fehler: { antwort: string; text: string }[]; tipp: string; hinweise: string[] }[]
  lob: string
}
export interface Zuwachs {
  /** 'fest': Station 4 – zu tippen ist das Startstück (bleibt immer gleich), gezeigt werden Figur 1 bis 3 */
  modus?: 'fest'
  /** Alle Plättchen gleich gefärbt (das Startstück ist nur am Vergleich der Figuren zu erkennen) */
  einfarbig?: boolean
  tippLabel?: string
  s: number
  k: number
  /** Nummer der grossen Figur, bei der die neuen Plättchen angetippt werden */
  n: number
  bildText: string
  rede: string
  auftrag: string
  /** Führung der Lehrperson (nur mittel und schwer) und ein Beispiel mit anderen Zahlen */
  fuehrung?: 'zeigen' | 'zusammen' | 'allein'
  beispiel?: string
  hinweise: string[]
  tippLob: string
  tippLoesung: string
  /** «wahl»: eine Antwort wählen (richtig = Nummer der richtigen Antwort); sonst Zahl eintippen */
  fragen: { art?: 'zahl' | 'wahl'; text: string; etikett?: string; richtig: number; optionen?: string[]; fehler: { antwort: string; text: string }[]; tipp: string; hinweise: string[]; danach?: string }[]
  lob: string
}
export interface Vorhersage {
  s: number
  k: number
  /** Figur, deren Plättchen geschätzt und mit dem Regler geprüft werden */
  m: number
  bildText: string
  rede: string
  auftrag: string
  /** Rechenfragen nach dem Regler; «regler»: Figur, auf die der Regler danach springt (ohne: ausserhalb des Reglers) */
  fragen: { text: string; etikett: string; richtig: number; fehler: { antwort: string; text: string }[]; tipp: string; hinweise: string[]; danach?: string; regler?: number }[]
  /** Rechenweg zum Mitmachen am Schluss: von einer bekannten Figur in Schritten zur gefragten Figur */
  weg: { von: number; ziel: number; vonAnzahl: number; k: number; schritte: number; summe: number; ergebnis: number }
  lob: string
}
export interface Fehlersuche {
  figuren: number[]
  werte: number[]
  /** Platz (ab 0) der Zahl, die nicht passt */
  fehlerIndex: number
  rede: string
  auftrag: string
  bildText: string
  hinweise: string[]
  tippFehler: string
  tippLob: string
  tippLoesung: string
  /** «zahl»: Zahl eintippen. «wahl»: eine Antwort wählen (richtig = Nummer der richtigen Antwort, antwort = Nummer der gewählten) */
  fragen: { art: 'zahl' | 'wahl'; text: string; etikett?: string; richtig: number; optionen?: string[]; fehler: { antwort: string; text: string }[]; tipp: string; hinweise: string[]; danach?: string }[]
  lob: string
}
export interface Rueckwaerts {
  s: number
  k: number
  /** Figur, deren Nummer zuerst gesucht wird, und ihre Plättchenzahl */
  n: number
  anzahl: number
  bildText: string
  rede: string
  auftrag: string
  /** Nummer der Frage, ab der das Bild «Startstück + Gruppen» erscheint (nach der ersten Antwort) */
  fragen: { art: 'zahl' | 'wahl'; text: string; etikett?: string; richtig: number; optionen?: string[]; fehler: { antwort: string; text: string }[]; tipp: string; hinweise: string[]; effekt?: 'abziehen' | 'gruppen' }[]
  lob: string
}
export interface EigeneReihe {
  s: number
  k: number
  /** Figuren, die das Kind legt (immer 1 bis 3) und Feldgrösse */
  spalten: number
  zeilen: number
  bildText: string
  rede: string
  auftrag: string
  legenHinweise: string[]
  /** Pro Figur: so viele Plättchen müssen liegen */
  sollAnzahl: number[]
  fragen: { text: string; etikett: string; richtig: number; fehler: { antwort: string; text: string }[]; tipp: string; hinweise: string[] }[]
  offen: { text: string; muster: string; vergleich: string }
  lob: string
}
export interface Abschluss {
  s: number
  k: number
  bildText: string
  rede: string
  auftrag: string
  /** Lückensätze: «teile» enthält eine Lücke mehr als Wörter dazwischen (Teile umschliessen die Lücken); «richtig» sind die Wörter der Lücken in Reihenfolge */
  saetze: { teile: string[]; richtig: string[]; optionen: string[]; tipp: string; hinweis: string }[]
  fragen: { text: string; etikett: string; richtig: number; fehler: { antwort: string; text: string }[]; tipp: string; hinweise: string[] }[]
  lob: string
}
export interface AbschlussLeicht {
  form: HoelzchenForm
  /** Zuwachs der Hölzchen-Reihe */
  z: number
  /** Figur, bei der die nächste Figur berechnet wird, und ihre Hölzchenzahl */
  n: number
  anzahlN: number
  /** Tabelle: Hölzchen von Figur 1 bis 5 und die Plätze (ab 0) der Lücken */
  tabelle: number[]
  leer: number[]
  bildText: string
  rede: string
  auftrag: string
  /** Frage 1 (Auswahl), Frage 2 und 3 (Zahl) und danach die Tabelle */
  fragen: { art: 'wahl' | 'zahl'; text: string; etikett?: string; richtig: number; optionen?: string[]; fehler: { antwort: string; text: string }[]; tipp: string; hinweise: string[]; danach?: string }[]
  tabelleText: string
  tabelleTipp: string
  tabelleHinweis: string
  lob: string
}
/* ---------- Schritt 2: Die Regel beschreiben ---------- */
/** wahl = Auswahlfeld, zahl = eintippen, karte = eine Karte aus dem Kartenstapel der Aufgabe hineinziehen */
export interface RegelLuecke { art: 'wahl' | 'zahl' | 'karte' | 'term'; optionen?: string[]; richtig: string }
/** Ein Satz mit Lücken: «teile» umschliessen die Lücken (eine Lücke weniger als Teile) */
export interface RegelAufgabe {
  teile: string[]
  luecken: RegelLuecke[]
  tipp: string
  hinweise: string[]
  /** Die Lücken stehen direkt in der Zahlenreihe (Nummer der Zahl in der ersten Reihe, eine pro Lücke): das Kind tippt sie in die Fragezeichen. */
  imBild?: number[]
  /** Auftrag über den Eingaben, wenn die Lücken im Bild stehen (der Satz «teile» wird dann nicht gezeigt) */
  auftragText?: string
  /** Kartenstapel für Lücken der Art «karte» (jede Karte nur einmal, mit Ablenkern gemischt) */
  karten?: string[]
  /** Die Lücken sind Sprünge zwischen den Zahlen der ersten Reihe (Bögen): eine Lücke pro Bogen, in der Reihenfolge der Figuren */
  bogen?: boolean
  /** Wie stark die Lehrperson führt: «zeigen» (Beispiel und ein Teil ist schon ausgefüllt), «zusammen» (Hinweis 1 steht schon da), «allein» */
  fuehrung?: 'zeigen' | 'zusammen' | 'allein'
  /** Lücken, die schon ausgefüllt sind (Nummern), bei «zeigen» */
  vorgabe?: number[]
  /** Kurzes Beispiel mit anderen Zahlen oder die schon gezeigte Rechnung, bei «zeigen» */
  beispiel?: string
  /** Eigene Worte: Das Kind schreibt einen Satz, danach sieht es den Mustersatz und sagt «ähnlich» oder «anders» (keine Note) */
  frei?: { aufgabe: string; muster: string; vergleich: string }
  /** Das Kind tippt Plättchen von Figur «fig» an (nur Plättchen-Bild): richtig = Nummern der Plättchen, fertigText steht danach in der erledigten Zeile */
  antippen?: { fig: number; richtig: number[]; fertigText: string; loesungText: string }
}
export type RegelBild =
  | { art: 'hoelzchen'; form: HoelzchenForm; bis: number; anzahl: boolean }
  | { art: 'plaettchen'; s: number; k: number; bis: number; anzahl: boolean }
  /** Quadrate aus Plättchen: Figur n hat n Reihen mit je n Plättchen */
  | { art: 'quadrat'; bis: number; anzahl: boolean; /** Zusatzreihen unter dem Quadrat (farbig): Figur n hat dann n² + z⋅n Plättchen */ zusatz?: number }
  | { art: 'zahlen'; /** Überschrift über der Tabelle, zum Beispiel «Preis in Franken» */ titel?: string; reihen: { name: string; zahlen: (number | null)[]; /** Beschriftung pro Zahl (sonst «Figur 1», «Figur 2» …) */ namen?: string[] }[] }
/** Einstieg wie in Schritt 1: ein Satz pro «Weiter», das Bild wächst mit. Figur «fig» wird zur Rechnung (Plättchen, ersetzt das Beispiel). saetze: 1 Figuren, 2 Term, 3 Einsetzen, 4 Ergebnis */
export interface RegelVorfuehrung { fig: number; z: number; s0: number; term: string; saetze: string[] }
/** Einstieg mit einer anderen Beispielreihe (nur Zahlen): pro «Weiter» ein Satz, die Reihe und ihre Sprünge erscheinen nacheinander.
 *  art «regel»: Sprünge zeigen die Regel. «weiter»: die nächste Zahl kommt dazu. «rueckwaerts»: die erste Zahl wird zurückgerechnet. «vergleich»: zwei Reihen. */
/** Einstieg mit Plättchen-Bild und Rechnung (Schritt 3 und 4): pro Satz ein Schritt. Figuren aus s Startplättchen und Gruppen mit je k Plättchen, darunter wächst die Rechnung.
 *  teile: Stücke der Rechnung (z = Zeile), schritte[i].teile = wie viele davon beim Satz i schon da sind. fig = die Figur, die leuchtet (alle anderen treten zurück). */
export interface DemoTeil { z: number; t: string; stil?: 'falsch' }
export interface DemoSchritt { teile: number; fig?: number; leuchte?: 'start' | 'gruppen' | 'alle'; name?: boolean }
export interface RegelDemo { s: number; k: number; figuren: number[]; teile: DemoTeil[]; schritte: DemoSchritt[] }
export interface RegelEinstieg { art: 'regel' | 'weiter' | 'rueckwaerts' | 'vergleich'; reihe: number[]; e: number; /** Wie viel bei jedem Sprung dazukommt, wenn es nicht immer gleich viel ist (sonst zählt «e») */ dazu?: number[]; reihe2?: number[]; e2?: number; saetze: string[]; demo?: RegelDemo }
export interface Regel { einstieg?: RegelEinstieg; vorfuehrung?: RegelVorfuehrung; bild: RegelBild; bildText: string; rede: string; auftrag: string; aufgaben: RegelAufgabe[]; lob: string; /** Übungsvorschlag: eine ähnliche Aufgabe (Nummer «von») mit neuen Zahlen, als kleine eigene Station; k = Nummer der Übung */ ersatz?: (von: number, k: number) => Regel | null }
/** Was am Marktstand verkauft wird (Lektion 3) */
export interface StandWare { bild: 'heft' | 'getraenk' | 'sandwich' | 'poster' | 'ticket' | 'pizza' | 'kerze' | 'muetze'; eins: string; viele: string; preis: number }
/** Eine Zahlfrage am Marktstand: «felder» = eine oder mehrere Zahlen, die das Kind eintippt («vor» steht davor) */
export interface StandFrage { text: string; felder: { vor: string; richtig: number }[]; nach: string; tipp: string; hinweise: string[]; danach: string }
/** Station «An der Kasse»: Waren auf den Tresen legen, der Kassenzettel wächst mit. 1. legen und Total, 2. noch eines dazu, danach Fragen ohne Legen */
export interface Kasse { ware: StandWare; /** Schritt 2: Die Lieferung kostet einmal so viel, egal wie viele Stück */ lieferung?: number; kunde: string; anzahl: number; rede: string; auftrag: string; bildText: string; legen: StandFrage; dazu: StandFrage; fragen: (StandFrage & { zettel?: { anzahl: number | null; total: number | null } })[]; lob: string }
/** Station «Die Preismaschine»: aus Kärtchen einen Term bauen und Zahlen durchlaufen lassen */
export interface MaschinenBau { text: string; preis: number; /** Grundpreis (Schritt 2) */ grund?: number; karten: string[]; /** Zahlen, die durch die Maschine laufen */ proben: number[]; hinweise: string[]; danach: string }
export interface Maschine { ware: StandWare; rede: string; auftrag: string; bildText: string; bau: MaschinenBau; vorhersage: StandFrage & { n: number }; raetsel: MaschinenBau; lob: string }
export interface StandSchritt { text: string; tipp: string; hinweise: string[]; danach: string }
/** Eine Ware mit Preisschild: «info» = was man über den Preis weiss, «kopf» = steht auf dem Schild über dem Term */
export interface SchildWare { bild: StandWare['bild']; name: string; info: string[]; kopf: string; term: string }
interface SchildAufgabe extends StandSchritt { auftrag: string; waren: SchildWare[] }
/** Station «Preisschilder schreiben»: Terme auf Schilder schreiben, Schilder an Waren hängen, Schild für ein Sonderangebot */
export interface Preisschilder { rede: string; bildText: string; schreiben: SchildAufgabe; haengen: SchildAufgabe & { schilder: string[] }; angebot: SchildAufgabe; lob: string }
/** Station «Doppelt so viele»: schätzen, wo der Preisbalken endet (faktor ⋅ so viele), Preis ausrechnen, den proportionalen Stand finden */
export interface Doppelt { ware: StandWare; a: number; rede: string; auftrag: string; bildText: string; schaetzen: (StandSchritt & { faktor: number })[]; frage: StandFrage; staende?: StandSchritt & { preise: [number, number][]; mengen: [number, number]; richtig: number }; /** Zum Schluss der Term */ term: StandSchritt & { richtig: string }; lob: string }
/** Station «Fehler auf dem Zettel»: falsche Zeile antippen, verbessern, Grund finden (schwer: eigener Satz) */
export interface ZettelFehler { ware: StandWare; zeilen: { anzahl: number; preis: number }[]; falsch: number; rede: string; auftrag: string; bildText: string; term: StandSchritt & { richtig: string }; finden: StandSchritt; frage: StandFrage; grund: StandSchritt & { antworten: string[]; richtig: number }; frei?: { aufgabe: string; muster: string; vergleich: string }; lob: string }
/** Station «Der Preisturm»: unten die Lieferung, darauf ein Klotz pro Stück. ziel = so viele Stück; betrag = der Turm soll so viele Franken hoch sein */
export interface Turm { ware: StandWare; grund: number; rede: string; auftrag: string; bildText: string; bauen: StandSchritt & { stueck: number }; frage: StandFrage & { stueck: number }; betrag: StandSchritt & { stueck: number; franken: number }; term: StandSchritt & { richtig: string }; lob: string }
/** Station «Was bedeutet was?»: Schilder an die Teile eines Terms hängen («teile» = Stücke des Terms, schild = Nummer des richtigen Schilds) */
export interface SchilderAufgabe extends StandSchritt { teile: { t: string; schild: number }[]; schilder: string[] }
export interface Schilder { rede: string; auftrag: string; bildText: string; situationen: { text: string; aufgabe: SchilderAufgabe }[]; aendern: StandSchritt & { richtig: string }; frei?: { aufgabe: string; muster: string; vergleich: string }; lob: string }
/** Station «Dein eigenes Angebot»: ein Preisschild zu einem Term schreiben, dann ein ganz eigenes erfinden */
export interface Angebot { waren: StandWare[]; gruende: string[]; preis: number; grund: number; rede: string; auftrag: string; bildText: string; schild: StandSchritt; kunde: StandFrage & { anzahl: number }; eigenes: StandSchritt; lob: string }
/** Station «Was kostet das?»: Aus dem, was Kundinnen und Kunden sagen, die Anzahl finden (Zahlen im Satz antippen oder selbst ausrechnen), für n einsetzen und den Preis rechnen */
export interface Kunden { ware: StandWare; grund: number; rede: string; auftrag: string; bildText: string; kunden: (StandSchritt & { name: string; /** Text und Zahlen, die im Satz stehen */ sagt: (string | number)[]; /** true = die Anzahl steht im Satz und wird angetippt */ antippen: boolean; n: number })[]; lob: string }
/** Station «Die Maschine rückwärts»: Umkehrrechnungen in die richtige Reihenfolge bringen, dann aus dem Preis die Anzahl rechnen */
export interface Rueckmaschine { ware: StandWare; grund: number; rede: string; auftrag: string; bildText: string; bauen: StandSchritt & { n: number; karten: string[]; tippReihenfolge: string }; rechnen: StandFrage & { n: number }; andere: StandFrage & { n: number; preis: number; grund: number }; unmoeglich?: StandSchritt & { preise: number[]; richtig: number }; lob: string }
/** Station «Das Budget»: Wie viele Stück reichen für das Geld? */
export interface Budget { ware: StandWare; grund: number; geld: number; rede: string; auftrag: string; bildText: string; probieren: StandSchritt & { n: number }; rest: StandFrage; zweites: StandFrage; warum?: StandSchritt & { antworten: string[]; richtig: number }; frei?: { aufgabe: string; muster: string; vergleich: string }; lob: string }
/** Eine Tabelle mit fehlenden Zahlen und vier Termen («fehlt» = welche Spalte gesucht ist) */
export interface TermTabelle { titel: string; spalten: [string, string]; zeilen: [number, number][]; einheit: string; wahl: StandSchritt & { terme: string[]; richtig: number }; luecken: (StandFrage & { n: number; wert: number; fehlt: 'n' | 'wert' })[] }
/** Station «Welcher Term passt?»: Term zur Tabelle finden, damit fehlende Zahlen berechnen */
export interface TermPasst { rede: string; bildText: string; tabellen: TermTabelle[]; lob: string }
/** Ein Angebot: Preis pro Stück und Grundpreis (0 = keiner) */
export interface Tarif { name: string; preis: number; grund: number }
/** Station «Zwei Stände»: beide Preise ausrechnen und die Kundschaft zum günstigeren Stand schicken */
export interface ZweiStaende { ware: StandWare; staende: [Tarif, Tarif]; rede: string; auftrag: string; bildText: string; kunden: (StandSchritt & { name: string; n: number })[]; lob: string }
/** Station «Wo kippt es?»: zwei Preisbalken wachsen mit n; gleich = bei dieser Anzahl kosten beide gleich viel */
export interface Kipppunkt { ware: StandWare; staende: [Tarif, Tarif]; gleich: number; bis: number; rede: string; auftrag: string; bildText: string; finden: StandSchritt; preis: StandFrage; ab: StandFrage; neu: StandFrage & { staende: [Tarif, Tarif] }; lob: string }
/** Station «Gib einen Rat»: Terme zu einer Situation schreiben, vergleichen, Rat formulieren («einzeln» ohne, «abo» mit Grundpreis) */
export interface Rat { situation: string; mehrzahl: string; dativ: string; einzeln: Tarif; abo: Tarif; gleich: number; rede: string; auftrag: string; bildText: string; terme: StandSchritt; gleichViel: StandFrage; rat: StandSchritt; sparen: StandFrage; frei?: { aufgabe: string; muster: string; vergleich: string }; lob: string }
export interface Schritt {
  id: string
  lernziel: string
  titel: string
  stationen: Station[]
  /** Zusammenfassung zum Nachschlagen (kurze Sätze) */
  zusammenfassung: string[]
}

const NAMEN = ['Ben', 'Mia', 'Lena', 'Noah', 'Jana', 'Luca', 'Sara', 'Timo']
const MINI: Record<string, HoelzchenForm> = { quadrate: 'treppe', dreiecke: 'rechtecke', treppe: 'dreiecke', zickzack: 'quadrate', rechtecke: 'zickzack' }
const H = streifenAnzahl
const gruppen = (k: number) => `${k} Plättchen`

/** Eine Streifen-Folge für einen Schritt: Startstück 1 bis 6 (im Schritt 1 auch 0), Gruppe 2 bis 7 */
/** Zusammengehörige Kinder einer Klasse: «platz» ist die Nummer des Kindes in der Klasse (0, 1, 2 …). Jeder Platz bekommt ein anderes (s, k) – bis zu 36 Kinder sicher verschieden. */
export interface Kontext { kind: string; samen: number; platz?: number; klasse?: string }
function folge(r: ReturnType<typeof zufall>, nullErlaubt: boolean, c: Kontext, schritt: string): Streifen {
  if (c.platz === undefined) return { s: r.int(nullErlaubt ? 0 : 1, 6), k: r.int(2, 7) }
  const alle: Streifen[] = []
  for (let s = nullErlaubt ? 0 : 1; s <= 6; s++) for (let k = 2; k <= 7; k++) alle.push({ s, k })
  const mischung = zufall(hash(`${c.klasse ?? ''}|${schritt}|${c.samen}`)).mischen(alle)
  return mischung[c.platz % mischung.length]
}
/** Höchste Figurnummer, bei der die Zahl der Plättchen noch höchstens 64 ist (höchstens 10) */
const nMax = (p: Streifen) => Math.min(10, Math.floor((64 - p.s) / p.k))
/** Vier Zahlen als Antworten: die richtige und drei typische Fehler, gemischt */
function zahlenWahl(r: ReturnType<typeof zufall>, richtig: number, falsch: number[]): { antworten: string[]; richtig: string; mapFalsch: Record<number, number> } {
  const l = [richtig, ...falsch.filter((x, i) => x !== richtig && x > 0 && falsch.indexOf(x) === i)].slice(0, 4)
  const g = r.mischen(l)
  return { antworten: g.map(String), richtig: String(g.indexOf(richtig)), mapFalsch: Object.fromEntries(l.filter((x) => x !== richtig).map((x) => [x, g.indexOf(x)])) }
}
const wahlFehler = (m: Record<number, number>, texte: Record<number, string>) => Object.entries(m).filter(([w]) => texte[Number(w)]).map(([w, i]) => ({ antwort: String(i), text: texte[Number(w)] }))

/* ===================== Schritt 1: Weiterbauen und zählen (1.1) ===================== */
function schritt1(c: Kontext): Schritt {
  const { kind, samen } = c
  const r = zufall(hash(`${kind}|s1|${samen}`))
  const p = folge(r, true, c, 's1')
  const form = r.wahl(LEICHTE_FORMEN)
  const a = r.int(4, Math.min(6, nMax(p) - 2))
  const n = r.int(Math.max(a + 2, 7), nMax(p))
  const m = r.int(6, nMax(p))
  const name = r.wahl(NAMEN)
  const z = p.s > 0 ? ` Zuerst liegen ${p.s} feste Plättchen.` : ''
  const stat1: Station = {
    id: 's1-1', titel: 'Erklärung', lernziel: 'tv-1-1',
    erklaerung: { ...hoelzchenErklaerung(form), hoelzchenWeiterMitmach: { form, frage: { form: MINI[form] ?? 'treppe' } } },
  }
  const stat2: Station = {
    id: 's1-2', titel: 'Zählen', lernziel: 'tv-1-1',
    intro: `Hier siehst du Figur ${a}.${z} Bei jeder neuen Figur kommt eine Gruppe mit ${p.k} Plättchen dazu. Beantworte die drei Fragen.`,
    teile: [
      { frage: `Wie viele Plättchen hat Figur ${a}?`, art: 'zahl', richtig: String(H(p, a)), etikett: 'Plättchen:', streifen: { ...p, n: a, neu: true },
        fehler: [{ antwort: String(p.k * a), text: p.s > 0 ? 'Die festen Plättchen fehlen noch.' : 'Zähle alle Gruppen, nicht nur eine.' }, { antwort: String(H(p, a) - p.k), text: `Das ist Figur ${a - 1}. Figur ${a} hat eine Gruppe mehr.` }],
        tipp: 'Zähle zuerst die Gruppen, dann die festen Plättchen.', hinweise: ['Wie viele Gruppen hat die Figur?', `Jede Gruppe hat ${p.k} Plättchen.`, p.s > 0 ? 'Vergiss die festen Plättchen nicht.' : 'Rechne Gruppen ⋅ Plättchen pro Gruppe.'] },
      { frage: 'Wie viele Plättchen kommen bei jeder neuen Figur dazu?', art: 'zahl', richtig: String(p.k), etikett: 'Dazu:',
        fehler: [{ antwort: String(H(p, a)), text: 'Das sind alle Plättchen der Figur. Gesucht ist nur das Neue.' }], tipp: 'Schau auf die blaue Gruppe: Sie ist neu.', hinweise: ['Welche Plättchen sind in der letzten Gruppe?'] },
      { frage: `Wie viele Plättchen hat Figur ${n}?`, art: 'zahl', richtig: String(H(p, n)), etikett: 'Plättchen:',
        fehler: [{ antwort: String(p.k * n), text: p.s > 0 ? `Du hast ${p.k} ⋅ ${n} gerechnet. Die festen Plättchen fehlen.` : 'Rechne alle Gruppen.' }, { antwort: String(H(p, n - 1)), text: `Das ist Figur ${n - 1}. Wie viele Gruppen hat Figur ${n}?` }],
        tipp: `Figur ${n} hat ${n} Gruppen.`, hinweise: [`Wie viele Gruppen hat Figur ${n}?`, `Rechne ${n} Gruppen mit je ${p.k} Plättchen.`] },
    ],
  }
  const stat3: Station = {
    id: 's1-3', titel: 'Regler', lernziel: 'tv-1-1',
    intro: 'Ziehe den Regler. Die Figur verändert sich. Die Plättchenzahl siehst du nicht. Du musst sie ausrechnen.',
    teile: [{
      frage: `Ziehe den Regler auf die Figur mit ${H(p, m)} Plättchen.`, art: 'regler', richtig: String(m), regler: { min: 1, max: 12, s: p.s, k: p.k },
      fehler: [{ antwort: String(m + 1), text: 'Das ist eine Figur zu weit. Zähle die Plättchen noch einmal.' }, { antwort: String(m - 1), text: 'Das ist eine Figur zu früh. Rechne noch einmal.' }],
      tipp: 'Die Figur passt nicht. Rechne nach: Gruppen ⋅ Plättchen pro Gruppe' + (p.s > 0 ? ', dazu die festen.' : '.'),
      hinweise: [p.s > 0 ? 'Zieh zuerst die festen Plättchen ab.' : `Wie oft passen ${p.k} Plättchen in ${H(p, m)}?`, `Teile durch ${p.k}.`],
    }],
  }
  const stat4: Station = {
    id: 's1-4', titel: 'Lückentext', lernziel: 'tv-1-1',
    intro: 'Fülle den Text aus.',
    teile: [{
      frage: 'Ergänze die Lücken.', art: 'luecke', text: `Figur 1 hat {0} Plättchen. Bei jeder neuen Figur kommen {1} Plättchen dazu. Figur 10 hat {2} Plättchen.`,
      felder: [{}, {}, {}], richtig: `${H(p, 1)}|${p.k}|${H(p, 10)}`,
      fehler: [{ antwort: `${H(p, 1)}|${p.k}|${p.k * 10}`, text: 'Bei Figur 10 fehlen noch die festen Plättchen.' }],
      tipp: 'Prüfe jede Lücke an der Figur. Figur 10 hat 10 Gruppen.', hinweise: ['Schau auf Figur 1: Wie viele Plättchen liegen dort?', 'Die dritte Lücke: 10 Gruppen und das Startstück.'],
      streifen: { ...p, n: 2 },
    }],
  }
  const extra = r.int(1, 2)
  const nB = r.int(3, 5)
  const extras = r.mischen(Array.from({ length: nB }, (_, i) => i)).slice(0, extra).sort((x, y) => x - y)
  const stat5: Station = {
    id: 's1-5', titel: 'Fehler finden', lernziel: 'tv-1-1',
    intro: `${name} soll Figur ${nB} legen.${z} Bei jeder neuen Figur kommen ${p.k} Plättchen dazu.`,
    teile: [{
      frage: `${name} hat ${extra === 1 ? 'ein Plättchen' : 'zwei Plättchen'} zu viel gelegt. Tippe ${extra === 1 ? 'es' : 'sie'} an.`, art: 'antippen',
      antippen: { s: p.s, k: p.k, n: nB, extra: extras }, richtig: extras.map((e) => 1000 + e).sort((x, y) => x - y).join(','),
      fehler: [], tipp: `Jede Gruppe hat genau ${p.k} Plättchen. Welche Spalte ist zu hoch?`, hinweise: [`Zähle die Plättchen in jeder Spalte. Es sollen ${p.k} sein.`],
    }],
  }
  return { id: 'schritt-1', lernziel: 'tv-1-1', titel: 'Eine Reihe weiterbauen und zählen', zusammenfassung: ['Eine Figurenreihe wächst nach einer festen Regel weiter.', 'Bei jeder neuen Figur kommen gleich viele Plättchen dazu. Das ist der Zuwachs.', 'Ein Startstück bleibt in jeder Figur gleich.', 'Figur n hat n Gruppen. Zähle die Gruppen und die festen Plättchen zusammen.'], stationen: [stat1, stat2, stat3, stat4, stat5] }
}

/* ===================== Schritt 2: Die Regel, auch rückwärts (1.2) ===================== */
function schritt2(c: Kontext): Schritt {
  const { kind, samen } = c
  const r = zufall(hash(`${kind}|s2|${samen}`))
  const p = folge(r, false, c, 's2')
  const form = r.wahl(LEICHTE_FORMEN)
  const mini = MINI[form] ?? 'treppe'
  const m = r.int(5, nMax(p))
  const T = H(p, m)
  const verlauf = Array.from({ length: 6 }, (_, i) => H(p, i + 1))
  const leer = r.mischen([2, 3, 4, 5]).slice(0, 3).sort((x, y) => x - y)
  const text = verlauf.map((v, i) => (leer.includes(i) ? `{${leer.indexOf(i)}}` : String(v))).join(', ')
  const richtigWeg = `Zuerst ${p.s} abziehen, dann durch ${p.k} teilen.`
  const w = r.mischen([richtigWeg, `Durch ${p.k} teilen, danach ${p.s} abziehen.`, `Nur ${p.s} abziehen.`, `Zuerst ${p.s} dazuzählen, dann durch ${p.k} teilen.`])
  const kn = r.int(6, nMax(p))
  /* Karten: die drei richtigen (Gruppen, Plättchen pro Gruppe, feste) und zwei falsche. Gleiche Zahlen sind erlaubt, jede Karte hat ihren Platz. */
  const kartenRoh = [{ w: kn, r: 0 }, { w: p.k, r: 1 }, { w: p.s, r: 2 }, { w: p.k + p.s, r: -1 }, { w: kn + p.s, r: -1 }]
  const gemischt = r.mischen(kartenRoh)
  const karten = gemischt.map((x) => String(x.w))
  const idx = (rolle: number) => gemischt.findIndex((x) => x.r === rolle)
  const warum = ['eine neue Gruppe dazukommt', 'das Startstück wächst', 'alle Plättchen neu gelegt werden']
  const wm = r.mischen(warum)
  const stat1: Station = { id: 's2-1', titel: 'Erklärung: Die Regel', lernziel: 'tv-1-2', erklaerung: { ...hoelzchenErklaerung(form), hoelzchenRegelMitmach: { form, frage: { form: mini } } } }
  const stat1b: Station = { id: 's2-1b', titel: 'Erklärung: Rückwärts', lernziel: 'tv-1-2', erklaerung: { ...hoelzchenErklaerung(form), hoelzchenRueckMitmach: { form, frage: { form: mini } } } }
  const stat2: Station = {
    id: 's2-2', titel: 'Zahlenreihe', lernziel: 'tv-1-2', intro: 'Die Zahlen sind die Plättchen von Figur 1, 2, 3 und so weiter. Drei Zahlen fehlen.',
    teile: [{
      frage: 'Ergänze die fehlenden Zahlen.', art: 'luecke', text: text, felder: [{}, {}, {}], richtig: leer.map((i) => verlauf[i]).join('|'),
      fehler: [], tipp: `Von Zahl zu Zahl kommen immer ${p.k} dazu.`, hinweise: ['Wie gross ist der Abstand zwischen zwei Zahlen?', `Rechne ${p.k} dazu.`],
    }],
  }
  const stat3: Station = {
    id: 's2-3', titel: 'Rückwärts', lernziel: 'tv-1-2', intro: `Eine Figur hat ${T} Plättchen. Welche Figur ist das?`,
    teile: [
      { frage: `Ziehe den Regler auf die Figur mit ${T} Plättchen.`, art: 'regler', richtig: String(m), regler: { min: 1, max: 12, s: p.s, k: p.k },
        fehler: [{ antwort: String(m + 1), text: 'Eine Figur zu weit.' }, { antwort: String(m - 1), text: 'Eine Figur zu früh.' }], tipp: 'Rechne rückwärts.', hinweise: [`Ziehe zuerst die ${p.s} festen Plättchen ab.`, `Teile durch ${p.k}.`] },
      { frage: 'Wie hast du gerechnet?', art: 'wahl', antworten: w, richtig: String(w.indexOf(richtigWeg)),
        fehler: [{ antwort: String(w.indexOf(`Durch ${p.k} teilen, danach ${p.s} abziehen.`)), text: 'Die festen Plättchen müssen zuerst weg. Sie gehören zu keiner Gruppe.' }, { antwort: String(w.indexOf(`Zuerst ${p.s} dazuzählen, dann durch ${p.k} teilen.`)), text: 'Rückwärts wird abgezogen, nicht dazugezählt.' }],
        tipp: 'Die festen Plättchen gehören zu keiner Gruppe.', hinweise: ['Was gehört zu keiner Gruppe?'] },
    ],
  }
  const stat4: Station = {
    id: 's2-4', titel: 'Regel bauen', lernziel: 'tv-1-2', intro: `Setze die Rechnung für Figur ${kn} zusammen. Tippe eine Karte an und dann die Lücke.`,
    teile: [{
      frage: `Wie viele Plättchen hat Figur ${kn}?`, art: 'karten', text: `Figur ${kn} hat {0} Gruppen mit je {1} Plättchen und {2} feste Plättchen.`, karten, felder: [{}, {}, {}],
      richtig: [idx(0), idx(1), idx(2)].join(','), fehler: [], tipp: 'Die Zahl der Gruppen ist die Figurnummer.', hinweise: ['Wie viele Gruppen hat Figur ' + kn + '?'],
    }],
  }
  const stat5: Station = {
    id: 's2-5', titel: 'Begründen', lernziel: 'tv-1-2', intro: 'Ergänze den Satz.',
    teile: [{
      frage: 'Warum kommen immer gleich viele Plättchen dazu?', art: 'luecke', text: `Es kommen immer {0} Plättchen dazu, weil bei jeder neuen Figur {1}.`,
      felder: [{}, { antworten: wm }], richtig: `${p.k}|${warum[0]}`, fehler: [], streifen: { ...p, n: 3, neu: true }, tipp: 'Schau auf die blaue Gruppe bei jeder Figur.', hinweise: ['Was ist bei jeder neuen Figur neu?'],
    }],
  }
  return { id: 'schritt-2', lernziel: 'tv-1-2', titel: 'Die Regel erkennen, auch rückwärts', zusammenfassung: ['Die Regel gilt für jede Figur: feste Plättchen + Gruppen ⋅ Plättchen pro Gruppe.', 'Rückwärts rechnest du so: Zuerst ziehst du die festen Plättchen ab. Dann teilst du durch die Plättchen pro Gruppe.', 'Das Ergebnis ist die Figurnummer.'], stationen: [stat1, stat1b, stat2, stat3, stat4, stat5] }
}

/* ===================== Schritt 3: Die Tabelle (1.3) ===================== */
function schritt3(c: Kontext): Schritt {
  const { kind, samen } = c
  const r = zufall(hash(`${kind}|s3|${samen}`))
  const p = folge(r, false, c, 's3')
  const form = r.wahl(LEICHTE_FORMEN)
  const mini = MINI[form] ?? 'treppe'
  const werte = [1, 2, 3, 4].map((i) => H(p, i))
  const fe = r.int(2, 4)
  const falsch = werte[fe - 1] + r.wahl([-2, -1, 1, 2, p.k, -p.k].filter((x) => x !== 0))
  const kartenW = r.mischen([...werte, werte[3] + p.k, werte[0] - 1].filter((x, i, l) => l.indexOf(x) === i && x > 0))
  const ki = (v: number) => kartenW.indexOf(v)
  const nA = r.int(6, nMax(p))
  const stat1: Station = { id: 's3-1', titel: 'Erklärung', lernziel: 'tv-1-3', erklaerung: { ...hoelzchenErklaerung(form), hoelzchenTabelleMitmach: { form, frage: { form: mini } } } }
  const stat2: Station = {
    id: 's3-2', titel: 'Tabelle eintragen', lernziel: 'tv-1-3', intro: `Figur 1 hat ${werte[0]} Plättchen. Bei jeder neuen Figur kommen ${p.k} dazu. Trage die Zahlen ein.`,
    teile: [2, 3, 4, nA].map((fig): AufgabeTeil => ({
      frage: `Figur ${fig}`, art: 'zahl', richtig: String(H(p, fig)), etikett: `Figur ${fig}:`, streifen: fig <= 4 ? { ...p, n: fig, neu: true } : undefined,
      fehler: [{ antwort: String(H(p, fig) - p.k), text: 'Das ist die Zahl der vorherigen Figur.' }, { antwort: String(p.k * fig), text: p.s > 0 ? 'Die festen Plättchen fehlen.' : 'Zähle alle Gruppen.' }],
      tipp: 'Zähle immer die Gruppen dazu.', hinweise: ['Nimm die Zahl der vorherigen Figur.', `Rechne ${p.k} dazu.`],
    })),
  }
  const stat3: Station = {
    id: 's3-3', titel: 'Karten in die Tabelle', lernziel: 'tv-1-3', intro: 'Tippe eine Zahlenkarte an und dann die Lücke in der Tabelle.',
    teile: [{
      frage: 'Welche Zahl gehört zu welcher Figur?', art: 'karten', text: `Figur 1: {0} · Figur 2: {1} · Figur 3: {2} · Figur 4: {3}`, karten: kartenW.map(String), felder: [{}, {}, {}, {}],
      richtig: werte.map(ki).join(','), fehler: [], tipp: `Von einer Figur zur nächsten kommen immer ${p.k} dazu.`, hinweise: [`Figur 1 hat ${werte[0]}. Rechne ${p.k} dazu.`],
    }],
  }
  const wahlFig = ['Figur 1', 'Figur 2', 'Figur 3', 'Figur 4']
  const tab = werte.map((v, i) => `Figur ${i + 1}: ${i + 1 === fe ? falsch : v}`).join(' · ')
  const stat4: Station = {
    id: 's3-4', titel: 'Fehler in der Tabelle', lernziel: 'tv-1-3', intro: tab,
    teile: [
      { frage: 'Bei welcher Figur ist die Zahl falsch?', art: 'wahl', antworten: wahlFig, richtig: String(fe - 1), tipp: `Von einer Figur zur nächsten kommen immer ${p.k} dazu. Prüfe jeden Schritt.`, hinweise: ['Prüfe den Abstand zwischen den Zahlen.'] },
      { frage: `Wie viele Plättchen hat Figur ${fe} wirklich?`, art: 'zahl', richtig: String(werte[fe - 1]), etikett: 'Richtig:', fehler: [{ antwort: String(falsch), text: 'Das ist die falsche Zahl aus der Tabelle.' }], tipp: `Rechne von der Figur davor aus ${p.k} dazu.`, hinweise: [`Die Figur davor hat ${werte[fe - 2]}.`] },
    ],
  }
  const nB = r.int(Math.max(nA + 1, 8), nMax(p))
  const stat5: Station = {
    id: 's3-5', titel: 'Vorhersage', lernziel: 'tv-1-3', intro: `Sage voraus, dann prüfe mit dem Regler.`,
    teile: [
      { frage: `Wie viele Plättchen hat Figur ${nB}?`, art: 'zahl', richtig: String(H(p, nB)), etikett: 'Plättchen:', fehler: [{ antwort: String(p.k * nB), text: p.s > 0 ? 'Die festen Plättchen fehlen.' : 'Zähle alle Gruppen.' }, { antwort: String(H(p, nB - 1)), text: `Das ist Figur ${nB - 1}.` }], tipp: `Figur ${nB} hat ${nB} Gruppen.`, hinweise: [`Wie viele Gruppen hat Figur ${nB}?`] },
      { frage: `Ziehe den Regler auf Figur ${nB}. Stimmt deine Zahl?`, art: 'regler', richtig: String(nB), regler: { min: 1, max: 12, s: p.s, k: p.k, zeigeZahl: true }, tipp: `Ziehe auf Figur ${nB}.`, hinweise: [] },
    ],
  }
  return { id: 'schritt-3', lernziel: 'tv-1-3', titel: 'Figurnummer und Plättchen in einer Tabelle', zusammenfassung: ['Eine Tabelle ordnet jeder Figurnummer die Zahl der Plättchen zu.', 'Von Zeile zu Zeile wächst die Zahl immer um den Zuwachs.', 'Passt eine Zahl nicht dazu, prüfe den Abstand zu den Nachbarzahlen. So findest du den Fehler.'], stationen: [stat1, stat2, stat3, stat4, stat5] }
}

function lektionAlt(kind: string, samen = 1, platz?: number, klasse?: string): Schritt[] {
  void wahlFehler; void zahlenWahl; void gruppen
  const c: Kontext = { kind, samen, platz, klasse }
  const l = [schritt1(c), schritt2(c), schritt3(c)]
  /* Eine typische falsche Antwort darf nie gleich der richtigen sein (zum Beispiel ohne Startstück) */
  for (const s of l) for (const st of s.stationen) for (const x of st.teile ?? []) x.fehler = x.fehler?.filter((f, i, a) => f.antwort !== x.richtig && a.findIndex((g) => g.antwort === f.antwort) === i)
  return l
}

/* ===================== Lernkontrolle ===================== */
export interface KontrollAufgabe {
  id: string
  lernziel: string
  titel: string
  intro?: string
  teile: AufgabeTeil[]
  /** Station, die zu dieser Aufgabe passt («Das nochmal üben» in der Auswertung) */
  station?: string
}

/* ===================== Vorschau: Station 1 «Genau hinschauen» (Entwurf Schritt 1) ===================== */
type Aussage = { text: string; richtig: boolean; warum: string }
export function station1Beobachten(kind: string, samen = 1): Beobachten {
  const r = zufall(hash(`${kind}|beob|${samen}`))
  const form = r.wahl(LEICHTE_FORMEN)
  const z = hoelzchenZuwachs(form)
  const anz = (n: number) => hoelzchenAnzahl(form, n)
  const [a1, a2, a3] = [anz(1), anz(2), anz(3)]
  const ja = 'Doch, das stimmt.'
  const k1 = r.int(1, 3)
  const i1 = r.int(1, 2)
  const nw = r.int(4, 7)
  /* Aussagen, die stimmen (jede Art höchstens einmal) */
  const wahr: Aussage[][] = [
    [{ text: 'Mit jeder neuen Figur kommen Hölzchen dazu.', richtig: true, warum: ja }],
    [{ text: 'Von einer Figur zur nächsten kommen immer gleich viele Hölzchen dazu.', richtig: true, warum: ja }],
    [{ text: `Figur ${k1} hat ${anz(k1)} Hölzchen.`, richtig: true, warum: ja }],
    [{ text: `Von Figur ${i1} zu Figur ${i1 + 1} kommen ${z} Hölzchen dazu.`, richtig: true, warum: ja }],
    [{ text: `Figur 3 hat ${a3 - a1} Hölzchen mehr als Figur 1.`, richtig: true, warum: ja }],
    [{ text: `Figur ${nw} hat ${anz(nw)} Hölzchen.`, richtig: true, warum: ja }],
  ]
  /* Aussagen, die nicht stimmen */
  const d = r.wahl([1, 2, z]) // Abweichung
  const kf = r.int(1, 3)
  const nf = r.int(4, 7)
  const dz = z > 1 ? r.wahl([-1, 1]) : 1
  const nfZahl = nf * a1 === anz(nf) ? anz(nf) + z : nf * a1
  const falsch: Aussage[][] = [
    [{ text: `Figur ${kf} hat ${anz(kf) + d} Hölzchen.`, richtig: false, warum: `Figur ${kf} hat ${anz(kf)} Hölzchen. Zähle noch einmal.` }],
    [{ text: `Von Figur ${i1} zu Figur ${i1 + 1} kommen ${z + dz} Hölzchen dazu.`, richtig: false, warum: `Von Figur ${i1} zu Figur ${i1 + 1} kommen ${z} Hölzchen dazu, nicht ${z + dz}.` }],
    [{ text: 'Alle drei Figuren haben gleich viele Hölzchen.', richtig: false, warum: `Figur 1 hat ${a1}, Figur 2 hat ${a2} und Figur 3 hat ${a3} Hölzchen. Es werden mehr.` }],
    [{ text: 'Figur 1 hat die meisten Hölzchen.', richtig: false, warum: `Figur 1 hat mit ${a1} Hölzchen die wenigsten.` }],
    [{ text: 'Von Figur zu Figur kommen jedes Mal mehr Hölzchen dazu als vorher.', richtig: false, warum: `Es kommen immer gleich viele dazu: ${z}.` }],
    [{ text: `Figur ${nf} hat ${nfZahl} Hölzchen.`, richtig: false, warum: `Figur ${nf} hat ${anz(nf)} Hölzchen. Bei jeder neuen Figur kommen ${z} dazu.` }],
  ]
  if (a3 !== 2 * a1) falsch.push([{ text: 'Figur 3 hat doppelt so viele Hölzchen wie Figur 1.', richtig: false, warum: `Figur 1 hat ${a1} und Figur 3 hat ${a3} Hölzchen. Das ist nicht das Doppelte.` }])
  const nWahr = r.int(2, 3)
  const gewaehlt = [
    ...r.mischen(wahr).slice(0, nWahr).map((x) => x[0]),
    ...r.mischen(falsch).slice(0, 5 - nWahr).map((x) => x[0]),
  ].filter((x, i, l) => l.findIndex((y) => y.text === x.text) === i)
  const aussagen = r.mischen(gewaehlt)
  return {
    form, bis: 3,
    bildText: 'Figur 1 bis 3 aus Hölzchen',
    rede: ['Hier siehst du drei Figuren aus Hölzchen.', 'Aus Figur 1 wird Figur 2 und daraus Figur 3. Schau genau hin: Was verändert sich?'],
    auftrag: 'Tippe alle Aussagen an, die stimmen.',
    aussagen,
    hinweise: ['Vergleiche Figur 1 mit Figur 2. Was ist neu dazugekommen?', 'Zähle die Hölzchen von Figur 1, 2 und 3. Prüfe dann jede Aussage mit diesen Zahlen.'],
    lob: `Genau. Bei jeder neuen Figur kommen ${z} Hölzchen dazu. Daran erkennst du das Muster.`,
    loesung: `Richtig sind: ${aussagen.filter((x) => x.richtig).map((x) => `«${x.text}»`).join(' ')} Bei jeder neuen Figur kommen ${z} Hölzchen dazu.`,
  }
}
/* ---------- Station 1 für «mittel» und «schwer»: gleiche Idee, weiter entfernte Figuren, Rechnen und typische Denkfehler ---------- */
function waehleAussagen(r: ReturnType<typeof zufall>, pool: Aussage[], gesamt: number, nWahrMin: number, nWahrMax: number): Aussage[] {
  const eindeutig = pool.filter((x, i, l) => l.findIndex((y) => y.text === x.text) === i)
  const w = r.mischen(eindeutig.filter((x) => x.richtig))
  const f = r.mischen(eindeutig.filter((x) => !x.richtig))
  const nW = Math.min(w.length, r.int(nWahrMin, nWahrMax), gesamt - 1)
  const nF = Math.min(f.length, gesamt - nW)
  return r.mischen([...w.slice(0, nW), ...f.slice(0, nF)])
}
export function station1Schwerer(kind: string, samen: number, niveau: 'mittel' | 'schwer'): Beobachten {
  const r = zufall(hash(`${kind}|beob-${niveau}|${samen}`))
  const form = r.wahl(LEICHTE_FORMEN)
  const z = hoelzchenZuwachs(form)
  const anz = (n: number) => hoelzchenAnzahl(form, n)
  const ja = 'Doch, das stimmt.'
  const pool: Aussage[] = []
  const stimmt = (text: string, wahr: boolean, warumFalsch: string) => pool.push({ text, richtig: wahr, warum: wahr ? ja : warumFalsch })
  const schwer = niveau === 'schwer'
  const [nLo, nHi] = schwer ? [7, 12] : [5, 9]
  const n1 = r.int(nLo, nHi)
  const n2 = r.int(nLo, nHi)
  const n3 = r.int(nLo, nHi)
  const k = r.int(2, 4)
  const m = schwer ? r.int(9, 13) : r.int(6, 8)
  const d = r.wahl([z, -z, 1].filter((x) => x !== 0))
  /* Zahl einer entfernten Figur: stimmt oder weicht um einen typischen Fehler ab */
  stimmt(`Figur ${n1} hat ${anz(n1)} Hölzchen.`, true, '')
  stimmt(`Figur ${n2} hat ${anz(n2) + d} Hölzchen.`, false, `Figur ${n2} hat ${anz(n2)} Hölzchen. Von Figur zu Figur kommen ${z} dazu, auch bei weit entfernten Figuren.`)
  stimmt(`Figur ${n3} hat ${n3 * z} Hölzchen.`, n3 * z === anz(n3), `Figur ${n3} hat ${anz(n3)} Hölzchen. «Figurnummer ⋅ ${z}» vergisst das Startstück.`)
  /* Unterschied zweier Figuren */
  stimmt(`Figur ${m} hat ${(m - k) * z} Hölzchen mehr als Figur ${k}.`, true, '')
  stimmt(`Figur ${m} hat ${(m - k) * z + z} Hölzchen mehr als Figur ${k}.`, false, `Zwischen Figur ${k} und Figur ${m} liegen ${m - k} Schritte mit je ${z} Hölzchen, das sind ${(m - k) * z}.`)
  stimmt(`Von Figur ${k} zu Figur ${k + 3} kommen ${3 * z} Hölzchen dazu.`, true, '')
  stimmt(`Von Figur ${k} zu Figur ${k + 3} kommen ${z + 3} Hölzchen dazu.`, 3 * z === z + 3, `Es sind 3 Schritte mit je ${z} Hölzchen, also ${3 * z}.`)
  /* Doppelt so weit, doppelt so viele? Stimmt nur ohne Startstück */
  const h = r.int(3, schwer ? 6 : 4)
  stimmt(`Figur ${2 * h} hat doppelt so viele Hölzchen wie Figur ${h}.`, anz(2 * h) === 2 * anz(h), `Figur ${h} hat ${anz(h)} und Figur ${2 * h} hat ${anz(2 * h)} Hölzchen. Das ist nicht das Doppelte, denn der Anfang der Reihe zählt nur einmal.`)
  if (schwer) {
    /* Rückwärts: von der Hölzchenzahl auf die Figur schliessen */
    const nb = r.int(6, 12)
    stimmt(`Die Figur mit ${anz(nb)} Hölzchen ist Figur ${nb}.`, true, '')
    stimmt(`Die Figur mit ${anz(nb)} Hölzchen ist Figur ${nb + 1}.`, false, `Figur ${nb + 1} hat ${anz(nb + 1)} Hölzchen. Figur ${nb} hat ${anz(nb)}.`)
    const v = anz(nb) + 1
    const gibt = Array.from({ length: 80 }, (_, i) => anz(i + 1)).includes(v)
    stimmt(`Es gibt eine Figur mit ${v} Hölzchen.`, gibt, `Die Zahlen der Reihe wachsen in Schritten von ${z}. ${v} kommt darin nicht vor.`)
  }
  const aussagen = waehleAussagen(r, pool, schwer ? 6 : 5, 2, schwer ? 4 : 3)
  const z0 = z
  return {
    form, bis: 4,
    bildText: 'Figur 1 bis 4 aus Hölzchen',
    rede: schwer
      ? ['Hier siehst du die ersten Figuren einer Reihe.', 'Ein Kind hat Aussagen über diese Reihe aufgeschrieben, auch über Figuren, die du nicht siehst. Prüfe jede Aussage genau.']
      : ['Hier siehst du die ersten vier Figuren einer Reihe.', 'Die Reihe geht weiter. Was passiert bei Figuren, die du nicht mehr siehst?'],
    auftrag: 'Tippe alle Aussagen an, die stimmen.',
    aussagen,
    hinweise: schwer
      ? ['Wie viele Hölzchen kommen von einer Figur zur nächsten dazu? Das gilt für die ganze Reihe.', 'Rechne von Figur 1 aus: Wie viele Schritte sind es bis zur gefragten Figur? Zähle bei jedem Schritt die neuen Hölzchen dazu.']
      : ['Wie viele Hölzchen kommen von einer Figur zur nächsten dazu?', 'Rechne von einer Figur aus, die du siehst. Wie viele Schritte sind es bis zur gefragten Figur?'],
    lob: `Genau. Bei jeder neuen Figur kommen ${z0} Hölzchen dazu. Damit kannst du jede Figur der Reihe berechnen.`,
    loesung: `Richtig sind: ${aussagen.filter((x) => x.richtig).map((x) => `«${x.text}»`).join(' ')} Bei jeder neuen Figur kommen ${z0} Hölzchen dazu.`,
  }
}
/* ---------- Station 2: Die nächste Figur bauen (leicht, mittel, schwer) ---------- */
export function station2Bauen(kind: string, samen: number, niveau: 'leicht' | 'mittel' | 'schwer'): Bauen {
  const r = zufall(hash(`${kind}|bauen-${niveau}|${samen}`))
  const form = r.wahl(LEICHTE_FORMEN)
  const z = hoelzchenZuwachs(form)
  const anz = (n: number) => hoelzchenAnzahl(form, n)
  const legenTipp = 'Die Hölzchen der früheren Figuren bleiben liegen, nur am Rand kommen neue dazu.'
  const n = niveau === 'leicht' ? r.int(4, 7) : r.int(6, 7)
  const zeige = niveau === 'leicht' ? Array.from({ length: n - 1 }, (_, i) => i + 1) : niveau === 'mittel' ? [1, 2, 3, 4] : [1, 2, 3]
  const zaehlTipp = 'Zähle alle Hölzchen deiner Figur noch einmal, auch die der kleineren Figuren.'
  /* Die erste Frage kommt in zwei Fassungen: alle Hölzchen zählen oder nur die neuen (so sind die Aufgaben der Kinder verschieden) */
  const nurNeue = r.int(0, 1) === 1
  const q1 = nurNeue ? {
    text: `Vergleiche mit Figur ${n - 1}. Wie viele Hölzchen kommen bei Figur ${n} neu dazu?`, etikett: 'Hölzchen:', richtig: z,
    fehler: [
      { antwort: String(anz(n)), text: 'Das sind alle Hölzchen der Figur. Gefragt sind nur die neuen.' },
      { antwort: String(anz(n - 1)), text: `Das sind die Hölzchen von Figur ${n - 1}. Sie lagen schon da.` },
    ],
    tipp: `Welche Hölzchen liegen bei Figur ${n} und noch nicht bei Figur ${n - 1}?`, hinweise: ['Lege die beiden Figuren in Gedanken übereinander. Was bleibt übrig?'],
  } : {
    text: 'Zähle deine Hölzchen. Wie viele Hölzchen hat die Figur, die du gelegt hast?', etikett: 'Hölzchen:', richtig: anz(n),
    fehler: [
      { antwort: String(anz(n - 1)), text: `Das sind die Hölzchen von Figur ${n - 1}. Du hast Figur ${n} gelegt.` },
      { antwort: String(z), text: 'Das sind nur die neuen Hölzchen. Zähle alle.' },
    ],
    tipp: zaehlTipp, hinweise: ['Zähle Seite für Seite. Mache dir ein Zeichen bei jedem Hölzchen.'],
  }
  const fragen: Bauen['fragen'] = [q1]
  let lob = ''
  let rede = ''
  let auftrag = ''
  let hinweise: string[]
  if (niveau === 'leicht') {
    rede = `Hier siehst du Figur 1 bis ${n - 1}. Jetzt baust du die nächste Figur selbst.`
    auftrag = `Lege hier Figur ${n}.`
    hinweise = ['Vergleiche die Figuren. Was kommt bei jeder neuen Figur dazu?', 'Lege zuerst die Hölzchen der vorigen Figur nach. Dann kommt das neue Stück dazu.']
    lob = `Figur ${n} hat ${anz(n)} Hölzchen. Das sind ${z} mehr als Figur ${n - 1}.`
  } else if (niveau === 'mittel') {
    rede = 'Hier siehst du Figur 1 bis 4. Die Reihe geht weiter, aber die nächsten Figuren fehlen.'
    auftrag = `Lege hier Figur ${n}. Überlege zuerst, wie die Reihe weitergeht.`
    hinweise = ['Wie wächst die Reihe von einer Figur zur nächsten?', `Figur ${n} liegt ${n - 4} Schritte nach Figur 4. In jedem Schritt kommt dasselbe Stück dazu.`]
    fragen.push({
      text: `Figur ${n - 1} hast du nicht gebaut. Wie viele Hölzchen hat sie?`, etikett: 'Hölzchen:', richtig: anz(n - 1),
      fehler: [{ antwort: String(anz(n)), text: `Das sind die Hölzchen von Figur ${n}. Gefragt ist Figur ${n - 1}.` }, { antwort: String(anz(n - 2)), text: `Das ist Figur ${n - 2}.` }],
      tipp: 'Sie liegt eine Figur vor deiner. Wie viele Hölzchen kommen bei jeder Figur dazu?', hinweise: ['Gehe von Figur 4 aus und zähle die Schritte bis zu dieser Figur.'],
    })
    lob = `Figur ${n - 1} hat ${anz(n - 1)}, Figur ${n} hat ${anz(n)} Hölzchen. Bei jeder neuen Figur kommen ${z} dazu.`
  } else {
    const m = n + r.int(2, 3)
    rede = 'Hier siehst du nur die ersten drei Figuren einer Reihe.'
    auftrag = `Lege hier Figur ${n}. Die Figuren dazwischen siehst du nicht. Du musst erkennen, wie die Reihe wächst.`
    hinweise = ['Wie wächst die Reihe von Figur 1 zu Figur 2 und von Figur 2 zu Figur 3?', `Figur ${n} liegt ${n - 3} Schritte nach Figur 3. Die Figuren dazwischen musst du dir vorstellen.`]
    fragen.push({
      text: `Du legst nicht weiter. Wie viele Hölzchen hat Figur ${m}?`, etikett: 'Hölzchen:', richtig: anz(m),
      fehler: [
        { antwort: String(anz(n)), text: `Das sind die Hölzchen von Figur ${n}. Figur ${m} liegt ${m - n} Schritte weiter.` },
        { antwort: String(anz(n) + (m - n)), text: `Pro Schritt kommen nicht 1, sondern ${z} Hölzchen dazu.` },
      ],
      tipp: `Gehe von deiner Figur ${n} aus. Wie viele Schritte sind es bis Figur ${m}, und wie viel kommt pro Schritt dazu?`,
      hinweise: [`Wie viele Schritte liegen zwischen Figur ${n} und Figur ${m}?`, 'Pro Schritt kommt immer gleich viel dazu. Rechne Zuwachs ⋅ Zahl der Schritte.'],
    })
    lob = `Von Figur ${n} bis Figur ${m} sind es ${m - n} Schritte mit je ${z} Hölzchen. Also hat Figur ${m} ${anz(m)} Hölzchen.`
  }
  for (const f of fragen) f.fehler = f.fehler.filter((x, i, l) => x.antwort !== String(f.richtig) && l.findIndex((y) => y.antwort === x.antwort) === i)
  return {
    form, zeige, n,
    bildText: `Figur ${zeige[0]} bis ${zeige[zeige.length - 1]} aus Hölzchen`,
    rede, auftrag, legenTipp, hinweise,
    legenLob: `Genau. Figur ${n} baut auf den früheren Figuren auf.`,
    legenLoesung: `So sieht Figur ${n} aus. Die Hölzchen der früheren Figuren bleiben liegen, bei jeder neuen Figur kommt dasselbe Stück dazu.`,
    fragen, lob,
  }
}
/* ---------- Station 3: Was kommt bei jeder Figur dazu? (Plättchen, Zuwachs) ---------- */
export function station3Zuwachs(kind: string, samen: number, niveau: 'leicht' | 'mittel' | 'schwer'): Zuwachs {
  const r = zufall(hash(`${kind}|zuwachs-${niveau}|${samen}`))
  const [sLo, sHi, kLo, kHi, nLo, nHi] = niveau === 'leicht' ? [0, 3, 2, 5, 4, 4] : niveau === 'mittel' ? [1, 5, 3, 6, 5, 6] : [2, 6, 4, 7, 5, 5]
  const vor = niveau === 'leicht' ? 1 : niveau === 'mittel' ? 3 : 4
  let st: Streifen = { s: r.int(sLo, sHi), k: r.int(kLo, kHi) }
  const n = r.int(nLo, nHi)
  while (streifenAnzahl(st, n + vor) > 64) st = { ...st, k: st.k - 1 }
  const A = (m: number) => streifenAnzahl(st, m)
  const { k } = st
  const sauber = (l: { antwort: string; text: string }[], richtig: number) => l.filter((x, i) => x.antwort !== String(richtig) && Number(x.antwort) > 0 && l.findIndex((y) => y.antwort === x.antwort) === i)
  const q1 = {
    text: 'Wie viele Plättchen sind bei Figur ' + n + ' neu dazugekommen?', etikett: 'Neue Plättchen:', richtig: k,
    fehler: sauber([
      { antwort: String(A(n)), text: 'Das sind alle Plättchen der Figur. Gesucht sind nur die neuen.' },
      { antwort: String(k + st.s), text: 'Die grauen Plättchen waren schon in Figur 1 da. Sie sind nicht neu.' },
      { antwort: String(k + 1), text: 'Zähle die neuen Plättchen noch einmal.' },
      { antwort: String(k - 1), text: 'Zähle die neuen Plättchen noch einmal.' },
    ], k),
    tipp: 'Vergleiche mit der Figur davor. Zähle nur die Plättchen, die dort noch nicht lagen.', hinweise: ['Wie viele Plättchen hat die neue Spalte?'],
    danach: `Diese Zahl heisst Zuwachs: So viele Plättchen kommen bei jeder neuen Figur dazu. Hier ist der Zuwachs ${k}.`,
  }
  const fragen: Zuwachs['fragen'] = [q1]
  let lob = ''
  if (niveau === 'leicht') {
    fragen.push({
      text: `Figur ${n} hat ${A(n)} Plättchen. Wie viele Plättchen hat Figur ${n + 1}?`, etikett: 'Plättchen:', richtig: A(n + 1),
      fehler: sauber([{ antwort: String(k), text: 'Das ist nur der Zuwachs. Figur ' + (n + 1) + ' hat die Plättchen von Figur ' + n + ' und noch den Zuwachs.' }, { antwort: String(A(n) + 1), text: `Es kommen nicht 1, sondern ${k} Plättchen dazu.` }, { antwort: String(A(n + 1) - k), text: `Das sind die Plättchen von Figur ${n}.` }], A(n + 1)),
      tipp: 'Rechne: Plättchen der Figur + Zuwachs.', hinweise: ['Figur ' + (n + 1) + ' hat alle Plättchen von Figur ' + n + ', und es kommt noch etwas dazu.'],
    })
    lob = `Figur ${n + 1} hat ${A(n)} + ${k} = ${A(n + 1)} Plättchen.`
  } else {
    fragen.push({
      text: `Figur ${n} hat ${A(n)} Plättchen. Wie viele Plättchen hat Figur ${n + vor}?`, etikett: 'Plättchen:', richtig: A(n + vor),
      fehler: sauber([
        { antwort: String(A(n) + k), text: `Das ist erst Figur ${n + 1}. Bis Figur ${n + vor} sind es ${vor} Schritte.` },
        { antwort: String(k * vor), text: 'Das sind nur die dazukommenden Plättchen. Die Plättchen von Figur ' + n + ' fehlen noch.' },
        { antwort: String(A(n) + vor), text: `Pro Schritt kommen ${k} Plättchen dazu, nicht 1.` },
      ], A(n + vor)),
      tipp: `Wie viele Schritte sind es von Figur ${n} bis Figur ${n + vor}, und wie viel kommt pro Schritt dazu?`,
      hinweise: [`Von Figur ${n} bis Figur ${n + vor} sind es ${vor} Schritte.`],
    })
    lob = `Von Figur ${n} bis Figur ${n + vor} sind es ${vor} Schritte mit je ${k} Plättchen. Also ${A(n)} + ${vor} ⋅ ${k} = ${A(n + vor)}.`
    if (niveau === 'schwer') {
      fragen.push({
        text: `Figur ${n + vor} hat ${A(n + vor)} Plättchen. Wie viele Plättchen hat Figur ${n - 2}?`, etikett: 'Plättchen:', richtig: A(n - 2),
        fehler: sauber([
          { antwort: String(A(n + vor) - k), text: `Das ist Figur ${n + vor - 1}. Es geht ${n + vor - (n - 2)} Schritte zurück.` },
          { antwort: String(A(n - 1)), text: `Das ist Figur ${n - 1}. Es geht eine Figur weiter zurück.` },
          { antwort: String(A(n + vor) + (n + vor - (n - 2)) * k), text: 'Du musst zurückrechnen, nicht vorwärts.' },
        ], A(n - 2)),
        tipp: `Gehe von Figur ${n + vor} aus zurück. Bei jedem Schritt nimmst du den Zuwachs weg.`, hinweise: [`Wie viele Schritte sind es von Figur ${n + vor} zurück zu Figur ${n - 2}?`],
      })
      lob += ` Rückwärts ziehst du den Zuwachs ab: Figur ${n - 2} hat ${A(n - 2)} Plättchen.`
    }
  }
  {
    const nn = n + (niveau === 'leicht' ? 2 : 3)
    fragen.push({
      text: `Wie viele Plättchen kommen bei Figur ${nn} neu dazu?`, etikett: 'Neue Plättchen:', richtig: k,
      fehler: sauber([
        { antwort: String(A(nn)), text: 'Das sind alle Plättchen der Figur. Gesucht sind nur die neuen.' },
        { antwort: String(k + st.s), text: 'Die grauen Plättchen waren schon in Figur 1 da. Sie sind nicht neu.' },
        { antwort: String(k + 1), text: 'Der Zuwachs ist bei jeder Figur gleich gross.' },
      ], k),
      tipp: 'Der Zuwachs bleibt bei jeder neuen Figur gleich.', hinweise: ['Wie viele Plättchen kamen bei den Figuren davor dazu?'],
    })
    const zw = 'die Plättchen, die bei jeder neuen Figur dazukommen'
    const opt = r.mischen([zw, 'alle Plättchen einer Figur', 'die grauen Plättchen', 'die Nummer der Figur'])
    fragen.push({
      art: 'wahl', text: 'Der Zuwachs sind …', richtig: opt.indexOf(zw), optionen: opt,
      fehler: opt.map((o, i) => ({ antwort: String(i), text: o === 'alle Plättchen einer Figur' ? 'Alle Plättchen sind mehr als der Zuwachs. Der Zuwachs ist nur das Neue.' : o === 'die grauen Plättchen' ? 'Die grauen Plättchen waren von Anfang an da.' : 'Die Nummer der Figur sagt nur, die wievielte Figur es ist.' })).filter((_, i) => opt[i] !== zw),
      tipp: 'Was ist bei jeder neuen Figur neu?', hinweise: ['Denke an die Plättchen, die du vorhin angetippt hast.'],
    })
  }
  return {
    s: st.s, k, n,
    bildText: `Figur ${n - 1} und Figur ${n} aus Plättchen`,
    rede: `Jetzt geht es um Plättchen. Oben siehst du Figur ${n - 1}, darunter Figur ${n}.`,
    auftrag: `Vergleiche die beiden Figuren. Tippe alle Plättchen von Figur ${n} an, die neu dazugekommen sind.`,
    hinweise: [`Welche Plättchen liegen schon bei Figur ${n - 1}?`, 'Die grauen Plättchen waren von Anfang an da. Sie sind nie neu.'],
    tippLob: 'Genau. Das sind die neuen Plättchen.',
    tippLoesung: `So sieht es aus: Die neuen Plättchen stehen in der letzten Spalte (hier ${k}). Die anderen waren schon bei Figur ${n - 1} da.`,
    fragen, lob,
  }
}

/* ---------- Station 4: Was bleibt gleich? (Startstück und Zuwachs unterscheiden) ---------- */
export function station4Fest(kind: string, samen: number, niveau: 'leicht' | 'mittel' | 'schwer'): Zuwachs {
  const r = zufall(hash(`${kind}|fest-${niveau}|${samen}`))
  const [sLo, sHi, kLo, kHi] = niveau === 'leicht' ? [2, 4, 2, 5] : niveau === 'mittel' ? [2, 5, 3, 6] : [3, 6, 4, 7]
  const st: Streifen = { s: r.int(sLo, sHi), k: r.int(kLo, kHi) }
  const { s, k } = st
  const n = 3
  const vor = niveau === 'leicht' ? 1 : niveau === 'mittel' ? 3 : 4
  const A = (m: number) => streifenAnzahl(st, m)
  const sauber = (l: { antwort: string; text: string }[], richtig: number) => l.filter((x, i) => x.antwort !== String(richtig) && Number(x.antwort) > 0 && l.findIndex((y) => y.antwort === x.antwort) === i)
  const fragen: Zuwachs['fragen'] = [{
    text: 'Wie viele Plättchen kommen bei jeder neuen Figur dazu?', etikett: 'Zuwachs:', richtig: k,
    fehler: sauber([
      { antwort: String(s), text: 'Das ist das Startstück. Es bleibt gleich und kommt nicht jedes Mal dazu.' },
      { antwort: String(s + k), text: 'Das Startstück war schon da. Es kommt nicht bei jeder Figur neu dazu.' },
      { antwort: String(A(n)), text: 'Das sind alle Plättchen von Figur 3. Gesucht ist nur, was dazukommt.' },
      { antwort: String(k + 1), text: 'Vergleiche Figur 2 und Figur 3. Zähle die neuen Plättchen noch einmal.' },
    ], k),
    tipp: 'Vergleiche zwei Figuren nebeneinander. Zähle nur, was bei der grösseren Figur neu ist.', hinweise: ['Das Startstück zählt nicht zum Zuwachs.'],
  }]
  const m = n + vor
  fragen.push({
    text: `Figur ${n} hat ${A(n)} Plättchen. Wie viele Plättchen hat Figur ${m}?`, etikett: 'Plättchen:', richtig: A(m),
    fehler: sauber([
      { antwort: String(A(n) + k), text: `Das ist erst Figur ${n + 1}. Bis Figur ${m} sind es ${vor} Schritte.` },
      { antwort: String(A(n) + vor), text: `Pro Schritt kommen ${k} Plättchen dazu, nicht 1.` },
      { antwort: String(m * k), text: 'Das Startstück fehlt noch. Es gehört zu jeder Figur.' },
      { antwort: String(A(n) + vor * k + s), text: 'Das Startstück ist in Figur ' + n + ' schon enthalten.' },
    ], A(m)),
    tipp: `Wie viele Schritte sind es von Figur ${n} bis Figur ${m}? Pro Schritt kommt der Zuwachs dazu.`, hinweise: [`Von Figur ${n} bis Figur ${m} sind es ${vor} Schritte.`],
  })
  let lob = `Von Figur ${n} bis Figur ${m} sind es ${vor} Schritte mit je ${k} Plättchen. Also ${A(n)} + ${vor} ⋅ ${k} = ${A(m)}.`
  if (niveau === 'schwer') {
    fragen.push({
      text: `Wie viele Plättchen von Figur ${m} gehören nicht zum Startstück?`, etikett: 'Plättchen:', richtig: m * k,
      fehler: sauber([
        { antwort: String(A(m)), text: 'Das sind alle Plättchen. Das Startstück ist darin enthalten.' },
        { antwort: String(k), text: `Das ist nur eine Gruppe. Figur ${m} hat ${m} Gruppen.` },
        { antwort: String((m - 1) * k), text: `Figur ${m} hat ${m} Gruppen, nicht ${m - 1}.` },
      ], m * k),
      tipp: `Figur ${m} besteht aus dem Startstück und ${m} gleich grossen Gruppen.`, hinweise: [`Wie viele Gruppen hat Figur ${m}?`],
    })
    lob += ` Ohne das Startstück bleiben ${m} Gruppen mit je ${k} Plättchen, also ${m} ⋅ ${k} = ${m * k}.`
  }
  {
    const mm = 5 + (niveau === 'schwer' ? 2 : 0)
    fragen.push({
      text: `Figur ${mm} hat ${A(mm)} Plättchen. Wie viele davon gehören zum Startstück?`, etikett: 'Startstück:', richtig: s,
      fehler: sauber([
        { antwort: String(A(mm)), text: 'Das sind alle Plättchen. Das Startstück ist nur ein Teil davon.' },
        { antwort: String(k), text: 'Das ist der Zuwachs. Das Startstück bleibt in jeder Figur gleich.' },
        { antwort: String(A(mm) - s), text: 'Das sind die Plättchen ohne das Startstück.' },
      ], s),
      tipp: 'Das Startstück ist bei jeder Figur gleich gross, auch bei dieser.', hinweise: ['Wie viele Plättchen hat das Startstück bei Figur 3?'],
    })
    const ss = 'die Plättchen, die in jeder Figur gleich bleiben'
    const opt = r.mischen([ss, 'die Plättchen, die bei jeder Figur dazukommen', 'alle Plättchen der ersten Figur', 'die Plättchen der letzten Figur'])
    fragen.push({
      art: 'wahl', text: 'Das Startstück sind …', richtig: opt.indexOf(ss), optionen: opt,
      fehler: opt.map((o, i) => ({ antwort: String(i), text: o.includes('dazukommen') ? 'Was dazukommt, ist der Zuwachs.' : o.includes('ersten') ? 'Die erste Figur hat auch schon Gruppen. Nur das Startstück bleibt gleich.' : 'Die letzte Figur hat viele Gruppen. Nur das Startstück bleibt gleich.' })).filter((_, i) => opt[i] !== ss),
      tipp: 'Was liegt in jeder Figur gleich da?', hinweise: ['Vergleiche die drei Figuren oben.'],
    })
  }
  return {
    modus: 'fest', einfarbig: niveau !== 'leicht', tippLabel: 'Tippe das Startstück an', s, k, n,
    bildText: 'Figur 1 bis Figur 3 aus Plättchen',
    rede: 'Diese Reihe sieht anders aus. Ein Teil der Plättchen liegt in jeder Figur gleich. Das ist das Startstück. Der Rest besteht aus gleichen Gruppen. Von Figur zu Figur kommt eine Gruppe dazu.',
    auftrag: niveau === 'leicht' ? 'Tippe in Figur 3 das Startstück an: die Plättchen, die in jeder Figur gleich bleiben.' : 'Vergleiche Figur 1, 2 und 3. Tippe in Figur 3 das Startstück an: die Plättchen, die in jeder Figur gleich bleiben.',
    hinweise: ['Vergleiche die drei Figuren. Welche Plättchen liegen in allen drei gleich da?', 'Das Startstück steht links und wird nie grösser.'],
    tippLob: 'Genau. Das Startstück bleibt in jeder Figur gleich.',
    tippLoesung: `So sieht es aus: Das Startstück hat ${s} Plättchen. Es ist in jeder Figur gleich. Nur die Gruppen daneben werden mehr.`,
    fragen, lob,
  }
}

/* ---------- Station 5: Vorhersagen und prüfen (Regler) ---------- */
export const REGLER_MAX = 12
export function station5Vorhersage(kind: string, samen: number, niveau: 'leicht' | 'mittel' | 'schwer'): Vorhersage {
  const r = zufall(hash(`${kind}|vorhersage-${niveau}|${samen}`))
  const [sLo, sHi, kLo, kHi, mLo, mHi] = niveau === 'leicht' ? [0, 3, 2, 4, 7, 9] : niveau === 'mittel' ? [1, 5, 3, 5, 8, 10] : [2, 5, 3, 5, 8, 10]
  const st: Streifen = { s: r.int(sLo, sHi), k: r.int(kLo, kHi) }
  const { s, k } = st
  const m = r.int(mLo, mHi)
  const m2 = niveau === 'leicht' ? r.int(10, 12) : r.int(11, 12)
  const A = (x: number) => streifenAnzahl(st, x)
  const sauber = (l: { antwort: string; text: string }[], richtig: number) => l.filter((x, i) => x.antwort !== String(richtig) && Number(x.antwort) > 0 && l.findIndex((y) => y.antwort === x.antwort) === i)
  const rechne = (x: number, von: number, regler: boolean) => ({
    text: `Rechne: Wie viele Plättchen hat Figur ${x}?${regler ? ' Danach prüfst du mit dem Regler.' : ' Dafür reicht der Regler nicht mehr.'}`, etikett: 'Plättchen:', richtig: A(x),
    fehler: sauber([
      { antwort: String(A(von)), text: `Das sind die Plättchen von Figur ${von}. Figur ${x} hat mehr.` },
      { antwort: String(A(von) + k), text: `Das ist erst Figur ${von + 1}. Bis Figur ${x} sind es ${x - von} Schritte.` },
      { antwort: String(A(von) + (x - von)), text: `Pro Schritt kommen ${k} Plättchen dazu, nicht 1.` },
      { antwort: String(k * (x - von)), text: `Das sind nur die dazukommenden Plättchen. Die ${A(von)} von Figur ${von} gehören auch dazu.` },
    ], A(x)),
    tipp: `Figur ${von} hat ${A(von)} Plättchen. Wie viele Schritte sind es bis Figur ${x}, und wie viel kommt pro Schritt dazu?`,
    hinweise: [`Du kennst schon die Plättchen von Figur ${von}. Wie viele Schritte sind es bis Figur ${x}?`, 'Bei jedem Schritt kommt der Zuwachs dazu.', `Es sind ${x - von} Schritte mit je ${k} Plättchen.`],
    danach: regler ? `Figur ${x} hat ${A(von)} + ${x - von} ⋅ ${k} = ${A(x)} Plättchen. Der Regler zeigt es.` : `Figur ${x} hat ${A(von)} + ${x - von} ⋅ ${k} = ${A(x)} Plättchen.`,
    regler: regler ? x : undefined,
  })
  const fragen: Vorhersage['fragen'] = [rechne(m2, m, true)]
  let von = m2
  if (niveau === 'schwer') { const m3 = r.int(16, 25); fragen.push(rechne(m3, von, false)); von = m3 }
  return {
    s, k, m,
    bildText: 'Figur 1 bis Figur 3 aus Plättchen',
    rede: `Hier siehst du die ersten drei Figuren einer Reihe. Sie wächst immer auf dieselbe Art weiter.`,
    auftrag: `Schätze zuerst: Wie viele Plättchen hat Figur ${m}? Eine Schätzung ist nicht richtig oder falsch. Tippe eine Zahl ein.`,
    fragen,
    weg: { von: m, ziel: m2, vonAnzahl: A(m), k, schritte: m2 - m, summe: (m2 - m) * k, ergebnis: A(m2) },
    lob: `So geht es immer: Plättchen der bekannten Figur + Schritte ⋅ Zuwachs. Du musst nicht jede Figur zeichnen.`,
  }
}

/* ---------- Station 6: Wer hat den Fehler gemacht? (Fehler in einer Zahlenreihe finden) ---------- */
const FEHLER_NAMEN = ['Lena', 'Noah', 'Mia', 'Luca', 'Elin', 'Jonas', 'Sara', 'Tim']
export function station6Fehler(kind: string, samen: number, niveau: 'leicht' | 'mittel' | 'schwer'): Fehlersuche {
  const r = zufall(hash(`${kind}|fehlersuche-${niveau}|${samen}`))
  const [sLo, sHi, kLo, kHi, fLo, fHi, N, dMax] = niveau === 'leicht' ? [0, 3, 2, 5, 1, 1, 6, 1] : niveau === 'mittel' ? [1, 6, 3, 7, 1, 3, 7, 2] : [2, 6, 4, 7, 3, 5, 6, 2]
  const s = r.int(sLo, sHi)
  const k = r.int(kLo, kHi)
  const f0 = r.int(fLo, fHi)
  const name = r.wahl(FEHLER_NAMEN)
  const figuren = Array.from({ length: N }, (_, i) => f0 + i)
  const wahr = (f: number) => s + k * f
  const e = r.int(1, N - 1)
  const d = r.int(1, dMax)
  const zuGross = r.next() < 0.5
  const werte = figuren.map((f, i) => (i === e ? wahr(f) + (zuGross ? d : -d) : wahr(f)))
  const f = figuren[e]
  const richtig = wahr(f)
  const letzte = figuren[N - 1]
  const richtung = zuGross ? 'zu gross' : 'zu klein'
  const gegen = zuGross ? 'zu klein' : 'zu gross'
  const optionen = r.mischen([
    { t: `Die Zahl bei Figur ${f} ist um ${d} ${richtung}. Alle anderen passen.`, ok: true, w: '' },
    { t: `Die Zahl bei Figur ${f} ist um ${d} ${gegen}. Alle anderen passen.`, ok: false, w: `Die Zahl bei Figur ${f} ist ${werte[e]}, richtig wäre ${richtig}. Vergleiche, ob sie grösser oder kleiner ist.` },
    { t: `Die Zahl bei Figur ${f} ist um ${d + 1} ${richtung}. Alle anderen passen.`, ok: false, w: `Rechne den Unterschied zwischen ${werte[e]} und ${richtig} noch einmal.` },
    { t: 'Alle Zahlen sind falsch, denn der Zuwachs ist bei jeder Figur anders.', ok: false, w: 'Die anderen Zahlen wachsen alle um gleich viel. Nur eine Zahl passt nicht.' },
  ])
  const fragen: Fehlersuche['fragen'] = [
    {
      art: 'zahl', text: `Wie lautet die richtige Zahl bei Figur ${f}?`, etikett: 'Richtige Zahl:', richtig,
      fehler: [{ antwort: String(werte[e]), text: `Das ist die Zahl, die nicht passt. ${name} hat sie falsch aufgeschrieben.` }],
      tipp: 'Die richtige Zahl ist um den Zuwachs grösser als die Zahl davor.', hinweise: ['Wie viel wächst die Reihe bei den Zahlen, die passen?'],
    },
    {
      art: 'wahl', text: `Was ist bei Figur ${f} passiert?`, richtig: optionen.findIndex((o) => o.ok), optionen: optionen.map((o) => o.t),
      fehler: optionen.map((o, i) => ({ antwort: String(i), text: o.w })).filter((_, i) => !optionen[i].ok),
      tipp: `Vergleiche die richtige Zahl mit der Zahl, die ${name} aufgeschrieben hat.`, hinweise: [`Wie gross ist der Unterschied zwischen der richtigen und der aufgeschriebenen Zahl?`],
    },
  ]
  let lob = `Die Reihe wächst bei jeder Figur um ${k}. Bei Figur ${f} stand ${werte[e]} statt ${richtig}.`
  if (niveau !== 'leicht') {
    const x = letzte + (niveau === 'mittel' ? 1 : 3)
    fragen.push({
      art: 'zahl', text: `Welche Zahl gehört zu Figur ${x}?`, etikett: 'Plättchen:', richtig: wahr(x),
      fehler: [
        { antwort: String(wahr(letzte) + k * (niveau === 'mittel' ? 1 : 3) + (zuGross ? d : -d)), text: 'Rechne mit der richtigen Reihe, nicht mit der falschen Zahl.' },
        { antwort: String(wahr(letzte) + (x - letzte)), text: `Pro Figur kommen ${k} dazu, nicht 1.` },
      ],
      tipp: `Wie viele Schritte sind es von Figur ${letzte} bis Figur ${x}? Pro Schritt kommt der Zuwachs dazu.`,
      hinweise: [`Figur ${letzte} hat ${wahr(letzte)} Plättchen.`, 'Bei jedem Schritt kommt der Zuwachs dazu.'],
    })
    lob += ` Figur ${x} hat ${wahr(letzte)} + ${x - letzte} ⋅ ${k} = ${wahr(x)} Plättchen.`
  }
  return {
    figuren, werte, fehlerIndex: e,
    bildText: `Zahlenreihe der Figuren ${figuren[0]} bis ${letzte}`,
    rede: `${name} hat gezählt, wie viele Plättchen die Figuren ${figuren[0]} bis ${letzte} haben, und die Zahlen aufgeschrieben. Die Reihe wächst bei jeder Figur um gleich viel. Eine Zahl passt nicht dazu.`,
    auftrag: 'Tippe die Zahl an, die nicht passt.',
    hinweise: ['Wie gross ist der Unterschied zwischen zwei Zahlen nebeneinander?', 'Bei einer richtigen Reihe ist dieser Unterschied immer gleich.', `Rechne zum Beispiel ${werte[1]} − ${werte[0]} und ${werte[2]} − ${werte[1]}.`],
    tippFehler: 'Rechne den Unterschied zwischen Zahlen nebeneinander. Er sollte immer gleich sein.',
    tippLob: 'Genau. Diese Zahl passt nicht zur Reihe.',
    tippLoesung: `Bei den Zahlen, die passen, wächst die Reihe um ${k}. Die Zahl bei Figur ${f} passt nicht dazu.`,
    fragen, lob,
  }
}

/* ---------- Station 7: Rückwärts denken (aus der Plättchenzahl die Figurnummer finden) ---------- */
export function station7Rueckwaerts(kind: string, samen: number, niveau: 'leicht' | 'mittel' | 'schwer'): Rueckwaerts {
  const r = zufall(hash(`${kind}|rueckwaerts-${niveau}|${samen}`))
  const [sLo, sHi, kLo, kHi, nLo, nHi] = niveau === 'leicht' ? [1, 3, 2, 5, 5, 9] : niveau === 'mittel' ? [1, 6, 3, 7, 8, 14] : [2, 8, 4, 8, 10, 20]
  const s = r.int(sLo, sHi)
  const k = r.int(kLo, kHi)
  const n = r.int(nLo, nHi)
  const A = (m: number) => s + k * m
  const X = A(n)
  const sauber = (l: { antwort: string; text: string }[], richtig: number) => l.filter((x, i) => x.antwort !== String(richtig) && Number(x.antwort) > 0 && l.findIndex((y) => y.antwort === x.antwort) === i)
  const hinweiseSuche = (x: number) => [
    'Wie viele Plättchen gehören zum Startstück, und wie viele bleiben für die Gruppen?',
    'Ziehe zuerst das Startstück ab. Teile den Rest dann durch die Plättchen pro Gruppe.',
    `Rechne zuerst ${x} − ${s}.`,
  ]
  const suche = (m: number, text: string): Rueckwaerts['fragen'][number] => ({
    art: 'zahl', text, etikett: 'Figur:', richtig: m,
    fehler: sauber([
      { antwort: String(A(m) - s), text: 'Das sind die Plättchen ohne das Startstück. Sie sind noch nicht in Gruppen aufgeteilt.' },
      { antwort: String(Math.round(A(m) / k)), text: 'Das Startstück gehört nicht zu den Gruppen. Ziehe es zuerst ab.' },
      { antwort: String(m + 1), text: 'Probiere es aus: Wie viele Plättchen hat diese Figur?' },
      { antwort: String(m - 1), text: 'Probiere es aus: Wie viele Plättchen hat diese Figur?' },
    ], m),
    tipp: 'Ziehe zuerst das Startstück ab. Dann teilst du den Rest in gleich grosse Gruppen.', hinweise: hinweiseSuche(A(m)),
  })
  const fragen: Rueckwaerts['fragen'] = [
    suche(n, `Eine Figur hat ${X} Plättchen. Welche Figur ist das?`),
    {
      art: 'zahl', text: `So geht der Rechenweg. Zuerst das Startstück abziehen: ${X} − ${s} = ?`, etikett: 'Rest:', richtig: X - s,
      fehler: sauber([{ antwort: String(X + s), text: 'Das Startstück musst du abziehen, nicht dazuzählen.' }], X - s),
      tipp: `Das Startstück hat ${s} Plättchen. Ziehe sie von ${X} ab.`, hinweise: [`Rechne ${X} − ${s}.`], effekt: 'abziehen',
    },
    {
      art: 'zahl', text: `Der Rest besteht aus Gruppen mit je ${k} Plättchen. Wie viele Gruppen sind es? ${X - s} : ${k} = ?`, etikett: 'Gruppen:', richtig: n,
      fehler: sauber([{ antwort: String(X - s - k), text: 'Du musst teilen, nicht abziehen.' }, { antwort: String(k), text: 'Das ist die Grösse einer Gruppe. Gesucht ist die Zahl der Gruppen.' }], n),
      tipp: `Wie oft passen ${k} Plättchen in ${X - s}?`, hinweise: [`Wie oft passt ${k} in ${X - s}?`], effekt: 'gruppen',
    },
  ]
  let lob = 'Rückwärts rechnest du so: Plättchen − Startstück, dann ÷ Plättchen pro Gruppe. Das Ergebnis ist die Figurnummer.'
  if (niveau !== 'leicht') {
    let n2 = r.int(nLo, nHi)
    if (n2 === n) n2 = n + 1
    fragen.push(suche(n2, `Eine andere Figur hat ${A(n2)} Plättchen. Welche Figur ist das?`))
  }
  if (niveau === 'leicht') {
    const weg = 'Zuerst das Startstück abziehen, dann teilen.'
    const opt = r.mischen([weg, 'Zuerst teilen, dann das Startstück abziehen.', 'Das Startstück dazuzählen.', 'Die Plättchen mit dem Zuwachs verrechnen.'])
    fragen.push({
      art: 'wahl', text: 'Wie findest du die Figur zu einer Plättchenzahl?', richtig: opt.indexOf(weg), optionen: opt,
      fehler: opt.map((o, i) => ({ antwort: String(i), text: o.startsWith('Zuerst teilen') ? 'Das Startstück gehört nicht zu den Gruppen. Ziehe es zuerst ab.' : o.startsWith('Das Startstück dazu') ? 'Rückwärts ziehst du ab, du zählst nicht dazu.' : 'Rückwärts teilst du, du multiplizierst nicht.' })).filter((_, i) => opt[i] !== weg),
      tipp: 'Denke an den Rechenweg der Aufgaben davor.', hinweise: ['Was machst du mit dem Startstück?'],
    })
  }
  if (niveau !== 'leicht') {
    const j = r.int(1, k - 1)
    const Z = X + j
    const opt = r.mischen([
      { t: `Nein. ${Z} liegt zwischen Figur ${n} (${A(n)} Plättchen) und Figur ${n + 1} (${A(n + 1)} Plättchen).`, ok: true, w: '' },
      { t: `Ja, das ist Figur ${n}.`, ok: false, w: `Figur ${n} hat ${A(n)} Plättchen, nicht ${Z}.` },
      { t: `Ja, das ist Figur ${n + 1}.`, ok: false, w: `Figur ${n + 1} hat ${A(n + 1)} Plättchen, nicht ${Z}.` },
      { t: `Ja. Jede Zahl, die grösser als das Startstück ist, gehört zu einer Figur.`, ok: false, w: `Die Plättchenzahlen springen immer um ${k}. Nicht jede Zahl kommt vor.` },
    ])
    fragen.push({
      art: 'wahl', text: `Gibt es eine Figur mit ${Z} Plättchen?`, richtig: opt.findIndex((o) => o.ok), optionen: opt.map((o) => o.t),
      fehler: opt.map((o, i) => ({ antwort: String(i), text: o.w })).filter((_, i) => !opt[i].ok),
      tipp: `Ziehe ${s} ab und teile durch ${k}. Geht es genau auf?`, hinweise: ['Eine Figur hat immer ganze Gruppen. Bleibt beim Teilen ein Rest?'],
    })
    lob += ' Geht die Rechnung nicht auf, gibt es keine solche Figur.'
  }
  return {
    s, k, n, anzahl: X,
    bildText: 'Figur 1 bis Figur 3 aus Plättchen',
    rede: 'Bisher war die Figur bekannt und du hast die Plättchen gesucht. Jetzt ist es umgekehrt: Die Plättchen sind bekannt, und du suchst die Figur. Die Nummer einer Figur heisst Figurnummer.',
    auftrag: 'Die Figuren oben zeigen die Reihe. Beantworte die Fragen unten.',
    fragen, lob,
  }
}

/* ---------- Station 8: Eigene Reihe (selbst legen, rechnen, in eigenen Worten begründen) ---------- */
export function station8Eigene(kind: string, samen: number, niveau: 'leicht' | 'mittel' | 'schwer'): EigeneReihe {
  const r = zufall(hash(`${kind}|eigene-${niveau}|${samen}`))
  const [sLo, sHi, kLo, kHi, mLo, mHi] = niveau === 'leicht' ? [1, 4, 2, 5, 6, 8] : niveau === 'mittel' ? [1, 4, 3, 6, 7, 9] : [2, 6, 4, 7, 8, 11]
  const s = r.int(sLo, sHi)
  const k = r.int(kLo, kHi)
  const m = r.int(mLo, mHi)
  const A = (x: number) => s + k * x
  const sauber = (l: { antwort: string; text: string }[], richtig: number) => l.filter((x, i) => x.antwort !== String(richtig) && Number(x.antwort) > 0 && l.findIndex((y) => y.antwort === x.antwort) === i)
  const fragen: EigeneReihe['fragen'] = [{
    text: `Wie viele Plättchen hat Figur ${m} deiner Reihe?`, etikett: 'Plättchen:', richtig: A(m),
    fehler: sauber([
      { antwort: String(k * m), text: 'Das Startstück fehlt noch. Es gehört zu jeder Figur.' },
      { antwort: String(A(m - 1)), text: `Das sind die Plättchen von Figur ${m - 1}. Figur ${m} hat eine Gruppe mehr.` },
      { antwort: String(s + m), text: `Bei jeder Figur kommen ${k} Plättchen dazu, nicht 1.` },
      { antwort: String(A(m) + s), text: 'Das Startstück zählst du nur einmal.' },
    ], A(m)),
    tipp: `Figur ${m} hat das Startstück und ${m} Gruppen. Wie gross ist eine Gruppe?`, hinweise: [`Aus wie vielen Gruppen besteht Figur ${m}?`, 'Rechne: Startstück + Gruppen.', `Rechne zuerst ${m} ⋅ ${k}.`],
  }]
  let lob = `Figur ${m}: ${s} + ${m} ⋅ ${k} = ${A(m)}.`
  if (niveau !== 'leicht') {
    let n2 = niveau === 'mittel' ? r.int(6, 10) : r.int(9, 14)
    if (n2 === m) n2 += 1
    fragen.push({
      text: `Eine Figur deiner Reihe hat ${A(n2)} Plättchen. Welche Figur ist das?`, etikett: 'Figur:', richtig: n2,
      fehler: sauber([
        { antwort: String(A(n2) - s), text: 'Das sind die Plättchen ohne das Startstück. Sie sind noch nicht in Gruppen aufgeteilt.' },
        { antwort: String(Math.round(A(n2) / k)), text: 'Das Startstück gehört nicht zu den Gruppen. Ziehe es zuerst ab.' },
        { antwort: String(n2 + 1), text: 'Probiere es aus: Wie viele Plättchen hat diese Figur?' },
      ], n2),
      tipp: 'Ziehe zuerst das Startstück ab. Dann teilst du den Rest in gleich grosse Gruppen.', hinweise: ['Wie viele Plättchen bleiben für die Gruppen?', 'Teile den Rest durch die Plättchen pro Gruppe.'],
    })
  }
  if (niveau === 'schwer') {
    const T = r.int(5, 9) * 10 + r.int(0, 4)
    const n3 = Math.floor((T - s) / k) + 1
    fragen.push({
      text: `Ab welcher Figur hat deine Reihe mehr als ${T} Plättchen?`, etikett: 'Figur:', richtig: n3,
      fehler: sauber([
        { antwort: String(n3 - 1), text: `Diese Figur hat ${A(n3 - 1)} Plättchen. Das sind nicht mehr als ${T}.` },
        { antwort: String(n3 + 1), text: 'Gesucht ist die erste Figur, bei der es mehr sind.' },
      ], n3),
      tipp: `Wie viele Gruppen brauchst du, damit es mehr als ${T} werden?`, hinweise: [`Rechne ${T} − ${s}. Wie oft passen ${k} hinein?`],
    })
    lob += ` Figur ${n3 - 1} hat ${A(n3 - 1)}, Figur ${n3} hat ${A(n3)} Plättchen.`
  }
  return {
    s, k, spalten: 7, zeilen: 5,
    bildText: 'Drei leere Felder für Figur 1, 2 und 3',
    rede: `Jetzt bist du dran. Du baust eine eigene Reihe. Sie beginnt mit einem Startstück von ${s} Plättchen. Bei jeder neuen Figur kommen ${k} Plättchen dazu.`,
    auftrag: 'Lege Figur 1, Figur 2 und Figur 3. Tippe auf ein Feld oder ziehe über mehrere Felder, um Plättchen zu legen. Auf belegten Feldern nimmst du sie so wieder weg.',
    legenHinweise: ['Welche Plättchen hat Figur 1? Denke an das Startstück und die erste Gruppe.', `Bei jeder neuen Figur kommt eine Gruppe mit ${k} Plättchen dazu.`],
    sollAnzahl: [1, 2, 3].map((f) => A(f)),
    fragen,
    offen: {
      text: `Erkläre in einem Satz, wie du auf die Zahl bei Figur ${m} gekommen bist.`,
      muster: `Ich habe mit ${s} Plättchen angefangen. Figur ${m} hat ${m} Gruppen mit je ${k} Plättchen: ${s} + ${m} ⋅ ${k} = ${A(m)}.`,
      vergleich: 'Vergleiche mit deinem Satz. Wichtig ist: Du nennst das Startstück und sagst, wie oft der Zuwachs dazukommt.',
    },
    lob,
  }
}

/* ---------- Station 9: Das hast du gelernt (Lückensätze zum Zusammenfassen, danach eine Rechnung) ---------- */
export function station9Abschluss(kind: string, samen: number, niveau: 'leicht' | 'mittel' | 'schwer'): Abschluss {
  const r = zufall(hash(`${kind}|abschluss-${niveau}|${samen}`))
  const [sLo, sHi, kLo, kHi, mLo, mHi] = niveau === 'leicht' ? [1, 3, 2, 5, 8, 10] : niveau === 'mittel' ? [1, 5, 3, 6, 11, 15] : [2, 6, 4, 7, 14, 22]
  const s = r.int(sLo, sHi)
  const k = r.int(kLo, kHi)
  const m = r.int(mLo, mHi)
  const A = (x: number) => s + k * x
  const mische = (l: string[]) => r.mischen(l)
  const saetze: Abschluss['saetze'] = [
    { teile: ['Bei jeder Reihe frage ich zuerst: Was ', '? Was kommt ', '?'], richtig: ['bleibt', 'dazu'], optionen: mische(['bleibt', 'dazu', 'verschwindet', 'wird kleiner']), tipp: 'Das Startstück liegt in jeder Figur gleich. Der Zuwachs kommt bei jeder neuen Figur dazu.', hinweis: 'Denke an das Startstück und an den Zuwachs.' },
    { teile: ['Das ', ' liegt in jeder Figur gleich. Der ', ' kommt bei jeder neuen Figur dazu.'], richtig: ['Startstück', 'Zuwachs'], optionen: mische(['Startstück', 'Zuwachs', 'Ergebnis', 'Muster']), tipp: 'Was bleibt, ist das Startstück. Was bei jeder Figur dazukommt, heisst Zuwachs.', hinweis: 'Eines bleibt gleich, das andere wächst.' },
    { teile: ['Ich zähle den Zuwachs so oft dazu, wie die ', ' angibt.'], richtig: ['Figurnummer'], optionen: mische(['Figurnummer', 'Plättchenzahl', 'Gruppengrösse', 'Startzahl']), tipp: 'Bei Figur 5 kommt der Zuwachs fünfmal dazu.', hinweis: 'Wie oft ist der Zuwachs bei Figur 5 dazugekommen?' },
  ]
  if (niveau !== 'leicht') {
    saetze.push({ teile: ['Rückwärts ziehe ich zuerst das ', ' ab. Dann teile ich durch den ', '.'], richtig: ['Startstück', 'Zuwachs'], optionen: mische(['Startstück', 'Zuwachs', 'Figurnummer', 'Ergebnis']), tipp: 'Zuerst bleibt nur der Teil übrig, der aus Gruppen besteht. Dann zählst du die Gruppen.', hinweis: 'Die Gruppen bestehen nur aus dem Zuwachs.' })
  }
  if (niveau === 'schwer') {
    saetze.push({ teile: ['Eine Plättchenzahl gehört nur dann zu einer Figur, wenn beim Teilen ', ' bleibt.'], richtig: ['kein Rest'], optionen: mische(['kein Rest', 'ein Rest', 'die Figurnummer', 'das Startstück']), tipp: 'Eine Figur besteht aus ganzen Gruppen.', hinweis: 'Was passiert beim Teilen, wenn die Gruppen genau aufgehen?' })
  }
  const sauber = (l: { antwort: string; text: string }[], richtig: number) => l.filter((x, i) => x.antwort !== String(richtig) && Number(x.antwort) > 0 && l.findIndex((y) => y.antwort === x.antwort) === i)
  const fragen: Abschluss['fragen'] = [{
    text: `Eine Reihe beginnt mit einem Startstück von ${s} Plättchen. Bei jeder Figur kommen ${k} Plättchen dazu. Wie viele Plättchen hat Figur ${m}?`, etikett: 'Plättchen:', richtig: A(m),
    fehler: sauber([
      { antwort: String(k * m), text: 'Das Startstück fehlt noch.' },
      { antwort: String(A(m - 1)), text: `Das sind die Plättchen von Figur ${m - 1}.` },
      { antwort: String(s + m), text: `Bei jeder Figur kommen ${k} Plättchen dazu, nicht 1.` },
    ], A(m)),
    tipp: `Rechne: Startstück + ${m} Gruppen mit je ${k} Plättchen.`, hinweise: [`Aus wie vielen Gruppen besteht Figur ${m}?`, `Rechne zuerst ${m} ⋅ ${k}.`],
  }]
  if (niveau === 'schwer') {
    const n2 = r.int(8, 16)
    fragen.push({
      text: `Eine Figur dieser Reihe hat ${A(n2)} Plättchen. Welche Figur ist das?`, etikett: 'Figur:', richtig: n2,
      fehler: sauber([
        { antwort: String(A(n2) - s), text: 'Das sind die Plättchen ohne das Startstück. Sie sind noch nicht in Gruppen aufgeteilt.' },
        { antwort: String(Math.round(A(n2) / k)), text: 'Das Startstück gehört nicht zu den Gruppen. Ziehe es zuerst ab.' },
      ], n2),
      tipp: 'Ziehe zuerst das Startstück ab. Dann teilst du den Rest in Gruppen.', hinweise: ['Wie viele Plättchen bleiben für die Gruppen?'],
    })
  }
  return {
    s, k,
    bildText: 'Figur 1 bis Figur 3 aus Plättchen',
    rede: 'Du hast viel über Reihen gelernt. Jetzt hältst du es in ein paar Sätzen fest.',
    auftrag: 'Wähle in jeder Lücke das passende Wort. Dann tippe auf «Prüfen».',
    saetze, fragen,
    lob: 'Merke dir: Frage zuerst, was bleibt und was dazukommt. Dann kannst du jede Figur der Reihe berechnen.',
  }
}

/* ---------- Station 9, leicht: Das hast du gelernt – passt zum Lernplakat «Zusammenfassung» (gleich viel kommt dazu, nächste Figur, Tabelle) ---------- */
export function station9Leicht(kind: string, samen: number): AbschlussLeicht {
  const r = zufall(hash(`${kind}|abschluss-hoelzchen|${samen}`))
  const form = r.wahl(LEICHTE_FORMEN)
  const z = hoelzchenZuwachs(form)
  const A = (n: number) => hoelzchenAnzahl(form, n)
  const n = r.int(3, 4)
  const tabelle = [1, 2, 3, 4, 5].map(A)
  const leer = r.mischen([1, 2, 3, 4]).slice(0, 2).sort((a, b) => a - b)
  const sauber = (l: { antwort: string; text: string }[], richtig: number) => l.filter((x, i) => x.antwort !== String(richtig) && Number(x.antwort) > 0 && l.findIndex((y) => y.antwort === x.antwort) === i)
  const opt = r.mischen([
    { t: 'immer gleich viel', ok: true, w: '' },
    { t: 'immer mehr', ok: false, w: 'Es kommt nicht jedes Mal mehr dazu, sondern jedes Mal gleich viel.' },
    { t: 'jedes Mal etwas anderes', ok: false, w: 'Die Reihe folgt einer Regel. Es kommt jedes Mal gleich viel dazu.' },
    { t: 'nichts', ok: false, w: 'Die Figuren werden grösser, also kommt etwas dazu.' },
  ])
  const fragen: AbschlussLeicht['fragen'] = [
    {
      art: 'wahl', text: 'Von Figur zu Figur kommt … dazu.', richtig: opt.findIndex((o) => o.ok), optionen: opt.map((o) => o.t),
      fehler: opt.map((o, i) => ({ antwort: String(i), text: o.w })).filter((_, i) => !opt[i].ok),
      tipp: 'Schau auf die Figuren: Wie verändern sie sich von Figur zu Figur?', hinweise: ['Vergleiche Figur 1 mit Figur 2 und Figur 2 mit Figur 3.'],
    },
    {
      art: 'zahl', text: 'Wie viele Hölzchen kommen von Figur zu Figur dazu?', etikett: 'Dazu:', richtig: z,
      fehler: sauber([
        { antwort: String(A(2)), text: 'Das sind alle Hölzchen von Figur 2. Gesucht sind nur die neuen.' },
        { antwort: String(A(3) - 1), text: 'Zähle die neuen Hölzchen noch einmal.' },
        { antwort: String(z + 1), text: 'Zähle die neuen Hölzchen noch einmal.' },
        { antwort: String(z - 1), text: 'Zähle die neuen Hölzchen noch einmal.' },
      ], z),
      tipp: 'Vergleiche Figur 1 und Figur 2. Zähle nur die neuen Hölzchen.', hinweise: ['Die Hölzchen von Figur 1 liegen auch in Figur 2.', 'Vergleiche auch Figur 2 und Figur 3.'],
    },
    {
      art: 'zahl', text: `Figur ${n} hat ${A(n)} Hölzchen. Wie viele Hölzchen hat Figur ${n + 1}?`, etikett: 'Hölzchen:', richtig: A(n + 1),
      fehler: sauber([
        { antwort: String(z), text: 'Das ist nur, was dazukommt. Die Hölzchen von Figur ' + n + ' gehören auch dazu.' },
        { antwort: String(A(n) + 1), text: `Es kommt nicht 1 Hölzchen dazu, sondern ${z}.` },
        { antwort: String(A(n) + 2 * z), text: `Das ist schon Figur ${n + 2}.` },
      ], A(n + 1)),
      tipp: `Rechne: Hölzchen von Figur ${n} + Zuwachs.`, hinweise: [`Wie viele Hölzchen kommen dazu?`, `Rechne ${A(n)} + Zuwachs.`],
      danach: `${A(n)} + ${z} = ${A(n + 1)}`,
    },
  ]
  const luecken = leer.map((k) => `Figur ${k + 1}`).join(' und ')
  return {
    form, z, n, anzahlN: A(n), tabelle, leer,
    bildText: `Figuren aus Hölzchen: ${figurWort(form)}`,
    rede: 'Du hast gelernt, wie eine Reihe weiterwächst. Jetzt hältst du es noch einmal fest.',
    auftrag: 'Beantworte die Fragen zu dieser Reihe.',
    fragen,
    tabelleText: `Hier steht alles in einer Tabelle. Fülle die Felder bei ${luecken} aus.`,
    tabelleTipp: `Von Figur zu Figur kommen immer ${z} Hölzchen dazu. Rechne von der Zahl daneben aus.`,
    tabelleHinweis: 'Rechne von der Nachbarzahl: Zahl + Zuwachs oder Zahl − Zuwachs.',
    lob: 'Merke dir: Von Figur zu Figur kommt immer gleich viel dazu. So findest du die nächste Figur: Zahl + Zuwachs.',
  }
}

/** Zufallszahlen pro Station: Mit einer neuen Zahl wird die Aufgabe dieser Station neu gewürfelt */
export type Seeds = Record<string, number>
type NiveauL1 = 'leicht' | 'mittel' | 'schwer'
const ZUSAMMEN_1 = ['Eine Figurenreihe wächst nach einer festen Regel weiter.', 'Mit jeder neuen Figur kommen Hölzchen dazu.']

/** Die zwei neuen Stationen am Anfang von Schritt 1 (jedes Mal neu gewürfelt, sobald sich die Zahl in «seeds» ändert) */
/** Führung in Schritt 1 (nur mittel und schwer): mittel «zeigen» (Bauen), «zusammen» (Zuwachs), danach allein. Schwer: gleich allein. */
function fuehreSchritt1(st: Station[], niveau: NiveauL1, kind: string, seeds: Seeds): Station[] {
  if (niveau === 'leicht') return st
  const bau = st.find((x) => x.id === 'b2')?.bauen
  const zu = st.find((x) => x.id === 'b3')?.zuwachs
  if (niveau === 'schwer') {
    if (bau) bau.fuehrung = 'allein'
    return st
  }
  const r = zufall(hash(`${kind}|fuehrung-s1|${seeds.b2 ?? 1}`))
  if (bau) {
    const form = r.wahl(LEICHTE_FORMEN.filter((f) => f !== bau.form))
    const z = hoelzchenZuwachs(form)
    const anz = (n: number) => hoelzchenAnzahl(form, n)
    bau.fuehrung = 'zeigen'
    bau.beispiel = `Beispiel mit einer anderen Reihe: Figur 3 hat ${anz(3)} Hölzchen, Figur 4 hat ${anz(4)}. Das sind ${z} mehr. Also legst du die Hölzchen der vorigen Figur nach und fügst ${z} dazu.`
  }
  if (zu) zu.fuehrung = 'zusammen'
  return st
}

function neueStationen(kind: string, niveau: NiveauL1, seeds: Seeds): Station[] {
  return fuehreSchritt1(neueStationen0(kind, niveau, seeds), niveau, kind, seeds)
}
function neueStationen0(kind: string, niveau: NiveauL1, seeds: Seeds): Station[] {
  const b1 = seeds.b1 ?? 1
  const b2 = seeds.b2 ?? 1
  return [
    { id: 'b1', titel: 'Was verändert sich?', lernziel: 'tv-1-1', beobachten: niveau === 'leicht' ? station1Beobachten(kind, b1) : station1Schwerer(kind, b1, niveau) },
    { id: 'b2', titel: 'Die nächste Figur bauen', lernziel: 'tv-1-1', bauen: station2Bauen(kind, b2, niveau) },
    { id: 'b3', titel: 'Was kommt dazu?', lernziel: 'tv-1-1', zuwachs: station3Zuwachs(kind, seeds.b3 ?? 1, niveau) },
    { id: 'b4', titel: 'Was bleibt gleich?', lernziel: 'tv-1-1', zuwachs: station4Fest(kind, seeds.b4 ?? 1, niveau) },
    { id: 'b5', titel: 'Vorhersagen und prüfen', lernziel: 'tv-1-1', vorhersage: station5Vorhersage(kind, seeds.b5 ?? 1, niveau) },
    { id: 'b6', titel: 'Wer hat den Fehler gemacht?', lernziel: 'tv-1-1', fehlersuche: station6Fehler(kind, seeds.b6 ?? 1, niveau) },
    { id: 'b7', titel: 'Rückwärts denken', lernziel: 'tv-1-1', rueckwaerts: station7Rueckwaerts(kind, seeds.b7 ?? 1, niveau) },
    { id: 'b8', titel: 'Deine eigene Reihe', lernziel: 'tv-1-1', eigene: station8Eigene(kind, seeds.b8 ?? 1, niveau) },
    { id: 'b9', titel: 'Das hast du gelernt', lernziel: 'tv-1-1', ...(niveau === 'leicht' ? { abschlussLeicht: station9Leicht(kind, seeds.b9 ?? 1) } : { abschluss: station9Abschluss(kind, seeds.b9 ?? 1, niveau) }) },
  ]
}

/** Lektion 1, leicht: Schritt 1 beginnt mit den zwei neuen Stationen, danach folgen die bisherigen Stationen. */
export function lektion1Leicht(kind: string, samen = 1, platz?: number, klasse?: string, seeds: Seeds = {}): Schritt[] {
  const l = lektionAlt(kind, samen, platz, klasse)
  l[0].stationen = [...neueStationen(kind, 'leicht', seeds), ...l[0].stationen.slice(2)]
  return l
}

/** Lektion 1 in jedem Niveau: Bisher gibt es nur Schritt 1 mit den neuen Stationen. Alles andere kommt Schritt für Schritt dazu. */
export function lektion1Niveau(niveau: NiveauL1, kind: string, _samen = 1, _platz?: number, _klasse?: string, seeds: Seeds = {}): Schritt[] {
  return [{ id: 'schritt-1', lernziel: 'tv-1-1', titel: 'Eine Reihe weiterbauen und zählen', zusammenfassung: ZUSAMMEN_1, stationen: neueStationen(kind, niveau, seeds) }, regelSchritt(kind, niveau, seeds), termSchritt(kind, niveau, seeds), ...(niveau === 'leicht' ? [] : [einsetzenSchritt(kind, niveau, seeds)])]
}

/** Jedes Kind andere Zahlen: Wer in einer Klasse einen «platz» hat (0, 1, 2 …), bekommt in jeder Station eine andere Aufgabe als alle anderen Kinder der Klasse.
    Für jede Station gibt es eine Liste von Zahlen («samen»), die lauter verschiedene Aufgaben ergeben; der Platz wählt daraus. */
const PLATZ_CACHE = new Map<string, Record<string, number[]>>()
export const PLATZ_MAX = 36
export function klassenKind(klasse: string): string { return `klasse-${klasse}` }
export function platzSamen(niveau: NiveauL1, klasse: string): Record<string, number[]> {
  const ck = `${niveau}|${klasse}`
  const da = PLATZ_CACHE.get(ck)
  if (da) return da
  const start = hash(`platz|${klasse}|${niveau}`) % 100000
  const kind = klassenKind(klasse)
  const liste: Record<string, number[]> = {}
  const gesehen: Record<string, Set<string>> = {}
  const stationIds = lektion1Niveau(niveau, kind).flatMap((sch) => sch.stationen.map((st) => st.id))
  for (let i = 0; i < 400; i++) {
    const samen = start + i + 1
    const ids: Seeds = Object.fromEntries(stationIds.map((id) => [id, samen]))
    const l = lektion1Niveau(niveau, kind, 1, undefined, undefined, ids)
    let alleVoll = true
    for (const sch of l) for (const st of sch.stationen) {
      const g = (gesehen[st.id] ??= new Set())
      const li = (liste[st.id] ??= [])
      if (li.length >= PLATZ_MAX) continue
      alleVoll = false
      const schluessel = JSON.stringify({ ...st, erklaerung: undefined })
      if (g.has(schluessel)) continue
      g.add(schluessel)
      li.push(samen)
    }
    if (alleVoll && i > 0) break
  }
  PLATZ_CACHE.set(ck, liste)
  return liste
}
/** Die Zahlen für ein Kind: pro Station der «samen» seines Platzes */
export function seedsFuerPlatz(niveau: NiveauL1, klasse: string, platz: number): Seeds {
  const t = platzSamen(niveau, klasse)
  const out: Seeds = {}
  for (const [id, li] of Object.entries(t)) out[id] = li[platz % li.length]
  return out
}

/* ===================== Schritt 2: Die Regel beschreiben (Stationen c1 bis c4) ===================== */
const ZAHLWORT = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf']
const wort = (n: number) => ZAHLWORT[n] ?? String(n)

/** Vier verschiedene Zahlen als Antworten: die richtige, dazu typische Fehler; fehlt etwas, kommen Nachbarzahlen dazu. */
export function vierZahlen(r: ReturnType<typeof zufall>, richtig: number, falsche: number[]): string[] {
  const l = [richtig]
  /* Welche typischen Fehler als Antwort stehen, wird pro Kind ausgewählt */
  for (const f of [...r.mischen(falsche.filter((x, i) => falsche.indexOf(x) === i)), ...r.mischen([richtig + 1, richtig - 1, richtig + 2, richtig - 2, richtig + 3])]) {
    if (l.length === 4) break
    if (f >= 1 && !l.includes(f)) l.push(f)
  }
  return r.mischen(l).map(String)
}

interface ReiheDaten {
  einheit: 'Hölzchen' | 'Plättchen'
  bild: (bis: number, anzahl: boolean) => RegelBild
  A: (x: number) => number
  /** Zuwachs */
  z: number
  /** Startstück (nur Plättchen, sonst 0) */
  s: number
}
function reiteDaten(r: ReturnType<typeof zufall>, niveau: NiveauL1): ReiheDaten {
  if (niveau === 'leicht') {
    const form = r.wahl(LEICHTE_FORMEN)
    return { einheit: 'Hölzchen', bild: (bis, anzahl) => ({ art: 'hoelzchen', form, bis, anzahl }), A: (x) => hoelzchenAnzahl(form, x), z: hoelzchenZuwachs(form), s: 0 }
  }
  const [sLo, sHi, kLo, kHi] = niveau === 'mittel' ? [1, 5, 3, 6] : [2, 6, 4, 7]
  const s = r.int(sLo, sHi)
  const k = r.int(kLo, kHi)
  return { einheit: 'Plättchen', bild: (bis, anzahl) => ({ art: 'plaettchen', s, k, bis, anzahl }), A: (x) => s + k * x, z: k, s }
}

/** Führung der Lehrperson (nur mittel und schwer): mittel «zeigen» → «zusammen» → allein, schwer: gleich «Jetzt du allein» */
export function fuehre(aufgaben: RegelAufgabe[], niveau: NiveauL1) {
  if (niveau === 'mittel') {
    aufgaben[0].fuehrung = 'zeigen'
    if (aufgaben[1]) aufgaben[1].fuehrung = 'zusammen'
  } else if (niveau === 'schwer') aufgaben[0].fuehrung = 'allein'
}
/** Ein kleines Beispiel mit anderen Zahlen (für «Ich zeige es dir»): Reihe b, b+e, b+2e */
function beispielReihe(r: ReturnType<typeof zufall>, nicht: number): { b: number; e: number } {
  const e = r.wahl([3, 4, 5, 6].filter((x) => x !== nicht))
  return { b: r.int(2, 8), e }
}

/** Stationen von Schritt 2 mit Einstieg: Beispielreihe mit anderen Zahlen als in der Aufgabe (verrät nichts) */
export function regelStation(nr: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8, kind: string, samen: number, niveau: NiveauL1): Regel {
  const reg: Regel = regelStationRoh(nr, kind, samen, niveau)
  if (niveau === 'leicht' || nr === 8) return reg
  const r = zufall(hash(`${kind}|einstieg-${nr}-${niveau}|${samen}`))
  /* Zuwächse der Aufgabe: Das Beispiel nimmt einen anderen */
  const belegt = new Set<number>()
  if (reg.bild.art === 'plaettchen') belegt.add(reg.bild.k)
  if (reg.bild.art === 'zahlen') for (const re of reg.bild.reihen) for (let i = 0; i + 1 < re.zahlen.length; i++) { const a = re.zahlen[i]; const b = re.zahlen[i + 1]; if (a !== null && b !== null) belegt.add(b - a) }
  const e = r.wahl([3, 4, 5, 6, 7].filter((x) => !belegt.has(x)))
  const b = r.int(2, 9)
  const reihe = [0, 1, 2, 3].map((i) => b + e * i)
  const E = 'Plättchen'
  const liste = (z: number[]) => z.join(', ')
  const dazu = `${reihe[1]} − ${reihe[0]} = ${e}`
  const satz1 = `Hier siehst du eine andere Reihe als Zahlen: ${liste(reihe)}. Jede Zahl sagt, wie viele ${E} eine Figur hat.`
  let einstieg: RegelEinstieg
  if (nr === 4) {
    const eY = r.wahl([3, 4, 5, 6, 7].filter((x) => x !== e && !belegt.has(x)))
    const eX = e
    const bX = r.int(2, 5)
    let bY = bX + r.int(3, 7)
    const rX = [0, 1, 2, 3].map((i) => bX + eX * i)
    /* Die Reihen sollen nicht bei derselben Zahl enden */
    if (bY + 3 * eY === rX[3]) bY += 1
    const rY = [0, 1, 2, 3].map((i) => bY + eY * i)
    einstieg = { art: 'vergleich', reihe: rX, e: eX, reihe2: rY, e2: eY, saetze: [
      `Hier siehst du zwei andere Reihen. Reihe X: ${liste(rX)}. Reihe Y: ${liste(rY)}.`,
      `Bei Reihe X kommen ${eX} dazu, bei Reihe Y kommen ${eY} dazu.`,
      `Die Reihe mit dem grösseren Zuwachs wächst schneller, auch wenn sie tiefer beginnt. Hier ist es Reihe ${eX > eY ? 'X' : 'Y'}.`,
    ] }
  } else if (nr === 5) {
    einstieg = { art: 'rueckwaerts', reihe, e, saetze: [
      `In dieser Reihe fehlt die erste Zahl: ?, ${reihe[1]}, ${reihe[2]}, ${reihe[3]}.`,
      `Von Zahl zu Zahl kommen ${e} dazu: ${reihe[2]} − ${reihe[1]} = ${e}.`,
      `Rückwärts nimmst du den Zuwachs weg: ${reihe[1]} − ${e} = ${reihe[0]}.`,
    ] }
  } else if (nr === 7) {
    einstieg = { art: 'weiter', reihe, e, saetze: [
      `Hier siehst du den Anfang einer anderen Reihe: ${liste(reihe.slice(0, 3))}.`,
      `Von Zahl zu Zahl kommen ${e} dazu: ${dazu}.`,
      `Die nächste Zahl ist ${reihe[2]} + ${e} = ${reihe[3]}.`,
    ] }
  } else if (nr === 6) {
    einstieg = { art: 'regel', reihe, e, saetze: [
      satz1,
      `Die erste Zahl ist ${reihe[0]}. Das ist der Anfang, nicht der Zuwachs.`,
      `Der Zuwachs ist der Abstand von Zahl zu Zahl: ${dazu}.`,
    ] }
  } else {
    einstieg = { art: 'regel', reihe, e, saetze: [
      satz1,
      `Von Zahl zu Zahl wird der Abstand gerechnet: ${dazu}.`,
      nr === 3 ? `In Worten: Die Reihe beginnt bei ${reihe[0]}. Es kommen immer ${e} dazu.` : `Das ist die Regel: Es kommen immer ${e} dazu.`,
    ] }
  }
  return { ...reg, einstieg }
}

/** Eine der Stationen von Schritt 2 (ohne Einstieg) */
function regelStationRoh(nr: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8, kind: string, samen: number, niveau: NiveauL1): Regel {
  const r = zufall(hash(`${kind}|regel-${nr}-${niveau}|${samen}`))
  const plaett = niveau !== 'leicht'
  const lobBasis = 'Merke dir: Von Figur zu Figur kommt immer gleich viel dazu.'
  if (nr >= 5) return regelTeil2(nr as 5 | 6 | 7 | 8, r, niveau)
  if (nr === 4) {
    /* Zwei Zahlenreihen: Die mit den grösseren Anfangszahlen wächst langsamer (typischer Denkfehler) */
    const [kLo, kHi, spanne] = niveau === 'leicht' ? [2, 5, 3] : niveau === 'mittel' ? [3, 7, 5] : [4, 9, 7]
    const kSchnell = r.int(kLo + 1, kHi + 1)
    const kLangsam = r.int(kLo, kSchnell - 1)
    /* Die schnellere Reihe beginnt tiefer: Die erste Zahl der langsameren ist grösser (lockt zum Denkfehler) */
    const ersteSchnell = r.int(kSchnell + 1, kSchnell + spanne)
    const ersteLangsam = r.int(ersteSchnell + 1, ersteSchnell + spanne)
    const startSchnell = ersteSchnell - kSchnell
    const startLangsam = ersteLangsam - kLangsam
    const aSchnell = r.int(0, 1) === 0
    const kA = aSchnell ? kSchnell : kLangsam
    const kB = aSchnell ? kLangsam : kSchnell
    const sA = aSchnell ? startSchnell : startLangsam
    const sB = aSchnell ? startLangsam : startSchnell
    const reihe = (s0: number, k: number) => [1, 2, 3, 4].map((x) => s0 + k * x)
    const zeile = (s0: number, k: number) => reihe(s0, k)
    const aufgaben: RegelAufgabe[] = [{
      teile: ['Die Reihe, die schneller wächst, ist ', '.'],
      luecken: [{ art: 'wahl', optionen: r.mischen(['Reihe A', 'Reihe B', 'beide gleich schnell', 'keine von beiden']), richtig: aSchnell ? 'Reihe A' : 'Reihe B' }],
      tipp: 'Schau nicht auf die Zahlen selbst, sondern auf den Abstand von Zahl zu Zahl.',
      hinweise: ['Wie gross ist der Abstand von Zahl zu Zahl in Reihe A? Und in Reihe B?'],
    }, {
      teile: ['Reihe A: Es kommen immer ', ' dazu. Reihe B: Es kommen immer ', ' dazu.'],
      luecken: [{ art: niveau === 'leicht' ? 'karte' : 'zahl', richtig: String(kA) }, { art: niveau === 'leicht' ? 'karte' : 'zahl', richtig: String(kB) }],
      ...(niveau === 'leicht' ? { karten: kartenZuwachs(r, kA, kB) } : {}),
      tipp: 'Rechne bei jeder Reihe: zweite Zahl − erste Zahl.',
      hinweise: ['Nimm in jeder Reihe die ersten zwei Zahlen.'],
    }]
    if (plaett) {
      aufgaben.push({
        teile: ['Das grössere Startstück hat ', '.'],
        luecken: [{ art: 'wahl', optionen: r.mischen(['Reihe A', 'Reihe B', 'beide gleich', 'keine von beiden']), richtig: sA > sB ? 'Reihe A' : 'Reihe B' }],
        tipp: 'Das Startstück steht vor der ersten Zahl. Gehe von der ersten Zahl einen Zuwachs zurück.',
        hinweise: ['Ziehe bei jeder Reihe den Zuwachs von der ersten Zahl ab.'],
      })
    }
    aufgaben.push({
      teile: ['Reihe A wächst ', ' als Reihe B.'],
      luecken: [{ art: 'wahl', optionen: r.mischen(['schneller', 'langsamer', 'gleich schnell', 'unregelmässig']), richtig: aSchnell ? 'schneller' : 'langsamer' }],
      tipp: 'Vergleiche, wie viel bei jeder Reihe von Zahl zu Zahl dazukommt.',
      hinweise: ['Wie gross ist der Zuwachs bei Reihe A? Und bei Reihe B?'],
    })
    if (niveau !== 'leicht') {
      fuehre(aufgaben, niveau)
      if (niveau === 'mittel') {
        const ex = beispielReihe(r, kSchnell)
        aufgaben[0].beispiel = `Beispiel: Reihe X: 2, ${2 + ex.e}, ${2 + 2 * ex.e}. Reihe Y: 20, 21, 22. Reihe X beginnt tiefer, wächst aber schneller: bei ihr kommen ${ex.e} dazu, bei Y nur 1.`
      } else {
        aufgaben.push({
          teile: [''],
          luecken: [],
          tipp: '',
          hinweise: ['Vergleiche, wie viel bei jeder Reihe von Zahl zu Zahl dazukommt.'],
          frei: {
            aufgabe: 'Welche Reihe wächst schneller? Erkläre mit eigenen Worten, warum.',
            muster: `Reihe ${aSchnell ? 'A' : 'B'} wächst schneller, weil bei ihr jedes Mal ${kSchnell} dazukommen und bei der anderen nur ${kLangsam}.`,
            vergleich: 'Sagt dein Satz dasselbe? Achte darauf, dass du den Zuwachs nennst und nicht die grösseren Zahlen.',
          },
        })
      }
    }
    return {
      bild: { art: 'zahlen', reihen: [{ name: 'Reihe A', zahlen: zeile(sA, kA) }, { name: 'Reihe B', zahlen: zeile(sB, kB) }] },
      bildText: 'Zwei Zahlenreihen, Reihe A und Reihe B',
      rede: `Hier siehst du zwei Reihen. Die Zahlen sind die ${plaett ? 'Plättchen' : 'Hölzchen'} von Figur 1, 2, 3 und 4.`,
      auftrag: 'Vergleiche, wie die Reihen wachsen.',
      aufgaben,
      lob: 'Merke dir: Nicht die grösseren Zahlen entscheiden, sondern der Zuwachs. Wer mehr dazubekommt, wächst schneller.',
    }
  }
  const d = reiteDaten(r, niveau)
  const E = d.einheit
  const A1 = d.A(1)
  const A2 = d.A(2)
  if (nr === 1) {
    /* Hölzchen: Das Kind beschreibt zwei Figuren irgendwo in der Reihe (Figur m und m + 1), Plättchen: Figur 1 und 2 */
    const m = plaett ? 1 : r.int(1, 3)
    const Am = d.A(m)
    const Am1 = d.A(m + 1)
    const aufgaben: RegelAufgabe[] = [{
      teile: [`Figur ${m} hat `, ` ${E}. Figur ${m + 1} hat `, ` ${E}.`],
      luecken: [{ art: 'zahl', richtig: String(Am) }, { art: 'zahl', richtig: String(Am1) }],
      tipp: `Zähle die ${E} jeder Figur einzeln.`,
      hinweise: ['Zähle zuerst nur Figur 1.', 'Zähle bei Figur 2 auch die alten, nicht nur die neuen.'],
    }, {
      teile: [`Von Figur ${m} zu Figur ${m + 1} kommen `, ` ${E} dazu.`],
      luecken: [{ art: 'wahl', optionen: vierZahlen(r, d.z, [Am, Am1, d.z + 1, d.z - 1]), richtig: String(d.z) }],
      tipp: 'Vergleiche die beiden Figuren: Was ist neu?',
      hinweise: [`Welche ${E} sind bei Figur ${m + 1} neu?`, 'Zähle nur die neuen.'],
    }]
    if (plaett) {
      aufgaben.push({
        teile: ['Das Startstück hat ', ' graue Plättchen.'],
        luecken: [{ art: 'wahl', optionen: vierZahlen(r, d.s, [d.z, A1, d.s + 1, d.s - 1]), richtig: String(d.s) }],
        tipp: 'Das Startstück ist grau und liegt in jeder Figur gleich.',
        hinweise: ['Welche Plättchen sind in jeder Figur grau?'],
      })
    }
    if (niveau !== 'leicht') {
      /* Mehr Eingabe: Zuwachs (und Startstück bei schwer) werden eingetippt */
      aufgaben[1].luecken = [{ art: 'zahl', richtig: String(d.z) }]
      if (niveau === 'schwer' && aufgaben[2]) aufgaben[2].luecken = [{ art: 'zahl', richtig: String(d.s) }]
      fuehre(aufgaben, niveau)
      if (niveau === 'mittel') { aufgaben[0].vorgabe = [0]; aufgaben[0].beispiel = `Ich zähle Figur ${m}: ${Am} ${E}. Jetzt zählst du Figur ${m + 1}.` }
    }
    /* Mehr Abwechslung: Antippen (nur Plättchen) und eine Theoriefrage */
    if (plaett) {
      const fig = m + 1
      aufgaben.splice(1, 0, {
        teile: [''],
        luecken: [],
        auftragText: `Tippe die Plättchen an, die von Figur ${m} zu Figur ${fig} neu dazukommen.`,
        antippen: { fig, richtig: Array.from({ length: d.z }, (_, j) => d.s + (fig - 1) * d.z + j), fertigText: `Die neuen Plättchen von Figur ${fig} hast du markiert.`, loesungText: `Die neuen Plättchen von Figur ${fig} stehen in der letzten Spalte.` },
        tipp: 'Vergleiche die beiden Figuren: Neu sind die Plättchen, die in der Figur davor noch nicht da waren.',
        hinweise: [`Welche Plättchen von Figur ${fig} liegen auch schon bei Figur ${m}?`, 'Die grauen Plättchen gehören zum Startstück. Sie sind nicht neu.'],
      })
      fuehre(aufgaben, niveau)
    }
    if (niveau === 'schwer' || niveau === 'leicht') {
      aufgaben.push({
        teile: ['Bei jeder neuen Figur gilt: ', '.'],
        luecken: [{ art: 'wahl', optionen: r.mischen([`Es kommen immer ${d.z} ${E} dazu`, `Es kommen immer ${d.z + 1} ${E} dazu`, `Die Zahl der ${E} verdoppelt sich`, `Es kommen so viele ${E} dazu wie die Figurnummer`]), richtig: `Es kommen immer ${d.z} ${E} dazu` }],
        tipp: 'Vergleiche mehrere Figuren nacheinander, nicht nur zwei.',
        hinweise: ['Wie viele kommen von Figur 1 zu Figur 2 dazu? Und von Figur 2 zu Figur 3?', 'Wenn es jedes Mal gleich viele sind, ist das die Regel.'],
      })
    }
    return { bild: d.bild(plaett ? 3 : m + 1, false), bildText: plaett ? 'Figur 1 bis Figur 3 aus Plättchen' : `Figur 1 bis Figur ${m + 1} aus Hölzchen`, rede: `Hier siehst du eine Reihe aus ${E}.`, auftrag: 'Beschreibe, wie die Reihe wächst.', aufgaben, lob: `${lobBasis}${plaett ? ' Das Startstück bleibt gleich.' : ''}` }
  }
  if (nr === 2) {
    const verlauf = [1, 2, 3, 4, 5, 6].map(d.A)
    let leer: number[] = []
    for (let v = 0; v < 50; v++) {
      leer = r.mischen([1, 2, 3, 4, 5]).slice(0, 3).sort((a, b) => a - b)
      if (verlauf.some((_, i) => i < 5 && !leer.includes(i) && !leer.includes(i + 1))) break
    }
    const aufgaben: RegelAufgabe[] = [{
      teile: ['Die fehlenden Zahlen sind ', ', ', ' und ', '.'],
      luecken: leer.map((i) => ({ art: 'zahl' as const, richtig: String(verlauf[i]) })),
      imBild: leer,
      auftragText: 'Tippe die fehlenden Zahlen direkt in die Kästchen.',
      tipp: 'Von Zahl zu Zahl kommt immer gleich viel dazu. Suche zuerst zwei Zahlen, die nebeneinander stehen.',
      hinweise: ['Wie gross ist der Abstand zwischen zwei Zahlen, die nebeneinander stehen?', 'Zähle den Abstand zur letzten bekannten Zahl dazu.'],
    }, {
      teile: ['Von Zahl zu Zahl kommen immer ', ' dazu.'],
      luecken: [1, 2, 3, 4, 5].map(() => ({ art: 'zahl' as const, richtig: String(d.z) })),
      bogen: true,
      auftragText: 'Schreibe auf jeden Bogen, wie viel von Zahl zu Zahl dazukommt.',
      tipp: 'Rechne: eine Zahl − die Zahl davor.',
      hinweise: ['Nimm zwei Zahlen nebeneinander.'],
    }]
    if (plaett) {
      aufgaben.push({
        teile: ['Vor Figur 1 steht die Zahl ', '. Das ist das Startstück.'],
        luecken: [{ art: 'wahl', optionen: vierZahlen(r, d.s, [d.z, A1, d.s + 1, d.s - 1]), richtig: String(d.s) }],
        tipp: 'Gehe von der ersten Zahl einen Schritt zurück.',
        hinweise: ['Ziehe den Zuwachs von der ersten Zahl ab.'],
      })
    }
    if (niveau !== 'leicht') {
      /* Eine weit entfernte Figur: Anzahl Sprünge mal Zuwachs */
      const m = niveau === 'mittel' ? r.int(8, 9) : r.int(11, 13)
      aufgaben.push({
        teile: [`Figur ${m} hat `, ` ${E}.`],
        luecken: [{ art: 'zahl', richtig: String(d.A(m)) }],
        tipp: `Von Figur 6 bis Figur ${m} sind es ${m - 6} Sprünge. Bei jedem Sprung kommen ${d.z} dazu.`,
        hinweise: [`Wie viele Sprünge sind es von Figur 6 bis Figur ${m}?`, 'Rechne Sprünge ⋅ Zuwachs. Zähle das Ergebnis zur Zahl bei Figur 6 dazu.', `Figur 6 hat ${d.A(6)} ${E}. Von dort sind es ${m - 6} Sprünge.`],
      })
      if (niveau === 'schwer' && aufgaben[2] && aufgaben[2].luecken[0].art === 'wahl') aufgaben[2].luecken = [{ art: 'zahl', richtig: aufgaben[2].luecken[0].richtig }]
      fuehre(aufgaben, niveau)
      if (niveau === 'mittel') {
        const ex = beispielReihe(r, d.z)
        aufgaben[0].beispiel = `Beispiel mit anderen Zahlen: ${ex.b}, ${ex.b + ex.e}, ${ex.b + 2 * ex.e}. Von ${ex.b} zu ${ex.b + ex.e} sind es ${ex.e}. Es kommen immer ${ex.e} dazu. Die nächste Zahl ist ${ex.b + 2 * ex.e} + ${ex.e} = ${ex.b + 3 * ex.e}.`
      }
    }
    aufgaben.push({
      teile: ['Den Zuwachs findest du so: ', '.'],
      luecken: [{ art: 'wahl', optionen: r.mischen(['zweite Zahl − erste Zahl', 'zweite Zahl + erste Zahl', 'erste Zahl − zweite Zahl', 'letzte Zahl − erste Zahl']), richtig: 'zweite Zahl − erste Zahl' }],
      tipp: 'Der Zuwachs ist der Abstand von einer Zahl zur nächsten. Der Abstand ist nie negativ.',
      hinweise: ['Wie rechnest du einen Abstand aus?', 'Du nimmst zwei Zahlen, die nebeneinander stehen.'],
    })
    return { bild: { art: 'zahlen', reihen: [{ name: '', zahlen: verlauf.map((v, i) => (leer.includes(i) ? null : v)) }] }, bildText: 'Eine Zahlenreihe mit drei fehlenden Zahlen', rede: `Die Zahlen sind die ${E} von Figur 1, 2, 3 und so weiter. Drei Zahlen fehlen.`, auftrag: 'Finde die Regel und ergänze die Reihe.', aufgaben, lob: 'Merke dir: Der Abstand von Zahl zu Zahl ist der Zuwachs. Mit ihm findest du jede fehlende Zahl.' }
  }
  /* nr === 3: Die Regel in Worten */
  const einheitWort = (n: number) => (n === 1 ? 'ein ' : `${wort(n)} `) + (E === 'Hölzchen' ? 'Hölzchen' : 'Plättchen')
  const zahlenWoerter = (n: number, extra: number[]) => {
    const l = [n]
    for (const f of [...r.mischen([...extra, n + 1, n - 1]), ...r.mischen([n + 2, n + 3])]) if (l.length < 4 && f >= 1 && !l.includes(f)) l.push(f)
    return r.mischen(l)
  }
  /* Leicht: Wortkarten in den Satz ziehen. Mittel und schwer: Auswahlfeld */
  const mitKarten = niveau === 'leicht'
  const art = mitKarten ? ('karte' as const) : ('wahl' as const)
  const woerterZ = zahlenWoerter(d.z, [A1]).map(einheitWort)
  const aufgaben: RegelAufgabe[] = [{
    teile: ['Bei jeder neuen Figur kommen immer ', ' dazu.'],
    luecken: [{ art, optionen: woerterZ, richtig: einheitWort(d.z) }],
    ...(mitKarten ? { karten: woerterZ } : {}),
    tipp: `Zähle bei Figur 2, wie viele ${E} neu sind.`,
    hinweise: ['Vergleiche Figur 1 mit Figur 2.'],
  }]
  if (plaett) {
    const startWoerter = zahlenWoerter(d.s, [d.z, A1]).map((n) => (n === 1 ? 'einem grauen Plättchen' : `${wort(n)} grauen Plättchen`))
    aufgaben.push({
      teile: ['Das Startstück besteht aus ', '.'],
      luecken: [{ art, optionen: startWoerter, richtig: d.s === 1 ? 'einem grauen Plättchen' : `${wort(d.s)} grauen Plättchen` }],
      ...(mitKarten ? { karten: startWoerter } : {}),
      tipp: 'Das Startstück ist grau. Es liegt in jeder Figur gleich.',
      hinweise: ['Zähle die grauen Plättchen bei Figur 1.'],
    })
  }
  /* Satz aus Karten (leicht, mittel) oder aus eingetippten Zahlen (schwer) */
  if (niveau === 'leicht') {
    const p = r.int(1, 4)
    const karten = r.mischen(Array.from(new Set([d.A(p), d.A(p + 1), d.A(p) + 1, d.A(p + 1) + 2, d.A(p + 2)].map(String))))
    aufgaben.push({
      teile: [`Figur ${p} hat `, ` ${E}. Figur ${p + 1} hat `, ` ${E}.`],
      luecken: [{ art: 'karte', richtig: String(d.A(p)) }, { art: 'karte', richtig: String(d.A(p + 1)) }],
      karten,
      tipp: `Zähle die ${E} von Figur ${p} und von Figur ${p + 1}.`,
      hinweise: [`Wie viele hat Figur ${p}?`, `Wie viele hat Figur ${p + 1}?`],
    })
  } else {
    const eingabe = niveau === 'schwer'
    const gleich = A1 === d.z
    const zweite = gleich ? A2 : d.z
    const karten = r.mischen(Array.from(new Set([A1, zweite, d.z + 1, A1 + 1, zweite + 2].map(String))).slice(0, 5))
    aufgaben.push({
      teile: gleich
        ? ['Figur 1 hat ', ` ${E}. Figur 2 hat `, ` ${E}.`]
        : ['Figur 1 hat ', ` ${E}. Bei jeder neuen Figur kommen `, ' dazu.'],
      luecken: [{ art: eingabe ? 'zahl' : 'karte', richtig: String(A1) }, { art: eingabe ? 'zahl' : 'karte', richtig: String(zweite) }],
      ...(eingabe ? {} : { karten }),
      tipp: gleich ? `Zähle die ${E} der ersten und der zweiten Figur.` : `Zähle die ${E} der ersten Figur. Vergleiche dann zwei Figuren: Was kommt dazu?`,
      hinweise: gleich ? ['Wie viele hat Figur 1?', 'Wie viele hat Figur 2?'] : ['Wie viele hat Figur 1?', 'Wie viele sind bei Figur 2 neu?'],
    })
  }
  /* Zum Schluss: welche ganze Beschreibung passt? */
  const richtigSatz = plaett
    ? `Das Startstück hat ${d.s} Plättchen. Bei jeder neuen Figur kommen ${d.z} dazu.`
    : `Die Reihe beginnt mit ${A1} Hölzchen. Bei jeder neuen Figur kommen ${d.z} dazu.`
  const roh = plaett
    ? [richtigSatz, `Das Startstück hat ${d.z} Plättchen. Bei jeder neuen Figur kommen ${d.s} dazu.`, `Das Startstück hat ${A1} Plättchen. Bei jeder neuen Figur kommen ${d.z} dazu.`, 'Das Startstück wächst. Bei jeder neuen Figur kommt ein Plättchen mehr dazu als vorher.']
    : [richtigSatz, `Die Reihe beginnt mit ${d.z} Hölzchen. Bei jeder neuen Figur kommen ${A1} dazu.`, `Die Reihe beginnt mit ${A1} Hölzchen. Bei jeder neuen Figur kommen ${A2} dazu.`, 'Die Reihe beginnt mit einem Hölzchen. Bei jeder neuen Figur kommt eines mehr dazu als vorher.']
  const optionenSatz = roh.filter((x, i) => roh.indexOf(x) === i && (i === 0 || x !== richtigSatz))
  if (optionenSatz.length < 4) optionenSatz.push('Die Reihe wird bei jeder Figur doppelt so gross.')
  aufgaben.push({
    teile: ['Die ganze Regel: ', ''],
    luecken: [{ art: 'wahl', optionen: r.mischen(optionenSatz.slice(0, 4)), richtig: richtigSatz }],
    tipp: `Prüfe die Zahlen an der Reihe: Wie viele ${E} hat Figur 1, und wie viele kommen jedes Mal dazu?`,
    hinweise: ['Vergleiche jede Zahl im Satz mit der Reihe oben.'],
  })
  if (niveau !== 'leicht') {
    fuehre(aufgaben, niveau)
    if (niveau === 'mittel') {
      const ex = beispielReihe(r, d.z)
      aufgaben[0].beispiel = `Beispiel mit anderen Zahlen: ${ex.b}, ${ex.b + ex.e}, ${ex.b + 2 * ex.e}. Es kommen immer ${wort(ex.e)} ${E} dazu, denn ${ex.b + ex.e} − ${ex.b} = ${ex.e}.`
    } else {
      /* Schwer: die Zahlen werden getippt, und die ganze Regel schreibt das Kind selbst */
      aufgaben[0].teile = ['Bei jeder neuen Figur kommen immer ', ` ${E} dazu.`]
      aufgaben[0].luecken = [{ art: 'zahl', richtig: String(d.z) }]
      if (plaett) {
        aufgaben[1].teile = ['Das Startstück besteht aus ', ' grauen Plättchen.']
        aufgaben[1].luecken = [{ art: 'zahl', richtig: String(d.s) }]
      }
      const letzte = aufgaben[aufgaben.length - 1]
      letzte.teile = ['']
      letzte.luecken = []
      letzte.frei = {
        aufgabe: 'Schreibe die ganze Regel mit eigenen Worten.',
        muster: richtigSatz,
        vergleich: 'Sagt dein Satz dasselbe? Achte auf das Startstück und auf das, was dazukommt.',
      }
    }
  }
  const bis = r.int(3, 4)
  return { bild: d.bild(bis, true), bildText: `Figur 1 bis Figur ${bis} aus ${E}`, rede: `Hier siehst du eine Reihe aus ${E}.`, auftrag: 'Beschreibe die Regel mit Worten.', aufgaben, lob: `${lobBasis} ${plaett ? 'Das Startstück bleibt gleich.' : ''}`.trim() }
}

/** Schritt 2, Teil 2: Stationen c5 bis c8 (Rückwärts rechnen, Wer hat recht?, Mit der Regel weiterrechnen, Das hast du gelernt) */
function regelTeil2(nr: 5 | 6 | 7 | 8, r: ReturnType<typeof zufall>, niveau: NiveauL1): Regel {
  const plaett = niveau !== 'leicht'
  const d = reiteDaten(r, niveau)
  const E = d.einheit
  const A1 = d.A(1)
  const A2 = d.A(2)
  const verlauf = [1, 2, 3, 4, 5, 6].map(d.A)
  const exBsp = () => beispielReihe(r, d.z)

  if (nr === 5) {
    /* Rückwärts: eine Zahl am Anfang fehlt, danach ein Schritt vor die erste Figur und eine Zahl zu einer Figurnummer finden */
    const leer = niveau === 'leicht' ? [0] : niveau === 'mittel' ? [0, 3] : [0, 3, 4]
    const aufgaben: RegelAufgabe[] = [{
      teile: leer.length === 1 ? ['Die erste Zahl ist ', '.'] : leer.length === 2 ? ['Die fehlenden Zahlen sind ', ' und ', '.'] : ['Die fehlenden Zahlen sind ', ', ', ' und ', '.'],
      luecken: leer.map((i) => ({ art: 'zahl' as const, richtig: String(verlauf[i]) })),
      imBild: leer,
      auftragText: 'Tippe die fehlenden Zahlen direkt in die Kästchen. Beginne mit der ersten Zahl.',
      tipp: 'Wie viel kommt von Zahl zu Zahl dazu? Gehe dann von der zweiten Zahl rückwärts.',
      hinweise: ['Suche zwei Zahlen, die nebeneinander stehen. Wie gross ist ihr Abstand?', 'Rückwärts ziehst du den Zuwachs ab, statt ihn dazuzuzählen.'],
    }]
    if (plaett) {
      aufgaben.push({
        teile: ['Vor Figur 1 steht die Zahl ', '. Das ist das Startstück.'],
        luecken: [{ art: niveau === 'schwer' ? 'zahl' : 'wahl', ...(niveau === 'schwer' ? {} : { optionen: vierZahlen(r, d.s, [d.z, A1, d.s + 1, d.s - 1]) }), richtig: String(d.s) }],
        tipp: 'Gehe von Figur 1 noch einen Schritt zurück.',
        hinweise: ['Ziehe den Zuwachs von der Zahl bei Figur 1 ab.'],
      })
    } else {
      const p = r.int(3, 6)
      /* Die beiden Figuren stehen mal in der einen, mal in der anderen Reihenfolge */
      const umgekehrt = r.int(0, 1) === 1
      aufgaben.push({
        teile: umgekehrt ? [`Figur ${p - 1} hat `, ` ${E}. Figur ${p} hat `, ` ${E}.`] : [`Figur ${p} hat `, ` ${E}. Figur ${p - 1} hat `, ` ${E}.`],
        luecken: umgekehrt ? [{ art: 'zahl', richtig: String(d.A(p - 1)) }, { art: 'zahl', richtig: String(d.A(p)) }] : [{ art: 'zahl', richtig: String(d.A(p)) }, { art: 'zahl', richtig: String(d.A(p - 1)) }],
        tipp: 'Von Zahl zu Zahl kommt immer gleich viel dazu. Lies die Zahlen aus der Reihe ab.',
        hinweise: [`Schaue in die Reihe: Welche Zahl steht bei Figur ${p}?`],
      })
    }
    if (niveau !== 'leicht') {
      const m = niveau === 'mittel' ? r.int(8, 9) : r.int(11, 13)
      aufgaben.push({
        teile: [`${d.A(m)} ${E} hat Figur `, '.'],
        luecken: [{ art: 'zahl', richtig: String(m) }],
        tipp: `Von Figur 6 (${d.A(6)} ${E}) kommen ${d.z} dazu, bei jeder neuen Figur wieder. Wie oft?`,
        hinweise: ['Wie weit ist die Zahl von Figur 6 entfernt?', `Teile den Abstand durch den Zuwachs. Das sind die Sprünge ab Figur 6.`, `Der Abstand zu Figur 6 ist ${d.A(m) - d.A(6)}.`],
      })
      if (niveau === 'schwer') {
        aufgaben.push({
          teile: [`Tim will die erste Zahl finden. Er rechnet ${verlauf[1]} + ${d.z} = ${verlauf[1] + d.z}. Der Fehler: `, '.'],
          luecken: [{ art: 'wahl', optionen: r.mischen(['er zählt den Zuwachs dazu, statt ihn abzuziehen', 'er nimmt den falschen Zuwachs', 'er rechnet richtig', 'er hätte mit der letzten Zahl rechnen müssen']), richtig: 'er zählt den Zuwachs dazu, statt ihn abzuziehen' }],
          tipp: 'Die erste Zahl steht vor der zweiten. Gehst du vorwärts oder rückwärts?',
          hinweise: ['In welche Richtung geht es von der zweiten Zahl zur ersten?', 'Rückwärts ziehst du den Zuwachs ab.'],
        })
      }
      fuehre(aufgaben, niveau)
      if (niveau === 'mittel') {
        const ex = exBsp()
        aufgaben[0].beispiel = `Beispiel mit anderen Zahlen: ?, ${ex.b + ex.e}, ${ex.b + 2 * ex.e}. Zwischen den Zahlen liegen ${ex.e}. Die erste Zahl ist ${ex.b + ex.e} − ${ex.e} = ${ex.b}.`
      }
    }
    return {
      bild: { art: 'zahlen', reihen: [{ name: '', zahlen: verlauf.map((v, i) => (leer.includes(i) ? null : v)) }] },
      bildText: `Eine Zahlenreihe, bei der ${leer.length === 1 ? 'die erste Zahl' : 'einige Zahlen'} fehlen`,
      rede: `Die Zahlen sind die ${E} von Figur 1, 2, 3 und so weiter. ${leer.length === 1 ? 'Die erste Zahl fehlt.' : 'Einige Zahlen fehlen.'}`,
      auftrag: 'Rechne rückwärts.',
      aufgaben,
      lob: 'Merke dir: Rückwärts ziehst du den Zuwachs ab. Vorwärts zählst du ihn dazu.',
    }
  }

  if (nr === 6) {
    /* Eine Aussage prüfen: Was stimmt nicht, welcher Fehler steckt dahinter? */
    const falschArt = A1 !== d.z ? 'erste' : 'zweite'
    const behauptet = falschArt === 'erste' ? A1 : A2
    const fehlerText: Record<string, string> = {
      erste: 'Sie hat die erste Zahl als Zuwachs genommen.',
      zweite: 'Sie hat die zweite Zahl als Zuwachs genommen.',
      summe: 'Sie hat die ersten zwei Zahlen zusammengezählt.',
      letzte: 'Sie hat die letzte Zahl als Zuwachs genommen.',
    }
    const aufgaben: RegelAufgabe[] = [{
      teile: ['Das stimmt nicht. In Wirklichkeit kommen immer ', ` ${E} dazu.`],
      luecken: [{ art: niveau === 'leicht' ? 'wahl' : 'zahl', ...(niveau === 'leicht' ? { optionen: vierZahlen(r, d.z, [behauptet, A1 + A2, d.z + 1, d.z - 1]) } : {}), richtig: String(d.z) }],
      tipp: 'Rechne: eine Zahl − die Zahl davor.',
      hinweise: ['Nimm zwei Zahlen, die nebeneinander stehen. Wie gross ist der Abstand?'],
    }, {
      teile: ['Mia hat den Zuwachs falsch bestimmt. Was hat sie gemacht? ', ''],
      luecken: [{ art: 'wahl', optionen: r.mischen(Object.values(fehlerText)), richtig: fehlerText[falschArt] }],
      tipp: `Mia nennt ${behauptet}. Welche Zahl in der Reihe ist das?`,
      hinweise: ['Suche Mias Zahl in der Reihe.'],
    }]
    {
      const pruef = 'Sie vergleicht zwei Zahlen, die nebeneinander stehen.'
      aufgaben.push({
        teile: ['Wie kann Mia ihre Regel prüfen? ', ''],
        luecken: [{ art: 'wahl', optionen: r.mischen([pruef, 'Sie schaut nur auf die erste Zahl.', 'Sie zählt alle Zahlen zusammen.', 'Sie schaut nur auf die letzte Zahl.']), richtig: pruef }],
        tipp: 'Der Zuwachs ist der Abstand zwischen Nachbarzahlen.',
        hinweise: ['Woran erkennst du, wie viel von Zahl zu Zahl dazukommt?'],
      })
    }
    if (plaett) {
      aufgaben.push({
        teile: [`Mia sagt auch: «Das Startstück hat ${A1} Plättchen.» Richtig sind `, ' graue Plättchen.'],
        luecken: [{ art: 'zahl', richtig: String(d.s) }],
        tipp: 'Das Startstück liegt in jeder Figur gleich. Gehe von Figur 1 einen Schritt zurück.',
        hinweise: ['Wie viele graue Plättchen hat Figur 1?'],
      })
      fuehre(aufgaben, niveau)
      if (niveau === 'mittel') {
        const ex = exBsp()
        aufgaben[0].beispiel = `Beispiel: ${ex.b}, ${ex.b + ex.e}, ${ex.b + 2 * ex.e}. Jemand sagt: «Es kommen ${ex.b} dazu.» Das ist die erste Zahl. Richtig ist ${ex.b + ex.e} − ${ex.b} = ${ex.e}.`
      } else {
        aufgaben.push({
          teile: [''],
          luecken: [],
          tipp: '',
          hinweise: ['Wie findest du heraus, wie viel von Zahl zu Zahl dazukommt?'],
          frei: {
            aufgabe: 'Erkläre Mia mit eigenen Worten, wie sie den Zuwachs findet.',
            muster: `Man nimmt zwei Zahlen, die nebeneinander stehen, und rechnet grössere Zahl − kleinere Zahl. Hier ${A2} − ${A1} = ${d.z}.`,
            vergleich: 'Sagt dein Satz dasselbe? Achte darauf, dass du zwei Zahlen vergleichst, die nebeneinander stehen.',
          },
        })
      }
    } else {
      const pz = r.int(2, 5)
      aufgaben.push({
        teile: [`Von Figur ${pz} zu Figur ${pz + 1} kommen `, ` ${E} dazu.`],
        luecken: [{ art: 'wahl', optionen: vierZahlen(r, d.z, [behauptet, A1 + A2, d.z + 1, d.z - 1]), richtig: String(d.z) }],
        tipp: 'Der Zuwachs ist bei jeder neuen Figur gleich.',
        hinweise: ['Welche Zahl hast du vorhin als Zuwachs gefunden?'],
      })
    }
    return {
      bild: { art: 'zahlen', reihen: [{ name: '', zahlen: verlauf.slice(0, 5) }] },
      bildText: 'Eine Zahlenreihe mit fünf Zahlen',
      rede: `Hier siehst du die Zahlen von Figur 1 bis 5. Mia sagt: «Es kommen immer ${behauptet} ${E} dazu.»`,
      auftrag: 'Prüfe, ob Mia recht hat.',
      aufgaben,
      lob: 'Merke dir: Der Zuwachs ist der Abstand zweier Zahlen, die nebeneinander stehen. Er ist nicht die erste Zahl.',
    }
  }

  if (nr === 7) {
    /* Eine Regel in Zahlen anwenden: Anfang und Zuwachs sind gegeben */
    const [bLo, bHi, eLo, eHi] = niveau === 'leicht' ? [2, 9, 2, 5] : niveau === 'mittel' ? [3, 12, 3, 6] : [4, 15, 4, 8]
    const b = r.int(bLo, bHi)
    const e = r.int(eLo, eHi)
    const Z = (i: number) => b + e * (i - 1)
    const aufgaben: RegelAufgabe[] = [{
      teile: ['Die nächsten Zahlen sind ', ', ', ', ', ' und ', '.'],
      luecken: [2, 3, 4, 5].map((i) => ({ art: 'zahl' as const, richtig: String(Z(i)) })),
      imBild: [1, 2, 3, 4],
      auftragText: 'Tippe die nächsten Zahlen direkt in die Kästchen.',
      tipp: `Zähle bei jeder Zahl ${e} dazu.`,
      hinweise: ['Beginne bei der ersten Zahl. Was kommt dazu?', 'Die nächste Zahl ist immer die Zahl davor + Zuwachs.'],
    }]
    {
      const reihe = (x: number, y: number) => [0, 1, 2, 3].map((i) => x + y * i).join(', ')
      const richtigR = reihe(b, e)
      const falsch = Array.from(new Set([reihe(e, b), reihe(b, e + 1), reihe(b + 1, e), reihe(b, Math.max(1, e - 1))])).filter((t) => t !== richtigR).slice(0, 3)
      aufgaben.push({
        teile: [`Welche Reihe beginnt mit ${b} und hat immer ${e} dazu? `, ''],
        luecken: [{ art: 'wahl', optionen: r.mischen([richtigR, ...falsch]), richtig: richtigR }],
        tipp: 'Die erste Zahl ist der Anfang. Dann kommt immer gleich viel dazu.',
        hinweise: ['Welche Zahl steht am Anfang?', 'Wie gross ist der Abstand zwischen den Zahlen?'],
      })
    }
    if (niveau === 'leicht') {
      aufgaben.push({
        teile: ['Die 6. Zahl ist ', '.'],
        luecken: [{ art: 'wahl', optionen: vierZahlen(r, Z(6), [Z(5), Z(7), Z(6) + e, b + 6 * e]), richtig: String(Z(6)) }],
        tipp: 'Mache einen Schritt mehr als bei der 5. Zahl.',
        hinweise: ['Die 5. Zahl hast du schon.'],
      })
    } else {
      const m = niveau === 'mittel' ? 8 : r.int(11, 12)
      aufgaben.push({
        teile: [`Die ${m}. Zahl ist `, '.'],
        luecken: [{ art: 'zahl', richtig: String(Z(m)) }],
        tipp: `Von der 5. Zahl bis zur ${m}. Zahl sind es ${m - 5} Sprünge. Bei jedem Sprung kommen ${e} dazu.`,
        hinweise: [`Wie viele Sprünge sind es von der 5. Zahl bis zur ${m}. Zahl?`, 'Rechne Sprünge ⋅ Zuwachs und zähle das Ergebnis zur 5. Zahl dazu.', `Die 5. Zahl ist ${Z(5)}. Es sind ${m - 5} Sprünge.`],
      })
      fuehre(aufgaben, niveau)
      if (niveau === 'mittel') {
        const ex = exBsp()
        aufgaben[0].beispiel = `Beispiel mit anderen Zahlen: Anfang ${ex.b}, immer ${ex.e} dazu: ${ex.b}, ${ex.b + ex.e}, ${ex.b + 2 * ex.e}. Die nächste Zahl ist ${ex.b + 2 * ex.e} + ${ex.e} = ${ex.b + 3 * ex.e}.`
      } else {
        aufgaben.push({
          teile: [''],
          luecken: [],
          tipp: '',
          hinweise: ['Was brauchst du, damit jemand die Reihe weiterschreiben kann?'],
          frei: {
            aufgabe: 'Erfinde eine eigene Reihe. Schreibe auf, womit sie beginnt und wie viel jedes Mal dazukommt.',
            muster: 'Meine Reihe beginnt mit 4. Bei jeder neuen Zahl kommen 3 dazu: 4, 7, 10, 13.',
            vergleich: 'Sagt dein Satz dasselbe? Achte darauf, dass du die erste Zahl und das, was dazukommt, nennst.',
          },
        })
      }
    }
    return {
      bild: { art: 'zahlen', reihen: [{ name: '', zahlen: [b, null, null, null, null] }] },
      bildText: `Eine Zahlenreihe, die mit ${b} beginnt`,
      rede: `Hier siehst du den Anfang einer Zahlenreihe. Sie beginnt mit ${b}. Bei jeder neuen Zahl kommen ${e} dazu.`,
      auftrag: 'Schreibe die Reihe mit der Regel weiter.',
      aufgaben,
      lob: 'Merke dir: Mit dem Anfang und dem Zuwachs kennst du die ganze Reihe.',
    }
  }

  /* nr === 8: Das hast du gelernt */
  const bisN = niveau === 'leicht' ? r.int(3, 4) : 4
  const aufgaben: RegelAufgabe[] = [{
    teile: ['Bei jeder neuen Figur kommen immer ', ` ${E} dazu.`],
    luecken: [{ art: niveau === 'leicht' ? 'wahl' : 'zahl', ...(niveau === 'leicht' ? { optionen: vierZahlen(r, d.z, [A1, A2, d.z + 1, d.z - 1]) } : {}), richtig: String(d.z) }],
    tipp: 'Vergleiche zwei Figuren, die nebeneinander stehen. Was ist neu?',
    hinweise: ['Wie viele sind bei Figur 2 neu?'],
  }]
  if (plaett) {
    aufgaben.push({
      teile: ['Das Startstück hat ', ' graue Plättchen.'],
      luecken: [{ art: niveau === 'schwer' ? 'zahl' : 'wahl', ...(niveau === 'schwer' ? {} : { optionen: vierZahlen(r, d.s, [d.z, A1, d.s + 1, d.s - 1]) }), richtig: String(d.s) }],
      tipp: 'Das Startstück ist grau. Es liegt in jeder Figur gleich.',
      hinweise: ['Wie viele graue Plättchen hat Figur 1?'],
    })
  }
  const m = niveau === 'leicht' ? r.int(5, 7) : niveau === 'mittel' ? r.int(8, 9) : r.int(11, 13)
  aufgaben.push({
    teile: [`Figur ${m} hat `, ` ${E}.`],
    luecken: [{ art: 'zahl', richtig: String(d.A(m)) }],
    tipp: `Von Figur ${bisN} bis Figur ${m} ${m - bisN === 1 ? 'ist es 1 Sprung' : `sind es ${m - bisN} Sprünge`}. Bei jedem Sprung kommen ${d.z} dazu.`,
    hinweise: [`Wie viele Sprünge sind es von Figur ${bisN} bis Figur ${m}?`, `Rechne Sprünge ⋅ Zuwachs. Zähle das Ergebnis zur Zahl bei Figur ${bisN} dazu.`, `Figur ${bisN} hat ${d.A(bisN)} ${E}.`],
  })
  if (niveau !== 'leicht') {
    const m2 = niveau === 'mittel' ? r.int(7, 8) : r.int(9, 10)
    aufgaben.push({
      teile: [`${d.A(m2)} ${E} hat Figur `, '.'],
      luecken: [{ art: 'zahl', richtig: String(m2) }],
      tipp: `Von Figur ${bisN} (${d.A(bisN)} ${E}) kommen bei jeder neuen Figur ${d.z} dazu. Wie oft?`,
      hinweise: ['Wie weit ist die Zahl von der Zahl bei Figur 4 entfernt?', 'Teile den Abstand durch den Zuwachs.'],
    })
  }
  const saetze = {
    richtig: 'Der Zuwachs ist der Abstand zwischen zwei Zahlen, die nebeneinander stehen.',
    falsch: ['Der Zuwachs ist immer die erste Zahl der Reihe.', 'Der Zuwachs wird bei jeder Figur grösser.', 'Wer die grösseren Zahlen hat, wächst immer schneller.'],
  }
  aufgaben.push({
    teile: ['Welcher Satz stimmt? ', ''],
    luecken: [{ art: 'wahl', optionen: r.mischen([saetze.richtig, ...saetze.falsch]), richtig: saetze.richtig }],
    tipp: 'Prüfe jeden Satz an einer Reihe, die du kennst.',
    hinweise: ['Denke an Mia: Welche Zahl hat sie als Zuwachs genommen?'],
  })
  if (niveau !== 'leicht') {
    fuehre(aufgaben, niveau)
    if (niveau === 'mittel') {
      const ex = exBsp()
      aufgaben[0].beispiel = `Beispiel: ${ex.b}, ${ex.b + ex.e}, ${ex.b + 2 * ex.e}. Von Figur 1 zu Figur 2 kommen ${ex.e} dazu, denn ${ex.b + ex.e} − ${ex.b} = ${ex.e}.`
    } else {
      aufgaben.push({
        teile: [''],
        luecken: [],
        tipp: '',
        hinweise: ['Was gehört zu jeder Regel einer Reihe?'],
        frei: {
          aufgabe: 'Erkläre mit eigenen Worten, woran du die Regel einer Reihe erkennst.',
          muster: plaett
            ? `Das Startstück bleibt gleich und bei jeder neuen Figur kommen immer gleich viele dazu. Hier ${d.s} und ${d.z}.`
            : `Bei jeder neuen Figur kommen immer gleich viele dazu. Hier ${d.z}.`,
          vergleich: 'Sagt dein Satz dasselbe? Achte darauf, dass du das nennst, was gleich bleibt, und das, was dazukommt.',
        },
      })
    }
  }
  return {
    bild: d.bild(bisN, true),
    bildText: `Figur 1 bis Figur ${bisN} aus ${E}`,
    rede: `Hier siehst du noch einmal eine Reihe aus ${E}.`,
    auftrag: 'Zeige, was du über Regeln gelernt hast.',
    aufgaben,
    lob: 'Gut gemacht. Du kannst die Regel einer Reihe finden, prüfen und anwenden.',
  }
}

/* ===================== Schritt 3: Die Regel als Term schreiben (Stationen d1 bis d6) ===================== */
/** Reihe für den Term: leicht Hölzchen mit Startstück 1 oder 2 (Quadrate, Dreiecke, Zickzack), sonst Plättchen */
function termDaten(r: ReturnType<typeof zufall>, niveau: NiveauL1): ReiheDaten & { s0: number } {
  if (niveau === 'leicht') {
    const form = r.wahl<HoelzchenForm>(['quadrate', 'dreiecke', 'zickzack'])
    const z = hoelzchenZuwachs(form)
    return { einheit: 'Hölzchen', bild: (bis, anzahl) => ({ art: 'hoelzchen', form, bis, anzahl }), A: (x) => hoelzchenAnzahl(form, x), z, s: 0, s0: hoelzchenAnzahl(form, 1) - z }
  }
  const d = reiteDaten(r, niveau)
  return { ...d, s0: d.s }
}
const termText = (z: number, s0: number) => `${z}n+${s0}`

/** Einstieg mit Beispielreihe für Schritt 3 und 4 (mittel, schwer): andere Zahlen als in der Aufgabe, Term mit Startstück sB und Zuwachs e */
function termEinstieg(reg: Regel, ort: string, nr: number, kind: string, samen: number, niveau: NiveauL1): Regel {
  if (niveau === 'leicht') return reg
  const r = zufall(hash(`${kind}|einstieg-${ort}${nr}-${niveau}|${samen}`))
  const belegtE = new Set<number>()
  const belegtS = new Set<number>()
  if (reg.bild.art === 'plaettchen') { belegtE.add(reg.bild.k); belegtS.add(reg.bild.s) }
  if (reg.bild.art === 'zahlen') for (const re of reg.bild.reihen) for (let i = 0; i + 1 < re.zahlen.length; i++) { const a = re.zahlen[i]; const b = re.zahlen[i + 1]; if (a !== null && b !== null) belegtE.add(b - a) }
  const e = r.wahl([3, 4, 5, 6, 7].filter((x) => !belegtE.has(x)))
  const sB = r.wahl([1, 2, 3, 4].filter((x) => !belegtS.has(x)))
  const A = (n: number) => sB + e * n
  const reihe = [1, 2, 3, 4].map(A)
  const T = `${e}n+${sB}`
  const S0 = 'Hier siehst du eine andere Reihe aus Plättchen.'
  const id = `${ort}${nr}`
  const f4 = [1, 2, 3, 4]
  const ein = (saetze: string[], teile: DemoTeil[], schritte: DemoSchritt[], figuren = f4) => ({ saetze, demo: { s: sB, k: e, figuren, teile, schritte } })
  const fall: Record<string, ReturnType<typeof ein>> = {
    d1: ein([S0, `Figur 3 hat ein Startstück mit ${sB} Plättchen.`, `Dazu kommen 3 Gruppen mit je ${e} Plättchen.`, `Die Rechnung für Figur 3: ${sB} + 3 ⋅ ${e} = ${A(3)}.`],
      [{ z: 0, t: `${sB}` }, { z: 0, t: ` + 3 ⋅ ${e}` }, { z: 0, t: ` = ${A(3)}` }],
      [{ teile: 0 }, { teile: 1, fig: 3, leuchte: 'start' }, { teile: 2, fig: 3, leuchte: 'gruppen' }, { teile: 3, fig: 3, leuchte: 'alle' }]),
    d2: ein([S0, `Figur 2 rechnest du so: ${sB} + 2 ⋅ ${e} = ${A(2)}.`, 'Bei Figur 4 ändert sich nur die Figurnummer.', `Figur 4: ${sB} + 4 ⋅ ${e} = ${A(4)}.`],
      [{ z: 0, t: `${sB} + 2 ⋅ ${e} = ${A(2)}` }, { z: 1, t: `${sB} + 4 ⋅ ${e}` }, { z: 1, t: ` = ${A(4)}` }],
      [{ teile: 0 }, { teile: 1, fig: 2, leuchte: 'alle' }, { teile: 2, fig: 4, leuchte: 'gruppen' }, { teile: 3, fig: 4, leuchte: 'alle' }]),
    d3: ein([S0, 'Für Figur 2, 3 und 4 sehen die Rechnungen ähnlich aus.', 'Für die Figurnummer schreibt man den Buchstaben n. Dann gilt die Rechnung für jede Figur.', `Der Term heisst ${T}. Das n steht für die Figurnummer.`],
      [{ z: 0, t: `${sB} + 2 ⋅ ${e}` }, { z: 1, t: `${sB} + 3 ⋅ ${e}` }, { z: 2, t: `${sB} + 4 ⋅ ${e}` }, { z: 3, t: `${sB} + ${e}n` }, { z: 4, t: `Term: ${T}` }],
      [{ teile: 0 }, { teile: 3 }, { teile: 4 }, { teile: 5 }]),
    d4: ein([S0, `Zu dieser Reihe gehört der Term ${T}.`, `Für n = 2 rechnest du ${e} ⋅ 2 + ${sB} = ${A(2)}.`, `Figur 2 hat ${A(2)} Plättchen. Der Term passt.`],
      [{ z: 0, t: T }, { z: 1, t: `${e} ⋅ 2 + ${sB} = ${A(2)}` }, { z: 2, t: `Im Bild: ${A(2)} ✓` }],
      [{ teile: 0 }, { teile: 1 }, { teile: 2 }, { teile: 3, fig: 2, leuchte: 'alle' }]),
    d5: ein([S0, `Ein Kind schreibt den Term ${e}n für diese Reihe.`, `Für n = 1 gibt er ${e}. Figur 1 hat aber ${A(1)} Plättchen.`, `Der Term stimmt nicht: ${e} ist nicht ${A(1)}.`],
      [{ z: 0, t: `${e}n` }, { z: 1, t: `${e} ⋅ 1 = ${e}` }, { z: 2, t: `Im Bild: ${A(1)}` }, { z: 2, t: ' ✗', stil: 'falsch' }],
      [{ teile: 0 }, { teile: 1 }, { teile: 3, fig: 1, leuchte: 'alle' }, { teile: 4, fig: 1, leuchte: 'alle' }]),
    d6: ein([S0, `Figur 4 hat 4 Gruppen mit je ${e} Plättchen. Bei Figur n sind es ${e}n Plättchen.`, `Das Startstück hat ${sB} Plättchen. Es bleibt in jeder Figur gleich.`, `Der Term heisst ${T}.`],
      [{ z: 0, t: `${e}n` }, { z: 0, t: `+${sB}` }],
      [{ teile: 0 }, { teile: 1, fig: 4, leuchte: 'gruppen' }, { teile: 2, fig: 4, leuchte: 'start' }, { teile: 2, fig: 4, leuchte: 'alle' }]),
    e3: ein([S0, `Zu dieser Reihe gehört der Term ${T}.`, 'Figur 20 passt nicht aufs Bild. Du musst sie nicht zeichnen.', `Für n = 20 rechnest du ${e} ⋅ 20 + ${sB} = ${A(20)}.`],
      [{ z: 0, t: T }, { z: 1, t: `${e} ⋅ 20 + ${sB} = ${A(20)}` }],
      [{ teile: 0 }, { teile: 1 }, { teile: 1, fig: 20 }, { teile: 2, fig: 20 }]),
    e4: ein([`Eine Figur dieser Reihe hat ${A(7)} Plättchen. Welche Figur ist es?`, `Zuerst ziehst du das Startstück ab: ${A(7)} − ${sB} = ${e * 7}.`, `Die übrigen Plättchen liegen in Gruppen mit je ${e}: ${e * 7} ÷ ${e} = 7.`, 'Es sind 7 Gruppen. Das ist Figur 7.'],
      [{ z: 0, t: `${A(7)} − ${sB} = ${e * 7}` }, { z: 1, t: `${e * 7} ÷ ${e} = 7` }, { z: 2, t: 'Figur 7' }],
      [{ teile: 0, fig: 7, name: false }, { teile: 1, fig: 7, leuchte: 'start', name: false }, { teile: 2, fig: 7, leuchte: 'gruppen', name: false }, { teile: 3, fig: 7, leuchte: 'alle' }], [7]),
    e5: ein([S0, `Ein Kind rechnet für Figur 3: ${e} + 3 + ${sB}. Das ⋅ fehlt.`, `Figur 3 hat 3 Gruppen mit je ${e} Plättchen: ${e} ⋅ 3.`, `Richtig ist ${e} ⋅ 3 + ${sB} = ${A(3)}.`],
      [{ z: 0, t: `${e} + 3 + ${sB}`, stil: 'falsch' }, { z: 1, t: `${e} ⋅ 3 + ${sB} = ${A(3)}` }],
      [{ teile: 0 }, { teile: 1, fig: 3, leuchte: 'alle' }, { teile: 1, fig: 3, leuchte: 'gruppen' }, { teile: 2, fig: 3, leuchte: 'alle' }]),
  }
  const t = fall[id]
  if (!t) return reg
  return { ...reg, einstieg: { art: 'regel', reihe, e, saetze: t.saetze, demo: t.demo } }
}

/** Eine der sechs Stationen von Schritt 3 (mit Einstieg) */
export function termStation(nr: 1 | 2 | 3 | 4 | 5 | 6, kind: string, samen: number, niveau: NiveauL1): Regel {
  return termEinstieg(termStationRoh(nr, kind, samen, niveau), 'd', nr, kind, samen, niveau)
}

/** Eine der sechs Stationen von Schritt 3 (ohne Einstieg) */
/** Antippen im Plättchen-Bild: Die Plättchen der Gruppen «von» bis «bis» (1 = erste Gruppe) in Figur «fig». Das Startstück (s Plättchen) kommt zuerst. */
function antippenGruppen(s: number, k: number, von: number, bis: number): number[] {
  const l: number[] = []
  for (let i = s + (von - 1) * k; i < s + bis * k; i++) l.push(i)
  return l
}
/** Aufgabe «Tippe an, was von Figur q-t zu Figur q neu dazukommt» (Zuwachs ⋅ Zahl der Schritte im Bild sehen) */
function antippenSprung(s0: number, z: number, q: number, t: number): RegelAufgabe {
  return {
    teile: [''],
    luecken: [],
    auftragText: `Tippe die Plättchen an, die von Figur ${q - t} zu Figur ${q} neu dazukommen.`,
    antippen: {
      fig: q,
      richtig: antippenGruppen(s0, z, q - t + 1, q),
      fertigText: `Das sind ${t} Gruppen mit je ${z} Plättchen: ${t} ⋅ ${z}.`,
      loesungText: `Neu sind die letzten ${t} Gruppen. Jede Gruppe hat ${z} Plättchen.`,
    },
    tipp: `Vergleiche Figur ${q - t} mit Figur ${q}. Neu sind die Plättchen, die in Figur ${q - t} noch nicht da waren.`,
    hinweise: ['Wie viele Schritte liegen zwischen den beiden Figuren?', 'Bei jedem Schritt kommt eine neue Gruppe dazu. Das Startstück ändert sich nicht.'],
  }
}

function termStationRoh(nr: 1 | 2 | 3 | 4 | 5 | 6, kind: string, samen: number, niveau: NiveauL1): Regel {
  const r = zufall(hash(`${kind}|term-${nr}-${niveau}|${samen}`))
  const d = termDaten(r, niveau)
  const { z, s0 } = d
  const E = d.einheit
  const A = d.A
  const T = termText(z, s0)
  const leicht = niveau === 'leicht'
  const schwer = niveau === 'schwer'
  const zahl = (richtig: number): RegelLuecke => ({ art: 'zahl', richtig: String(richtig) })
  /** Leicht: Auswahl, sonst eintippen */
  const wahlOderZahl = (richtig: number, falsche: number[]): RegelLuecke => (leicht ? { art: 'wahl', optionen: vierZahlen(r, richtig, falsche), richtig: String(richtig) } : zahl(richtig))
  /** Beispiel mit anderen Zahlen: Startstück sB, Zuwachs eB (beide verschieden von den echten) */
  const sB = r.wahl([1, 2, 3, 4].filter((x) => x !== s0))
  const eB = r.wahl([2, 3, 4, 5, 6].filter((x) => x !== z))
  const falscheTerme = (): { term: string; fehler: string }[] => {
    const l = [
      { term: `${z}n`, fehler: 'Das Startstück fehlt.' },
      { term: `${s0}n+${z}`, fehler: 'Zuwachs und Startstück sind vertauscht.' },
      { term: `n+${z}`, fehler: 'Der Zuwachs wird nicht mit der Figurnummer verbunden.' },
      { term: `${z}n+${s0 + 1}`, fehler: 'Das Startstück ist falsch.' },
      { term: `${z + s0}n`, fehler: 'Zuwachs und Startstück werden zusammengezählt, bevor gerechnet wird.' },
    ]
    return l.filter((x) => !termGleich(x.term, T))
  }

  if (nr === 1) {
    /* Eine Figur als Rechnung: Startstück + Zuwachs ⋅ Figurnummer */
    const m = leicht ? r.int(3, 5) : niveau === 'mittel' ? r.int(5, 6) : r.int(7, 9)
    const aufgaben: RegelAufgabe[] = [{
      teile: ['Vor Figur 1 steht die Zahl ', '. Das ist das Startstück.'],
      luecken: [wahlOderZahl(s0, [z, A(1), s0 + 1, s0 - 1])],
      tipp: 'Gehe von Figur 1 einen Schritt zurück.',
      hinweise: ['Wie viel kommt von Figur zu Figur dazu?', 'Ziehe den Zuwachs von der Zahl bei Figur 1 ab.'],
    }, {
      teile: [`Für Figur ${m} rechnest du: `, ` + ${m} ⋅ `, '.'],
      luecken: [wahlOderZahl(s0, [z, A(1), s0 + 1]), wahlOderZahl(z, [s0, A(1), z + 1])],
      tipp: 'Zuerst steht das Startstück. Der Zuwachs kommt bei jeder Figur dazu.',
      hinweise: ['Was liegt in jeder Figur gleich da, und was kommt Figur für Figur dazu?', 'Die Figurnummer sagt, wie oft der Zuwachs dazukommt.'],
    }, {
      teile: [`Das Ergebnis: ${s0} + ${m} ⋅ ${z} = `, ` ${E}.`],
      luecken: [zahl(A(m))],
      tipp: 'Punkt vor Strich: Zuerst kommt die Rechnung mit ⋅, dann die mit +.',
      hinweise: ['Was rechnest du zuerst: ⋅ oder +?', 'Punkt vor Strich: Rechne zuerst ⋅. Zähle dann das Startstück dazu (+).'],
    }]
    {
      /* Rechnung aus Karten bauen (bei gleichem Startstück und Zuwachs: eintippen, damit jede Karte eindeutig ist) */
      const q = r.int(2, 6)
      const eindeutig = s0 !== z
      aufgaben.push({
        teile: [`Figur ${q}: `, ` + ${q} ⋅ `, '.'],
        luecken: eindeutig ? [{ art: 'karte', richtig: String(s0) }, { art: 'karte', richtig: String(z) }] : [zahl(s0), zahl(z)],
        ...(eindeutig ? { karten: r.mischen(Array.from(new Set([s0, z, q, A(1), s0 + z].map(String)))) } : {}),
        tipp: 'Das Startstück steht allein. Der Zuwachs wird mit der Figurnummer verbunden.',
        hinweise: ['Welche Zahl liegt in jeder Figur gleich da?', 'Welche Zahl kommt bei jeder neuen Figur dazu?'],
      })
    }
    if (schwer) {
      const rechnungMit = 'dem Zuwachs'
      aufgaben.push({
        teile: ['Die Figurnummer wird mit ⋅ verbunden mit ', '.'],
        luecken: [{ art: 'wahl', optionen: r.mischen([rechnungMit, 'dem Startstück', 'dem Ergebnis', 'der Figur davor']), richtig: rechnungMit }],
        tipp: 'Die Figurnummer sagt, wie oft etwas dazukommt.',
        hinweise: ['Was kommt bei jeder neuen Figur dazu?'],
      })
    }
    if (!leicht) {
      const m2 = schwer ? r.int(12, 15) : r.int(10, 11)
      aufgaben.push({
        teile: [`Figur ${m2} hat `, ` ${E}.`],
        luecken: [zahl(A(m2))],
        tipp: `Rechne ${s0} + ${m2} ⋅ ${z}.`,
        hinweise: [`Wie oft kommt der Zuwachs dazu, bis du bei Figur ${m2} bist?`, 'Rechne zuerst ⋅ und zähle dann das Startstück dazu (+).'],
      })
      aufgaben.splice(3, 0, antippenSprung(s0, z, schwer ? r.int(5, 6) : r.int(4, 5), schwer ? 3 : 2))
      fuehre(aufgaben, niveau)
      if (niveau === 'mittel') aufgaben[0].beispiel = `Beispiel mit anderen Zahlen: Figur 1 hat ${sB + eB}, der Zuwachs ist ${eB}. Vor Figur 1 steht ${sB + eB} − ${eB} = ${sB}. Das ist das Startstück.`
    }
    return {
      bild: d.bild(leicht ? 4 : 3, true),
      bildText: `Figur 1 bis Figur ${leicht ? 4 : 3} aus ${E}`,
      rede: `Hier siehst du eine Reihe aus ${E}. Jede Figur hat ein Startstück und den Zuwachs.`,
      auftrag: 'Schreibe eine Figur als Rechnung.',
      aufgaben,
      lob: 'Merke dir: Startstück + Zuwachs ⋅ Figurnummer.',
    }
  }

  if (nr === 2) {
    /* Dieselbe Rechnung für andere Figuren: nur die Figurnummer ändert sich */
    const p1 = schwer ? r.int(6, 8) : r.int(2, 3)
    const p2 = schwer ? r.int(11, 15) : r.int(5, 7)
    const aufgaben: RegelAufgabe[] = [{
      teile: [`Figur ${p1}: `, ` + ${p1} ⋅ `, ' = ', '.'],
      luecken: [wahlOderZahl(s0, [z, A(1), s0 + 1]), wahlOderZahl(z, [s0, A(1), z + 1]), zahl(A(p1))],
      tipp: 'Die Rechnung ist wie bei der Figur davor. Nur die Figurnummer ist neu.',
      hinweise: ['Welche Zahlen bleiben in jeder Figur gleich?', 'Das Startstück und der Zuwachs bleiben gleich.'],
    }, {
      teile: [`Figur ${p2}: ${s0} + ${p2} ⋅ ${z} = `, '.'],
      luecken: [zahl(A(p2))],
      tipp: 'Rechne zuerst ⋅, dann +.',
      hinweise: ['Wie rechnest du bei dieser Figur?', 'Rechne zuerst ⋅, dann +.'],
    }, {
      teile: ['Von Rechnung zu Rechnung ändert sich nur ', '.'],
      luecken: [{ art: 'wahl', optionen: r.mischen(['die Figurnummer', 'der Zuwachs', 'das Startstück', 'jede Zahl']), richtig: 'die Figurnummer' }],
      tipp: 'Vergleiche die Rechnungen von Figur 2 und Figur 5.',
      hinweise: ['Welche Zahlen stehen in allen Rechnungen gleich da?'],
    }]
    {
      /* Tabelle: drei Figuren nacheinander ausrechnen */
      const ps = schwer ? [r.int(3, 4), r.int(7, 9), r.int(12, 15)] : [2, r.int(4, 5), r.int(6, 8)]
      aufgaben.push({
        teile: [`Figur ${ps[0]}: `, `. Figur ${ps[1]}: `, `. Figur ${ps[2]}: `, '.'],
        luecken: ps.map((x) => zahl(A(x))),
        tipp: `Rechne jede Figur mit ${s0} + Figurnummer ⋅ ${z}.`,
        hinweise: ['Welche Rechnung gilt für jede Figur?', 'Setze nacheinander die Figurnummern ein.'],
      })
    }
    if (!leicht) {
      const pq = r.int(3, 9)
      const wert = (x: number) => x
      const richtigR = `${s0} + ${pq} ⋅ ${z}`
      const kand = [
        { t: `${z} + ${pq} ⋅ ${s0}`, w: z + pq * s0 },
        { t: `${pq} + ${s0} ⋅ ${z}`, w: pq + s0 * z },
        { t: `${s0} ⋅ ${pq} + ${z}`, w: s0 * pq + z },
        { t: `${s0} + ${pq + 1} ⋅ ${z}`, w: s0 + (pq + 1) * z },
        { t: `${s0 + 1} + ${pq} ⋅ ${z}`, w: s0 + 1 + pq * z },
        { t: `${s0} + ${pq} ⋅ ${z + 1}`, w: s0 + pq * (z + 1) },
      ].filter((k, i, l) => k.t !== richtigR && wert(k.w) !== s0 + pq * z && l.findIndex((o) => o.t === k.t) === i)
      aufgaben.push({
        teile: [`Welche Rechnung gehört zu Figur ${pq}? `, ''],
        luecken: [{ art: 'wahl', optionen: r.mischen([richtigR, ...kand.slice(0, 3).map((k) => k.t)]), richtig: richtigR }],
        tipp: 'Das Startstück steht allein. Die Figurnummer wird mit dem Zuwachs verbunden.',
        hinweise: ['Welche Zahl steht in jeder Figur gleich da?', 'Welche Zahl wird mit der Figurnummer verbunden?'],
      })
    }
    if (!leicht) aufgaben.splice(2, 0, antippenSprung(s0, z, schwer ? r.int(6, 7) : r.int(5, 6), schwer ? 4 : 3))
    if (!leicht) {
      fuehre(aufgaben, niveau)
      if (niveau === 'mittel') aufgaben[0].beispiel = `Beispiel mit anderen Zahlen: Startstück ${sB}, Zuwachs ${eB}. Figur 2: ${sB} + 2 ⋅ ${eB} = ${sB + 2 * eB}.`
      else {
        aufgaben.push({
          teile: [''],
          luecken: [],
          tipp: '',
          hinweise: ['Welche Zahlen bleiben gleich, welche ändert sich?'],
          frei: {
            aufgabe: 'Erkläre mit eigenen Worten, was in den Rechnungen gleich bleibt und was sich ändert.',
            muster: `Das Startstück ${s0} und der Zuwachs ${z} bleiben gleich. Nur die Figurnummer ändert sich.`,
            vergleich: 'Sagt dein Satz dasselbe? Achte darauf, dass du beides nennst: was gleich bleibt und was sich ändert.',
          },
        })
      }
    }
    return {
      bild: d.bild(3, true),
      bildText: `Figur 1 bis Figur 3 aus ${E}`,
      rede: `Hier siehst du die ersten Figuren. Die Rechnung für eine Figur kennst du schon: Startstück + Zuwachs ⋅ Figurnummer.`,
      auftrag: 'Rechne für andere Figuren.',
      aufgaben,
      lob: 'Merke dir: In jeder Rechnung ändert sich nur die Figurnummer.',
    }
  }

  if (nr === 3) {
    /* Der Buchstabe n: aus der Rechnung wird ein Term */
    const qn = r.int(3, 9)
    const optT = r.mischen([T, ...r.mischen(falscheTerme()).slice(0, 3).map((x) => x.term)])
    const aufgaben: RegelAufgabe[] = [{
      teile: ['Das Startstück ist ', ' und der Zuwachs ist ', '. Bei Figur n rechnest du: Startstück + Zuwachs ⋅ Figurnummer.'],
      luecken: [wahlOderZahl(s0, [z, A(1), s0 + 1]), wahlOderZahl(z, [s0, A(1), z + 1])],
      tipp: 'Das n steht für die Figurnummer. Sonst bleibt die Rechnung gleich.',
      hinweise: ['Welche Zahlen bleiben bei jeder Figur gleich?', 'Das Startstück und der Zuwachs bleiben bei jeder Figur gleich.'],
    }, {
      teile: ['Der Term heisst ', '.'],
      luecken: [leicht ? { art: 'wahl', optionen: optT, richtig: T } : { art: 'term', richtig: T }],
      tipp: `Der Zuwachs ist ${z}, das Startstück ist ${s0}. Wie schreibst du n, den Zuwachs und das Startstück nacheinander?`,
      hinweise: ['Wie hast du bei Figur 4 gerechnet? Schreibe n statt 4.', 'Bei Buchstaben lässt man das Malzeichen weg.', `Der erste Teil heisst ${z}n.`],
    }]
    aufgaben.push({
      teile: ['Das n im Term steht für ', '.'],
      luecken: [{ art: 'wahl', optionen: r.mischen(['die Figurnummer', 'den Zuwachs', 'das Startstück', 'das Ergebnis']), richtig: 'die Figurnummer' }],
      tipp: `Bei Figur ${qn} ist n gleich ${qn}.`,
      hinweise: ['Was ändert sich von Figur zu Figur?'],
    })
    if (!schwer) {
      const karten = r.mischen(Array.from(new Set([`${z}n`, `${s0}`, `n${z}`, `${s0}n`, `${z + s0}n`])))
      aufgaben.push({
        teile: ['Der Term heisst ', '+', '.'],
        luecken: [{ art: 'karte', richtig: `${z}n` }, { art: 'karte', richtig: `${s0}` }],
        karten,
        tipp: 'Zuerst kommt der Zuwachs mit dem n, danach das Startstück.',
        hinweise: ['Welche Zahl steht beim n?', 'Welche Zahl kommt nach dem + dazu?'],
      })
    } else {
      aufgaben.push({
        teile: [`Im Term ${T} steht die Zahl vor dem n für `, '.'],
        luecken: [{ art: 'wahl', optionen: r.mischen(['den Zuwachs', 'das Startstück', 'die Figurnummer', 'das Ergebnis']), richtig: 'den Zuwachs' }],
        tipp: 'Die Zahl vor dem n sagt, wie viel bei jeder neuen Figur dazukommt.',
        hinweise: ['Welche Zahl wird mit der Figurnummer verbunden?'],
      })
    }
    if (!leicht) {
      const mT = r.int(8, 10)
      aufgaben.push({
        teile: [`Mit dem Term ${T} hat Figur ${mT} genau `, ` ${E}.`],
        luecken: [zahl(A(mT))],
        tipp: `Setze n = ${mT} ein: ${z} ⋅ ${mT} + ${s0}.`,
        hinweise: ['Setze für n die Figurnummer ein.', 'Rechne zuerst ⋅, dann +.'],
      })
      fuehre(aufgaben, niveau)
      if (niveau === 'mittel') aufgaben[0].beispiel = `Beispiel mit anderen Zahlen: Startstück ${sB}, Zuwachs ${eB}. Bei Figur n wird der Zuwachs so oft dazugezählt, wie die Figurnummer sagt. Der Term heisst ${termText(eB, sB)}.`
      else {
        aufgaben.push({
          teile: [''],
          luecken: [],
          tipp: '',
          hinweise: ['Wofür steht das n?'],
          frei: {
            aufgabe: 'Erkläre mit eigenen Worten, was das n im Term bedeutet.',
            muster: 'Das n ist die Nummer der Figur. Für Figur 5 setzt man für n die Zahl 5 ein.',
            vergleich: 'Sagt dein Satz dasselbe? Achte darauf, dass du die Figurnummer nennst.',
          },
        })
      }
    }
    return {
      bild: d.bild(3, false),
      bildText: `Figur 1 bis Figur 3 aus ${E}`,
      rede: `Das n steht für eine beliebige Figurnummer. Bei Figur ${qn} ist n gleich ${qn}. So wird aus der Rechnung ein Term.`,
      auftrag: 'Schreibe den Term für die Reihe.',
      aufgaben,
      lob: `Merke dir: Der Term ${T} gilt für jede Figur. Man schreibt ihn ohne Malzeichen.`,
    }
  }

  if (nr === 4) {
    /* Term prüfen: Zahl für n einsetzen */
    const p1 = r.int(2, 4)
    const mia = `${z}n`
    const aufgaben: RegelAufgabe[] = [{
      teile: [`Setze n = ${p1} in ${T} ein. Das Ergebnis ist `, ` ${E}.`],
      luecken: [wahlOderZahl(A(p1), [z * p1, z + s0 + p1, A(p1) + z, A(p1) - 1])],
      tipp: `Rechne ${z} ⋅ ${p1} und zähle dann ${s0} dazu.`,
      hinweise: ['Ersetze das n durch die Zahl.', 'Rechne zuerst ⋅, dann +.'],
    }, {
      teile: [`Mia schreibt den Term ${mia}. Für n = ${p1} gibt das `, ` ${E}.`],
      luecken: [wahlOderZahl(z * p1, [A(p1), z + p1, z * p1 + 1, z * p1 - 1])],
      tipp: `Rechne ${z} ⋅ ${p1}.`,
      hinweise: ['Setze auch bei Mias Term die Zahl für n ein.'],
    }, {
      teile: [`Figur ${p1} hat aber ${A(p1)} ${E}. Mia hat vergessen: `, '.'],
      luecken: [{ art: 'wahl', optionen: r.mischen(['das Startstück', 'den Zuwachs', 'die Figurnummer', 'das Malzeichen']), richtig: 'das Startstück' }],
      tipp: 'Vergleiche Mias Ergebnis mit der Zahl der Figur. Wie gross ist der Unterschied?',
      hinweise: ['Was fehlt in Mias Term, damit das Ergebnis stimmt?'],
    }]
    {
      const q = r.int(4, 9)
      const tim = 'Er zählt Zuwachs und Startstück zusammen, bevor er mit n rechnet.'
      aufgaben.push({
        teile: [`Tim rechnet für n = ${q}: ${z + s0}n = ${(z + s0) * q}. Sein Fehler: `, ''],
        luecken: [{ art: 'wahl', optionen: r.mischen([tim, 'Er hat das n falsch eingesetzt.', 'Er hat das Startstück vergessen.', 'Er hat richtig gerechnet.']), richtig: tim }],
        tipp: `Vergleiche mit ${T}. Wo stehen Zuwachs und Startstück?`,
        hinweise: ['Wie sieht der richtige Term aus?', 'Wie hat Tim aus den zwei Zahlen eine gemacht?'],
      })
    }
    if (!leicht) {
      const q2 = r.int(5, 9)
      aufgaben.push({
        teile: [`Setze n = ${q2} in ${T} ein. Das Ergebnis ist `, ` ${E}.`],
        luecken: [zahl(A(q2))],
        tipp: `Rechne ${z} ⋅ ${q2} und zähle dann ${s0} dazu.`,
        hinweise: ['Ersetze das n durch die Zahl.', 'Rechne zuerst ⋅, dann +.'],
      })
    }
    if (!leicht) {
      fuehre(aufgaben, niveau)
      if (niveau === 'mittel') aufgaben[0].beispiel = `Beispiel mit anderen Zahlen: Term ${termText(eB, sB)}, n = 2: ${eB} ⋅ 2 + ${sB} = ${2 * eB + sB}.`
      if (schwer) {
        const q = r.int(7, 9)
        aufgaben.push({
          teile: [`${A(q)} ${E} hat Figur `, '.'],
          luecken: [zahl(q)],
          tipp: `Welche Zahl musst du für n in ${T} einsetzen, damit ${A(q)} herauskommt?`,
          hinweise: ['Welche Zahl musst du für n einsetzen?', 'Ziehe zuerst das Startstück ab. Teile dann durch den Zuwachs.', `Ziehe ${s0} ab.`],
        })
      }
    }
    return {
      bild: d.bild(3, true),
      bildText: `Figur 1 bis Figur 3 aus ${E}`,
      rede: `Hier siehst du die Reihe mit dem Term ${T}. Du prüfst, ob ein Term zur Reihe passt.`,
      auftrag: 'Setze Zahlen in den Term ein und vergleiche mit dem Bild.',
      aufgaben,
      lob: 'Merke dir: Ein Term stimmt, wenn er für jede Figur die richtige Zahl gibt. Ein Vergleich mit dem Bild zeigt es.',
    }
  }

  if (nr === 5) {
    /* Fehler finden: welcher Term stimmt, und was ist an einem falschen Term falsch? */
    const falsche = r.mischen(falscheTerme())
    const wrong = falsche[0]
    const optT = r.mischen([T, ...falsche.slice(0, 3).map((x) => x.term)])
    const fehlerTexte = r.mischen([...new Set([wrong.fehler, ...falscheTerme().map((x) => x.fehler)])]).slice(0, 4)
    if (!fehlerTexte.includes(wrong.fehler)) fehlerTexte[0] = wrong.fehler
    const aufgaben: RegelAufgabe[] = [{
      teile: ['Der richtige Term ist ', '.'],
      luecken: [{ art: 'wahl', optionen: optT, richtig: T }],
      tipp: 'Setze für n die Zahl 1 ein. Welche Zahl hat Figur 1?',
      hinweise: ['Prüfe jeden Term an einer Figur, die du siehst.', 'Setze n = 1 oder n = 2 ein und vergleiche mit dem Bild.'],
    }, {
      teile: [`Der Term ${wrong.term} ist falsch. Was ist falsch? `, ''],
      luecken: [{ art: 'wahl', optionen: r.mischen([...new Set(fehlerTexte)]), richtig: wrong.fehler }],
      tipp: `Setze n = 1 in ${wrong.term} ein. Figur 1 hat ${A(1)} ${E}.`,
      hinweise: ['Was ist anders als in der Rechnung für Figur 4?'],
    }]
    {
      /* Zwei Figuren prüfen: Stimmt der falsche Term für keine, eine oder beide? */
      const a1 = r.int(1, 4)
      const w = (n: number) => (wrong.term === `${z}n` ? z * n : wrong.term === `${s0}n+${z}` ? s0 * n + z : wrong.term === `n+${z}` ? n + z : wrong.term === `${z}n+${s0 + 1}` ? z * n + s0 + 1 : (z + s0) * n)
      const ok1 = w(a1) === A(a1)
      const ok2 = w(a1 + 1) === A(a1 + 1)
      const antw = ok1 && ok2 ? 'für beide Figuren' : ok1 ? `nur für Figur ${a1}` : ok2 ? `nur für Figur ${a1 + 1}` : 'für keine der beiden Figuren'
      aufgaben.push({
        teile: [`Der falsche Term ${wrong.term} gibt für n = ${a1} die Zahl ${w(a1)} und für n = ${a1 + 1} die Zahl ${w(a1 + 1)}. Die Reihe zeigt ${A(a1)} und ${A(a1 + 1)}. Er stimmt `, '.'],
        luecken: [{ art: 'wahl', optionen: r.mischen(['für beide Figuren', `nur für Figur ${a1}`, `nur für Figur ${a1 + 1}`, 'für keine der beiden Figuren']), richtig: antw }],
        tipp: 'Vergleiche bei jeder Figur die zwei Zahlen.',
        hinweise: ['Ist die Zahl des Terms gleich der Zahl in der Reihe?'],
      })
      aufgaben.push({
        teile: ['Ein Term stimmt, wenn er für ', ' Figur die richtige Zahl gibt.'],
        luecken: [{ art: 'wahl', optionen: r.mischen(['jede', 'nur die erste', 'nur die letzte', 'keine']), richtig: 'jede' }],
        tipp: 'Ein Term gilt für die ganze Reihe.',
        hinweise: ['Für wie viele Figuren soll der Term gelten?'],
      })
    }
    if (!leicht) {
      aufgaben.push({
        teile: ['Der richtige Term für die Reihe heisst ', '.'],
        luecken: [{ art: 'term', richtig: T }],
        tipp: `Der Zuwachs ist ${z}, das Startstück ist ${s0}.`,
        hinweise: ['Rechne bei Figur n: Startstück + Zuwachs ⋅ Figurnummer.', 'Bei Buchstaben lässt man das Malzeichen weg.'],
      })
      fuehre(aufgaben, niveau)
      if (niveau === 'mittel') aufgaben[0].beispiel = `Beispiel mit anderen Zahlen: Startstück ${sB}, Zuwachs ${eB}. Der Term ${eB}n ist falsch. Für n = 1 gibt er ${eB}, aber Figur 1 hat ${sB + eB}.`
      else aufgaben.push({
        teile: [''],
        luecken: [],
        tipp: '',
        hinweise: ['Setze in den falschen Term eine Zahl ein und vergleiche mit der Reihe.'],
        frei: {
          aufgabe: `Erkläre mit eigenen Worten, woran man sieht, dass der Term ${wrong.term} nicht passt.`,
          muster: `Für n = 1 gibt ${wrong.term} nicht ${A(1)}. Aber Figur 1 hat ${A(1)} ${E}.`,
          vergleich: 'Sagt dein Satz dasselbe? Achte darauf, dass du eine Zahl eingesetzt und mit der Reihe verglichen hast.',
        },
      })
    }
    return {
      bild: d.bild(3, true),
      bildText: `Figur 1 bis Figur 3 aus ${E}`,
      rede: 'Vier Kinder haben einen Term für diese Reihe geschrieben. Nur einer stimmt.',
      auftrag: 'Finde den richtigen Term und den Fehler.',
      aufgaben,
      lob: 'Merke dir: Setze eine Zahl ein. Stimmt das Ergebnis nicht mit der Reihe, ist der Term falsch.',
    }
  }

  /* nr === 6: Dein eigener Term, aus einer Reihe aus Zahlen */
  const reihe = [1, 2, 3, 4].map(A)
  const m = leicht ? 6 : schwer ? r.int(20, 25) : r.int(10, 12)
  const aufgaben: RegelAufgabe[] = [{
    teile: ['Der Zuwachs ist ', '.'],
    luecken: [wahlOderZahl(z, [A(1), s0, z + 1, z - 1])],
    tipp: 'Rechne: eine Zahl − die Zahl davor.',
    hinweise: ['Nimm zwei Zahlen, die nebeneinander stehen.'],
  }, {
    teile: ['Das Startstück ist ', '.'],
    luecken: [wahlOderZahl(s0, [z, A(1), s0 + 1, s0 - 1])],
    tipp: 'Gehe von Figur 1 einen Schritt zurück.',
    hinweise: ['Ziehe den Zuwachs von der ersten Zahl ab.'],
  }, {
    teile: ['Der Term heisst ', '.'],
    luecken: [leicht ? { art: 'wahl', optionen: r.mischen([T, ...r.mischen(falscheTerme()).slice(0, 3).map((x) => x.term)]), richtig: T } : { art: 'term', richtig: T }],
    tipp: `Der Zuwachs ist ${z}, das Startstück ist ${s0}.`,
    hinweise: ['Schreibe zuerst den Zuwachs, direkt danach das n, dann + Startstück.', 'Bei Buchstaben lässt man das Malzeichen weg.'],
  }]
  const reihenText = (f: (n: number) => number) => [1, 2, 3, 4].map(f).join(', ')
  const richtigReihe = reihenText(A)
  const falscheReihen = Array.from(new Set([reihenText((n) => s0 * n + z), reihenText((n) => z * n), reihenText((n) => n + z), reihenText((n) => z * n + s0 + 1), reihenText((n) => (z + 1) * n + s0)])).filter((t) => t !== richtigReihe)
  const reihenAufgabe = (): RegelAufgabe => ({
    teile: [`Welche Reihe gehört zum Term ${T}? Die Zahlen sind Figur 1 bis 4: `, ''],
    luecken: [{ art: 'wahl', optionen: r.mischen([richtigReihe, ...r.mischen(falscheReihen).slice(0, 3)]), richtig: richtigReihe }],
    tipp: `Setze n = 1 ein: ${z} ⋅ 1 + ${s0}. Welche Reihe beginnt so?`,
    hinweise: ['Setze n = 1 und n = 2 ein.', 'Vergleiche die ersten zwei Zahlen mit den Reihen.'],
  })
  const mL = r.int(5, 9)
  if (leicht) {
    aufgaben.push({
      teile: [`Mit deinem Term hat Figur ${mL} genau `, ` ${E}.`],
      luecken: [wahlOderZahl(A(mL), [z * mL, A(mL) + z, A(mL) - 1, z + s0 + mL])],
      tipp: `Setze n = ${mL} in ${T} ein.`,
      hinweise: ['Setze die Figurnummer für n ein.', 'Rechne zuerst ⋅, dann +.'],
    })
    aufgaben.push(reihenAufgabe())
  }
  if (!leicht) {
    aufgaben.push({
      teile: [`Mit deinem Term hat Figur ${m} genau `, ` ${E}.`],
      luecken: [zahl(A(m))],
      tipp: `Setze n = ${m} in ${T} ein.`,
      hinweise: ['Setze die Figurnummer für n ein.', 'Rechne zuerst ⋅, dann +.'],
    })
    aufgaben.push(reihenAufgabe())
    fuehre(aufgaben, niveau)
    if (niveau === 'mittel') aufgaben[0].beispiel = `Beispiel mit anderen Zahlen: ${sB + eB}, ${sB + 2 * eB}, ${sB + 3 * eB}. Der Zuwachs ist ${eB}, denn ${sB + 2 * eB} − ${sB + eB} = ${eB}.`
    else aufgaben.push({
      teile: [''],
      luecken: [],
      tipp: '',
      hinweise: ['Was hast du zuerst gesucht, was danach?'],
      frei: {
        aufgabe: 'Schreibe in eigenen Worten, wie du den Term gefunden hast.',
        muster: `Ich habe den Zuwachs ${z} und das Startstück ${s0} gesucht. Der Term heisst ${T}.`,
        vergleich: 'Sagt dein Satz dasselbe? Achte darauf, dass du den Zuwachs und das Startstück nennst.',
      },
    })
  }
  return {
    bild: { art: 'zahlen', reihen: [{ name: '', zahlen: reihe }] },
    bildText: 'Eine Zahlenreihe ohne Bild',
    rede: `Hier siehst du eine Reihe nur als Zahlen. Die Zahlen sind die ${E} von Figur 1, 2, 3 und 4.`,
    auftrag: 'Finde den Term für diese Reihe.',
    aufgaben,
    lob: `Gut gemacht. Du kannst aus einer Reihe den Term ${leicht ? '' : 'schreiben und damit jede Figur berechnen'}.`.replace(' .', '.'),
  }
}

/* ===================== Schritt 4: Zahlen einsetzen (Stationen e1 bis e5, nur mittel und schwer) ===================== */
/** Eine der fünf Stationen von Schritt 4 (mit Einstieg ab e3; e1 und e2 haben ihre Vorführung) */
export function einsetzenStation(nr: 1 | 2 | 3 | 4 | 5, kind: string, samen: number, niveau: NiveauL1): Regel {
  return termEinstieg(einsetzenStationRoh(nr, kind, samen, niveau), 'e', nr, kind, samen, niveau)
}

/** Eine der fünf Stationen von Schritt 4 (ohne Einstieg). Der Term steht immer da; das Kind setzt Zahlen für n ein. */
function einsetzenStationRoh(nr: 1 | 2 | 3 | 4 | 5, kind: string, samen: number, niveau: NiveauL1): Regel {
  const r = zufall(hash(`${kind}|einsetzen-${nr}-${niveau}|${samen}`))
  const d = termDaten(r, niveau)
  const { z, s0 } = d
  const E = d.einheit
  const A = d.A
  const T = termText(z, s0)
  const schwer = niveau === 'schwer'
  const zahl = (richtig: number): RegelLuecke => ({ art: 'zahl', richtig: String(richtig) })
  const sB = r.wahl([1, 2, 3, 4].filter((x) => x !== s0))
  const eB = r.wahl([2, 3, 4, 5, 6].filter((x) => x !== z))
  const bildKlein = d.bild(3, false)
  const bildText = `Figur 1 bis Figur 3 aus ${E}`

  if (nr === 1) {
    /* Aus n wird eine Zahl: erst die Rechnung, dann das Ergebnis */
    const m = r.int(4, 6)
    const m2 = schwer ? r.int(7, 9) : r.int(7, 8)
    const aufgaben: RegelAufgabe[] = [{
      teile: [`Für Figur ${m} wird aus n die Zahl ${m}. Aus ${T} wird `, ` ⋅ ${m} + `, '.'],
      luecken: [zahl(z), zahl(s0)],
      tipp: 'Das n wird durch die Figurnummer ersetzt. Der Rest bleibt stehen.',
      hinweise: ['Welche Zahl steht im Term vor dem n?', 'Ersetze nur das n. Die anderen Zahlen bleiben.'],
    }, {
      teile: [`Das Ergebnis: ${z} ⋅ ${m} + ${s0} = `, ` ${E}.`],
      luecken: [zahl(A(m))],
      tipp: 'Punkt vor Strich: Zuerst kommt die Rechnung mit ⋅, dann die mit +.',
      hinweise: ['Was rechnest du zuerst: ⋅ oder +?', 'Punkt vor Strich: Rechne zuerst ⋅. Zähle dann das Startstück dazu (+).'],
    }, {
      teile: [`Setze n = ${m2} ein. Figur ${m2} hat `, ` ${E}.`],
      luecken: [zahl(A(m2))],
      tipp: `Rechne ${z} ⋅ ${m2} + ${s0}.`,
      hinweise: ['Ersetze n durch die Figurnummer.', 'Rechne zuerst ⋅, dann +.'],
    }]
    {
      const q = r.int(5, 9)
      aufgaben.push({
        teile: [`Für Figur ${q} rechnest du `, ' + ', '.'],
        luecken: [{ art: 'karte', richtig: `${z} ⋅ ${q}` }, { art: 'karte', richtig: `${s0}` }],
        karten: r.mischen(Array.from(new Set([`${z} ⋅ ${q}`, `${s0}`, `${q} ⋅ ${s0}`, `${z} + ${q}`, `${z} ⋅ ${s0}`]))),
        tipp: `Das n wird zu ${q}. Das Startstück ${s0} bleibt stehen.`,
        hinweise: ['Welche Zahl steht im Term vor dem n?', 'Ersetze nur das n.'],
      })
      aufgaben.push({
        teile: ['Beim Einsetzen ersetzt du ', ' durch die Figurnummer.'],
        luecken: [{ art: 'wahl', optionen: r.mischen(['das n', 'die Zahl vor dem n', 'das Startstück', 'das Zeichen +']), richtig: 'das n' }],
        tipp: 'Die Figurnummer ist die Zahl, für die der Buchstabe steht.',
        hinweise: ['Welcher Buchstabe steht im Term?'],
      })
    }
    fuehre(aufgaben, niveau)
    if (niveau === 'mittel') aufgaben[0].beispiel = `Beispiel mit anderen Zahlen: Aus ${termText(eB, sB)} wird für Figur 2 die Rechnung ${eB} ⋅ 2 + ${sB}. Das Ergebnis ist ${eB * 2 + sB}.`
    return {
      vorfuehrung: { fig: 2, z, s0, term: T, saetze: [`Hier siehst du die ersten drei Figuren einer Reihe aus ${E}.`, `Zur Reihe gehört der Term ${T}. Er sagt, wie viele ${E} eine Figur hat.`, 'Für Figur 2 setzt du für n die Zahl 2 ein.', `Das Ergebnis: Figur 2 hat ${A(2)} ${E}.`] },
      bild: bildKlein,
      bildText,
      rede: `Hier siehst du eine Reihe aus ${E}. Der Term ${T} gehört dazu. Du setzt für n eine Figurnummer ein.`,
      auftrag: 'Setze Zahlen für n ein.',
      aufgaben,
      lob: 'Merke dir: Für n setzt du die Figurnummer ein. Dann rechnest du ⋅ vor +.',
    }
  }

  if (nr === 2) {
    /* Probe am Bild, dann n = 0 */
    const p = schwer ? r.int(9, 12) : r.int(6, 8)
    const aufgaben: RegelAufgabe[] = [{
      teile: ['Setze n = 1 ein. Das Ergebnis ist ', `. Zähle im Bild bei Figur 1 nach: Es sind ebenso viele ${E}.`],
      luecken: [zahl(A(1))],
      tipp: `Rechne ${z} ⋅ 1 + ${s0}.`,
      hinweise: ['Ersetze n durch 1.', 'Eine Zahl ⋅ 1 bleibt gleich.'],
    }, {
      teile: ['Setze n = 3 ein. Das Ergebnis ist ', `. Zähle im Bild bei Figur 3 nach.`],
      luecken: [zahl(A(3))],
      tipp: `Rechne ${z} ⋅ 3 + ${s0}.`,
      hinweise: ['Ersetze n durch 3.', 'Rechne zuerst ⋅, dann +.'],
    }, {
      teile: [`Setze n = ${p} ein. Figur ${p} hat `, ` ${E}. Das Bild zeigt sie nicht.`],
      luecken: [zahl(A(p))],
      tipp: `Rechne ${z} ⋅ ${p} + ${s0}.`,
      hinweise: ['Der Term gilt auch für Figuren, die du nicht siehst.', 'Rechne zuerst ⋅, dann +.'],
    }, {
      teile: ['Setzt du n = 0 ein, kommt ', ' heraus.'],
      luecken: [zahl(s0)],
      tipp: '0 ⋅ eine Zahl ergibt 0.',
      hinweise: ['Wie viel ist 0 ⋅ 7?', 'Es bleibt nur ein Teil des Terms übrig.'],
    }]
    {
      const ps = schwer ? [r.int(4, 5), r.int(7, 9), r.int(12, 15)] : [2, r.int(4, 5), r.int(7, 9)]
      aufgaben.push({
        teile: [`Mit ${T}: Figur ${ps[0]} hat `, `, Figur ${ps[1]} hat `, ` und Figur ${ps[2]} hat `, '.'],
        luecken: ps.map((x) => zahl(A(x))),
        tipp: `Setze nacheinander n = ${ps[0]}, ${ps[1]} und ${ps[2]} ein.`,
        hinweise: ['Setze die erste Figurnummer für n ein.', 'Rechne zuerst ⋅, dann +.'],
      })
    }
    if (schwer) {
      aufgaben.push({
        teile: ['Du rechnest zuerst ⋅ und dann +, denn ', '.'],
        luecken: [{ art: 'wahl', optionen: r.mischen(['Punkt kommt vor Strich', 'das n steht vorne', 'das Ergebnis wird dann kleiner', 'das + ist schwerer']), richtig: 'Punkt kommt vor Strich' }],
        tipp: 'Welche Rechenart bindet stärker?',
        hinweise: ['Denke an die Regel für die Reihenfolge beim Rechnen.'],
      })
    }
    {
      /* Term und Bild verbinden: Welche Plättchen zählt der Teil mit n? */
      const pf = schwer ? r.int(4, 5) : r.int(3, 4)
      if (niveau !== 'leicht') aufgaben.splice(4, 0, {
        teile: [''],
        luecken: [],
        auftragText: `Der Term ${T} zählt die Plättchen von Figur ${pf}. Tippe die Plättchen an, die zu ${z}n gehören.`,
        antippen: {
          fig: pf,
          richtig: antippenGruppen(s0, z, 1, pf),
          fertigText: `Für n = ${pf} sind das ${pf} Gruppen mit je ${z} Plättchen: ${z} ⋅ ${pf}.`,
          loesungText: `Zu ${z}n gehören alle Gruppen. Das Startstück gehört zum Teil ohne n.`,
        },
        tipp: 'Das n steht für die Figurnummer. Sie sagt, wie viele Gruppen es gibt.',
        hinweise: ['Wofür steht das n im Term?', 'Das Startstück ist der Teil ohne n. Alles andere sind Gruppen.'],
      })
    }
    fuehre(aufgaben, niveau)
    if (niveau === 'mittel') aufgaben[0].beispiel = `Beispiel mit anderen Zahlen: Für ${termText(eB, sB)} und n = 1 ist das Ergebnis ${eB} ⋅ 1 + ${sB} = ${eB + sB}.`
    return {
      vorfuehrung: { fig: 2, z, s0, term: T, saetze: [`Hier siehst du Figur 1 bis Figur 3 aus ${E}.`, `Zur Reihe gehört der Term ${T}.`, 'Für Figur 2 setzt du für n die Zahl 2 ein.', `Das Ergebnis passt zum Bild: Figur 2 hat ${A(2)} ${E}.`] },
      bild: bildKlein,
      bildText,
      rede: `Hier siehst du Figur 1 bis Figur 3. Prüfe: Der Term ${T} gibt die gleichen Zahlen wie das Bild.`,
      auftrag: 'Setze ein und vergleiche mit dem Bild.',
      aufgaben,
      lob: 'Merke dir: Ein Term gibt für jede Figurnummer die richtige Zahl.',
    }
  }

  if (nr === 3) {
    /* Weit entfernte Figur ohne Zeichnen */
    const m = schwer ? r.int(40, 60) : r.int(20, 30)
    const m2 = schwer ? r.int(70, 99) : r.int(31, 45)
    const k = schwer ? r.int(12, 20) : r.int(5, 9)
    const aufgaben: RegelAufgabe[] = [{
      teile: [`Figur ${m}: ${z} ⋅ `, ` + ${s0} = `, '.'],
      luecken: [zahl(m), zahl(A(m))],
      tipp: 'Für n setzt du die Figurnummer ein.',
      hinweise: ['Das n steht für die Figurnummer.', 'Rechne zuerst ⋅, dann +.'],
    }, {
      teile: [`Figur ${m2} hat `, ` ${E}.`],
      luecken: [zahl(A(m2))],
      tipp: `Rechne ${z} ⋅ ${m2} + ${s0}.`,
      hinweise: ['Setze die Figurnummer für n ein.', 'Rechne zuerst ⋅, dann +.'],
    }, {
      teile: [`Wie viele ${E} hat Figur ${k + 1} mehr als Figur ${k}? Es sind `, '.'],
      luecken: [zahl(z)],
      tipp: `Rechne beide Figuren aus: ${z} ⋅ ${k} + ${s0} und ${z} ⋅ ${k + 1} + ${s0}.`,
      hinweise: ['Rechne beide Figuren aus und vergleiche.', 'Was kommt von einer Figur zur nächsten dazu?'],
    }]
    if (schwer) {
      aufgaben.push({
        teile: [`Figur ${k} hat ${A(k)} ${E}. Figur ${2 * k} hat `, ` ${E}.`],
        luecken: [zahl(A(2 * k))],
        tipp: `Rechne ${z} ⋅ ${2 * k} + ${s0}.`,
        hinweise: ['Setze die Figurnummer für n ein.', 'Rechne zuerst ⋅, dann +.'],
      }, {
        teile: [`Hat Figur ${2 * k} doppelt so viele ${E} wie Figur ${k}? `, ''],
        luecken: [{ art: 'wahl', optionen: r.mischen(['Ja, genau doppelt so viele.', 'Nein, etwas weniger als doppelt so viele.', 'Nein, etwas mehr als doppelt so viele.', 'Das kann man nicht wissen.']), richtig: 'Nein, etwas weniger als doppelt so viele.' }],
        tipp: `Vergleiche mit 2 ⋅ ${A(k)}.`,
        hinweise: ['Rechne, was doppelt so viele wie bei der kleineren Figur wären.', 'Vergleiche diese Zahl mit dem Ergebnis der grösseren Figur.'],
      })
    }
    {
      const mw = schwer ? r.int(80, 99) : r.int(40, 60)
      aufgaben.push({
        teile: [`Wie viele Rechnungen brauchst du mit dem Term für Figur ${mw}? `, ''],
        luecken: [{ art: 'wahl', optionen: r.mischen(['nur eine', `${mw}`, `${mw - 1}`, 'so viele wie Figuren davor']), richtig: 'nur eine' }],
        tipp: 'Der Term gibt dir jede Figur direkt.',
        hinweise: ['Musst du die Figuren davor ausrechnen?'],
      })
      const mv = r.int(8, 15)
      const warum = 'Das Startstück kommt noch dazu.'
      aufgaben.push({
        teile: [`Figur ${mv} hat mehr als ${z * mv} ${E}. Warum? `, ''],
        luecken: [{ art: 'wahl', optionen: r.mischen([warum, 'Der Zuwachs ist zu gross.', 'Die Figurnummer ist zu gross.', 'Das stimmt nicht.']), richtig: warum }],
        tipp: `${z} ⋅ ${mv} ist nur ein Teil des Terms.`,
        hinweise: ['Welcher Teil des Terms fehlt in dieser Rechnung?'],
      })
    }
    fuehre(aufgaben, niveau)
    if (niveau === 'mittel') aufgaben[0].beispiel = `Beispiel mit anderen Zahlen: Für ${termText(eB, sB)} und Figur 10 rechnest du ${eB} ⋅ 10 + ${sB} = ${eB * 10 + sB}.`
    return {
      bild: { art: 'zahlen', reihen: [{ name: '', zahlen: [1, 2, 3, 4].map(A) }] },
      bildText: 'Eine Zahlenreihe ohne Bild',
      rede: `Hier siehst du die ersten Zahlen der Reihe. Der Term ${T} gehört dazu. Du brauchst keine Zeichnung.`,
      auftrag: 'Rechne weit entfernte Figuren mit dem Term.',
      aufgaben,
      lob: 'Merke dir: Mit dem Term findest du jede Figur in einer Rechnung.',
    }
  }

  if (nr === 4) {
    /* Rückwärts: Welche Figur hat diese Zahl? */
    const k = schwer ? r.int(14, 25) : r.int(5, 9)
    const k2 = schwer ? r.int(26, 40) : r.int(10, 14)
    const k3 = schwer ? r.int(41, 60) : r.int(3, 4)
    const aufgaben: RegelAufgabe[] = [{
      teile: [`Eine Figur hat ${A(k)} ${E}. Ohne das Startstück ${s0} sind es `, ` ${E}.`],
      luecken: [zahl(A(k) - s0)],
      tipp: 'Das Startstück gehört nicht zum Teil mit n.',
      hinweise: ['Welcher Teil des Terms enthält das n?', 'Ziehe das Startstück von der Zahl ab.'],
    }, {
      teile: [`Diese Zahl ist ${z}n. Darum ist n = `, '.'],
      luecken: [zahl(k)],
      tipp: `Welche Zahl passt: ${z} ⋅ ? = ${A(k) - s0}`,
      hinweise: ['Das ist eine Aufgabe mit ÷.', 'Teile durch den Zuwachs.'],
    }, {
      teile: [`Welche Figur hat ${A(k2)} ${E}? Figur `, '.'],
      luecken: [zahl(k2)],
      tipp: 'Zuerst das Startstück abziehen, dann durch den Zuwachs teilen.',
      hinweise: ['Wie bist du bei der Aufgabe davor vorgegangen?', 'Ziehe das Startstück ab und teile dann durch den Zuwachs.'],
    }, {
      teile: [`Probe: ${z} ⋅ ${k2} + ${s0} = `, '.'],
      luecken: [zahl(A(k2))],
      tipp: 'Das Ergebnis muss zur Zahl in der Frage davor passen.',
      hinweise: ['Setze die Figurnummer für n ein.', 'Rechne zuerst ⋅, dann +.'],
    }]
    if (schwer) aufgaben.push({
      teile: [`Welche Figur hat ${A(k3)} ${E}? Figur `, '.'],
      luecken: [zahl(k3)],
      tipp: 'Zuerst das Startstück abziehen, dann durch den Zuwachs teilen.',
      hinweise: ['Wie bist du bei den Aufgaben davor vorgegangen?', 'Ziehe das Startstück ab und teile dann durch den Zuwachs.'],
    })
    if (niveau === 'mittel') {
      aufgaben.push({
        teile: [`Eine Figur hat ${A(k2)} ${E}. Was rechnest du zuerst? `, ''],
        luecken: [{ art: 'wahl', optionen: r.mischen([`${A(k2)} − ${s0}`, `${A(k2)} + ${s0}`, `${A(k2)} ÷ ${z}`, `${A(k2)} ⋅ ${z}`]), richtig: `${A(k2)} − ${s0}` }],
        tipp: 'Das Startstück gehört nicht zum Teil mit n.',
        hinweise: ['Welcher Teil des Terms hat noch kein n?'],
      })
    } else {
      const zahlN = A(k) + r.int(1, Math.max(1, z - 1))
      aufgaben.push({
        teile: [`Gibt es eine Figur mit ${zahlN} ${E}? `, ''],
        luecken: [{ art: 'wahl', optionen: r.mischen(['Nein, die Zahl kommt in der Reihe nicht vor.', `Ja, Figur ${k}.`, `Ja, Figur ${k + 1}.`, 'Das kann man nicht sagen.']), richtig: 'Nein, die Zahl kommt in der Reihe nicht vor.' }],
        tipp: `Ziehe ${s0} ab und teile durch ${z}. Kommt eine ganze Zahl heraus?`,
        hinweise: ['Ziehe zuerst das Startstück ab.', 'Teile durch den Zuwachs. Bleibt ein Rest?'],
      })
    }
    fuehre(aufgaben, niveau)
    if (niveau === 'mittel') aufgaben[0].beispiel = `Beispiel mit anderen Zahlen: Für ${termText(eB, sB)} hat eine Figur ${eB * 5 + sB}. Ohne Startstück sind es ${eB * 5 + sB} − ${sB} = ${eB * 5}. Das sind 5 ⋅ ${eB}, also Figur 5.`
    return {
      bild: { art: 'zahlen', reihen: [{ name: '', zahlen: [1, 2, 3, 4].map(A) }] },
      bildText: 'Eine Zahlenreihe ohne Bild',
      rede: `Der Term ${T} gehört zu dieser Reihe. Jetzt ist die Zahl gegeben und du suchst die Figurnummer.`,
      auftrag: 'Finde die Figur zur Zahl.',
      aufgaben,
      lob: 'Merke dir: Zuerst das Startstück abziehen, dann durch den Zuwachs teilen.',
    }
  }

  /* nr === 5: Wer hat richtig eingesetzt? */
  const m = r.int(5, 9)
  const m2 = r.int(10, 14)
  const falsch = [
    { rechnung: `${z} + ${m} + ${s0} = ${z + m + s0}`, fehler: `Zwischen dem Zuwachs ${z} und der Figurnummer fehlt das ⋅.` },
    { rechnung: `${z} ⋅ (${m} + ${s0}) = ${z * (m + s0)}`, fehler: `Das Startstück ${s0} wurde nicht zuletzt dazugezählt.` },
    { rechnung: `${m} ⋅ ${s0} + ${z} = ${m * s0 + z}`, fehler: `Zuwachs ${z} und Startstück ${s0} wurden vertauscht.` },
    { rechnung: `${z} ⋅ ${m} = ${z * m}`, fehler: `Das Startstück ${s0} fehlt.` },
    { rechnung: `${z + s0} ⋅ ${m} = ${(z + s0) * m}`, fehler: 'Zuwachs und Startstück wurden zusammengezählt, bevor gerechnet wurde.' },
  ].filter((x) => Number(x.rechnung.split('= ')[1]) !== A(m))
  const richtigR = `${z} ⋅ ${m} + ${s0} = ${A(m)}`
  const gewaehlt = r.mischen(falsch).slice(0, 3)
  const aufgaben: RegelAufgabe[] = [{
    teile: [`Wer hat für Figur ${m} richtig eingesetzt? `, ''],
    luecken: [{ art: 'wahl', optionen: r.mischen([richtigR, ...gewaehlt.map((x) => x.rechnung)]), richtig: richtigR }],
    tipp: 'Für n steht die Figurnummer. Dann rechnest du ⋅ vor +.',
    hinweise: ['Welche Zahl ersetzt das n?', 'Zuwachs ⋅ Figurnummer. Das Startstück kommt am Ende dazu (+).'],
  }, {
    teile: [`Was ist bei ${gewaehlt[0].rechnung} falsch? `, ''],
    luecken: [{ art: 'wahl', optionen: r.mischen([gewaehlt[0].fehler, ...r.mischen(falsch.filter((x) => x !== gewaehlt[0]).map((x) => x.fehler)).slice(0, 3)]), richtig: gewaehlt[0].fehler }],
    tipp: `Vergleiche mit dem Term ${T}.`,
    hinweise: ['Vergleiche Zahl für Zahl mit dem Term.', 'Achte auf das Zeichen zwischen den Zahlen.'],
  }, {
    teile: [`Rechne selbst richtig: Für Figur ${m2} ist ${z} ⋅ ${m2} + ${s0} = `, '.'],
    luecken: [zahl(A(m2))],
    tipp: 'Rechne zuerst ⋅, dann +.',
    hinweise: ['Was rechnest du zuerst: ⋅ oder +?', 'Punkt vor Strich: Rechne zuerst ⋅. Zähle dann das Startstück dazu (+).'],
  }]
  {
    const m3 = r.wahl([5, 6, 7, 8, 9].filter((x) => x !== z && x !== s0))
    aufgaben.push({
      teile: [`Richtig ist: ${z} ⋅ ${m3} + ${s0} = `, '.'],
      luecken: [zahl(A(m3))],
      tipp: 'Rechne zuerst ⋅, dann +.',
      hinweise: ['Was rechnest du zuerst: ⋅ oder +?', 'Punkt vor Strich: Rechne zuerst ⋅. Zähle dann das Startstück dazu (+).'],
    })
    const lena = 'Sie hat für n den Zuwachs eingesetzt.'
    aufgaben.push({
      teile: [`Lena rechnet für Figur ${m3}: ${z} ⋅ ${z} + ${s0} = ${z * z + s0}. Ihr Fehler: `, ''],
      luecken: [{ art: 'wahl', optionen: r.mischen([lena, z === s0 ? 'Sie hat die Figurnummer vergessen.' : 'Sie hat für n das Startstück eingesetzt.', 'Sie hat das n weggelassen.', 'Sie hat richtig gerechnet.']), richtig: lena }],
      tipp: `Für n gehört die Figurnummer ${m3} hin.`,
      hinweise: ['Welche Zahl steht an der Stelle von n?'],
    })
  }
  if (schwer) aufgaben.push({
    teile: [''],
    luecken: [],
    tipp: '',
    hinweise: ['Was bedeutet das n im Term?'],
    frei: {
      aufgabe: `Erkläre mit eigenen Worten, wie man in ${T} eine Zahl einsetzt.`,
      muster: 'Man ersetzt das n durch die Figurnummer. Dann rechnet man zuerst ⋅ und zählt danach das Startstück dazu (+).',
      vergleich: 'Sagt dein Satz dasselbe? Achte darauf, dass du das Ersetzen von n und die Reihenfolge beim Rechnen nennst.',
    },
  })
  fuehre(aufgaben, niveau)
  if (niveau === 'mittel') aufgaben[0].beispiel = `Beispiel mit anderen Zahlen: Für ${termText(eB, sB)} und Figur 3 stimmt ${eB} ⋅ 3 + ${sB} = ${eB * 3 + sB}. Bei ${eB} + 3 + ${sB} fehlt das ⋅.`
  return {
    bild: bildKlein,
    bildText,
    rede: `Vier Kinder haben in ${T} eine Zahl eingesetzt. Nur ein Kind hat richtig gerechnet.`,
    auftrag: 'Finde die richtige Rechnung und den Fehler.',
    aufgaben,
    lob: 'Merke dir: Setze die Figurnummer für n ein. Rechne ⋅ vor +.',
  }
}

/** Hängt den Übungsvorschlag an eine Station: Die Übung ist dieselbe Aufgabe aus einer neu gewürfelten Station (andere Zahlen, eigenes Bild). */
export function mitErsatz(reg: Regel, neu: (samen: number) => Regel, samen: number): Regel {
  const ersatz = (von: number, k: number): Regel | null => {
    const orig = reg.aufgaben[von]
    if (!orig || orig.frei) return null
    const form = (x: RegelAufgabe) => x.luecken.map((l) => l.art).join(',')
    const wert = (x: RegelAufgabe) => `${x.teile.join('|')}#${x.luecken.map((l) => l.richtig).join('|')}`
    for (let t = 0; t < 40; t++) {
      const n = neu(samen * 31 + 7919 * (k + 1) + 101 * t + 13)
      /* Gleiche Nummer mit gleicher Form; sonst die erste Aufgabe gleicher Form (manche Stationen würfeln die Art der Aufgabe) */
      const alle = [n.aufgaben[von], ...n.aufgaben].filter((x): x is RegelAufgabe => !!x && !x.frei && wert(x) !== wert(orig))
      const a = alle.find((x) => form(x) === form(orig)) ?? (t >= 20 ? alle.find((x) => x.luecken.length === orig.luecken.length) : undefined) ?? (t >= 35 ? alle[0] : undefined)
      if (!a) continue
      return { ...n, einstieg: undefined, vorfuehrung: undefined, aufgaben: [a], lob: 'Gut geübt.', ersatz: undefined }
    }
    return null
  }
  return { ...reg, ersatz }
}

const ZUSAMMEN_4 = ['Für n setzt du die Figurnummer ein.', 'Dann rechnest du zuerst ⋅ und danach +.']
/** Schritt 4: Zahlen einsetzen (nur mittel und schwer) */
export function einsetzenSchritt(kind: string, niveau: NiveauL1, seeds: Seeds): Schritt {
  const titel = ['Von n zur Zahl', 'Einsetzen und prüfen', 'Weit entfernte Figuren', 'Rückwärts: Welche Figur?', 'Wer hat richtig eingesetzt?']
  return {
    id: 'schritt-4', lernziel: 'tv-2-4', titel: 'Zahlen einsetzen', zusammenfassung: ZUSAMMEN_4,
    stationen: ([1, 2, 3, 4, 5] as const).map((n) => ({ id: `e${n}`, titel: titel[n - 1], lernziel: 'tv-2-4', regel: mitErsatz(einsetzenStation(n, kind, seeds[`e${n}`] ?? 1, niveau), (sm) => einsetzenStation(n, kind, sm, niveau), seeds[`e${n}`] ?? 1) })),
  }
}

const ZUSAMMEN_3 = ['Der Term sagt, wie viele du bei Figur n hast.', 'Er heisst Zuwachs, dann n, dann + Startstück, zum Beispiel 3n+1.']
/** Schritt 3: Die Regel als Term schreiben */
export function termSchritt(kind: string, niveau: NiveauL1, seeds: Seeds): Schritt {
  const titel = ['Die Rechnung für eine Figur', 'Dieselbe Rechnung, andere Figuren', 'Der Buchstabe n', 'Term prüfen', 'Wer hat den richtigen Term?', 'Dein eigener Term']
  return {
    id: 'schritt-3', lernziel: 'tv-3-2', titel: 'Die Regel als Term schreiben', zusammenfassung: ZUSAMMEN_3,
    stationen: ([1, 2, 3, 4, 5, 6] as const).map((n) => ({ id: `d${n}`, titel: titel[n - 1], lernziel: 'tv-3-2', regel: mitErsatz(termStation(n, kind, seeds[`d${n}`] ?? 1, niveau), (sm) => termStation(n, kind, sm, niveau), seeds[`d${n}`] ?? 1) })),
  }
}

/** Vier verschiedene Zuwachs-Karten: die beiden richtigen und zwei Ablenker (gemischt) */
function kartenZuwachs(r: ReturnType<typeof zufall>, kA: number, kB: number): string[] {
  const karten = [kA, kB]
  for (const f of r.mischen([kA + 1, kB + 1, kA - 1, kB - 1, kA + 2, kB + 2])) if (karten.length < 4 && f >= 1 && !karten.includes(f)) karten.push(f)
  return r.mischen(karten).map(String)
}

/** Schritt 2: Die Regel beschreiben (bisher Teil 1: Stationen c1 bis c4) */
export function regelSchritt(kind: string, niveau: NiveauL1, seeds: Seeds): Schritt {
  const titel = ['Die Regel erkennen', 'Die Regel aus Zahlen', 'Die Regel in Worten', 'Zwei Reihen vergleichen', 'Rückwärts rechnen', 'Wer hat recht?', 'Mit der Regel weiterrechnen', 'Das hast du gelernt']
  return {
    id: 'schritt-2', lernziel: 'tv-1-2', titel: 'Die Regel beschreiben',
    zusammenfassung: ['Die Regel sagt, wie viel von Figur zu Figur dazukommt.', 'Das Startstück bleibt in jeder Figur gleich.'],
    stationen: ([1, 2, 3, 4, 5, 6, 7, 8] as const).map((n) => ({ id: `c${n}`, titel: titel[n - 1], lernziel: 'tv-1-2', regel: mitErsatz(regelStation(n, kind, seeds[`c${n}`] ?? 1, niveau), (sm) => regelStation(n, kind, sm, niveau), seeds[`c${n}`] ?? 1) })),
  }
}
