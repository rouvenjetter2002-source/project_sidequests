import type { TrickSchritt } from './trick'
import type { SpracheSpiel } from './spracheSpiel'
import type { WinkelSpiel } from './winkelSpiel'
import type { FlaechenSpiel } from './flaechenSpiel'
import type { TeilerSpiel } from './teilerSpiel'
import type { WurzelSpiel } from './wurzelSpiel'
import type { GleichungSpiel } from './gleichungSpiel'
import type { DezimalSpiel } from './dezimalSpiel'
import type { NegativSpiel } from './negativSpiel'
import type { GrundStrategieSchritt } from './grundStrategien'
import type { Rechenmaschine, Rechenwege } from './grundRueckwaerts'
import type { Rechenstein } from './grundRechenweg'
/* Datentypen der Plattform. Später kommen dieselben Daten aus Supabase. */
import type { NeueArtId } from './arten'
import type { HoelzchenForm } from './hoelzchen'

export type Id = string

export interface Klasse {
  id: Id
  name: string
}

/** Wann muss ein Kind nach einer falschen Antwort die Erklärung ansehen? */
export type ErklaerungPflicht = 'immer' | 'erstesMal' | 'freiwillig'

export type HandyModus = 'hinweis' | 'sperren' | 'aus'

/** Einstellungen der Lehrperson für eine Klasse */
export interface KlassenEinstellung {
  /** Was sehen Kinder beim Öffnen von «Lernen» auf einem Handy? */
  handyModus: HandyModus
  /** immer = jedes Mal, erstesMal = nur beim ersten Mal pro Aufgabenart, freiwillig = nie Pflicht */
  erklaerungPflicht: ErklaerungPflicht
  /** Countdown pro Erklärungs-Karte: 1 = so lang wie die Animation, 2 = doppelt so lang */
  erklaerungFaktor: number
}

export interface Schueler {
  id: Id
  name: string
  benutzername: string
  /** Nur erfundene Beispiel-Passwörter. Später nie im Klartext gespeichert. */
  passwort: string
  klasseId: Id
  sterne: number
  coins: number
  /** Datum und Zeit als ISO-Text, z. B. 2026-11-30T14:05:00 */
  zuletztAktiv: string | null
  /** Name, den die Lehrperson festlegt und der in der Spielwelt erscheint (z. B. «Glitch») */
  spielername: string
  /** Tage in Folge, an denen geübt wurde */
  serie: number
  /** Name der Spielfigur (Schlüssel für das Bild), null = noch keine */
  figur: string | null
  /** Hintergrundbild der Spielerkarte (Schlüssel), null = keines */
  hintergrund: string | null
  /** Bilderrahmen um die Figurenkarte (Schlüssel) */
  rahmen: string | null
  /** Aussehen des Namens auf der Spielerkarte */
  namenStil: NamenStil
}

export type NamenStil = 'schlicht' | 'neon' | 'eis' | 'gold' | 'lava' | 'galaxie'

/** Farbe eines Kurses. Die vier Standard-Fächer haben feste Farben, eigene Kurse wählt die Lehrperson. */
export type KursFarbe = 'mathe' | 'deutsch' | 'englisch' | 'franzoesisch' | 'tuerkis' | 'rosa' | 'gold' | 'rot' | 'indigo' | 'oliv' | `#${string}`

export interface Fach {
  id: Id
  name: string
  istEigenerKurs: boolean
  farbe: KursFarbe
  /** Bei eigenen Kursen: wer ihn erstellt hat (z. B. «Frau Keller») */
  von: string | null
}

export interface Thema {
  id: Id
  fachId: Id
  name: string
  /** Dieses Thema gibt es nur bei «Lernen», nie bei Sidequests (kein Rang, keine Sterne) */
  nurLernen?: boolean
}

/** Stufe 1 (Bronze) bis 7 (Champion) */
export type Stufe = 1 | 2 | 3 | 4 | 5 | 6 | 7

import type { FlammenStand } from './flamme'

export const RAENGE = ['Bronze', 'Silber', 'Gold', 'Platin', 'Smaragd', 'Diamant', 'Champion'] as const
export type Rang = (typeof RAENGE)[number]

export interface Fortschritt {
  schuelerId: Id
  themaId: Id
  /** 0 bis 100 */
  prozent: number
  stufe: Stufe
  geloest: number
  gesamt: number
}

export interface SchuelerDetail {
  schueler: Schueler
  fortschritt: Fortschritt[]
}

/** Was ein Kind über sich selbst sehen darf. Bewusst ohne Passwort und echten Namen. */
export type SchuelerOeffentlich = Pick<
  Schueler,
  'id' | 'spielername' | 'sterne' | 'coins' | 'serie' | 'figur' | 'hintergrund' | 'rahmen' | 'namenStil'
>

export interface KursStand {
  fachId: Id
  name: string
  istEigenerKurs: boolean
  farbe: KursFarbe
  /** 0 bis 100 */
  prozent: number
  sterne: number
  sterneMax: number
  /** Bonussterne aus allen Themen, zusätzlich zu «sterne» */
  bonus: number
  /** In so vielen Themen kann das Kind gerade einen Bonusstern holen */
  bonusBereit: number
}

/** Ein Bereich, den das Kind zuletzt geöffnet hat (für «Zuletzt» auf der Startseite) */
export interface ZuletztEintrag {
  /** Eindeutig pro Bereich, damit er nicht doppelt vorkommt */
  id: string
  titel: string
  /** Zum Beispiel «Mathe · Lernen» */
  unter: string
  farbe: KursFarbe
  /** Wohin ein Klick führt */
  pfad: string
  /** Wann zuletzt geöffnet (Millisekunden) */
  zeit: number
}

export interface ZuletztGespielt {
  themaId: Id
  themaName: string
  fachId: Id
  fachName: string
  istEigenerKurs: boolean
  farbe: KursFarbe
  prozent: number
  /** Wie viele von 7 Sternen erreicht wurden (0 bis 7) */
  sterne: number
}

export interface Abzeichen {
  id: Id
  name: string
}

/** Ein Thema auf der Fach-Seite eines Kindes */
export interface ThemaStand {
  themaId: Id
  name: string
  /** Aktuelle Stufe, 1 bis 7 (Stufe = Schwierigkeit; 7 Stufen = 7 Ränge) */
  stufe: Stufe
  /** Fortschritt in der aktuellen Stufe, 0 bis 100. Bei 100 gibt es einen Stern. */
  prozent: number
  /** Verdiente Sterne, 0 bis 7 (ein Stern pro geschaffte Stufe) */
  sterne: number
  /** So viele Sterne gibt es in diesem Thema für dieses Kind (stellt die Lehrperson pro Klasse ein; leer = 7) */
  max?: number
  /** Bonussterne in diesem Thema (zählen nicht für den Rang im Fach) */
  bonus?: number
  /** Ab diesem Tag («2026-12-29») gibt es den nächsten Bonusstern. Leer = noch nicht alle 7 Sterne */
  bonusAb?: string | null
  /** Hier gibt es noch keine Aufgaben: Das Thema steht grau unter «Kommt bald» und zählt weder für den Rang noch für die Sterne */
  leer?: boolean
  /** Das nächste Level hat noch keine Aufgaben: Den nächsten Stern gibt es hier erst später («Level 4 kommt bald») */
  levelFehlt?: boolean
}

/** Ein Kurs auf der Seite «Alle Kurse» */
export interface KursUebersicht {
  fachId: Id
  name: string
  istEigenerKurs: boolean
  farbe: KursFarbe
  von: string | null
  /** 0 bis 100 */
  prozent: number
  rang: Rang | null
  sterne: number
  sterneMax: number
  /** Bonussterne aus allen Themen, zusätzlich zu «sterne» */
  bonus: number
  /** In so vielen Themen kann das Kind gerade einen Bonusstern holen */
  bonusBereit: number
}

/** Alles, was die Fach-Seite eines Kindes braucht */
export interface SchuelerFach {
  fachId: Id
  name: string
  istEigenerKurs: boolean
  farbe: KursFarbe
  /** Rang im Fach: gilt, wenn in ALLEN Themen mindestens so viele Sterne da sind. null = noch kein Rang */
  rang: Rang | null
  sterne: number
  sterneMax: number
  /** Bonussterne aus allen Themen, zusätzlich zu «sterne» */
  bonus: number
  /** In so vielen Themen kann das Kind gerade einen Bonusstern holen */
  bonusBereit: number
  themen: ThemaStand[]
}

/** Wie eine Aufgabe beantwortet wurde (für Quests) */
export interface AntwortArt {
  /** Erst beim zweiten Versuch richtig */
  zweiter?: boolean
  /** Vertiefen in «Lernen»: zählt für die Flamme, aber nicht für Quests */
  vertiefen?: boolean
}

/** Alles, was die Startseite eines Kindes braucht */
export interface SchuelerStart {
  schueler: SchuelerOeffentlich
  /** Der Rang gilt pro Fach (z. B. «Mathematik: Silber»). null = noch kein Rang */
  rang: { fachName: string; rang: Rang } | null
  kurse: KursStand[]
  zuletzt: ZuletztGespielt[]
  abzeichen: Abzeichen[]
  /** Die Flamme mit der laufenden Woche */
  flamme: FlammenStand
}

/** Eine Zeile der Rangliste */
export interface RanglistenEintrag {
  platz: number
  schuelerId: Id
  spielername: string
  figur: string | null
  hintergrund: string | null
  rahmen: string | null
  namenStil: NamenStil
  rang: { fachName: string; rang: Rang } | null
  abzeichen: Abzeichen[]
  sterne: number
  /** Flamme: geschaffte Wochen */
  serie: number
  coins: number
  /** true = das ist das Kind, das die Rangliste ansieht */
  ich: boolean
}

export type RanglistenZeitraum = 'gesamt' | 'letzte30'

export interface Rangliste {
  /** Alle Klassen, zwischen denen man wechseln kann. Leer = kein Wechsel (Kind mit nur einer Klasse). */
  klassen: Klasse[]
  klasseId: Id
  klasseName: string
  /** Wie viele Spieler die Klasse insgesamt hat (angezeigt werden nur die besten 5) */
  anzahl: number
  /** Die besten 5 */
  eintraege: RanglistenEintrag[]
  /** Der eigene Platz, falls er nicht unter den besten 5 ist (sonst null) */
  ich: RanglistenEintrag | null
}

export interface RanglistenAnsicht {
  /** Lehrperson: echte Namen, alle Klassen. Sonst sieht ein Kind nur sich selbst (Beispieldaten). */
  lehrperson: boolean
  klasseId?: Id
}

/** Eine Antwortmöglichkeit mit ihrem kurzen Feedback (ein Satz, wenn man sie wählt) */
export interface AufgabeAntwort {
  /** Antworttext. Bei einer Bild-Antwort leer lassen. */
  text: string
  /** Bild-Antwort: fertig gezeichnetes SVG (statt Text) */
  svg?: string
  /** Beschreibung des Antwort-Bildes in Worten */
  alt?: string
  /** Bei der richtigen Antwort: kurze Bestätigung. Bei einer falschen: der typische Denkfehler. Darf leer sein. */
  feedback: string
}

export interface AufgabeBild {
  /** Dateiname in src/assets/aufgaben (ohne .svg). Entweder «name» oder «svg» ist gesetzt. */
  name?: string
  /** Fertig gezeichnete Grafik als SVG-Text, zum Beispiel aus einer Vorlage. Wird nur als Bild angezeigt. */
  svg?: string
  /** Adresse eines hochgeladenen Bildes (eigene Aufgaben der Lehrperson) */
  url?: string
  /** Breites Bild (zum Beispiel ein Geodreieck): steht gross unter der Frage statt daneben */
  breit?: boolean
  /** Beschreibung in Worten, für Kinder mit Sehschwäche */
  alt: string
}

/** Ein Bild, das in der Erklärung animiert wird. Zeigt einen Kreis, Streifen oder ein Rechteck mit n Teilen, k davon gefärbt. */
export interface ErklaerungsBild {
  art: 'kreis' | 'streifen' | 'rechteck'
  n: number
  k: number
  /** alle = Teile durchzählen, gefaerbt = gefärbte zählen, bruch = Bruch zusammensetzen, merke = Zähler und Nenner benennen */
  phase: 'alle' | 'gefaerbt' | 'bruch' | 'merke'
}

/** Die Erklärung nach einer falschen Antwort: eine Karte pro Schritt, am Ende der Merksatz */
/** Bild zum Vergleichen: Streifen untereinander, alle mit n gleich grossen Teilen und «zahlen[i]» gefärbten. */
export interface ErklaerungsVergleich {
  n: number
  zahlen: number[]
  /** true = der grösste Bruch ist gesucht, false = der kleinste */
  gross: boolean
  /** Ohne Animation (zum Beispiel auf der Merke-Karte) */
  ruhig?: boolean
  /** Gleicher Zähler: pro Streifen ein eigener Nenner; dann sind «zahlen» überall gleich und «gross» fragt nach dem grösseren Bruch */
  nenner?: number[]
  /** Ein Streifen mit Mittellinie: Ist der Bruch kleiner als, genau oder grösser als die Hälfte? (zahlen[0] von n) */
  haelfte?: boolean
}
/** Bild zum Zahlenstrahl: n Abschnitte zwischen 0 und 1, der Punkt liegt nach z Abschnitten. */
export interface ErklaerungsZahlenstrahl {
  n: number
  z: number
  /** ablesen: Abschnitte zählen, dann bis zum Punkt (Standard). zaehlen: nur die Abschnitte zählen. rest: auch den Rest bis 1 zeigen. */
  modus?: 'ablesen' | 'zaehlen' | 'rest'
  /** Ohne Animation (zum Beispiel auf der Merke-Karte) */
  ruhig?: boolean
}
/**
 * Bild zum gleichen Nenner (Level 4): zwei Brüche a und b, gemeinsamer Nenner kgv.
 * reihe-a / reihe-b: die Zahlenreihe des ersten / zweiten Nenners entsteht. gemeinsam: beide Reihen stehen da, die erste gleiche Zahl leuchtet.
 * reihen: beide Reihen entstehen, dann leuchtet die gleiche Zahl. erweitern: beide Brüche werden auf den gemeinsamen Nenner umgeschrieben (Pfeil «· f»).
 * vergleich: die umgeschriebenen Brüche, die Zähler leuchten, dazwischen erscheint > < oder =. fertig: beide Brüche mit gleichem Nenner.
 */
export interface ErklaerungsGleichnenner {
  phase: 'reihe-a' | 'reihe-b' | 'gemeinsam' | 'reihen' | 'erweitern' | 'vergleich' | 'fertig'
  a: { z: number; n: number }
  b: { z: number; n: number }
  /** Mehr als zwei Brüche (zum Beispiel beim Ordnen): Dann gilt diese Liste statt a und b. Bei «vergleich» steht sie vom kleinsten zum grössten Bruch. */
  liste?: { z: number; n: number }[]
  kgv: number
  /** Nur bei «vergleich»: > heisst, der linke Bruch ist grösser */
  zeichen?: '>' | '<' | '='
  /** Ohne Animation (zum Beispiel auf der Merke-Karte) */
  ruhig?: boolean
}
/**
 * Bild zum Addieren von Brüchen mit gleichem Nenner: Streifen mit n Teilen.
 * zeigen: erster Bruch (a Teile, blau) und zweiter Bruch (b Teile, rosa) untereinander. zusammen: Die Teile rutschen in einen dritten Streifen.
 * ergebnis: Der Streifen mit allen Teilen und die Rechnung. Ohne Animation: «ruhig».
 */
export interface ErklaerungsAddieren {
  n: number
  a: number
  b: number
  phase: 'zeigen' | 'zusammen' | 'bleibt' | 'ergebnis'
  /** «minus»: Es sind a Teile da, b davon werden weggenommen (zusammen = wegnehmen). Sonst wird addiert. */
  op?: 'minus'
  /** Malnehmen: Es gibt `mal` Reihen mit je a gefärbten Teilen (b ist dann 0). Zusammen = alle Teile rutschen in eine Reihe. */
  mal?: number
  /** Teilen: {a|n} geteilt durch `durch`. Ist a nicht durch `durch` teilbar, wird jedes Teil in `durch` kleinere Teile geschnitten (zusammen), sonst werden die a Teile auf Gruppen verteilt. bleibt: Nur ein Teil (eine Gruppe) bleibt gefärbt. */
  durch?: number
  /** Bruch mal Bruch: Rechteck mit a von n Spalten (blau) und `flaeche.z` von `flaeche.n` Zeilen (rosa). zusammen = beide Farben, bleibt = nur das Gemeinsame bleibt, ergebnis = Ergebnis. */
  flaeche?: { n: number; z: number }
  /** Bruch durch Bruch: a Teile (von n) werden in Gruppen zu je b Teilen eingeteilt. zusammen = Gruppen mit Zahlen, ergebnis = Gruppen und Ergebnis. */
  passt?: boolean
  ruhig?: boolean
}
/**
 * Rechnen mit Brüchen als Zahlen-Animation (Level 6).
 * ganze: Die Zahl `ganz` wird zum Bruch {ganz|1}.
 * kehr: {a} geteilt durch {b}. Zähler und Nenner von b tauschen den Platz, aus «:» wird «·». Ohne a: nur der Kehrbruch von b.
 * umrechnen: Die ganze Zahl `ganz` wird in Teile umgerechnet: ganz = {b.z|b.n} (b.z = ganz mal b.n).
 * gruppen: Der unechte Bruch a: Der Zähler wird in Gruppen von der Grösse des Nenners geteilt. Jede Gruppe ist ein Ganzes, der Rest bleibt übrig.
 * gemischt: {a} = ganze Zahl und Rest.
 * umwandeln: Zwei gemischte Zahlen (`gemischt`) werden in unechte Brüche umgewandelt, `zeichen` ist das Rechenzeichen dazwischen.
 * ausdruck: Eine Rechnung mit drei Brüchen. Das Paar ab `zuerst` (0 oder 1) leuchtet auf: «Das kommt zuerst».
 * plus / minus: {a} plus oder minus {b} mit gleichem Nenner. Oben wird gerechnet, unten bleibt der Nenner.
 * mal: {a} mal {b}. Oben mal oben, unten mal unten. Mit «kuerzen» wird das Ergebnis zum Schluss gekürzt (n = 1: eine ganze Zahl).
 */
export interface ErklaerungsRechnen {
  szene: 'ganze' | 'kehr' | 'mal' | 'plus' | 'minus' | 'wort' | 'umrechnen' | 'gruppen' | 'gemischt' | 'umwandeln' | 'ausdruck' | 'prozent' | 'woerter' | 'fehlt'
  a?: { z: number; n: number }
  b?: { z: number; n: number }
  /** fehlt: Das Ergebnis der Gleichung. Der Bruch, der fehlt (a, b oder c nicht angegeben), wird als «?» gezeigt. */
  c?: { z: number; n: number }
  /** fehlt: Dieser Teil der Gleichung wird als Fehler markiert. Mit Zeichen «=» gibt es nur a (mit `ganz`) und c. */
  markiere?: 'a' | 'b' | 'c'
  ganz?: number
  /** wort: Das Schlüsselwort aus dem Satz und das Rechenzeichen, das daraus wird */
  wort?: string
  zeichen?: string
  /** woerter: Mehrere Schlüsselwörter untereinander, jedes mit seinem Rechenzeichen */
  liste?: { wort: string; zeichen: string }[]
  gemischt?: { g: number; z: number; n: number }[]
  ausdruck?: { brueche: { z: number; n: number }[]; zeichen: string[]; klammer?: boolean; zuerst: 0 | 1 }
  kuerzen?: { z: number; n: number }
  /** Ohne Animation (Endbild), zum Beispiel auf der Merke-Karte */
  ruhig?: boolean
}
/** Eine Reihe Kreise mit Bruch und Wort darunter (zum Beispiel Hälfte, Drittel, Viertel) */
export interface ErklaerungsReihe {
  faelle: { z: number; n: number; wort?: string }[]
  /** Ohne Animation (Endbild) */
  ruhig?: boolean
}
/** Zahlenstrahl von 0 bis 1 mit n Abschnitten und einem Punkt nach z Abschnitten. frage = anderer Zahlenstrahl für die Mini-Frage. */
export interface ErklaerungsStrahlMitmach {
  n: number
  z: number
  frage: { n: number; z: number }
}
/** Bruch einer Menge: n Dinge in d gleiche Gruppen. frage = andere Dinge und Zahlen für die Mini-Frage. */
export interface ErklaerungsMengeMitmach {
  art: 'apfel' | 'kugel' | 'stern'
  n: number
  d: number
  frage: { art: 'apfel' | 'kugel' | 'stern'; n: number; d: number }
}
/**
 * Erweitern oder Kürzen mit einem Streifen. Der kleine Bruch ist k/n, der feine Bruch (k ⋅ f)/(n ⋅ f).
 * Beim Erweitern wird k/n zum feinen Bruch, beim Kürzen der feine Bruch zu k/n. frage = andere Zahlen für die Mini-Frage.
 */
export interface ErklaerungsErweiternMitmach {
  art: 'erweitern' | 'kuerzen'
  n: number
  k: number
  f: number
  frage: { n: number; k: number; f: number }
}
/** Addieren (a/n + b/n) oder Subtrahieren (a/n − b/n) mit gleichem Nenner. frage = andere Zahlen für die Mini-Frage. */
export interface ErklaerungsRechnenMitmach {
  /** plus/minus: a/n ± b/n. mal: b-mal a/n. geteilt: a/n : b (a durch b teilbar). */
  op: 'plus' | 'minus' | 'mal' | 'geteilt' | 'schnitt'
  n: number
  a: number
  b: number
  frage: { n: number; a: number; b: number }
}
/** Bruch mal Bruch: z1/n1 ⋅ z2/n2 als Rechteck. frage = andere Zahlen für die Mini-Frage. */
export interface ErklaerungsFlaecheMitmach {
  n1: number
  z1: number
  n2: number
  z2: number
  frage: { n1: number; z1: number; n2: number; z2: number }
}
/** Bruch durch Bruch mit gleichem Nenner: a/n : b/n, a ist ein Vielfaches von b (a < n). frage = andere Zahlen. */
export interface ErklaerungsTeilenMitmach {
  n: number
  a: number
  b: number
  frage: { n: number; a: number; b: number }
}
/** Mitmach-Erklärung aus Karten mit je einer Auswahlfrage. Die letzte Karte ist die Mini-Frage («Jetzt du!»). */
export interface ErklaerungsWahlMitmach {
  karten: {
    titel: string
    grafik?: { svg: string; alt: string }
    /** Die Rechnung oder der Satz, um den es geht */
    satz: string
    optionen: string[]
    richtig: number
    /** Kurzer Tipp nach dem ersten Fehler */
    tipp: string
    /** Erklärung nach der richtigen Antwort (oder nach dem zweiten Fehler) */
    erklaerung: string
    /** Hölzchen-Figuren über den Antworten (zeige = welche Figuren, hell = bei dieser Figur leuchten die neuen Hölzchen) */
    hoelzchen?: { form: HoelzchenForm; zeige: number[]; hell?: number }
    strahl?: HoelzchenStrahlDaten
  }[]
}
/** g z/n (g Ganze, z/n Rest) und Z/n: «unecht» = von g z/n zu Z/n, «gemischt» = von Z/n zu g z/n. frage = andere Zahlen. */
export interface ErklaerungsUmwandelnMitmach {
  art: 'unecht' | 'gemischt'
  g: number
  z: number
  n: number
  frage: { g: number; z: number; n: number }
}
/**
 * Erklärung zum Mitmachen für «Figur legen»: Karte 1 zeigt, wie aus Figur 1 die Figur 2 wird.
 * Karte 2: Das Kind legt die neuen Hölzchen für Figur 3. Karte 3 («Jetzt du!»): andere Folge, das Kind legt die neuen Hölzchen für die Figur `frage.n`.
 */
export interface ErklaerungsHoelzchenMitmach {
  form: HoelzchenForm
  frage: { form: HoelzchenForm; n: number }
}

/**
 * Erklärung zum Mitmachen für «Wie viele kommen dazu?»: Das Kind tippt die neuen Hölzchen an (Figur 2 zu Figur 3),
 * tippt auf dem Zahlenstrahl ein, wie viele dazukommen, und löst «Jetzt du!» mit einer anderen Form.
 */
export interface ErklaerungsHoelzchenDazuMitmach {
  form: HoelzchenForm
  frage: { form: HoelzchenForm }
}

/**
 * Erklärung zum Mitmachen für «Wie viele Hölzchen?»: Das Kind springt auf dem Zahlenstrahl von Figur zu Figur,
 * dann tippt es in «Jetzt du!» die Hölzchenzahl einer weiter entfernten Figur einer anderen Form ein.
 */
export interface ErklaerungsHoelzchenWeiterMitmach {
  form: HoelzchenForm
  frage: { form: HoelzchenForm }
}

/** Erklärung zum Mitmachen für «Mit dem Term rechnen» (Lernziel tv-3-3): Zahl einsetzen (vorwärts), Rest abziehen und teilen (rückwärts). Alle Formen haben Hölzchen am Anfang. */
export interface ErklaerungsGraphMitmach {
  /** Karte 1 und 2: Hölzchenfolge dieser Form (Punkte setzen, Zuwachs erkennen) */
  form: HoelzchenForm
  /** Karte 3: andere Folge «an+b»; v dreht die Reihenfolge der Graphen */
  frage: { a: number; b: number; v: number }
}

export interface ErklaerungsAngebotMitmach {
  /** Wählt die Situationen und Zahlen (pro Kind anders) */
  v: number
}

export interface ErklaerungsGleichwertigMitmach {
  /** Wählt die Termpaare (pro Kind anders) */
  v: number
}

export interface ErklaerungsZusammenMitmach {
  /** Wählt die Terme (pro Kind anders) */
  v: number
}

export interface ErklaerungsStreckeMitmach {
  /** Wählt Buchstabe und Stücke (pro Kind anders) */
  v: number
}

export interface ErklaerungsKlammerMitmach {
  /** Wählt Buchstabe und Zahlen (pro Kind anders) */
  v: number
}

export interface ErklaerungsRechteckMitmach {
  /** Wählt Buchstabe und Zahlen (pro Kind anders) */
  v: number
}

export interface ErklaerungsReihenfolgeMitmach {
  /** Wählt Buchstabe und Zahlen (pro Kind anders) */
  v: number
}

export interface ErklaerungsFigurMitmach {
  /** Wählt Buchstabe und Zahlen (pro Kind anders) */
  v: number
}

export interface ErklaerungsFormelMitmach {
  /** Wählt Zahlen und Frage (pro Kind anders) */
  v: number
}

export interface ErklaerungsBruchTermMitmach {
  /** Wählt Zahlen (pro Kind anders) */
  v: number
}

export interface ErklaerungsUmstellenMitmach {
  /** Wählt Zahlen (pro Kind anders) */
  v: number
}

export interface ErklaerungsMehrBuchstabenMitmach {
  /** Wählt Zahlen (pro Kind anders) */
  v: number
}

export interface ErklaerungsPotenzMitmach {
  /** Wählt Zahlen (pro Kind anders) */
  v: number
}

export interface ErklaerungsHochzahlMitmach {
  /** Wählt Zahlen (pro Kind anders) */
  v: number
}

export interface ErklaerungsBeweisMitmach {
  /** Wählt Buchstabe und Zahlen (pro Kind anders) */
  v: number
}

export interface ErklaerungsBesondereFolgenMitmach {
  /** Wählt die Zahlen (pro Kind anders) */
  v: number
}

export interface ErklaerungsFlaechenTermMitmach {
  /** Wählt die Zahlen (pro Kind anders) */
  v: number
}

export interface ErklaerungsBinomMitmach {
  /** Wählt die Zahlen (pro Kind anders) */
  v: number
}

export interface ErklaerungsQuadratMitmach {
  /** Wählt die Zahlen (pro Kind anders) */
  v: number
}

export interface ErklaerungsFaktorMitmach {
  /** Wählt Buchstabe und Zahlen (pro Kind anders) */
  v: number
}

export interface ErklaerungsSituationMitmach {
  /** Wählt Situation und Zahlen (pro Kind anders) */
  v: number
}

export interface ErklaerungsTermRechnenMitmach {
  form: HoelzchenForm
  /** Karte 1 und 2 nutzen Figur «figur» der Form «form» */
  figur: number
  /** Karte 3: andere Form, gesucht ist die Figur mit der Nummer «figur» */
  frage: { form: HoelzchenForm; figur: number }
}

/** Erklärung zum Mitmachen für «Term entwickeln» (Lernziel tv-3-2): Zuwachs vor dem n, Rest hinten. Beide Formen haben Hölzchen am Anfang (Rest grösser als 0). */
export interface ErklaerungsTermEntwickelnMitmach {
  form: HoelzchenForm
  frage: { form: HoelzchenForm }
}

/** Erklärung zum Mitmachen für «Weit entfernte Figur» (Lernziel tv-3-1): weiterzeichnen, Sprünge zählen, Abkürzung rechnen. */
export interface ErklaerungsWeitFigurMitmach {
  form: HoelzchenForm
  /** Karte 3: andere Form und Nummer der gesuchten Figur */
  frage: { form: HoelzchenForm; figur: number }
}

/** Erklärung zum Mitmachen für «Welche Figur?»: springen bis zur Zielzahl, dann Schritte und Figurnummer eintippen. */
export interface ErklaerungsHoelzchenRueckMitmach {
  form: HoelzchenForm
  frage: { form: HoelzchenForm }
}

/** Erklärung zum Mitmachen für «Regel auswählen»: neue Hölzchen antippen, die Regel aufschreiben. */
export interface ErklaerungsHoelzchenRegelMitmach {
  form: HoelzchenForm
  frage: { form: HoelzchenForm }
}

/** Erklärung zum Mitmachen für «Tabelle ausfüllen»: Figuren zählen und eintragen, das Muster erkennen. */
export interface ErklaerungsHoelzchenTabelleMitmach {
  form: HoelzchenForm
  frage: { form: HoelzchenForm }
}

/** Erklärung zum Mitmachen für «Fehler in der Tabelle finden»: Schritte prüfen, die falsche Zahl suchen und verbessern. */
export interface ErklaerungsHoelzchenFehlerMitmach {
  form: HoelzchenForm
  frage: { form: HoelzchenForm }
}

/** Erklärung zum Mitmachen für «Rechnung mit Lücke»: Figur in Teile zerlegen, Rechnung aufschreiben, Lücke füllen. */
export interface ErklaerungsHoelzchenRechnungMitmach {
  form: HoelzchenForm
  frage: { form: HoelzchenForm }
}

/** Erklärung zum Mitmachen für «Gleichmässig oder immer schneller?»: form = schnell wachsende Folge (Karte 1 und 2), gleich = gleichmässige Folge (Karte 2), frage.form = Folge für «Jetzt du!» */
export interface ErklaerungsHoelzchenWachstumMitmach {
  form: HoelzchenForm
  gleich: HoelzchenForm
  frage: { form: HoelzchenForm }
}

/** Erklärung zum Mitmachen für die Zahlenreihe: start und sprung der Beispielreihe (Karte 1 und 2), frage = Reihe für «Jetzt du!» */
export interface ErklaerungsZahlenreiheMitmach {
  start: number
  sprung: number
  frage: { start: number; sprung: number; luecke: number }
}

/** Erklärung zum Mitmachen für «Zwei Angaben»: Beispiel und «Jetzt du!». Reihe der Hölzchenzahlen von Figur 1 bis 6: start (Figur 1), z (Zuwachs), a und b (bekannte Figuren), c (gesuchte Figur) */
export interface ErklaerungsZweiAngabenMitmach {
  beispiel: { start: number; z: number; a: number; b: number; c: number }
  frage: { start: number; z: number; a: number; b: number; c: number }
}

/** Erklärung zum Mitmachen für «Mias Fehler»: start (Figur 1), z (Zuwachs), n (gesuchte Figur, höchstens 6) */
export interface ErklaerungsMiaMitmach {
  beispiel: { start: number; z: number; n: number }
  frage: { start: number; z: number; n: number }
}

/** Erklärung zum Mitmachen für «Zwei Folgen vergleichen»: Figur 1 und Zuwachs von Folge A und B */
export interface ErklaerungsVergleichMitmach {
  beispiel: { a0: number; za: number; b0: number; zb: number }
  frage: { a0: number; za: number; b0: number; zb: number }
}

/** Erklärung zum Mitmachen für «Schachtel mit n Stiften»: beispiel (Karte 1: so viele Stifte liegen in der Schachtel), verteilen (Karte 2: k Schachteln mit je n Stiften, wie viele zusammen?), frage (Karte 3: k Schachteln, Gesamtzahl bekannt, n gesucht) */
export interface ErklaerungsSchachtelMitmach {
  beispiel: { n1: number }
  verteilen: { k: number; n: number }
  frage: { k: number; n: number }
}

/** Erklärung zum Mitmachen für «Term lesen»: k Schachteln mit n Stiften und r einzelne Stifte (Karte 1 und 2 zeigen das Beispiel, Karte 3 die Frage) */
export interface ErklaerungsTermMitmach {
  beispiel: { k: number; r: number }
  frage: { k: number; r: number }
}

/** Erklärung zum Mitmachen für «Satz zu Term»: Karte 1 und 2 zeigen das Beispiel (k Schachteln, r einzelne Stifte), Karte 3 die Frage */
export interface ErklaerungsSatzTermMitmach {
  beispiel: { k: number; r: number }
  frage: { k: number; r: number }
}

/** Erklärung zum Mitmachen für «Einsetzen»: Karte 1 füllt k Schachteln mit n Stiften, Karte 2 rechnet kn+r und kn−r (gleiche Schachteln), Karte 3 ist die Frage */
export interface ErklaerungsEinsetzenMitmach {
  eins: { k: number; n: number }
  rechnen: { k: number; n: number; r: number }
  frage: { k: number; n: number; r: number; minus: boolean }
}

/** Ein Bruch als Streifen: k gefärbte Teile von n */
export interface VergleichsBruch { k: number; n: number }
export interface ErklaerungsMitmachVergleich {
  /** «nenner»: gleicher Nenner (Zähler entscheidet). «zaehler»: gleicher Zähler (Nenner entscheidet). */
  art: 'nenner' | 'zaehler'
  /** Die zwei Brüche der Karten 1 und 2 (b ist der grössere) */
  a: VergleichsBruch
  b: VergleichsBruch
  /** Die Mini-Frage: andere Brüche. gross = true: «Welcher Bruch ist grösser?» */
  frage: { a: VergleichsBruch; b: VergleichsBruch; gross: boolean }
}
/**
 * Erklärung zum Mitmachen für «Bruch schreiben»: Das Kind tippt die Teile an, setzt Zähler und Nenner selbst ein und löst eine Mini-Frage.
 * n, k, form = das Bild der Aufgabe. frage = ein anderes Bild mit anderen Zahlen für die Mini-Frage.
 */
export interface ErklaerungsBruchSchreiben {
  form: 'kreis' | 'streifen' | 'rechteck'
  n: number
  k: number
  frage: { form: 'kreis' | 'streifen' | 'rechteck'; n: number; k: number }
}

export interface GrundMitmach {
  art: NonNullable<Aufgabe['rechenart']>
  /** Anfangsmenge und Änderung, bei Mal und Geteilt Schachteln und Inhalt pro Schachtel. */
  a: number
  b: number
  farbe: number
  rechnung: string
  /** Vorlage 1 startet mit dem Bild, Vorlage 2 mit der Rechnung. */
  original?: { svg: string; alt: string }
  /** In der schweren Ergänzungsaufgabe bereits gelegte oder gestrichene Plättchen. */
  schon: number
}

export type GrundUmformung =
  | { art: 'faktoren'; a: number; b: number; teiler: number }
  | { art: 'klammer' | 'runden'; a: number; b: number; faktor: number; minus: boolean }

export interface GrundProduktteile {
  a: number
  b: number
  faktor: number
  minus: boolean
  form: 'klammer' | 'verteilt'
}

export interface GrundZerlegung {
  art: 'mal' | 'geteilt'
  zahl: number
  ersterTeil: number
  faktor: number
  rueckwaerts?: boolean
}

export interface GrundAusgleich {
  a: number
  b: number
  rund: number
  einheit: 10 | 100
  art: 'plus' | 'minus'
}

export interface GrundGeschichte {
  art: GrundMitmach['art']
  a: number
  b: number
  satz: string
  suchfrage: string
  fokus: number
  /** Zwei Fragen zu den Angaben im Text und die Frage zum Ergebnis. */
  fragen?: string[]
  grund: string
  term: string
  /** Bei der Division ist die Gruppengrösse statt der Gruppenanzahl bekannt. */
  einpacken: boolean
}

export interface Erklaerung {
  grundStrategieMitmach?: GrundStrategieSchritt[]
  grundMaschineMitmach?: Rechenmaschine
  grundWegeMitmach?: Rechenwege
  grundUmformungMitmach?: GrundUmformung
  grundReihenfolgeMitmach?: { steine: Rechenstein[] }
  zerlegungMitmach?: GrundZerlegung
  ausgleichMitmach?: GrundAusgleich
  geschichteMitmach?: GrundGeschichte
  grundMitmach?: GrundMitmach
  /** Mitmach-Erklärung «Figur legen» (Hölzchen legen) */
  hoelzchenMitmach?: ErklaerungsHoelzchenMitmach
  /** Mitmach-Erklärung «Wie viele kommen dazu?» */
  hoelzchenDazuMitmach?: ErklaerungsHoelzchenDazuMitmach
  /** Mitmach-Erklärung «Wie viele Hölzchen?» */
  hoelzchenWeiterMitmach?: ErklaerungsHoelzchenWeiterMitmach
  /** Mitmach-Erklärung «Welche Figur?» */
  hoelzchenRueckMitmach?: ErklaerungsHoelzchenRueckMitmach
  /** Mitmach-Erklärung «Regel auswählen» */
  hoelzchenRegelMitmach?: ErklaerungsHoelzchenRegelMitmach
  /** Mitmach-Erklärung «Tabelle ausfüllen» */
  hoelzchenTabelleMitmach?: ErklaerungsHoelzchenTabelleMitmach
  /** Mitmach-Erklärung «Fehler in der Tabelle finden» */
  hoelzchenFehlerMitmach?: ErklaerungsHoelzchenFehlerMitmach
  /** Mitmach-Erklärung «Rechnung mit Lücke» */
  hoelzchenRechnungMitmach?: ErklaerungsHoelzchenRechnungMitmach
  /** Mitmach-Erklärung «Gleichmässig oder immer schneller?» */
  hoelzchenWachstumMitmach?: ErklaerungsHoelzchenWachstumMitmach
  /** Mitmach-Erklärung «Zahlenreihe mit Lücke» */
  zahlenreiheMitmach?: ErklaerungsZahlenreiheMitmach
  /** Mitmach-Erklärung «Zwei Angaben» */
  zweiAngabenMitmach?: ErklaerungsZweiAngabenMitmach
  miaMitmach?: ErklaerungsMiaMitmach
  vergleichMitmach?: ErklaerungsVergleichMitmach
  schachtelMitmach?: ErklaerungsSchachtelMitmach
  termMitmach?: ErklaerungsTermMitmach
  satzTermMitmach?: ErklaerungsSatzTermMitmach
  einsetzenMitmach?: ErklaerungsEinsetzenMitmach
  /** Mitmach-Erklärung «Weit entfernte Figur» */
  weitFigurMitmach?: ErklaerungsWeitFigurMitmach
  /** Mitmach-Erklärung «Term entwickeln» */
  termEntwickelnMitmach?: ErklaerungsTermEntwickelnMitmach
  /** Mitmach-Erklärung «Mit dem Term rechnen» */
  termRechnenMitmach?: ErklaerungsTermRechnenMitmach
  situationMitmach?: ErklaerungsSituationMitmach
  angebotMitmach?: ErklaerungsAngebotMitmach
  gleichwertigMitmach?: ErklaerungsGleichwertigMitmach
  zusammenMitmach?: ErklaerungsZusammenMitmach
  /** Mitmach-Erklärung: Strecken mit Buchstaben (Lernziel 4.3) */
  streckeMitmach?: ErklaerungsStreckeMitmach
  /** Mitmach-Erklärung: Klammern auflösen (Lernziel 5.1) */
  klammerMitmach?: ErklaerungsKlammerMitmach
  /** Mitmach-Erklärung: Rechteck teilen und Summe ablesen (Lernziel 5.2) */
  rechteckMitmach?: ErklaerungsRechteckMitmach
  /** Mitmach-Erklärung: Reihenfolge der Rechenschritte (Lernziel 5.3) */
  reihenfolgeMitmach?: ErklaerungsReihenfolgeMitmach
  /** Mitmach-Erklärung: Terme für Figuren aus mehreren Teilen (Lernziel 5.4) */
  figurMitmach?: ErklaerungsFigurMitmach
  /** Mitmach-Erklärung: Formeln lesen und Zahlen einsetzen (Lernziel 5.5) */
  formelMitmach?: ErklaerungsFormelMitmach
  /** Mitmach-Erklärung: Gemeinsame Faktoren herausziehen (Lernziel 6.3) */
  faktorMitmach?: ErklaerungsFaktorMitmach
  /** Mitmach-Erklärung: Quadratisch wachsende Folgen (Lernziel 6.1) */
  quadratMitmach?: ErklaerungsQuadratMitmach
  /** Mitmach-Erklärung: Binomische Formeln (Lernziel 6.2) */
  binomMitmach?: ErklaerungsBinomMitmach
  /** Mitmach-Erklärung: Flächen aus Teilen (Lernziel 6.4) */
  flaechenTermMitmach?: ErklaerungsFlaechenTermMitmach
  /** Mitmach-Erklärung: Besondere Folgen (Lernziel 6.5) */
  besondereFolgenMitmach?: ErklaerungsBesondereFolgenMitmach
  /** Mitmach-Erklärung: Mit einem Term zeigen, dass etwas immer stimmt (Lernziel 7.1) */
  beweisMitmach?: ErklaerungsBeweisMitmach
  /** Mitmach-Erklärung: Folgen mit n² und n³ (Lernziel 7.3) */
  hochzahlMitmach?: ErklaerungsHochzahlMitmach
  /** Mitmach-Erklärung: Potenzen (Lernziel 7.5) */
  potenzMitmach?: ErklaerungsPotenzMitmach
  /** Mitmach-Erklärung: Terme mit zwei Buchstaben (Lernziel 7.2) */
  mehrBuchstabenMitmach?: ErklaerungsMehrBuchstabenMitmach
  /** Mitmach-Erklärung: Formeln umstellen (Lernziel 7.6) */
  umstellenMitmach?: ErklaerungsUmstellenMitmach
  /** Mitmach-Erklärung: Brüche mit Buchstaben (Lernziel 7.4) */
  bruchTermMitmach?: ErklaerungsBruchTermMitmach
  /** Mitmach-Erklärung: Punkte im Graphen (Lernziel 3.4) */
  graphMitmach?: ErklaerungsGraphMitmach
  /** Erklärung zum Mitmachen (ersetzt die Karten; Live-Quiz und «kurz» zeigen weiter nur den Merksatz) */
  bruchSchreiben?: ErklaerungsBruchSchreiben
  /** Mitmach-Erklärung zum Vergleichen zweier Brüche (Streifen untereinander) */
  mitmachVergleich?: ErklaerungsMitmachVergleich
  /** Mitmach-Erklärung zum Zahlenstrahl (Abschnitte zählen, Zähler und Nenner) */
  strahlMitmach?: ErklaerungsStrahlMitmach
  /** Mitmach-Erklärung «Bruch einer Menge» (Gruppen bilden, eine Gruppe nehmen) */
  mengeMitmach?: ErklaerungsMengeMitmach
  /** Mitmach-Erklärung zum Erweitern oder Kürzen (Bild wird feiner oder gröber) */
  erweiternMitmach?: ErklaerungsErweiternMitmach
  /** Mitmach-Erklärung zum Addieren oder Subtrahieren (gleicher Nenner) */
  rechnenMitmach?: ErklaerungsRechnenMitmach
  /** Mitmach-Erklärung zu Bruch mal Bruch (Rechteck) */
  flaecheMitmach?: ErklaerungsFlaecheMitmach
  /** Mitmach-Erklärung zu Bruch durch Bruch (Wie oft passt er hinein? Kehrbruch) */
  teilenMitmach?: ErklaerungsTeilenMitmach
  /** Mitmach-Erklärung mit Auswahlfragen (Rechenart erkennen, Punkt vor Strich, Prozent) */
  wahlMitmach?: ErklaerungsWahlMitmach
  /** Mitmach-Erklärung: gemischte Zahl und unechter Bruch umwandeln */
  umwandelnMitmach?: ErklaerungsUmwandelnMitmach
  schritte: { titel: string; text: string; bild: ErklaerungsBild | null; rechnen?: ErklaerungsRechnen; vergleich?: ErklaerungsVergleich; zahlenstrahl?: ErklaerungsZahlenstrahl; menge?: ErklaerungsMenge; erweitern?: ErklaerungsErweitern; kette?: ErklaerungsKette; gleichnenner?: ErklaerungsGleichnenner; addieren?: ErklaerungsAddieren; reihe?: ErklaerungsReihe; maschine?: ErklaerungsMaschine; geschichte?: ErklaerungsGeschichte; platzhalter?: ErklaerungsPlatzhalter; reihenfolge?: ErklaerungsReihenfolge; hoelzchen?: ErklaerungsHoelzchen }[]
  /** Statt des Bildes auf der Merke-Karte: ein Vergleichsbild */
  merkeVergleich?: ErklaerungsVergleich
  merkeZahlenstrahl?: ErklaerungsZahlenstrahl
  merkeMenge?: ErklaerungsMenge
  merkeErweitern?: ErklaerungsErweitern
  merkeKette?: ErklaerungsKette
  merkeGleichnenner?: ErklaerungsGleichnenner
  merkeAddieren?: ErklaerungsAddieren
  merkeRechnen?: ErklaerungsRechnen
  merkeReihe?: ErklaerungsReihe
  merkeMaschine?: ErklaerungsMaschine
  merkeGeschichte?: ErklaerungsGeschichte
  merkePlatzhalter?: ErklaerungsPlatzhalter
  merkeReihenfolge?: ErklaerungsReihenfolge
  merkeHoelzchen?: ErklaerungsHoelzchen
  /** Der Merksatz, bleibt bei jeder Aufgabe eines Typs gleich */
  merke: string
  /** Überschrift der letzten Karte (Standard: «Merke dir») */
  merkeTitel?: string
  merkeBild: ErklaerungsBild | null
  /** Hochgeladenes Bild der Lehrperson auf der Merke-Karte (eigene Aufgaben) */
  merkeFoto?: { url: string; alt: string }
  /** Wie man das Ergebnis prüfen kann (optional) */
  kontrolle: string | null
}

/** Eine Multiple-Choice-Aufgabe. Brüche werden als {1|2} geschrieben und als Bruch angezeigt. */
/** Wie schwer eine Aufgabe innerhalb ihrer Stufe ist: 1 leicht, 2 mittel, 3 schwer */
export type Schwierigkeit = 1 | 2 | 3

/** Wie sicher ein Kind in einem Thema gerade ist (nach den letzten Antworten) */
export type Sicherheit = 'unsicher' | 'normal' | 'stark'

/** Bild mit Hinweis-Animation (Bruch schreiben): Hinweis 1 zählt alle Teile, Hinweis 2 die gefärbten */
export interface AufgabeHinweisBild {
  form: 'kreis' | 'streifen' | 'rechteck'
  n: number
  k: number
}

export interface Aufgabe {
  /** Für eine ausgewogene Verteilung innerhalb einer Aufgabenvorlage. */
  rechenart?: 'plus' | 'minus' | 'mal' | 'geteilt'
  /** Das Bild wird nach einem gekauften Hinweis animiert gezeigt */
  hinweisBild?: AufgabeHinweisBild
  id: Id
  /** Fehlt sie, gilt «mittel» */
  schwierigkeit?: Schwierigkeit
  /** Aufgabenart (Vorlage). Wer deren Erklärung schon gesehen hat, bekommt sie kürzer. */
  vorlage?: string
  themaId: Id
  /** Zu welcher Stufe (1 bis 7) die Aufgabe gehört: leicht bis schwer */
  stufe: Stufe
  frage: string
  /** Eine einfache Grafik zur Frage (optional). «name» ist der Dateiname in src/assets/aufgaben, «alt» beschreibt sie in Worten. */
  bild: AufgabeBild | null
  /** 2 bis 6 Antworten (A bis F) */
  antworten: AufgabeAntwort[]
  /** Nummer der richtigen Antwort, 0 beginnend */
  richtig: number
  /** Antworten in zufälliger Reihenfolge zeigen. Aus bei «Alle richtig», «Keine davon» und ähnlichem. */
  mischen: boolean
  /** Gehört zu jeder Aufgabe. Wird nach einer falschen Antwort gezeigt. */
  erklaerung: Erklaerung
  /** Kann leer sein. Mehrere Hinweise werden nacheinander gekauft. */
  hinweise: string[]
  /** Hölzchen-Aufgaben: Zahlenstrahl, der erscheint, sobald der Hinweis mit dieser Nummer (0 beginnend) gekauft ist */
  hinweisStrahl?: { ab: number; strahl: HoelzchenStrahlDaten }
  /** Eingabeaufgabe: Das Kind tippt Zähler und Nenner selbst (statt eine Antwort zu wählen). «antworten» enthält dann nur die richtige Lösung als Text. */
  eingabe?: AufgabeEingabe
  /** Färbe-Aufgabe: Das Kind färbt im Bild so viele Teile, wie der Zähler sagt. «antworten» enthält nur die richtige Lösung als Text. */
  faerben?: AufgabeFaerben
  /** Zahl-eingeben-Aufgabe der Lehrperson (eigene Kurse): Das Kind tippt eine Zahl (Punkt und Komma gelten beide). «antworten» enthält nur die richtige Lösung als Text. */
  freieZahl?: AufgabeFreieZahl
  /** Eine der 8 weiteren Aufgabenarten der Lehrperson (Wort, Mehrfachauswahl, …): die Seite zeigt den Baustein ArtAufgabe */
  eigeneArt?: { art: NeueArtId; inhalt: unknown; bild: { url: string; alt: string } | null }
  /** Zahlenstrahl-Aufgabe: Das Kind tippt auf den richtigen Strich. «antworten» enthält nur die richtige Lösung als Text. */
  strahl?: AufgabeStrahl
  /** Ordnen-Aufgabe: Das Kind tippt die Brüche in der richtigen Reihenfolge an (vom kleinsten zum grössten). «antworten» enthält nur die richtige Reihenfolge als Text. */
  ordnen?: AufgabeOrdnen
  /** Zwei Brüche gleichnennerig machen: Das Kind tippt vier Zahlen (Zähler und Nenner beider Brüche). «antworten» enthält nur die richtige Lösung als Text. */
  eingabe2?: AufgabeEingabeZwei
  /** Mehrere Teile nacheinander (Lektionen). «antworten» enthält nur einen Eintrag mit der Rückmeldung am Ende. */
  teile?: AufgabeTeile
  /** Zahl-Aufgabe: Das Kind tippt eine einzelne Zahl. «antworten» enthält nur die richtige Zahl als Text. */
  zahl?: AufgabeZahl
  /** Figur-legen-Aufgabe: Das Kind legt Hölzchen zur Figur n. «antworten» enthält nur die richtige Lösung als Text. */
  legen?: AufgabeLegen
  /** Tabelle ausfüllen: Das Kind trägt die fehlenden Hölzchenzahlen in eine Tabelle ein. «antworten» enthält nur die richtige Tabelle als Text. */
  tabelle?: AufgabeTabelle
  /** Fehler in der Tabelle finden: Das Kind tippt die falsche Zahl an und verbessert sie. «antworten» enthält nur die richtige Zahl als Text. */
  tabelleFehler?: AufgabeTabelleFehler
  /** Schachteln mit Stiften als Bild (bei Auswahl-Aufgaben): Anzahl Schachteln und einzelne Stifte oberhalb */
  schachtelBild?: { anzahl: number; lose?: number }
  /** Hölzchen-Folge, die über dem Zahlenfeld gezeigt wird (bei Zahl-Aufgaben): Das Kind sagt die Hölzchenzahl der Figur n voraus */
  folge?: AufgabeLegen
  /** Die Folge aus Plättchen-Figuren, die zur Aufgabe gehört (Thema «Quadratische Muster») */
  plaettchenFolge?: PlaettchenReihen
  /** Zahlen für die Mitmach-Erklärung («Erklärung ansehen»): Sie erklärt genau diese Aufgabe */
  mitmachen?: AufgabeMitmachen
  /** Spiel-Aufgabe der neuen Grundoperationen (Zahlenmauer, Karten, Punktefeld, Mal-Gitter). «antworten» enthält nur eine richtige Lösung als Text und den Rechenweg. */
  spiel?: GrundSpiel
  /** Noch keinem Level zugeordnet (Thema «Terme und Variablen»): wird im Solo-Modus nicht gezogen */
  ohneLevel?: boolean
}

/** Spiel-Aufgaben der Grundoperationen. Prüfung und Lösung stehen in grundStufe1.ts bis grundStufe7.ts. */
export type GrundSpiel = GrundSpiel1 | GrundSpiel2 | GrundSpiel3 | GrundSpiel4 | GrundSpiel5 | GrundSpiel6 | GrundSpiel7 | AlltagSpiel | UmformSpiel | RechteckSpiel | WinkelSpiel | FlaechenSpiel | NegativSpiel | TeilerSpiel | DezimalSpiel | GleichungSpiel | WurzelSpiel | SpracheSpiel
type AlltagWare = 'heft' | 'getraenk' | 'sandwich' | 'poster' | 'ticket' | 'pizza' | 'kerze' | 'muetze'
interface AlltagOrt { ort: string; /** mit Artikel: «die Grundgebühr» */ einmal: string; einmalKurz: string; eins: string; viele: string; jede: string }
/** Handlungs-Aufgaben zu «Terme im Alltag». Prüfung und Lösung stehen in alltagSpiel.ts, gezeichnet wird in AlltagSpiel.vue. */
export type AlltagSpiel =
  /** Preisschild mit einem Term schreiben. gesamt 0 = der Preis pro Stück ist gegeben */
  | { art: 'aSchild'; bild: AlltagWare; eins: string; viele: string; preis: number; anzahl: number; gesamt: number; rabatt: number }
  /** Fehler auf dem Zettel finden. falsch: Nummer der Zeile, -1 = der Term. gezeigt: Preis pro Stück im gezeigten Term */
  | { art: 'aDetektiv'; bild: AlltagWare; eins: string; viele: string; preis: number; gezeigt: number; falsch: number; termWaehlbar: boolean; zeilen: { n: number; betrag: number }[] }
  | { art: 'aGruppen'; gruppen: { preis: number; text: string; zettel: string }[]; terme: string[]; zettel: string[] }
  /** Korb: e = einmal, m = jedes Mal, w = gehört nicht dazu */
  | ({ art: 'aKoerbe'; zwei: string; karten: { text: string; wert: number; korb: 'e' | 'm' | 'w' }[]; dritter: boolean } & AlltagOrt)
  | ({ art: 'aAnhaenger'; preis: number; grund: number; gedreht: boolean; teile: { text: string; schild: string }[]; schilder: string[]; neu?: { satz: string; preis: number; grund: number } } & AlltagOrt)
  | ({ art: 'aErfinden'; preis: number; grund: number; fest: 'preis' | 'grund' | null; ziele: { n: number; preis: number }[] } & AlltagOrt)
  /** weg: was unter dem Klecks liegt (Anzahl oder Preis) */
  | ({ art: 'aKlecks'; preis: number; grund: number; termWeg: boolean; zeilen: { n: number; weg: 'n' | 'p' | null }[] } & AlltagOrt)
  | { art: 'aBudget'; wer: string; bild: AlltagWare; eins: string; viele: string; preis: number; budget: number; rest: boolean; fix: { text: string; wert: number; anzahl?: number; preis?: number; bild?: AlltagWare }[] }
  | { art: 'aStrahl'; ort: string; viele: string; max: number; a: { name: string; preis: number; grund: number }; b: { name: string; preis: number; grund: number } }
/** «an+b» als Zahlen */
export interface ANB { a: number; b: number }
/** Handlungs-Aufgaben zu «Terme umformen». Prüfung und Lösung stehen in umformSpiel.ts, gezeichnet wird in UmformSpiel.vue. */
export type UmformSpiel =
  /** Bretter in eine Lücke legen. anzahl 0 = beliebig viele. loesung: Nummern der Stücke */
  | { art: 'uLuecke'; ziel: ANB; stuecke: ANB[]; anzahl: number; loesung: number[] }
  /** Längen an die Seiten legen. fest: Die erste Seite liegt schon (Karte 0) */
  | { art: 'uRechteck'; ziel: ANB; karten: ANB[]; fest: boolean; loesung: [number, number] }
  /** i = immer, m = manchmal, n = nie. bei: Zahl, bei der es stimmt (nur manchmal) */
  | { art: 'uKoerbe'; aussagen: { l: string; r: string; korb: 'i' | 'm' | 'n'; bei: number }[] }
  /** start und ende gehören zu den festen Steinen, loesung: Reihenfolge der Steine */
  | { art: 'uDomino'; start: string; ende: string; steine: { oben: string; unten: string }[]; loesung: number[] }
  | { art: 'uTarnen'; ziel: ANB; regel: 'frei' | 'drei' | 'minus' }
  | { art: 'uWeg'; spalten: number; felder: ANB[]; start: number; ziel: ANB; loesung: number[] }
  /** Neun Felder, weg: Nummern der leeren Felder */
  | { art: 'uQuadrat'; felder: ANB[]; weg: number[] }
  /** Zahlen in v(xn+y) legen. zeilen: feste Zahlen oder null; loesung: Nummer der Karte pro Lücke */
  | { art: 'uBauen'; ziel: ANB; zeilen: (number | null)[][]; karten: number[]; loesung: number[] }
  /** text mit «■» für jeden Klecks */
  | { art: 'uKleckse'; text: string; loesung: number[]; form: 'mal' | 'vorne' | 'zwei' | 'minus' | 'dazu' }
  /** zeilen[0] ist die Aufgabe. falsch: Nummer der ersten falschen Zeile */
  | { art: 'uHeft'; wer: string; zeilen: string[]; falsch: number; richtig: string; fehler: 'teil' | 'zeichen' | 'summe' }
/** Handlungs-Aufgaben zu «Rechtecke und Zahlentricks» (Lektion 5). Prüfung und Lösung stehen in rechteckSpiel.ts, gezeichnet wird in RechteckSpiel.vue. */
export type RechteckSpiel =
  /** Ein Beet mit dieser Fläche abstecken. lang (Anzahl n) ist fest, Breite und Meter zieht das Kind */
  | { art: 'rBeet'; term: string; breit: number; lang: number; kurz: number }
  /** Terme zu Beeten legen. beet: Bild statt Text; loesung: Nummer der Karte pro Platz */
  | { art: 'rPaare'; plaetze: { text: string; beet?: { breit: number; lang: number; kurz: number } }[]; karten: string[]; loesung: number[] }
  /** Einen Term aufschreiben. nurFlaeche und rand: typische Fehler */
  | { art: 'rTerm'; form: 'bild' | 'text' | 'zwei' | 'teich' | 'neben'; beet: { breit: number; lang: number; kurz: number }; extra: number[]; richtig: string }
  /** Die Schnur zum Teilen liegt bei «stelle» Metern rechts vom n. seite: welcher Teil ist gegeben. ganz: dazu die ganze Fläche ohne Klammer */
  | { art: 'rSchnitt'; beet: { breit: number; lang: number; kurz: number }; seite: 'links' | 'rechts'; stelle: number; ganz: boolean }
  /** Verschiedene Rechtecke mit derselben Fläche suchen: Breite und Länge. breiten: gegeben oder null */
  | { art: 'rFinden'; flaeche: ANB; breiten: (number | null)[]; loesung: number[] }
  /** Ein geteiltes Rechteck als Tabelle: links die Breite, oben die Längen, darin die Flächen. weg: «b» Breite, «l0» Länge, «f0» Fläche */
  | { art: 'rTabelle'; breit: number; laengen: ANB[]; weg: string[] }
  /** Zu den Anweisungen fehlen Terme. weg: Nummern der leeren Zeilen */
  | { art: 'rKette'; schritte: TrickSchritt[]; weg: number[] }
  /** Anweisungen in die richtige Reihenfolge legen */
  | { art: 'rTrick'; ziel: ANB; karten: TrickSchritt[]; plaetze: number; loesung: number[] }
  /** Aus dem Ergebnis die gedachte Zahl finden */
  | { art: 'rLesen'; schritte: TrickSchritt[]; personen: { name: string; zahl: number }[] }
  /** g = immer gerade, u = immer ungerade, m = mal so, mal so */
  | { art: 'rKoerbe'; terme: { t: string; korb: 'g' | 'u' | 'm' }[] }
  /** Zu jeder Behauptung eine Zahl für n finden, bei der sie nicht stimmt */
  | { art: 'rGegen'; saetze: { art: 'teilbar' | 'gerade' | 'ungerade' | 'groesser'; l: ANB; r: ANB; bei: number }[] }
  /** Beweis in Zeilen: Summe, Zahl mal Klammer, Teiler. summeDa: Die erste Zeile steht schon */
  | { art: 'rBeweis'; zahlen: ANB[]; summeDa: boolean }
type GrundZeichen = '+' | '−' | '·' | ':'
/** Eine Eigenschaft einer Zahl in einer Behauptung. Was sie bedeutet, steht in hatEigenschaft (grundStufe7.ts) */
export interface Eigenschaft { art: 'teilbar' | 'endet' | 'quersumme' | 'gerade' | 'zweistellig' | 'malDreistellig' | 'plusUnter100'; n: number }
export type GrundSpiel7 =
  /** Aus «a op b» wird «(a+da) op (b+db)»: Wie ändert sich das Ergebnis? */
  | { art: 'wenn'; a: number; op: '+' | '−' | '·'; b: number; da: number; db: number }
  /** Aus «a · □» wird «(a+d) · (□−d)», das Ergebnis ändert sich um «um». Gesucht ist □ */
  | { art: 'wennLuecke'; a: number; d: 1 | -1; um: number }
  /** «a · b» ist bekannt, gesucht ist «(a+d) · b» */
  | { art: 'nachbar'; a: number; b: number; d: number }
  /** x · n plus oder minus y · n */
  | { art: 'zusammen'; x: number; y: number; n: number; op: '+' | '−' }
  /** Letzte Ziffer, wenn «basis» «anzahl»-mal in einer Mal-Rechnung steht */
  | { art: 'endziffer'; basis: number; anzahl: number }
  /** Falsche Behauptung: Wenn eine Zahl alles unter «wenn» hat, dann auch «dann» */
  | { art: 'widerlege'; wenn: Eigenschaft[]; dann: Eigenschaft }
  /** «a mal eine Zahl plus b» ist durch «m» teilbar. «k» > 0: Summe von k aufeinanderfolgenden Zahlen. «grund»: richtige Begründung oder −1 bei «manchmal» */
  | { art: 'immer'; k: number; a: number; b: number; m: number; gruende: string[]; grund: number }
  /** Summe mit «anzahl» Zahlen ab «start». «frage»: mit Hilfsfeldern, nur die Summe oder die letzte Zahl */
  | { art: 'summe'; start: number; schritt: number; anzahl: number; frage: 'paare' | 'summe' | 'bis' }
/** Ein Satz über den Code des Zahlenschlosses. Was «a» und «b» bedeuten, steht in satzPasst (grundStufe6.ts) */
export interface SchlossSatz { art: 'zwischen' | 'teilbar' | 'rest' | 'quadrat' | 'gerade' | 'summe' | 'mal' | 'groesser' | 'tausch'; a: number; b: number }
/** «zeichen»: Nummern der Zeichen (0 = ●, 1 = ▲, 2 = ■) */
export interface SymbolZeile { zeichen: number[]; op: '+' | '−' | '·'; ergebnis: number }
export type GrundSpiel6 =
  /** Vom Ergebnis zurück zur Startzahl */
  | { art: 'maschine'; start: number; stationen: { zeichen: GrundZeichen; zahl: number }[] }
  /** Herausfinden, was die Maschine macht: zuerst mal, dann plus oder minus */
  | { art: 'regel'; paare: [number, number][]; mal: number; zeichen: '+' | '−'; zahl: number }
  /** Zweistelliger Code, der zu allen Sätzen passt */
  | { art: 'schloss'; saetze: SchlossSatz[] }
  /** Beide Schalen sind gleich schwer. Gesucht: ein Würfel */
  | { art: 'waage'; links: { wuerfel: number; kg: number }; rechts: { wuerfel: number; kg: number } }
  /** Oben: 1 Würfel = «kugeln» Kugeln und «plus» kg. Unten: «wuerfel» Würfel und «kugelnDazu» Kugeln = «kg» */
  | { art: 'tausch'; kugeln: number; plus: number; wuerfel: number; kugelnDazu: number; kg: number }
  /** «muster» und «platz» braucht nur der Lösungsweg */
  | { art: 'symbole'; zeilen: SymbolZeile[]; werte: number[]; muster: number; platz: number[] }
/** «rechnung» ist immer die Rechnung zur Geschichte, «einheit» steht hinter der Antwort */
export type GrundSpiel5 =
  /** Unnötige Angaben (in eckigen Klammern im Text) durchstreichen, dann rechnen */
  | { art: 'detektiv'; text: string; frage: string; unnoetig: number[]; rechnung: string; einheit: string }
  /** Eine Angabe fehlt: die passende Frage wählen. «schon»: diese Antworten stehen schon im Text */
  | { art: 'luecke'; text: string; frage: string; fragen: { frage: string; angabe: string }[]; fehlt: number; schon: number[]; rechnung: string; einheit: string }
  /** Schritte als Karten ordnen, dann rechnen */
  | { art: 'plan'; text: string; frage: string; karten: string[]; loesung: number[]; rechnung: string; einheit: string }
  /** Die Geschichte als eine Rechnung bauen */
  | { art: 'bauen'; text: string; frage: string; zahlen: number[]; muster: string; einheit: string }
  /** Kassenzettel. «fleck»: was in der Zeile «fleckBei» verschmiert ist. «bezahlt»: 0 = kein Rückgeld */
  | { art: 'kasse'; laden: string; posten: { name: string; jedes: string; einzeln: string; anzahl: number; preis: number }[]; aktion: '' | 'dritte' | 'abfuenf' | 'rabatt'; rabatt: number; bezahlt: number; fleck: '' | 'preis' | 'anzahl'; fleckBei: number }
  /** Kosten mit der Kasse vergleichen. «genau»: gefragt ist der Unterschied. «irr»: typische falsche Zahlen mit Tipp */
  | { art: 'ausflug'; text: string; rechnung: string; kasse: number; genau: boolean; wahl: string[]; irr: [number, string][] }
  /** Angebote wählen, bis das Geld genau aufgebraucht ist */
  | { art: 'auswahl'; kinder: number; kasse: number; angebote: { name: string; preis: number }[] }
export type GrundSpiel4 =
  /** Schritt für Schritt ausrechnen, was zuerst drankommt */
  | { art: 'schrumpfen'; text: string }
  /** Rechnung Zeile für Zeile. «falsch»: Index der ersten falschen Zeile (0 = alles stimmt). «grund» steht in der Lösung */
  | { art: 'fehler'; zeilen: string[]; falsch: number; grund: string }
  /** Klammern setzen, damit «ziel» herauskommt */
  | { art: 'klammern'; zahlen: number[]; ops: GrundZeichen[]; ziel: number; anzahl: 1 | 2 }
  /** Aus allen Zahlen eine Rechnung bauen. «muster» ist eine mögliche Lösung */
  | { art: 'zielzahl'; zahlen: number[]; ziel: number; muster: string }
export type GrundSpiel3 =
  /** a · b als Rechteck. «schnitt»: selbst schneiden, «vier»: vier Stücke ausrechnen, «rueck»: Seiten aus den Stücken finden */
  | { art: 'feld'; form: 'schnitt' | 'vier' | 'rueck'; a: number; b: number }
  /** Ziffernkarten auf □□ · faktor («gleich»), □□ · □ («gross», «klein») oder □□ · □□ («nahe») legen */
  | { art: 'ziffern'; karten: number[]; faktor: number; ziel: 'gleich' | 'gross' | 'klein' | 'nahe'; wert: number }
  /** Teilen mit Rest in einer Geschichte (Nummer in GESCHICHTEN, grundStufe3.ts) */
  | { art: 'rest'; geschichte: number; menge: number; pro: number }
  /** Zahlentafel mit 20 Zahlen ab «ab». Regeln: Teiler und Rest */
  | { art: 'tafel'; ab: number; regeln: [number, number][] }
  /** a : b vereinfachen. «luecke»: eine Zahl von «neu» ist gegeben, «einstellig» und «rund» (10, 100, 1000): Ziel der zweiten Zahl */
  | { art: 'etappen'; a: number; b: number; ziel: 'luecke' | 'einstellig' | 'rund'; gegeben?: 0 | 1; neu?: number[] }
/** Eine Rechnung auf einer Karte. «ergebnis» kann absichtlich falsch sein. */
export interface Rechenkarte { op: '+' | '−'; zahlen: number[]; ergebnis?: number }
export type GrundSpiel2 =
  /** Auf dem Zahlenstrahl in 2 bis «max» Sprüngen rechnen */
  | { art: 'spruenge'; start: number; op: '+' | '−'; weite: number; max: number }
  /** a op b = neu[0] op neu[1]. «gegeben» ist die Zahl der neuen Rechnung, die schon da steht (null: keine) */
  | { art: 'gleich'; op: '+' | '−'; a: number; b: number; gegeben: 0 | 1 | null; neu: number[] }
  /** Schriftliche Rechnung. «offen»: Zeile (0 oder 1) und Spalte (0 = Einer) der verdeckten Ziffern, von rechts nach links */
  | { art: 'klecks'; op: '+' | '−'; zahlen: number[]; ergebnis: number; offen: [number, number][] }
  /** Kleiner oder grösser als die Grenze? */
  | { art: 'verteilen'; grenze: number; karten: Rechenkarte[] }
  /** Vom kleinsten zum grössten Ergebnis antippen */
  | { art: 'ordnen'; karten: Rechenkarte[] }
  /** Zwei falsche Ergebnisse finden */
  | { art: 'falsche'; karten: Rechenkarte[] }
export type GrundSpiel1 =
  /** Steine: oben, Mitte links, Mitte rechts, unten links, unten Mitte, unten rechts */
  | { art: 'mauer'; werte: number[]; gegeben: boolean[] }
  /** Oben zwei Zahlen, links zwei Zahlen, dann die vier Felder zeilenweise */
  | { art: 'gitter'; werte: number[]; gegeben: boolean[] }
  /** «anzahl» Karten antippen, die zusammen «ziel» geben */
  | { art: 'ziel'; ziel: number; karten: number[]; anzahl: number }
  /** Zwischen die Zahlen + oder − setzen */
  | { art: 'zeichen'; ziel: number; zahlen: number[] }
  /** Rechteck auf einem Punktefeld aufziehen */
  | { art: 'rechteck'; form: 'reihen'; reihen: number; punkte: number }
  | { art: 'rechteck'; form: 'anzahl'; reihen: number; gesamt: number }
  | { art: 'rechteck'; form: 'zwei'; gesamt: number }
  | { art: 'rechteck'; form: 'mehr'; gesamt: number; mehr: number }

/** Eine Figur aus Plättchen: «quadrate» Quadrate mit der Seite «seite», dazu einzelne («einzeln», negativ = es fehlen welche),
    Zusatzreihen am ersten Quadrat oder Gruppen («gruppen» Spalten mit je «je» Plättchen). «zahl» = nur eine Zahl statt Plättchen. */
export interface PlaettchenFigurBild { name: string; seite?: number; quadrate?: number; einzeln?: number; zusatz?: number; gruppen?: number; je?: number; zahl?: number | null; /** Gestrichelter Kasten: die gesuchte Figur */ gesucht?: boolean }
export interface PlaettchenReihen { reihen: { titel?: string; figuren: PlaettchenFigurBild[] }[] }

/** Tabelle ausfüllen: eine Spalte pro Figur. Gegebene Zahlen stehen schon da, die anderen tippt das Kind. */
export interface AufgabeTabelle {
  figuren: number[]
  /** Die richtigen Hölzchenzahlen pro Spalte */
  werte: number[]
  /** true = steht schon in der Tabelle */
  gegeben: boolean[]
  /** Rückmeldung pro Spalte zu typischen Fehlern, sonst «allgemein» */
  fehler: { wert: number; text: string }[][]
  allgemein: string[]
}

/** Fehler in der Tabelle finden: «angezeigt» ist die Tabelle mit dem Fehler, «werte» die richtige. «fehler» ist die Nummer der (ersten) falschen Spalte. */
export interface AufgabeTabelleFehler {
  figuren: number[]
  werte: number[]
  angezeigt: number[]
  fehler: number
  zuwachs: number
  /** Ab der falschen Zahl ist alles um gleich viel daneben (Folgefehler): gesucht ist die erste falsche Zahl */
  folge: boolean
}

/** Figur legen: Figur n der Folge wird aus Hölzchen gelegt. Zur Hilfe stehen die Figuren aus «zeige» oben. */
export interface AufgabeLegen {
  form: HoelzchenForm
  n: number
  zeige: number[]
  /** Rückwärts: Gesucht ist die Nummer der Figur, die n Hölzchen hat (das gestrichelte Kästchen zeigt die Hölzchenzahl) */
  rueckwaerts?: boolean
  /** Ohne gestricheltes Kästchen für die gesuchte Figur (zum Beispiel bei «Wie viele kommen dazu?») */
  ohneGesucht?: boolean
  /** Alle Zahlen stehen auch im Text, das Bild hilft nur. Live-Quiz und Wandtafel zeigen die Frage dann ohne Bild. */
  nurHilfe?: boolean
  /** Unter jeder gezeigten Figur steht ihre Hölzchenzahl. Die gesuchte Figur steht an ihrem Platz in der Reihe. */
  zahlen?: boolean
}

/** Eine Zahl eintippen, mit der Lösung aus den eigenen Kursen der Lehrperson */
export interface AufgabeFreieZahl {
  wert: number
  /** Steht hinter dem Eingabefeld (darf leer sein) */
  einheit: string
  /** So weit daneben ist noch richtig (0 = genau) */
  toleranz: number
  /** Typische falsche Zahlen mit eigener Rückmeldung */
  fehler: { wert: number; text: string }[]
}

/** Aufgabe mit mehreren Teilen (Lektionen): Die Teile kommen nacheinander, jeder hat zwei Versuche. */
export interface AufgabeTeil {
  frage: string
  art: 'zahl' | 'term' | 'rechnung' | 'wahl' | 'luecke' | 'regler' | 'antippen' | 'karten' | 'wort' | 'worte'
  /** Zahl oder Term als Text; «wort»: ein Wort oder ein Teilsatz (gross und klein egal); «worte»: Nummern der angetippten Wörter («1,6»); bei «wahl» die Nummer der richtigen Antwort (ab 0); «luecke»: «a|b»; «regler»: Figurnummer; «antippen»: «1,3»; «karten»: Nummer der Karte pro Lücke («2,0») */
  richtig: string
  auch?: string[]
  /** Bei mehreren Lösungswegen darf dieser frühere Teil nicht wiederholt werden. */
  andersAls?: number
  antworten?: string[]
  /** Bei «worte»: der Satz, Wort für Wort */
  worte?: string[]
  /** Bei «term»: Das Ergebnis muss zusammengefasst sein, ohne Klammer («3n+6», nicht «n+2n+6») */
  kurz?: boolean
  /** Bei «term»: gleich viel wie dieser Term, aber anders geschrieben */
  anders?: string
  /** Bei «term»: jede Schreibweise zählt, mit oder ohne Klammer */
  gleichwertig?: boolean
  /** Bei «term»: muss als Zahl mal Klammer dastehen, mit derselben Zahl vor der Klammer */
  klammer?: boolean
  /** Bei «term»: ein Bruch mit zwei Feldern, Zähler und Nenner. Er muss fertig gekürzt sein */
  bruch?: boolean
  /** Bei «term»: eine Formel mit mehreren Buchstaben, auch mit : zum Teilen */
  formel?: boolean
  /** Bei «formel»: Der Term muss fertig ausgerechnet sein (keine Klammer, gleiche Teile zusammengefasst) */
  fertig?: boolean
  /** Bei «zahl»: jede ganze Zahl ist richtig, bei der dieser Term nicht durch diese Zahl teilbar ist */
  nichtTeilbar?: [string, number]
  /** Bei «zahl»: jede Zahl ist richtig, bei der die beiden Terme nicht dasselbe ergeben */
  gegenbeispiel?: [string, string]
  etikett?: string
  /** Rückmeldung nach dem ersten Fehler, wenn kein typischer Fehler passt (verrät die Lösung nicht) */
  tipp?: string
  /** Typische falsche Antworten (bei «wahl» die Nummer als Text) mit passender Rückmeldung */
  fehler?: { antwort: string; text: string }[]
  /** Bild über dem Teil: ein Plättchen-Streifen mit s festen Plättchen und n Gruppen mit je k Plättchen */
  streifen?: { s: number; k: number; n: number; neu?: boolean }
  /** Bild: ein Beet, «breit» Meter breit und «lang» mal n plus «kurz» Meter lang */
  beet?: { breit: number; lang: number; kurz: number }
  /** Bild: die ersten Quadrate aus Plättchen (Figur n hat n Reihen mit je n Plättchen), auf Wunsch mit farbigen Zusatzreihen darunter */
  quadrate?: { bis: number; zusatz?: number }
  /** Bild: ein Graph aus Punkten */
  graph?: import('./lernenSek2Basis').GraphBild
  /** Bild: eine Treppe aus Kästchen */
  folge?: import('./lernenSek2L2Treppe').StufenBild
  /** Satz mit Lücken «{0}», «{1}» (Lückentext und Karten) */
  text?: string
  /** Lückentext: pro Lücke Zahl-Eingabe oder Auswahl; Karten: eine Lücke pro Eintrag (ohne Antworten) */
  felder?: { antworten?: string[] }[]
  karten?: string[]
  regler?: { min: number; max: number; s: number; k: number; start?: number; zeigeZahl?: boolean }
  antippen?: { s: number; k: number; n: number; extra: number[] }
  /** Tabelle über dem Teil: Zeile «Figur» (1, 2, 3 …) und Zeile «Plättchen». «zahlen»: eine Zahl pro Figur, null = noch gesucht (leuchtet). «dazu»: dritte Zeile «kommen dazu». */
  tabelle?: { zahlen: (number | null)[]; dazu?: boolean; /** Zeile «dazu» von Hand: Zahl pro Figur (die erste ist leer), '?' = gesucht, null = leer */ dazuZeile?: (number | '?' | null)[] }
  /** Hinweise (gratis): 1 verrät die Lösung nie */
  hinweise?: string[]
}
export interface AufgabeTeile {
  teile: AufgabeTeil[]
  naechsteFragenVerbergen?: boolean
}

/** Eine einzelne Zahl eintippen (zum Beispiel «Bruch einer Menge»). Rückmeldung je nach falscher Eingabe. */
export interface AufgabeZahl {
  wert: number
  /** Rückmeldungen: «gesamt» = die ganze Menge, «nenner» = der Nenner, «rest» = der Rest (leer, wenn es nicht vorkommt), «sonst» = alles andere */
  rueck: { gesamt: string; nenner: string; rest: string; sonst: string }
  /** Eingaben, die als «Rest» gelten (Zahl der übrigen Dinge) und die Menge insgesamt, damit die Seite die Eingabe zuordnen kann */
  gesamt: number
  nenner: number
  restZahl: number
  /** Beschriftung vor dem Feld (sonst «Anzahl:») */
  etikett?: string
  /** Höchstens so viele Ziffern (sonst 2) */
  stellen?: number
  /** Eigene Rückmeldung für bestimmte falsche Zahlen (wird zuerst geprüft) */
  fehler?: { wert: number; text: string }[]
  /** Rückmeldung, wenn die Zahl zu klein oder zu gross ist (nach den Einzelfällen in «fehler») */
  zuWenig?: string
  zuViel?: string
  /** Rechnung mit Lücke: Das Eingabefeld steht zwischen «vor» und «nach» (zum Beispiel «4 + » [Feld] « ⋅ 3 = 13») */
  rechnung?: { vor: string; nach: string }
  /** Zahlenreihe mit gleichen Sprüngen: die ganze Reihe, die Nummer der Lücke (0 beginnt) und der Sprung. Das Bild zeigt die Karten, das Feld darunter nimmt die fehlende Zahl. */
  reihe?: { zahlen: number[]; luecke: number; sprung: number }
  /** Schachteln mit n Stiften: Anzahl Schachteln (alle mit «n» beschriftet) und Schild darunter wie «n = 4» */
  schachtel?: { anzahl: number; schild?: string; stifte?: number; lose?: number }
  /** Zwei Folgen vergleichen: Hölzchenzahlen von Folge A und B (Figur 1, 2, 3 …) und die Nummer der gesuchten Figur */
  vergleich?: { a: number[]; b: number[]; antwort: number }
  /** Der Rechenweg in Worten. Wird nach dem zweiten Fehler statt «Richtig ist …» gezeigt (er nennt am Ende die Lösung). */
  weg?: string
  /** Term eintippen (zum Beispiel «6n+4»): Das Kind tippt einen Term statt einer Zahl. «wert» ist dann 0, «richtig» ist der Term. «fehler» der Rückmeldung zu typischen falschen Termen. */
  term?: { richtig: string; maxLaenge?: number; teilrechnungen?: GrundZerlegung; produktteile?: GrundProduktteile; klammern?: { basis: string; ziel: number }; fehler: { term: string; text: string }[]; /** Tipp nach dem ersten Fehler, wenn der Term nicht in «fehler» steht */ tipp?: string; /** Figurnummern mit ihrer Hölzchenzahl: Daraus sagt die Seite, was der falsche Term für diese Figur ergibt */ punkte?: { n: number; wert: number }[] }
}

/** Eine Menge gleicher Dinge, in «gruppen» gleich grosse Gruppen geteilt (für die Erklärung) */
export interface ErklaerungsMenge {
  art: 'apfel' | 'kugel' | 'stern'
  n: number
  gruppen: number
  /** Ohne Animation (zum Beispiel auf der Merke-Karte) */
  ruhig?: boolean
}

/** Brüche ordnen: «karten» stehen gemischt da, «reihenfolge» sind ihre Nummern vom kleinsten zum grössten Bruch. */
export interface AufgabeOrdnen {
  karten: { z: number; n: number }[]
  reihenfolge: number[]
  /** Warum die Reihenfolge so ist (wird nach einem Fehler gezeigt) */
  grund: string
}

/** n gleich grosse Teile, k davon sollen gefärbt werden. In den Rückmeldungen stehen Platzhalter: [ist] gefärbte Teile, [k] gesuchte Teile, [fehlt] fehlende Teile, [zuviel] zu viele Teile. */
export interface AufgabeFaerben {
  n: number
  k: number
  form: 'kreis' | 'streifen' | 'rechteck'
  /** So viele Teile sind schon gefärbt und lassen sich nicht wegnehmen (k zählt sie mit) */
  fest?: number
  /** Platzhalter: [ist], [k], [fehlt], [zuviel], [weiss] */
  rueck: { zuWenig: string; zuViel: string }
}

/** Zahlenstrahl-Aufgabe zum Antippen: Das Kind setzt den Punkt für den Bruch z von n auf einen der Striche 0 bis n. */
export interface AufgabeStrahl {
  n: number
  z: number
  /** Bei ganzen Zahlen steht auf jedem Strich start + Index × schritt. */
  skala?: { start: number; schritt: number }
  /** In der Mitte steht {1|2} (nur bei geradem n) */
  mitte?: boolean
  /** Rückmeldung je nach angetipptem Strich (Index 0 bis n) */
  rueck: string[]
}

/** Richtige Zahlen und passende Rückmeldungen für eine Bruch-Eingabe */
export interface AufgabeEingabe {
  zaehler: number
  nenner: number
  /** Diese Zahl steht schon im Feld (nicht änderbar). Das Kind schreibt nur die andere. */
  vorgabe?: 'zaehler' | 'nenner'
  /** Rückmeldung je nach Fehler */
  rueck: { vertauscht: string; zaehler: string; nenner: string; beide: string; gleichwertig: string }
  /** Rückmeldung nach dem zweiten Fehler (statt der Rückmeldung des ersten Fehlers). Der Satz «Richtig ist …» steht dahinter. */
  loesung?: string
}

/** Zwei gegebene Brüche (a, b) sollen auf den kleinsten gemeinsamen Nenner gebracht werden. Alle Felder sind leer. */
export interface AufgabeEingabeZwei {
  a: { z: number; n: number }
  b: { z: number; n: number }
  /** Richtige Lösung: der kleinste gemeinsame Nenner und die beiden neuen Zähler */
  nenner: number
  zaehlerA: number
  zaehlerB: number
  /** Rückmeldung je nach Fehler */
  rueck: { vertauscht: string; verschieden: string; nichtGemeinsam: string; zuGross: string; zaehlerA: string; zaehlerB: string; zaehlerBeide: string }
}

/** Eine Übungsrunde. Ohne Aufgaben gibt es für das Thema noch nichts zu üben. */
/** Eine Aufgabe, bei der ein Kind in einer Runde einen Fehler gemacht hat (für die Auswertung der Lehrperson) */
export interface RundenFehler {
  id: string
  /** Vorlage der Aufgabe: gleiche Vorlage = gleiche Art Fehler, auch wenn die Zahlen anders sind */
  vorlage?: string
  frage: string
}

export interface Runde {
  fachId: Id
  fachName: string
  /** «Mix aus Mathe» bei der Mischung */
  themaName: string
  farbe: KursFarbe
  /** Stufe 1 bis 7: so viele Coins gibt eine richtige Antwort */
  stufe: Stufe
  aufgaben: Aufgabe[]
  /** Weitere frische Aufgaben in anderer Schwierigkeit: die Seite tauscht die nächste Aufgabe dagegen aus, wenn das Kind viele Fehler oder viele richtige Antworten hintereinander hat */
  vorrat: Aufgabe[]
  /** Wie sicher das Kind in diesem Thema gerade ist. Bestimmt den Start der Runde. */
  sicherheit: Sicherheit
  /** Countdown pro Erklärungs-Karte: 1 = so lang wie die Animation der Karte, 2 = doppelt so lang. Stellt später die Lehrperson pro Klasse ein. */
  erklaerungFaktor: number
  /** Einstellung der Klasse des Kindes */
  erklaerungPflicht: ErklaerungPflicht
  /** Aufgabenarten, deren Erklärung das Kind schon gesehen hat */
  erklaerungGesehen: string[]
  /** Figur und Hintergrund des Kindes (aus der Sammlung). null = die Basis */
  figur: string | null
  hintergrund: string | null
  /** Wie der Fortschritt gezeigt wird: schlichte Leiste (Basis) oder Weg mit Figur */
  fortschritt: 'leiste' | 'weg'
  /** Was am Ende einer Runde mit Stern passiert */
  effekt: SternEffekt
  /** Ausgerüstetes Sound-Paket (Ordner in src/assets/sounds). null = keine Töne */
  sound: string | null
  /** Kontostand zu Beginn der Runde */
  coins: number
  /** Ab so vielen Prozent gibt es einen Stern (heute fest 100: alle Aufgaben richtig) */
  sternAb: number
  /** So viele Hinweise darf man kaufen und bekommt den Stern trotzdem */
  /** Hinweis-Zähler, bis zu dem der Stern bleibt (1 = bei einer Frage darf man Hinweise nutzen, bei dieser höchstens 2) */
  hinweiseFrei: number
  /** Für das Thema gibt es Aufgaben, aber dieses Kind hat schon alle gelöst */
  alleGeloest: boolean
  /** Dieses Level hat noch keine Aufgaben, die tieferen schon */
  kommtBald?: boolean
  /** Mix: zählt für Coins, aber nicht für Sterne */
  istMix: boolean
  /** Bonusrunde: Aufgaben aus allen Levels, am Ende gibt es den Bonusstern */
  istBonus?: boolean
  /** So viele Sterne gibt es in diesem Thema (leer = 7) */
  sterneMax?: number
  /** Alle Sterne sind da und der Bonusstern ist noch nicht bereit: so viele Tage dauert es noch */
  bonusIn?: number
  /** Die Aufgaben reichen zum Üben, aber nicht für einen Levelaufstieg. */
  nurUebung?: boolean
}

export interface RundenErgebnis {
  richtig: number
  gesamt: number
  /** 0 bis 100 */
  prozent: number
  coins: number
  /** Wie viele Hinweise in der Runde gekauft wurden (mehr als erlaubt: kein Stern) */
  hinweise: number
  /** Bei wie vielen Aufgaben erst der zweite Versuch richtig war (dann gibt es keinen Stern) */
  nachtraeglich: number
  stern: boolean
  /** Der Stern war ein Bonusstern */
  bonus?: boolean
  /** Ein anderes Level als das des Kindes wurde ausprobiert: Stern und Level werden nur gezeigt, nicht gespeichert */
  nurTest?: boolean
  /** Kein Internet: Die Runde wartet im Browser und wird später gespeichert */
  nichtGespeichert?: boolean
  /** Neue Stufe, wenn das Kind aufgestiegen ist */
  neueStufe: Stufe | null
  /** Für die neue Stufe gibt es noch keine Aufgaben */
  levelFehlt?: boolean
  /** Neuer Rang im Fach, wenn er sich geändert hat */
  neuerRang: { fachName: string; rang: Rang } | null
  /** Abzeichen, die mit dieser Runde neu dazugekommen sind */
  neueAbzeichen: Abzeichen[]
}

/** Ein Aufgabentyp (Vorlage) für die Testseite */
export interface AufgabenTyp {
  vorlage: string
  name: string
  /** Zu welchem Lernziel der Typ gehört. null = fehlt noch (jede Aufgabe braucht ein Lernziel) */
  lernziel: string | null
  anzahl: number
  /** Wie viele davon leicht, mittel und schwer sind */
  proSchwierigkeit: [number, number, number]
  stufe: Stufe
  fachId: Id
  /** Name des Kurses, zum Beispiel «Mathe» */
  fachName: string
  themaId: Id
  themaName: string
  /** Noch keinem Level zugeordnet: kommt nicht im Solo-Modus, nur auf der Testseite und in Lektionen */
  ohneLevel?: boolean
}

/** Bild zum Erweitern: eine Figur mit n Teilen (k gefärbt), jedes Teil wird in f Teile geteilt. */
export interface ErklaerungsErweitern {
  /** keine = ohne Figur, nur der Bruch mit den Pfeilen */
  art: 'kreis' | 'streifen' | 'keine'
  n: number
  k: number
  f: number
  /** Nur ohne Figur: Welche Zahl im rechten Bruch gesucht ist (Fragezeichen). Fehlt die Angabe, sind beide da. */
  fehlt?: 'zaehler' | 'nenner'
  /** Kürzen statt Erweitern: n und k sind dann der Bruch NACH dem Kürzen, links steht der Bruch mit n·f und k·f (der Pfeil zeigt «: f») */
  kuerzen?: boolean
  /** Gleichwertig-Prüfung (nur ohne Figur): Der rechte Bruch steht fest, dazwischen «=» (true) oder «≠» (false) */
  gleich?: boolean
  rechts?: { z: number; n: number }
  /** «plus»: Die Pfeile zeigen «+ f» statt «· f» */
  op?: 'plus'
  /** vorher = Teile zählen, teilen = jedes Teil teilen, faerben = gefärbte neu zählen, merke = vorher und nachher nebeneinander */
  phase: 'vorher' | 'teilen' | 'faerben' | 'merke'
    /* ohne Figur (art «keine»): bruch = der Bruch, nenner = Pfeil unten, zaehler = Pfeil oben */
    | 'bruch' | 'nenner' | 'zaehler'
}

/** Eine Kette von Kürzungen: {12|18} = {6|9} = {2|3}, zwischen den Brüchen je ein Pfeil «: d». «schritt» = wie viele Pfeile schon gezeigt werden (der letzte wird gezeichnet). */
/**
 * Rechenmaschine für Terme: x geht hinein, der Term wird gerechnet, das Ergebnis kommt heraus.
 * phase: platzhalter (x leuchtet), einsetzen (die Zahl fliegt hinein), rechnen (Ergebnis), mal und rest (Rechnung in zwei Schritten).
 */
/**
 * Bild zu «Term aufstellen»: eine kleine Geschichte als Bild.
 * art: plus (etwas kommt dazu), minus (etwas geht weg), mal (gleich viel, mehrmals). n: die Zahl in der Geschichte.
 * phase: x (was ist x?), was (was passiert?), term (Term schreiben), merke (alle drei Arten).
 */
export interface ErklaerungsGeschichte {
  art: 'plus' | 'minus' | 'mal' | 'plusV' | 'minusV' | 'geteilt' | 'geteiltV' | 'malPlus' | 'malMinus'
  n: number
  /** Nur bei malPlus und malMinus: die zweite Zahl */
  b?: number
  phase: 'x' | 'was' | 'term' | 'merke'
}

/**
 * Bild zu «Den Platzhalter x verstehen».
 * term: zum Beispiel «x + x» (Stücke mit Leerzeichen getrennt). x: die Zahl für x.
 * phase: zahl (x leuchtet im Term), ersetzt (x wird durch die Zahl ersetzt), ergebnis (Rechnung mit Ergebnis),
 * werte (mehrere Zahlen für x untereinander mit dem jeweiligen Wert; delta zeigt dazu, um wie viel es wächst).
 */
/** Bild mit Hölzchen-Figuren. Eine Figur («figur»), bei «neu» kommen ihre neuen Hölzchen nacheinander dazu. Mit «reihe»: mehrere Figuren nebeneinander mit «+3» dazwischen. */
export interface ErklaerungsHoelzchen {
  form: HoelzchenForm
  figur?: number
  neu?: boolean
  reihe?: number[]
  /** Jede Gruppe in einer eigenen Farbe, das graue Hölzchen extra */
  gruppen?: boolean
  /** Unter der Figur erscheinen die Gruppen 1, 2, 3 … nacheinander (in den Farben der Gruppen) */
  zaehlen?: boolean
  /** Rechnungen, die unter dem Bild nacheinander erscheinen. Das letzte Stück mit «=» leuchtet. */
  zeilen?: string[]
  /** Bei «reihe»: Text unter jeder Figur statt der Hölzchenzahl */
  beschriftung?: string[]
  /** Kein Bild, nur die Zeilen */
  ohneBild?: boolean
}
/** Rechnung zur Reihenfolge: «teile» wie ['3','+','4','·','2']; «markiert» ist der gelb hinterlegte Teil (von, bis); «beschriftung» steht darunter */
export interface ErklaerungsReihenfolge {
  teile: string[]
  markiert?: [number, number]
  beschriftung?: string
  /** true: statt der Rechnung drei Kacheln in der Reihenfolge Klammern, Mal und Geteilt, Plus und Minus */
  rangfolge?: boolean
  /** Ergebnis des markierten Teils: der Teil wird zu dieser Zahl */
  ergebnis?: string
  /** Beschriftung, die später die erste ersetzt */
  danach?: string
}

export interface ErklaerungsPlatzhalter {
  term: string
  x: number
  phase: 'zahl' | 'ersetzt' | 'ergebnis' | 'werte'
  /** zahl: Beschriftung unter dem Term */
  beschriftung?: string
  /** werte: die Zahlen für x */
  xs?: number[]
  /** werte: zeigt, um wie viel x und der Wert wachsen */
  delta?: boolean
}

export interface ErklaerungsMaschine {
  typ: 'plus' | 'minus' | 'mal' | 'malPlus' | 'malMinus' | 'plusV' | 'minusV' | 'geteilt' | 'geteiltV'
  a: number
  b: number
  x: number
  phase: 'platzhalter' | 'einsetzen' | 'rechnen' | 'mal' | 'rest'
  /** Ohne Animation (Endbild), zum Beispiel auf der Merke-Karte */
  ruhig?: boolean
}

export interface ErklaerungsKette {
  brueche: { z: number; n: number }[]
  /** Zahlen an den Pfeilen, eine weniger als Brüche */
  teiler: number[]
  schritt: number
  /** Ohne Animation (zum Beispiel auf der Merke-Karte) */
  ruhig?: boolean
}

/** Wie sicher ein Kind ein Lernziel kann (aus den letzten Antworten, nur zum Anzeigen) */
export interface LernzielStand {
  id: string
  themaId: string
  /** null, solange das Lernziel noch keinem Level zugeordnet ist */
  stufe: Stufe | null
  name: string
  /** Letzte Antworten: richtig im ersten Versuch und ohne Hilfe */
  sicher: number
  /** Richtig, aber mit Hinweis oder im zweiten Versuch */
  mitHilfe: number
  falsch: number
  /** 0 bis 100. Ohne Antworten null */
  koennen: number | null
  /** Wie viele sichere Antworten bis zur nächsten Stufe (null = schon sicher oder noch nicht gespielt) */
  naechste: number | null
}

/** Fortschritt: ein Lernziel in einem Thema */
export interface UebersichtLernziel {
  id: string
  name: string
}
export interface UebersichtThema {
  themaId: Id
  name: string
  ziele: UebersichtLernziel[]
}
export interface LernzielUebersicht {
  fachId: Id
  fachName: string
  farbe: KursFarbe
  themen: UebersichtThema[]
}

/** Duell: ein Mitschüler, den man herausfordern kann */
export interface DuellGegner {
  id: Id
  name: string
  spielername: string
  coins: number
  /** Figur, Rahmen, Hintergrund und Rang für die Spielerkarte (nur bei echten Kindern) */
  ausruestung?: Record<string, string | null | undefined>
  stand?: { thema: string; sterne: number }[]
}
/** Duell: was zum Spiel gehört (Gegner, Einsatz, höchstes Level, Spiel des Computer-Gegners) */
export interface DuellInfo {
  gegnerId: Id
  gegnerName: string
  einsatz: number
  /** Höchstens Aufgaben bis zu diesem Level: das tiefere Level der beiden Kinder in diesem Thema */
  maxStufe: Stufe
}
export interface DuellErgebnis {
  meine: number
  gegner: number
  ausgang: 'gewonnen' | 'verloren' | 'unentschieden'
  /** Coins, die dazukamen (+) oder wegfielen (−) */
  coinsDelta: number
  neuerKontostand: number
}

/** Die drei Niveaus (Differenzierung) einer Lektion; das Kind wählt selbst */
export type Niveau = 'leicht' | 'mittel' | 'schwer'
export const NIVEAUS: { id: Niveau; name: string; text: string }[] = [
  { id: 'leicht', name: 'Leicht', text: 'Einfache Aufgaben' },
  { id: 'mittel', name: 'Mittel', text: 'Aufgaben in mittlerer Schwierigkeit' },
  { id: 'schwer', name: 'Schwer', text: 'Anspruchsvolle Aufgaben' },
]

/** Was ein Niveau einer Lektion enthält: seine Lernziele. */
export interface LektionNiveau {
  /** Die Lernziele dieses Niveaus (Nummern aus lernziele.ts). Nicht alle Niveaus machen alle Lernziele. */
  lernziele: string[]
}

/** Eine Lektion: ein geführter Weg durch die Lernziele eines Themas, in drei Niveaus */
export interface Lektion {
  id: Id
  fachId: Id
  themaId: Id
  /** Für welche Klasse die Lektion gedacht ist (es gibt keine Level im Modus «Lernen») */
  klasse: '1. Sek' | '2. Sek' | '3. Sek'
  name: string
  beschreibung: string
  /** Alle Lernziele der Lektion (über alle Niveaus) */
  lernziele: string[]
  niveaus: Record<Niveau, LektionNiveau>
  /** Noch nicht fertig: nur die Lehrperson sieht die Lektion («Seite testen») */
  inArbeit?: boolean
  /** Durch eine neue Lektion ersetzt: erscheint nirgends mehr zur Auswahl, auch nicht bei der Lehrperson. Alte Ergebnisse behalten so ihren Namen. */
  ersetzt?: boolean
}

/** Ergebnis des Check-Ins pro Lernziel: wie viele Fragen richtig waren (ohne Hilfe, beim ersten Versuch) */
/** Eine Frage im Check-In (ohne Hinweise und ohne Rückmeldung). Jede Frage gehört zu einem Lernziel. */
export interface CheckInFrage {
  id: string
  lernziel: string
  text: string
  /** Bild der Figurenfolge über der Frage (bei «legen» Pflicht: n = die zu legende Figur) */
  folge?: AufgabeLegen
  /** Das Kind legt die Hölzchen selbst */
  legen?: boolean
  /** Das Kind tippt eine Zahl ein */
  zahl?: number
  /** Das Kind schreibt einen Term (a mal Variable plus b). Gleichwertige Schreibweisen zählen: 4n+1, 1+4n, 4·n+1 … */
  term?: { a: number; b: number; variable: 'n' | 'x' }
  /** Das Kind wählt eine Antwort; richtig = Nummer der richtigen Antwort (ab 0) */
  wahl?: { antworten: string[]; richtig: number }
  /** Bild als Figurenreihe (Gruppen, Zahlenfolge, gesuchte Figur) statt der einfachen Figurenfolge */
  reihe?: GrundlageFolge
  /** Der Rechenweg in ein bis zwei Sätzen (wird im Feedback gezeigt) */
  weg: string
}

/** Rückblick auf eine beantwortete Frage (wird gespeichert, damit das Feedback auch nach einem neuen Durchgang noch stimmt) */
export interface CheckInRueckblick {
  id: string
  lernziel: string
  text: string
  deine: string
  richtig: string
  weg: string
  ok: boolean
  /** Die Frage und die Antwort, damit das Feedback sie genau so zeigen kann wie beim Beantworten */
  frage?: CheckInFrage
  antwort?: string
  /** Bei «Figur legen»: die richtige Figur zum Zeigen */
  figur?: { form: HoelzchenForm; n: number }
}

/** Eine Folge aus Hölzchen-Figuren in einer Grundlage: Figur 1 bis «bis» werden gezeigt */
export interface GrundlageFolge {
  form: HoelzchenForm
  bis: number
  /** Nummer der Figur (oder mehrerer Figuren), deren neue Hölzchen leuchten */
  hell?: number | number[]
  /** Platz für so viele Figuren reservieren (damit nichts verrutscht, wenn «bis» von Satz zu Satz grösser wird) */
  platz?: number
  /** Nur diese Figuren sind deutlich zu sehen, die anderen werden blass */
  fokus?: number[]
  /** Bei Gruppen: diese Gruppen (1, 2, 3 …) leuchten, in jeder Figur */
  gruppe?: number[]
  /** Bei Gruppen: das graue Hölzchen leuchtet */
  grau?: boolean
  /** Die «+n» zwischen den Figuren leuchten */
  plusHell?: boolean
  /** Der Rahmen mit «?» leuchtet */
  frageHell?: boolean
  /** Zeigt über jeder Figur, wie viele Hölzchen sie hat (Standard: ja, false = ausblenden) */
  anzahl?: boolean
  /** Zeigt zwischen den Figuren «+n» */
  plus?: number
  /** Färbt die Hölzchen in Gruppen (pro Figur eine Farbe), das erste Hölzchen der Figur 1 ist grau */
  gruppen?: boolean
  /** Nummer einer Figur, die als gestrichelter Rahmen mit «?» gezeigt wird */
  gesucht?: number
  /** Nur Zahlen ohne Bilder: die Hölzchen-Zahlen der Figuren 1, 2, 3 … (dann zählt «bis» nicht) */
  werte?: number[]
}
/** Ein Häppchen einer Erklärung: ein Satz, der mit «Weiter» erscheint, und was dazu im Bild markiert wird */
export interface Haeppchen {
  text: string
  /** Ändert das Bild für diesen Satz (zum Beispiel was leuchtet) */
  folge?: Partial<GrundlageFolge>
  /** Bei einer Tabelle: diese Zeilen (Handy: Spalten) leuchten */
  mark?: ('figur' | 'bild' | 'rechnung' | 'zahl' | 'dazu')[]
  /** true = der Satz ersetzt den Text davor, sonst kommt er dazu */
  neu?: boolean
  /** Der Satz ist eine Frage: Das Kind gibt eine Zahl ein. Erst danach geht es mit «Weiter» weiter. */
  eingabe?: HaeppchenEingabe
  /** Das Bild, sobald die Frage beantwortet ist (zum Beispiel leuchten dann die gezählten Hölzchen) */
  folgeRichtig?: Partial<GrundlageFolge>
}
export interface HaeppchenEingabe {
  soll: number
  /** Ein erster, sanfter Hinweis (Knopf «Hinweis»), bevor das Kind einen Fehler macht */
  hinweis: string
  /** Steht neben dem Feld, zum Beispiel «neue Hölzchen» */
  einheit?: string
  /** Rückmeldung bei richtiger Antwort */
  richtig: string
  /** Rückmeldung beim ersten Fehler (mit Tipp) */
  falsch: string
  /** Nach dem zweiten Fehler: die Lösung wird gezeigt */
  loesung: string
}
export interface GrundlageOption {
  text: string
  richtig: boolean
  /** Warum die Antwort falsch ist (wird dem Kind gezeigt) */
  warum?: string
}
/** Was jede Frage hat: Hinweise, Rückmeldung, und was nach einem Fehler kommt */
interface GrundlageFrageBasis {
  id: string
  folge: GrundlageFolge
  hinweise: [string, string]
  richtigText: string
  /** Schritte, die nach einer falschen Antwort kommen (anderes Beispiel, dann weitere Fragen) */
  nochmal?: GrundlageSchritt[]
  /** Wie oft hintereinander richtig (ohne Hinweis) nach einem Fehler nötig ist (Standard 2, bei schweren Fragen mehr) */
  serie?: number
}
/** Ein Schritt einer Grundlage: etwas zeigen, eine Tabelle zeigen oder eine Frage stellen */
export type GrundlageSchritt =
  | { id: string; art: 'zeigen'; oben: string; unten: string; folge?: GrundlageFolge; blatt?: string; haeppchen?: Haeppchen[] }
  | { id: string; art: 'tabelle'; oben: string; unten: string; form: HoelzchenForm; name: string; zahlen: number[]; plus: number; rechnung?: boolean; haeppchen?: Haeppchen[] }
  | (GrundlageFrageBasis & { art: 'frage'; frage: string; optionen: GrundlageOption[]; hinweisLeuchten: number })
  | (GrundlageFrageBasis & { art: 'legen'; frage: string; soll: number; ziel: number; felder?: number })
  | (GrundlageFrageBasis & { art: 'luecken'; frage: string; form: HoelzchenForm; zahlen: number[]; leer: number[]; plus: number; rechnung?: boolean })
  /** Das Kind erfindet selbst eine Folge (variante «folge»: erste Zahl und Zuwachs) oder einen Term (variante «term»: Hölzchen pro Gruppe und graue Hölzchen) und rechnet damit zwei Figuren aus */
  | (GrundlageFrageBasis & { art: 'erfinde'; frage: string; variante: 'folge' | 'term' })
  | (GrundlageFrageBasis & { art: 'zahl'; frage: string; soll: number; falsch: { wert: number; text: string }[]; falschStandard: string })

/** Wo das Kind in einer Grundlage steht: Schritt und gewählte Antworten (Schritt-Nummer → Nummer der Antwort) */
export interface GrundlageStand {
  i: number
  /** Nummer des Schritts, bei dem das Kind gerade ist (für den Fortschritt der Lehrperson) */
  n?: number
  a: Record<string, number>
  /** «Nochmal üben»: pro Frage, wie oft sie schon mit neuen Zahlen gewürfelt wurde (0 oder fehlt = die erste Fassung) */
  v?: Record<string, number>
  /** Wie viele Hinweise pro Frage geöffnet wurden (bleiben stehen) */
  h?: Record<string, number>
  /** Angefangene Antworten: gelegte Hölzchen (Reihe aus 0 und 1) und eingetippter Text */
  ls?: Record<string, string>
  t?: Record<string, string>
  /** Übungsrunde nach der Lernkontrolle: jede neue Runde würfelt neue Zahlen und Formen (0 oder fehlt = die erste) */
  u?: number
  /** Übung nach der Lernkontrolle: zu welcher Runde der Lernkontrolle sie gehört (Zufallszahl der Lernkontrolle) */
  e?: number
}

export interface CheckInErgebnis {
  richtig: number
  gesamt: number
}

/** Wo ein Kind in einem Niveau einer Lektion steht. Wird gespeichert, damit es beim nächsten Mal weitergeht. */
/** Zwischenstand einer Aufgabe mit mehreren Teilen: welcher Teil dran ist und wie die bisherigen ausgingen */
export interface TeileStand {
  nr: number
  ausgang: ('offen' | 'richtig' | 'loesung')[]
  gegeben: string[]
  /** Beim Üben: gebrauchte Hinweise und Fehler, damit sie nach dem Neuladen der Seite noch zählen */
  hinweise?: number
  zweiter?: boolean
  hinweisNr?: number
  fehler?: number
}

/** Eine Frage der Lernkontrolle mit der Antwort des Kindes und der richtigen (für die Auswertung) */
export interface KontrolleAntwort { frage: string; gegeben: string; richtig: string; ok: boolean; station?: string }

export interface LektionLauf {
  schuelerId: Id
  lektionId: Id
  niveau: Niveau
  /** offen = noch nicht gemacht, uebersprungen = Kind wollte ihn nicht machen, fertig = gemacht */
  checkin: 'offen' | 'uebersprungen' | 'fertig'
  checkinErgebnis: Record<string, CheckInErgebnis>
  /** Welche Seiten das Kind schon angeschaut hat (Nummern wie «checkin-start», «grundlage-…») */
  gesehen: string[]
  /** Die Antworten im Check-In (Nummer der Frage → Antwort), damit man vor- und zurückblättern kann */
  checkinAntworten?: Record<string, string>
  /** Zufallszahl, aus der die Zahlen der Check-In-Fragen entstehen (pro Durchgang neu) */
  checkinSamen?: number
  /** Rückblick auf den letzten abgeschlossenen Check-In */
  checkinRueckblick?: CheckInRueckblick[]
  /** Wo das Kind zuletzt war (damit es beim Wiederkommen genau dort weitergeht) */
  ort?: { ansicht: string; frage: number; grundlage: string; von?: 'start' | 'uebersicht' | 'feedback' }
  /** Zufallszahl für die Zahlen in den Grundlagen (pro Kind anders) */
  grundlageSamen?: number
  /** Stand pro Lernziel in der Grundlage */
  grundlagen?: Record<string, GrundlageStand>
  /** Ergebnis der Lernkontrolle pro Lernziel (ersetzt danach die Farben des Check-Ins) */
  kontrolleErgebnis?: Record<string, 'gut' | 'fast' | 'noch'>
  /** Lernkontrolle: wie viele Fragen pro Lernziel richtig waren */
  kontrolleZahlen?: Record<string, CheckInErgebnis>
  /** Lernkontrolle: Zufallszahl für die Zahlen (pro Durchgang neu) */
  kontrolleSamen?: number
  /** Lernkontrolle: die Antworten (Frage → Antwort), damit man vor- und zurückblättern kann */
  kontrolleAntworten?: Record<string, string>
  /** Rückblick auf die letzte abgeschlossene Lernkontrolle */
  kontrolleRueckblick?: CheckInRueckblick[]
  /** Lernkontrolle: nur diese Lernziele werden geprüft (zweiter Versuch). Fehlt = alle */
  kontrolleZiele?: string[]
  /** Lernkontrolle: eine neue Runde läuft gerade */
  kontrolleLaeuft?: boolean
  /** Lernkontrolle (neue Fassung): Zwischenstand, damit das Kind genau dort weitermacht (nächste Aufgabe, bisherige Ergebnisse, Stand der laufenden Aufgabe) */
  kontrolleStand?: { nr: number; ergebnisse: { lernziel: string; ok: boolean; richtig: number; gesamt: number; punkte: boolean[]; antworten?: KontrolleAntwort[] }[]; teile?: TeileStand }
  /** Lernkontrolle (neue Fassung): pro Lernziel, welche Antworten richtig waren (für die Auswertung) */
  kontrollePunkte?: Record<string, boolean[]>
  /** Lernkontrolle (neue Fassung): pro Lernziel alle Fragen mit der Antwort des Kindes */
  kontrolleVerlauf?: Record<string, KontrolleAntwort[]>
  /** Lernziele, die das Kind nach der Lernkontrolle nochmal geübt hat */
  kontrolleGeuebt?: string[]
  /** Stand der Lern-Stationen (Nummer der Station → Zufallszahl der Aufgabe und alles, was das Kind schon getan hat), damit es genau dort weitergeht */
  stationStand?: Record<string, { samen: number; zustand: Record<string, unknown>; fassung?: number }>
  /** Station → alle Teile beim ersten Mal richtig (für die Anzeige beim erneuten Öffnen einer fertigen Station) */
  stationOk?: Record<string, boolean>
  /** Station → die Station war einmal schwierig (Lösung gesehen oder nicht alles richtig). Bleibt auch nach dem Üben stehen (für die Lehrperson). */
  stationSchwer?: Record<string, boolean>
  /** Station → wie oft das Kind mit neuen Zahlen geübt hat */
  stationUebungen?: Record<string, number>
  /** Wie viel schon gelöst ist (0 bis 100) */
  prozent: number
  erledigt: boolean
}

/** Zahlenstrahl der Hölzchen-Folgen: von einer Figur aus «anzahl» Sprünge mit je «schritt» Hölzchen */
export interface HoelzchenStrahlDaten {
  /** Hölzchenzahl der Startfigur */
  von: number
  /** Hölzchen pro Sprung */
  schritt: number
  /** Nummer der Startfigur */
  vonFigur: number
  /** Anzahl Sprünge */
  anzahl: number
  /** Nur die ersten beiden Sprünge zeichnen, dann «…» bis zum Ende (verrät die Anzahl nicht) */
  kurz?: boolean
  /** Am Ende der Strecke fehlt die Hölzchenzahl oder die Figurnummer («?») */
  verdeckt?: 'wert' | 'figur'
  /** Text über den Sprüngen (sonst «+schritt») */
  sprung?: string
  /** false: Zwischen Start und Ende steht keine Hölzchenzahl */
  zwischen?: boolean
}

/** Die Zahlen einer Aufgabe, aus denen die Erklärung gebaut wird (Terme und Variablen) */
export type AufgabeMitmachen =
  | { art: 'folge'; form: HoelzchenForm; von: number; ziel: number }
  | { art: 'quadrat'; m: number }
  | { art: 'reihe'; s: number; z: number }
  | { art: 'term'; a: number; b: number; form?: HoelzchenForm }
  | { art: 'einsetzen'; k: number; n: number; r: number; minus?: boolean; mitN?: boolean }

/** Effekt am Ende einer Runde mit Stern */
export type SternEffekt = 'keiner' | 'konfetti' | 'feuerwerk' | 'muenzregen' | 'blitzschlag' | 'schwarzes-loch'
