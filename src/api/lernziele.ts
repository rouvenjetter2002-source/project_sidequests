/*
  Lernziele: Jeder Aufgabentyp gehört zu einem Lernziel.
  Eine Runde prüft jedes Lernziel der Stufe mindestens einmal. Wer alles richtig hat, hat alle Lernziele gezeigt.
*/
import { KOPF_THEMA, KOPF_TYPEN } from './kopfrechnen'
import type { Stufe } from './types'

export interface Lernziel {
  id: string
  /** Zu welchem Thema das Lernziel gehört (wird automatisch gesetzt) */
  themaId?: string
  /** Level 1 bis 7. Fehlt, solange das Lernziel noch keinem Level zugeordnet ist (Thema «Terme und Variablen») */
  stufe?: Stufe
  name: string
  /** Aufgabentypen (Vorlagen), die zu diesem Lernziel gehören */
  vorlagen: string[]
}

/** Aufgabentypen von Lektion 4 und 5, die beim Üben nicht mehr vorkommen. Sie bleiben hier, weil im Verlauf der Kinder noch Antworten dazu sind */
const FRUEHER = {
  gleich: ['terme-gleich', 'terme-gegenbeispiel', 'terme-behauptung'],
  zusammen: ['zusammen-welche', 'zusammen-fassen', 'zusammen-fehler'],
  strecke: ['strecke-fehler'],
  klammer: ['klammer-fehler'],
  rechteck: ['rechteck-flaeche', 'rechteck-summe', 'rechteck-rechnung', 'rechteck-fehler'],
  trick: ['beweis-uebersetzen', 'beweis-ergebnis'],
  beweis: ['beweis-pruefen'],
}

export const LERNZIELE_BRUECHE: Lernziel[] = [
  /* Level 1: Brüche erkennen und schreiben */
  { id: 'l1-erkennen', stufe: 1, name: 'Brüche am Bild erkennen und schreiben', vorlagen: ['bruchteil-gefaerbt', 'bruch-zu-bild', 'bruch-schreiben', 'bruch-faerben'] },
  { id: 'l1-zaehler-nenner', stufe: 1, name: 'Zähler und Nenner kennen', vorlagen: ['zaehler-nenner', 'stimmt-das'] },
  { id: 'l1-sprechen', stufe: 1, name: 'Brüche sagen', vorlagen: ['bruch-sprechen'] },
  /* Level 2: Brüche vergleichen und einordnen */
  { id: 'l2-vergleichen', stufe: 2, name: 'Brüche vergleichen', vorlagen: ['bruch-vergleichen', 'bruch-vergleichen-zaehler', 'bruch-haelfte'] },
  { id: 'l2-zahlenstrahl', stufe: 2, name: 'Brüche am Zahlenstrahl', vorlagen: ['zahlenstrahl-ablesen', 'zahlenstrahl-setzen'] },
  { id: 'l2-ordnen', stufe: 2, name: 'Brüche ordnen', vorlagen: ['bruch-ordnen'] },
  { id: 'l2-menge', stufe: 2, name: 'Bruch einer Menge', vorlagen: ['bruch-menge'] },
  /* Level 3: Erweitern und Kürzen */
  { id: 'l3-erweitern', stufe: 3, name: 'Erweitern', vorlagen: ['erweitern-bild', 'erweitern-zahlen', 'erweitern-ergaenzen', 'erweitern-eingabe'] },
  { id: 'l3-kuerzen', stufe: 3, name: 'Brüche kürzen', vorlagen: ['kuerzen-bild', 'kuerzen-zahlen', 'kuerzen-eingabe', 'kuerzen-maximal'] },
  { id: 'l3-gleichwertig', stufe: 3, name: 'Gleichwertige Brüche erkennen', vorlagen: ['gleichwertig'] },
  /* Level 4: Brüche mit verschiedenen Nennern vergleichen */
  { id: 'l4-gleichnennerig', stufe: 4, name: 'Gleichen Nenner finden', vorlagen: ['gleichen-nenner', 'gleichnennerig-eingabe'] },
  { id: 'l4-vergleichen', stufe: 4, name: 'Brüche mit verschiedenen Nennern vergleichen', vorlagen: ['bruch-vergleichen-verschieden'] },
  { id: 'l4-ordnen', stufe: 4, name: 'Brüche mit verschiedenen Nennern ordnen', vorlagen: ['bruch-ordnen-verschieden'] },
  { id: 'l4-zahlenstrahl', stufe: 4, name: 'Brüche mit anderem Nenner am Zahlenstrahl', vorlagen: ['zahlenstrahl-anderer-nenner'] },
  /* Level 5: Brüche addieren und subtrahieren */
  { id: 'l5-gleich', stufe: 5, name: 'Brüche mit gleichem Nenner addieren und subtrahieren', vorlagen: ['addieren-bild', 'addieren-eingabe', 'subtrahieren-bild', 'subtrahieren-eingabe'] },
  { id: 'l5-verschieden', stufe: 5, name: 'Brüche mit verschiedenen Nennern addieren und subtrahieren', vorlagen: ['verschieden-rechnen'] },
  { id: 'l5-ergebnis', stufe: 5, name: 'Ergebnisse vereinfachen: kürzen und über 1 schreiben', vorlagen: ['ergebnis-kuerzen'] },
  { id: 'l6-ganze', stufe: 6, name: 'Brüche mit ganzen Zahlen multiplizieren und teilen', vorlagen: ['mal-ganze-bild', 'mal-ganze-eingabe', 'teilen-ganze-bild'] },
  { id: 'l6-brueche', stufe: 6, name: 'Brüche mit Brüchen multiplizieren', vorlagen: ['mal-bruch-bild', 'mal-bruch-eingabe'] },
  { id: 'l6-teilen', stufe: 6, name: 'Brüche durch Brüche teilen: Wie oft passt er hinein?', vorlagen: ['teilen-bruch-bild', 'teilen-bruch-eingabe', 'kehrbruch-bilden', 'teilen-kehrbruch-wahl'] },
  /* Level 7: Anwenden und Mischen */
  { id: 'l7-erkennen', stufe: 7, name: 'Die passende Rechnung zu einem Satz finden', vorlagen: ['rechenart-erkennen'] },
  { id: 'l7-gemischt', stufe: 7, name: 'Gemischte Zahlen und unechte Brüche umwandeln', vorlagen: ['gemischte-unechte', 'unechte-gemischte'] },
  { id: 'l7-rechnen', stufe: 7, name: 'Mit gemischten Zahlen rechnen', vorlagen: ['gemischte-rechnen'] },
  { id: 'l7-punkt-vor-strich', stufe: 7, name: 'Punkt vor Strich und Klammern bei Brüchen', vorlagen: ['mehrere-rechnungen'] },
  { id: 'l7-text', stufe: 7, name: 'Textaufgaben mit Brüchen lösen', vorlagen: ['textaufgabe'] },
  { id: 'l7-gleichung', stufe: 7, name: 'Eine fehlende Zahl in einer Bruch-Gleichung finden', vorlagen: ['gleichung-brueche'] },
  { id: 'l7-fehler', stufe: 7, name: 'Typische Rechenfehler bei Brüchen erkennen', vorlagen: ['fehler-finden'] },
  { id: 'l7-prozent', stufe: 7, name: 'Brüche, Dezimalzahlen und Prozent umwandeln', vorlagen: ['bruch-dezimal-prozent'] },
]

/*
  Thema «Terme und Variablen» (Mathe): 7 Level mit 34 Lernzielen, nach Schwierigkeit geordnet (nicht nach Schuljahr).
  Level 1 «Muster entdecken», 2 «Buchstaben statt Zahlen», 3 «Die Regel als Term»,
  4 «Terme zusammenfassen und vergleichen», 5 «Klammern und Rechtecke», 6 «Schnelles Wachstum und Formeln»,
  7 «Terme vertiefen». Die Nummer «tv-2-3» heisst: Level 2, Lernziel 3.
  Aufgaben-Vorlagen kommen einzeln dazu (zuerst beschreiben, dann nach dem OK der Lehrperson bauen).
*/
export const LERNZIELE_TERME: Lernziel[] = [
  { id: 'tv-1-1', stufe: 1, name: 'Eine Figurenreihe weiterbauen und die Hölzchen abzählen', vorlagen: ['figur-dazu', 'figur-legen', 'figur-zahl'] },
  { id: 'tv-1-2', stufe: 1, name: 'Die Regel hinter einer Reihe mit eigenen Worten beschreiben, auch rückwärts', vorlagen: ['figur-rueckwaerts', 'regel-waehlen', 'zwei-angaben', 'zahlenreihe'] },
  { id: 'tv-1-3', stufe: 1, name: 'Figurnummer und Hölzchenzahl in einer Tabelle festhalten', vorlagen: ['tabelle-ausfuellen', 'tabelle-fehler'] },
  { id: 'tv-1-4', stufe: 1, name: 'Die Lücke in einer Rechnung füllen', vorlagen: ['rechnung-luecke', 'mia-fehler'] },
  { id: 'tv-1-5', stufe: 1, name: 'Erkennen, ob eine Folge gleichmässig oder immer schneller wächst', vorlagen: ['wachstum-erkennen', 'wachstum-zuwachs', 'folgen-vergleichen'] },
  { id: 'tv-2-1', stufe: 2, name: 'Verstehen, dass ein Buchstabe stellvertretend für Zahlen steht', vorlagen: ['schachtel'] },
  { id: 'tv-2-2', stufe: 2, name: 'Kurzschreibweisen lesen: 2n bedeutet 2 mal n, 3n+1 bedeutet 3 mal n plus 1', vorlagen: ['term-lesen'] },
  { id: 'tv-2-3', stufe: 2, name: 'Zwischen Alltagssprache und Term wechseln', vorlagen: ['satz-term'] },
  { id: 'tv-2-4', stufe: 2, name: 'Zahlen in einen Term einsetzen und das Ergebnis berechnen', vorlagen: ['einsetzen'] },
  { id: 'tv-3-1', stufe: 3, name: 'Die Hölzchenzahl auch für weit entfernte Figuren herausfinden', vorlagen: ['weit-figur'] },
  { id: 'tv-3-2', stufe: 3, name: 'Für eine Hölzchenreihe einen Term entwickeln, der für jede Figur passt', vorlagen: ['term-entwickeln'] },
  { id: 'tv-3-3', stufe: 3, name: 'Mit dem Term Hölzchenzahlen ausrechnen und zu einer Hölzchenzahl die Figur finden', vorlagen: ['term-rechnen'] },
  { id: 'tv-3-4', stufe: 3, name: 'Zu einer Folge das passende Bild, die Tabelle, den Term und den Graphen zusammenbringen', vorlagen: ['graph-waehlen', 'angabe-passt-nicht', 'graph-weiter'] },
  /* Aufgeteilt in tv-3-6 bis tv-3-9. Bleibt stehen, weil im Verlauf der Kinder noch Antworten dazu sind */
  { id: 'tv-3-5', stufe: 3, name: 'Mit Termen Situationen aus dem Alltag beschreiben und Fragen dazu beantworten', vorlagen: [] },
  { id: 'tv-3-6', stufe: 3, name: 'Einen Preis pro Stück als Term schreiben (proportionale Situationen)', vorlagen: ['alltag-schild', 'alltag-detektiv', 'alltag-gruppen'] },
  { id: 'tv-3-7', stufe: 3, name: 'Situationen mit Grundpreis als Term schreiben und erklären, was jede Zahl bedeutet', vorlagen: ['alltag-koerbe', 'alltag-anhaenger', 'alltag-erfinden', 'situation-term', 'situation-bedeutung'] },
  { id: 'tv-3-8', stufe: 3, name: 'Mit einem Term den Preis berechnen und aus dem Preis die Anzahl herausfinden', vorlagen: ['alltag-klecks', 'alltag-budget', 'situation-rechnen'] },
  { id: 'tv-3-9', stufe: 3, name: 'Zwei Angebote mit Termen vergleichen und sagen, wann welches günstiger ist', vorlagen: ['alltag-strahl', 'angebot-vergleichen'] },
  { id: 'tv-4-1', stufe: 4, name: 'Erkennen, wann zwei Terme immer dasselbe ergeben, und falsche Behauptungen mit einem Beispiel widerlegen', vorlagen: ['umform-koerbe', 'umform-domino', 'umform-tarnen', 'terme-gleiche-stelle', ...FRUEHER.gleich] },
  { id: 'tv-4-2', stufe: 4, name: 'Gleichartige Bausteine in einem Term zusammenfassen', vorlagen: ['umform-weg', 'umform-quadrat', 'zusammen-eingabe', ...FRUEHER.zusammen] },
  { id: 'tv-4-3', stufe: 4, name: 'Längen auf einer Strecke mit Buchstaben beschreiben und Streckenbilder in Terme übersetzen', vorlagen: ['umform-luecke', 'umform-rechteck', 'strecke-ganze', 'strecke-fehlt', 'strecke-wert', ...FRUEHER.strecke] },
  { id: 'tv-5-1', stufe: 5, name: 'Terme mit Klammern auflösen und zusammenfassen, auch wenn ein Minus davorsteht', vorlagen: ['umform-bauen', 'umform-kleckse', 'umform-heft', 'klammer-mal', 'klammer-minus', 'klammer-zusammen', ...FRUEHER.klammer] },
  { id: 'tv-5-2', stufe: 5, name: 'Ein Produkt als Rechteck zeichnen und daraus eine Summe ablesen', vorlagen: ['beet-schnitt', 'beet-tabelle', 'beet-finden', ...FRUEHER.rechteck] },
  { id: 'tv-5-6', stufe: 5, name: 'Die Fläche eines Rechtecks als Term schreiben', vorlagen: ['beet-abstecken', 'beet-paare', 'beet-term'] },
  { id: 'tv-5-3', stufe: 5, name: 'Terme mit Zahlen berechnen und dabei die Reihenfolge der Rechenschritte beachten', vorlagen: ['reihenfolge-zuerst', 'reihenfolge-berechnen', 'reihenfolge-fehler', 'reihenfolge-vergleich'] },
  { id: 'tv-5-4', stufe: 5, name: 'Für Figuren aus mehreren Teilen Terme für Umfang, Fläche oder Rauminhalt aufstellen', vorlagen: ['figur-umfang', 'figur-flaeche', 'figur-raum', 'figur-wert'] },
  { id: 'tv-5-5', stufe: 5, name: 'Formeln lesen und Zahlen einsetzen', vorlagen: ['formel-lesen', 'formel-einsetzen', 'formel-alltag', 'formel-fehler'] },
  { id: 'tv-6-1', stufe: 6, name: 'Quadrate aus Plättchen weiterbauen und zählen, wie der Zuwachs wächst', vorlagen: ['quadrat-zuwachs', 'quadrat-fliesen'] },
  { id: 'tv-6-2', stufe: 6, name: 'Binomische Formeln mit Flächen erklären und beim Rechnen nutzen', vorlagen: ['binom-flaeche', 'binom-ausmult', 'binom-pruefen', 'binom-rechnen', 'klammern-felder', 'klammern-ausmult', 'klammern-pruefen'] },
  { id: 'tv-6-3', stufe: 6, name: 'Gemeinsame Faktoren aus einem Term herausziehen', vorlagen: ['faktor-gemeinsam', 'faktor-klammer', 'faktor-pruefen', 'faktor-luecke'] },
  { id: 'tv-6-4', stufe: 6, name: 'Terme für Flächen aufstellen, die nicht nur aus Rechtecken bestehen', vorlagen: ['flaeche-zusammen', 'flaeche-loch', 'flaeche-formen', 'flaeche-pruefen', 'kreis-flaeche', 'kreis-rest'] },
  { id: 'tv-6-5', stufe: 6, name: 'Besondere Folgen untersuchen, zum Beispiel die Fibonacci-Folge und Folgen aus Einheitsquadraten', vorlagen: ['folgen-fibonacci', 'folgen-treppe', 'folgen-unterscheiden', 'folgen-pruefen'] },
  { id: 'tv-6-6', stufe: 6, name: 'Den Term n² für quadratisch wachsende Folgen finden und einsetzen', vorlagen: ['quadrat-term'] },
  /* Übungsaufgaben für die Zusatzreihen kommen noch (Lektion «Quadratische Muster», Schritt 4) */
  { id: 'tv-6-7', stufe: 6, name: 'Quadrate mit Zusatzreihen mit einem Term beschreiben', vorlagen: ['quadrat-zusatz'] },
  { id: 'tv-6-8', stufe: 6, name: 'Linear und quadratisch wachsende Folgen unterscheiden', vorlagen: ['quadrat-wachstum', 'quadrat-vergleich'] },
  { id: 'tv-7-1', stufe: 7, name: 'Mit einem Term zeigen, dass eine Aussage immer stimmt', vorlagen: ['beweis-koerbe', 'beweis-gegen', 'beweis-zeilen', 'beweis-teilbar', ...FRUEHER.beweis, 'begruenden-paare', 'begruenden-nachbar', 'begruenden-gerade', 'begruenden-summe', 'begruenden-ziffern', 'begruenden-tausch', 'begruenden-quadrat', 'begruenden-rand'] },
  { id: 'tv-7-7', stufe: 7, name: 'Mit einem Term erklären, warum ein Zahlentrick klappt', vorlagen: ['trick-terme', 'trick-bauen', 'trick-lesen', ...FRUEHER.trick] },
  { id: 'tv-7-2', stufe: 7, name: 'Terme mit mehreren Buchstaben umformen', vorlagen: ['mehr-buchstaben-zusammen', 'mehr-buchstaben-klammer', 'mehr-buchstaben-einsetzen', 'mehr-buchstaben-situation'] },
  { id: 'tv-7-3', stufe: 7, name: 'Folgen untersuchen, in denen n² oder n³ vorkommt, und Terme dazu finden', vorlagen: ['wuerfel-folge', 'hochzahl-einsetzen', 'hochzahl-term', 'hochzahl-vergleich'] },
  { id: 'tv-7-4', stufe: 7, name: 'Terme mit Brüchen vereinfachen', vorlagen: ['bruch-term-gleichnamig', 'bruch-term-kuerzen', 'bruch-term-einsetzen', 'bruch-term-alltag', 'bruch-nenner-einsetzen', 'bruch-nenner-kuerzen', 'bruch-nenner-verboten'] },
  { id: 'tv-7-5', stufe: 7, name: 'Terme mit Potenzen verstehen und umformen', vorlagen: ['potenz-ausschreiben', 'potenz-mal', 'potenz-potenz', 'potenz-pruefen', 'potenz-kuerzen', 'potenz-teilen', 'potenz-ergaenzen', 'raum-prisma', 'raum-zylinder', 'doppelt-flaeche', 'doppelt-raum'] },
  { id: 'tv-7-6', stufe: 7, name: 'Eine Formel nach einer Grösse auflösen', vorlagen: ['umstellen-produkt', 'umstellen-plusminus', 'umstellen-einsetzen', 'umstellen-pruefen', 'umstellen-alltag', 'umstellen-rueckwaerts'] },
]

/* Thema «Winkel und Konstruktionen» (Mathe): 7 Level mit je 2 Lernzielen (docs/STUFENPLAN-WINKEL.md).
   «früher»: Namen der alten Aufgabentypen. Es gibt sie nicht mehr, aber im Verlauf der Kinder stehen noch Antworten dazu. */
export const LERNZIELE_WINKEL: Lernziel[] = [
  { id: 'w1-arten', stufe: 1, name: 'Winkelarten erkennen und einstellen (spitz, recht, stumpf, gestreckt, überstumpf)', vorlagen: ['winkel1-sortieren', 'winkel1-drehen', /* früher */ 'winkel-art', 'winkel-uhr'] },
  { id: 'w1-teile', stufe: 1, name: 'Scheitel und Schenkel benennen und Winkel vergleichen', vorlagen: ['winkel1-teile', 'winkel1-ordnen', /* früher */ 'winkel-teile', 'winkel-vergleichen'] },
  { id: 'w2-messen', stufe: 2, name: 'Winkel mit dem Geodreieck messen und mit drei Buchstaben bezeichnen', vorlagen: ['winkel2-messen', 'winkel2-bezeichnen', /* früher */ 'winkel-messen', 'winkel-ueberstumpf', 'winkel-bezeichnen'] },
  { id: 'w2-schaetzen', stufe: 2, name: 'Winkel schätzen und in Grad angeben', vorlagen: ['winkel2-schaetzen', 'winkel2-uhr', /* früher */ 'winkel-schaetzen', 'winkel-uhr-grad'] },
  { id: 'w3-neben', stufe: 3, name: 'Nebenwinkel und Winkel rund um einen Punkt berechnen', vorlagen: ['winkel3-legen', 'winkel3-rechnen', /* früher */ 'nebenwinkel', 'vollwinkel'] },
  { id: 'w3-scheitel', stufe: 3, name: 'Scheitelwinkel und Nebenwinkel an sich kreuzenden Geraden finden und berechnen', vorlagen: ['winkel3-kreuzung', 'winkel3-paare', /* früher */ 'scheitelwinkel', 'winkel-paare'] },
  { id: 'w4-dreieck', stufe: 4, name: 'Mit der Winkelsumme im Dreieck rechnen (180°)', vorlagen: ['winkel4-dreieck', 'winkel4-abreissen', /* früher */ 'dreieck-winkel', 'dreieck-moeglich'] },
  { id: 'w4-viereck', stufe: 4, name: 'Mit der Winkelsumme im Viereck und im Vieleck rechnen', vorlagen: ['winkel4-viereck', 'winkel4-zerlegen', /* früher */ 'viereck-winkel', 'vieleck-summe'] },
  { id: 'w5-parallelen', stufe: 5, name: 'Stufen- und Wechselwinkel an Parallelen finden und berechnen', vorlagen: ['winkel5-gleiche', 'winkel5-rechnen', /* früher */ 'parallelen-winkel', 'parallelen-paare'] },
  { id: 'w5-dreiecke', stufe: 5, name: 'Gleichschenklige und rechtwinklige Dreiecke berechnen und bauen', vorlagen: ['winkel5-gleichschenklig', 'winkel5-bauen', /* früher */ 'gleichschenklig', 'dreieck-art'] },
  { id: 'w6-konstruieren', stufe: 6, name: 'Grundkonstruktionen erkennen und ihre Schritte ordnen', vorlagen: ['winkel6-reihenfolge', 'winkel6-erkennen', /* früher */ 'konstruktion-erkennen', 'konstruktion-reihenfolge'] },
  { id: 'w6-eigenschaften', stufe: 6, name: 'Eigenschaften der Grundkonstruktionen nutzen', vorlagen: ['winkel6-ort', 'winkel6-rechnen', /* früher */ 'konstruktion-eigenschaft', 'konstruktion-rechnen'] },
  { id: 'w7-dreieck', stufe: 7, name: 'Entscheiden, ob es zu Angaben ein Dreieck gibt und ob es eindeutig ist', vorlagen: ['winkel7-staebe', 'winkel7-anzahl', /* früher */ 'dreiecksungleichung', 'dreieck-eindeutig'] },
  { id: 'w7-kreise', stufe: 7, name: 'Mit Umkreis, Inkreis und Thaleskreis arbeiten', vorlagen: ['winkel7-kreismitte', 'winkel7-thales', /* früher */ 'umkreis-inkreis', 'thaleskreis'] },
]

/* Thema «Negative Zahlen» (Mathe, docs/STUFENPLAN-NEGATIVE-ZAHLEN.md). Die weiteren Level kommen einzeln dazu */
export const LERNZIELE_NEGATIV: Lernziel[] = [
  { id: 'nz1-alltag', stufe: 1, name: 'Negative Zahlen im Alltag verstehen und darstellen', vorlagen: ['negativ1-thermometer', 'negativ1-null'] },
  { id: 'nz1-strahl', stufe: 1, name: 'Negative Zahlen auf dem Zahlenstrahl ablesen und eintragen', vorlagen: ['negativ1-haengen', 'negativ1-frosch'] },
  { id: 'nz2-ordnen', stufe: 2, name: 'Ganze Zahlen vergleichen und ordnen', vorlagen: ['negativ2-kaelter', 'negativ2-bauen'] },
  { id: 'nz2-gegenzahl', stufe: 2, name: 'Gegenzahlen finden und Abstände bestimmen', vorlagen: ['negativ2-spiegel', 'negativ2-abstand'] },
  { id: 'nz3-aendern', stufe: 3, name: 'Veränderungen mit negativen Zahlen berechnen', vorlagen: ['negativ3-lift', 'negativ3-konto'] },
  { id: 'nz3-sprung', stufe: 3, name: 'Eine positive Zahl addieren oder subtrahieren, auch über die Null', vorlagen: ['negativ3-sprung', 'negativ3-halt'] },
  { id: 'nz4-plus', stufe: 4, name: 'Negative Zahlen addieren', vorlagen: ['negativ4-paare', 'negativ4-mauer'] },
  { id: 'nz4-minus', stufe: 4, name: 'Negative Zahlen subtrahieren', vorlagen: ['negativ4-wegnehmen', 'negativ4-gleich'] },
  { id: 'nz5-mal', stufe: 5, name: 'Negative Zahlen multiplizieren', vorlagen: ['negativ5-reihe', 'negativ5-schalter'] },
  { id: 'nz5-geteilt', stufe: 5, name: 'Dividieren und fehlende Zahlen finden', vorlagen: ['negativ5-maschine', 'negativ5-paar'] },
  { id: 'nz6-ordnen', stufe: 6, name: 'Negative Dezimalzahlen und Brüche ordnen', vorlagen: ['negativ6-lupe', 'negativ6-dazwischen'] },
  { id: 'nz6-rechnen', stufe: 6, name: 'Mit negativen Dezimalzahlen und Brüchen rechnen, auch mit Klammern', vorlagen: ['negativ6-wetter', 'negativ6-zuerst'] },
  { id: 'nz7-knobeln', stufe: 7, name: 'Zahlen geschickt kombinieren und Zusammenhänge untersuchen', vorlagen: ['negativ7-quadrat', 'negativ7-beste'] },
  { id: 'nz7-begruenden', stufe: 7, name: 'Behauptungen über negative Zahlen prüfen und begründen', vorlagen: ['negativ7-immer', 'negativ7-krimi'] },
]

/* Thema «Potenzen und Wurzeln» (Mathe, docs/STUFENPLAN-WURZELN.md). Die weiteren Level kommen einzeln dazu */
export const LERNZIELE_WURZELN: Lernziel[] = [
  { id: 'pw1-quadratzahlen', stufe: 1, name: 'Quadratzahlen verstehen und kennen', vorlagen: ['wurzel1-legen', 'wurzel1-karten'] },
  { id: 'pw1-muster', stufe: 1, name: 'Muster bei Quadratzahlen nutzen', vorlagen: ['wurzel1-winkel', 'wurzel1-umlegen'] },
  { id: 'pw2-potenzen', stufe: 2, name: 'Potenzen schreiben und ausrechnen', vorlagen: ['wurzel2-schachteln', 'wurzel2-kette'] },
  { id: 'pw2-wachstum', stufe: 2, name: 'Potenzen vergleichen und schnelles Wachstum verstehen', vorlagen: ['wurzel2-waage', 'wurzel2-reis'] },
  { id: 'pw3-zehnerpotenzen', stufe: 3, name: 'Zehnerpotenzen lesen und schreiben', vorlagen: ['wurzel3-rakete', 'wurzel3-zoom'] },
  { id: 'pw3-grosse-zahlen', stufe: 3, name: 'Grosse Zahlen kurz schreiben und vergleichen', vorlagen: ['wurzel3-post', 'wurzel3-rekord'] },
]

/* Thema «Gleichungen» (Mathe, docs/STUFENPLAN-GLEICHUNGEN.md). Die weiteren Level kommen einzeln dazu */
export const LERNZIELE_GLEICHUNG: Lernziel[] = [
  { id: 'gl1-zeichen', stufe: 1, name: 'Verstehen, was das Gleichheitszeichen bedeutet', vorlagen: ['gleichung1-waage', 'gleichung1-gleich'] },
  { id: 'gl1-unbekannt', stufe: 1, name: 'Den Wert einer unbekannten Grösse herausfinden', vorlagen: ['gleichung1-murmeln', 'gleichung1-streifen'] },
  { id: 'gl2-einsetzen', stufe: 2, name: 'Durch Einsetzen prüfen, ob eine Zahl die Lösung ist', vorlagen: ['gleichung2-schloss', 'gleichung2-gesucht'] },
  { id: 'gl2-probieren', stufe: 2, name: 'Gleichungen durch gezieltes Ausprobieren lösen', vorlagen: ['gleichung2-probe', 'gleichung2-treffen'] },
]

/* Thema «Dezimalzahlen» (Mathe, docs/STUFENPLAN-DEZIMALZAHLEN.md). Die weiteren Level kommen einzeln dazu */
export const LERNZIELE_DEZIMAL: Lernziel[] = [
  { id: 'dz1-stellen', stufe: 1, name: 'Verstehen, was jede Ziffer einer Dezimalzahl wert ist', vorlagen: ['dezimal1-schokolade', 'dezimal1-plaettchen'] },
  { id: 'dz1-lesen', stufe: 1, name: 'Dezimalzahlen lesen, schreiben und ablesen', vorlagen: ['dezimal1-zeiger', 'dezimal1-funk'] },
  { id: 'dz2-ordnen', stufe: 2, name: 'Dezimalzahlen vergleichen und ordnen', vorlagen: ['dezimal2-podest', 'dezimal2-karten'] },
  { id: 'dz2-zwischen', stufe: 2, name: 'Zahlen dazwischen finden und in Schritten zählen', vorlagen: ['dezimal2-zwischen', 'dezimal2-zaehler'] },
  { id: 'dz3-runden', stufe: 3, name: 'Dezimalzahlen runden', vorlagen: ['dezimal3-kugel', 'dezimal3-rueckwaerts'] },
  { id: 'dz3-umwandeln', stufe: 3, name: 'Zwischen Dezimalzahl, Bruch und Prozent wechseln', vorlagen: ['dezimal3-feld', 'dezimal3-kleider'] },
]

/* Thema «Teilbarkeit und Primzahlen» (Mathe, docs/STUFENPLAN-TEILBARKEIT.md). Die weiteren Level kommen einzeln dazu */
export const LERNZIELE_TEILER: Lernziel[] = [
  { id: 'tp1-vielfache', stufe: 1, name: 'Vielfache einer Zahl finden', vorlagen: ['teiler1-fangen', 'teiler1-blinken'] },
  { id: 'tp1-teiler', stufe: 1, name: 'Alle Teiler einer Zahl finden', vorlagen: ['teiler1-rechtecke', 'teiler1-regenbogen'] },
  { id: 'tp2-endziffer', stufe: 2, name: "Teilbarkeit durch 2, 5, 10, 100 und 1'000 erkennen", vorlagen: ['teiler2-sortieren', 'teiler2-fleck'] },
  { id: 'tp2-endstueck', stufe: 2, name: 'Teilbarkeit durch 4, 25 und 50 erkennen', vorlagen: ['teiler2-schneiden', 'teiler2-schaltjahr'] },
  { id: 'tp3-quersumme', stufe: 3, name: 'Mit der Quersumme prüfen, ob eine Zahl durch 3 oder 9 teilbar ist', vorlagen: ['teiler3-tafel', 'teiler3-geheim'] },
  { id: 'tp3-kombinieren', stufe: 3, name: 'Teilbarkeitsregeln kombinieren, auch für 6 und 8', vorlagen: ['teiler3-tore', 'teiler3-sporttag'] },
  { id: 'tp4-primzahl', stufe: 4, name: 'Primzahlen erkennen und begründen, warum eine Zahl keine Primzahl ist', vorlagen: ['teiler4-sieb', 'teiler4-passt'] },
  { id: 'tp4-zerlegen', stufe: 4, name: 'Zahlen in Primfaktoren zerlegen', vorlagen: ['teiler4-baum', 'teiler4-steine'] },
  { id: 'tp5-ggt', stufe: 5, name: 'Den grössten gemeinsamen Teiler (ggT) finden und anwenden', vorlagen: ['teiler5-saeckli', 'teiler5-boden'] },
  { id: 'tp5-kgv', stufe: 5, name: 'Das kleinste gemeinsame Vielfache (kgV) finden und anwenden', vorlagen: ['teiler5-busse', 'teiler5-raeder'] },
  { id: 'tp6-primfaktoren', stufe: 6, name: 'Mit Primfaktoren Teiler, ggT und kgV bestimmen', vorlagen: ['teiler6-kreise', 'teiler6-bausteine'] },
  { id: 'tp6-reste', stufe: 6, name: 'Mit Resten rechnen', vorlagen: ['teiler6-runden', 'teiler6-rest'] },
  { id: 'tp7-muster', stufe: 7, name: 'Muster bei Teilern und Primzahlen untersuchen', vorlagen: ['teiler7-schraenke', 'teiler7-summe'] },
  { id: 'tp7-begruenden', stufe: 7, name: 'Behauptungen zur Teilbarkeit prüfen und begründen', vorlagen: ['teiler7-immer', 'teiler7-tauschen'] },
]

/* Thema «Flächen und Umfang» (Mathe, docs/STUFENPLAN-FLAECHEN.md). Die weiteren Level kommen einzeln dazu */
export const LERNZIELE_FLAECHEN: Lernziel[] = [
  { id: 'fl1-umfang', stufe: 1, name: 'Den Umfang als Weg rund um eine Figur bestimmen', vorlagen: ['flaechen1-rand', 'flaechen1-gehege'] },
  { id: 'fl1-flaeche', stufe: 1, name: 'Flächen mit Einheitsquadraten auszählen und vergleichen', vorlagen: ['flaechen1-boden', 'flaechen1-gleich'] },
  { id: 'fl2-unterscheiden', stufe: 2, name: 'Umfang und Fläche unterscheiden', vorlagen: ['flaechen2-sortieren', 'flaechen2-wunsch'] },
  { id: 'fl2-berechnen', stufe: 2, name: 'Umfang, Fläche und fehlende Seiten berechnen', vorlagen: ['flaechen2-zimmer', 'flaechen2-plan'] },
  { id: 'fl3-zerlegen', stufe: 3, name: 'Flächen durch Zerlegen oder Ergänzen berechnen', vorlagen: ['flaechen3-schnitt', 'flaechen3-rahmen'] },
  { id: 'fl3-umfang', stufe: 3, name: 'Den Umfang zusammengesetzter Figuren bestimmen und Veränderungen erkennen', vorlagen: ['flaechen3-treppe', 'flaechen3-schere'] },
  { id: 'fl4-hoehe', stufe: 4, name: 'Die Höhe erkennen und die Fläche von Parallelogrammen berechnen', vorlagen: ['flaechen4-schieben', 'flaechen4-hoehe'] },
  { id: 'fl4-dreieck', stufe: 4, name: 'Die Fläche von Dreiecken berechnen und Dreiecke mit gegebener Fläche bauen', vorlagen: ['flaechen4-halb', 'flaechen4-ecke'] },
  { id: 'fl5-vierecke', stufe: 5, name: 'Die Fläche von Trapez, Rhombus und Drachenviereck berechnen', vorlagen: ['flaechen5-trapez', 'flaechen5-drachen'] },
  { id: 'fl5-vielecke', stufe: 5, name: 'Vielecke auf dem Gitter berechnen und krumme Flächen schätzen', vorlagen: ['flaechen5-grund', 'flaechen5-insel'] },
  { id: 'fl6-umfang', stufe: 6, name: 'Den Umfang von Kreisen und Kreisbögen berechnen', vorlagen: ['flaechen6-rad', 'flaechen6-bahn'] },
  { id: 'fl6-flaeche', stufe: 6, name: 'Die Fläche von Kreisen und Kreisteilen berechnen', vorlagen: ['flaechen6-kreis', 'flaechen6-pizza'] },
  { id: 'fl7-untersuchen', stufe: 7, name: 'Untersuchen, wie Seiten, Umfang und Fläche zusammenhängen', vorlagen: ['flaechen7-gehege', 'flaechen7-doppelt'] },
  { id: 'fl7-pruefen', stufe: 7, name: 'Behauptungen prüfen und Flächen geschickt bestimmen', vorlagen: ['flaechen7-immer', 'flaechen7-schatten'] },
]

/* Thema «Wortarten» (Deutsch, docs/STUFENPLAN-WORTARTEN.md) */
export const LERNZIELE_WORTARTEN: Lernziel[] = [
  { id: 'wa1-erkennen', stufe: 1, name: 'Nomen, Verben und Adjektive unterscheiden', vorlagen: ['wortarten1-sortieren', 'wortarten1-kuckuck'] },
  { id: 'wa1-proben', stufe: 1, name: 'Wortarten mit Proben prüfen', vorlagen: ['wortarten1-probe', 'wortarten1-form'] },
  { id: 'wa2-satz', stufe: 2, name: 'Nomen, Verben und Adjektive im Satz bestimmen', vorlagen: ['wortarten2-anmalen', 'wortarten2-fehler'] },
  { id: 'wa2-verb', stufe: 2, name: 'Das ganze Verb im Satz finden', vorlagen: ['wortarten2-verbteile', 'wortarten2-grundform'] },
  { id: 'wa3-rolle', stufe: 3, name: 'Pronomen als Begleiter und Stellvertreter unterscheiden', vorlagen: ['wortarten3-gemeint', 'wortarten3-begleiter'] },
  { id: 'wa3-finden', stufe: 3, name: 'Pronomen finden und benennen', vorlagen: ['wortarten3-antippen', 'wortarten3-sortieren'] },
  { id: 'wa4-erkennen', stufe: 4, name: 'Partikeln erkennen', vorlagen: ['wortarten4-gleich', 'wortarten4-antippen'] },
  { id: 'wa4-leisten', stufe: 4, name: 'Verstehen, was Partikeln leisten', vorlagen: ['wortarten4-verbinden', 'wortarten4-sortieren'] },
  { id: 'wa5-satz', stufe: 5, name: 'Ganze Sätze bestimmen', vorlagen: ['wortarten5-anmalen', 'wortarten5-fehler'] },
  { id: 'wa5-bauplan', stufe: 5, name: 'Sätze nach Bauplan bauen', vorlagen: ['wortarten5-bauen', 'wortarten5-bauplan'] },
  { id: 'wa6-nomen', stufe: 6, name: 'Erkennen, wenn Verben und Adjektive zu Nomen werden', vorlagen: ['wortarten6-gross', 'wortarten6-gleich'] },
  { id: 'wa6-verwandeln', stufe: 6, name: 'Wörter in eine andere Wortart verwandeln', vorlagen: ['wortarten6-verwandeln', 'wortarten6-familie'] },
  { id: 'wa7-doppel', stufe: 7, name: 'Gleich klingende Wörter unterscheiden', vorlagen: ['wortarten7-doppel', 'wortarten7-dass'] },
  { id: 'wa7-begruenden', stufe: 7, name: 'Wortarten begründen', vorlagen: ['wortarten7-unsinn', 'wortarten7-raetsel'] },
]

/* Thema «Verben und Zeitformen» (Deutsch, docs/STUFENPLAN-VERBEN.md) */
export const LERNZIELE_VERBEN: Lernziel[] = [
  { id: 've1-form', stufe: 1, name: 'Personalform und Infinitiv unterscheiden', vorlagen: ['verben1-person', 'verben1-wer'] },
  { id: 've1-praesens', stufe: 1, name: 'Das Präsens bilden', vorlagen: ['verben1-tippen', 'verben1-stimmt'] },
  { id: 've2-erkennen', stufe: 2, name: 'Das Präteritum erkennen', vorlagen: ['verben2-sortieren', 'verben2-finden'] },
  { id: 've2-bilden', stufe: 2, name: 'Das Präteritum bilden', vorlagen: ['verben2-tippen', 'verben2-geschichte'] },
  { id: 've3-partizip', stufe: 3, name: 'Das Partizip bilden', vorlagen: ['verben3-ge', 'verben3-tippen'] },
  { id: 've3-perfekt', stufe: 3, name: 'Das Perfekt mit «haben» oder «sein» bilden', vorlagen: ['verben3-hilfsverb', 'verben3-satz'] },
  { id: 've4-zeiten', stufe: 4, name: 'Präsens, Präteritum und Perfekt unterscheiden', vorlagen: ['verben4-sortieren', 'verben4-perfekt'] },
  { id: 've4-stamm', stufe: 4, name: 'Die Stammformen kennen', vorlagen: ['verben4-stamm', 'verben4-muster'] },
  { id: 've5-futur', stufe: 5, name: 'Das Futur erkennen und bilden', vorlagen: ['verben5-futur', 'verben5-bilden'] },
  { id: 've5-plusquam', stufe: 5, name: 'Das Plusquamperfekt verstehen und bilden', vorlagen: ['verben5-zuerst', 'verben5-plusquam'] },
  { id: 've6-bestimmen', stufe: 6, name: 'Alle fünf Zeitformen bestimmen', vorlagen: ['verben6-welche', 'verben6-jagd'] },
  { id: 've6-wechseln', stufe: 6, name: 'Verben von einer Zeitform in eine andere setzen', vorlagen: ['verben6-wechseln', 'verben6-tabelle'] },
  { id: 've7-passend', stufe: 7, name: 'Die passende Zeitform wählen', vorlagen: ['verben7-gemeint', 'verben7-passt'] },
  { id: 've7-verbessern', stufe: 7, name: 'Zeitformen im Text verbessern', vorlagen: ['verben7-sprung', 'verben7-fehler'] },
]
/** Thema d10 (Wortschatz und Wortbildung) */
export const LERNZIELE_WORTSCHATZ: Lernziel[] = [
  { id: 'ws1-verstehen', stufe: 1, name: 'Zusammengesetzte Nomen verstehen', vorlagen: ['wortschatz1-was', 'wortschatz1-zerlegen'] },
  { id: 'ws1-bilden', stufe: 1, name: 'Zusammengesetzte Nomen bilden', vorlagen: ['wortschatz1-verbinden', 'wortschatz1-begleiter'] },
  { id: 'ws2-erkennen', stufe: 2, name: 'Vorsilbe, Stamm und Nachsilbe erkennen', vorlagen: ['wortschatz2-bausteine', 'wortschatz2-probe'] },
  { id: 'ws2-bilden', stufe: 2, name: 'Wörter mit Vorsilben und Nachsilben bilden', vorlagen: ['wortschatz2-vorsilbe', 'wortschatz2-nachsilbe'] },
  { id: 'ws3-erkennen', stufe: 3, name: 'Wortfamilien erkennen', vorlagen: ['wortschatz3-fremd', 'wortschatz3-stamm'] },
  { id: 'ws3-brauchen', stufe: 3, name: 'Das passende Wort einer Wortfamilie brauchen', vorlagen: ['wortschatz3-passend', 'wortschatz3-bauen'] },
  { id: 'ws4-gleich', stufe: 4, name: 'Wörter mit gleicher Bedeutung finden', vorlagen: ['wortschatz4-gleich', 'wortschatz4-ersetzen'] },
  { id: 'ws4-gegenteil', stufe: 4, name: 'Gegenteile finden und bilden', vorlagen: ['wortschatz4-gegenteil', 'wortschatz4-bauen'] },
  { id: 'ws5-ordnen', stufe: 5, name: 'Wörter ordnen: Oberbegriffe und Stärke', vorlagen: ['wortschatz5-ober', 'wortschatz5-ordnen'] },
  { id: 'ws5-verben', stufe: 5, name: 'Treffende Verben wählen', vorlagen: ['wortschatz5-verb', 'wortschatz5-genau'] },
  { id: 'ws6-bedeutungen', stufe: 6, name: 'Wörter mit zwei Bedeutungen verstehen', vorlagen: ['wortschatz6-gemeint', 'wortschatz6-beide'] },
  { id: 'ws6-redewendungen', stufe: 6, name: 'Redewendungen verstehen', vorlagen: ['wortschatz6-bedeutet', 'wortschatz6-ergaenzen'] },
  { id: 'ws7-unbekannt', stufe: 7, name: 'Unbekannte Wörter selbst erklären', vorlagen: ['wortschatz7-bausteine', 'wortschatz7-satz'] },
  { id: 'ws7-fremdwort', stufe: 7, name: 'Fremdwörter verstehen und einsetzen', vorlagen: ['wortschatz7-fremdwort', 'wortschatz7-einsetzen'] },
]

/* Thema d4 «Satzglieder» (docs/STUFENPLAN-SATZGLIEDER.md) */
export const LERNZIELE_SATZGLIEDER: Lernziel[] = [
  { id: 'sg1-finden', stufe: 1, name: 'Satzglieder durch Verschieben finden', vorlagen: ['satzglieder1-zusammen', 'satzglieder1-anzahl'] },
  { id: 'sg1-umstellen', stufe: 1, name: 'Sätze umstellen', vorlagen: ['satzglieder1-umstellen', 'satzglieder1-richtig'] },
  { id: 'sg2-praedikat', stufe: 2, name: 'Das ganze Prädikat finden', vorlagen: ['satzglieder2-praedikat', 'satzglieder2-orte'] },
  { id: 'sg2-subjekt', stufe: 2, name: 'Das Subjekt finden und das Verb anpassen', vorlagen: ['satzglieder2-subjekt', 'satzglieder2-passt'] },
  { id: 'sg3-objekte', stufe: 3, name: 'Akkusativobjekt und Dativobjekt finden', vorlagen: ['satzglieder3-objekt', 'satzglieder3-welches'] },
  { id: 'sg3-verb', stufe: 3, name: 'Die passenden Objekte zu einem Verb brauchen', vorlagen: ['satzglieder3-braucht', 'satzglieder3-ersetzen'] },
  { id: 'sg4-erkennen', stufe: 4, name: 'Adverbiale erkennen: Zeit, Ort, Art und Grund', vorlagen: ['satzglieder4-frage', 'satzglieder4-finden'] },
  { id: 'sg4-einsetzen', stufe: 4, name: 'Adverbiale einsetzen und von Objekten unterscheiden', vorlagen: ['satzglieder4-einsetzen', 'satzglieder4-objekt'] },
  { id: 'sg5-finden', stufe: 5, name: 'Das Präpositionalobjekt finden', vorlagen: ['satzglieder5-praeposition', 'satzglieder5-finden'] },
  { id: 'sg5-unterscheiden', stufe: 5, name: 'Präpositionalobjekt und Adverbiale unterscheiden', vorlagen: ['satzglieder5-welches', 'satzglieder5-fragen'] },
  { id: 'sg6-bestimmen', stufe: 6, name: 'Alle Satzglieder eines Satzes bestimmen', vorlagen: ['satzglieder6-anmalen', 'satzglieder6-mia'] },
  { id: 'sg6-bauplan', stufe: 6, name: 'Sätze nach einem Bauplan bauen und prüfen', vorlagen: ['satzglieder6-bauen', 'satzglieder6-passt'] },
  { id: 'sg7-attribut', stufe: 7, name: 'Attribut und Satzglied unterscheiden', vorlagen: ['satzglieder7-attribut', 'satzglieder7-antippen'] },
  { id: 'sg7-verbessern', stufe: 7, name: 'Sätze mit Satzgliedern verbessern', vorlagen: ['satzglieder7-anfang', 'satzglieder7-kuerzen'] },
]

/* Thema d11 «Haupt- und Nebensätze» (docs/STUFENPLAN-NEBENSAETZE.md) */
export const LERNZIELE_NEBENSATZ: Lernziel[] = [
  { id: 'ns1-teilsaetze', stufe: 1, name: 'Teilsätze und ihre Personalformen finden', vorlagen: ['nebensatz1-formen', 'nebensatz1-anzahl'] },
  { id: 'ns1-unterscheiden', stufe: 1, name: 'Hauptsatz und Nebensatz unterscheiden', vorlagen: ['nebensatz1-welcher', 'nebensatz1-stelle'] },
  { id: 'ns2-konjunktion', stufe: 2, name: 'Konjunktionen finden und passend wählen', vorlagen: ['nebensatz2-konjunktion', 'nebensatz2-passt'] },
  { id: 'ns2-bauen', stufe: 2, name: 'Den Nebensatz richtig bauen', vorlagen: ['nebensatz2-verbinden', 'nebensatz2-mia'] },
  { id: 'ns3-komma', stufe: 3, name: 'Das Komma zwischen Haupt- und Nebensatz setzen', vorlagen: ['nebensatz3-komma', 'nebensatz3-welches'] },
  { id: 'ns3-vorne', stufe: 3, name: 'Den Nebensatz nach vorne stellen', vorlagen: ['nebensatz3-weiter', 'nebensatz3-vorne'] },
  { id: 'ns4-verbinden', stufe: 4, name: 'Hauptsätze mit und, aber, oder, denn und sondern verbinden', vorlagen: ['nebensatz4-wort', 'nebensatz4-danach'] },
  { id: 'ns4-komma', stufe: 4, name: 'Hauptsätze mit Komma und mit deshalb, trotzdem und dann verbinden', vorlagen: ['nebensatz4-komma', 'nebensatz4-deshalb'] },
  { id: 'ns5-relativ', stufe: 5, name: 'Relativsätze erkennen und das passende Relativpronomen einsetzen', vorlagen: ['nebensatz5-finden', 'nebensatz5-pronomen'] },
  { id: 'ns5-bauen', stufe: 5, name: 'Relativsätze bauen und die Kommas setzen', vorlagen: ['nebensatz5-verbinden', 'nebensatz5-komma'] },
  { id: 'ns6-dass', stufe: 6, name: '«das» und «dass» mit der Ersatzprobe unterscheiden', vorlagen: ['nebensatz6-das', 'nebensatz6-probe'] },
  { id: 'ns6-sinn', stufe: 6, name: 'Verstehen, was ein Nebensatz sagt, und dasselbe anders sagen', vorlagen: ['nebensatz6-sinn', 'nebensatz6-gleich'] },
  { id: 'ns7-kommas', stufe: 7, name: 'Den Bauplan eines Satzes erkennen und alle Kommas setzen', vorlagen: ['nebensatz7-bau', 'nebensatz7-komma'] },
  { id: 'ns7-texte', stufe: 7, name: 'Kurze Sätze verbinden und Texte abwechslungsreich machen', vorlagen: ['nebensatz7-verbinden', 'nebensatz7-text'] },
]

/* Thema d15 «Sätze» (nur bei «Lernen», 3. Sek): pro Schritt einer Lektion ein Lernziel */
export const LERNZIELE_SAETZE: Lernziel[] = [
  { id: 'sa1-personalform', stufe: 1, name: 'Alle Personalformen in einem Satz finden', vorlagen: ['saetze1-formen', 'saetze1-welche'] },
  { id: 'sa1-einfach', stufe: 1, name: 'Einfache und zusammengesetzte Sätze unterscheiden', vorlagen: ['saetze1-einfach', 'saetze1-anzahl'] },
  { id: 'sa1-hauptneben', stufe: 1, name: 'Hauptsatz und Nebensatz an der Stelle der Personalform erkennen', vorlagen: ['saetze1-teilsatz', 'saetze1-einleitewort'] },
  { id: 'sa1-bauplan', stufe: 1, name: 'Erkennen, ob ein Satz aus Hauptsätzen oder aus Haupt- und Nebensatz besteht', vorlagen: ['saetze1-bauplan', 'saetze1-weil'] },
]

/* Thema d7 «Kommasetzung» (docs/STUFENPLAN-KOMMASETZUNG.md) */
export const LERNZIELE_KOMMA: Lernziel[] = [
  { id: 'ko1-aufzaehlung', stufe: 1, name: 'Kommas in Aufzählungen setzen', vorlagen: ['komma1-setzen', 'komma1-anzahl'] },
  { id: 'ko1-und', stufe: 1, name: 'Wissen, wo in Aufzählungen kein Komma steht', vorlagen: ['komma1-und', 'komma1-schreiben'] },
  { id: 'ko2-gruppen', stufe: 2, name: 'Kommas zwischen Wortgruppen und Adjektiven setzen', vorlagen: ['komma2-gruppen', 'komma2-probe'] },
  { id: 'ko2-aber', stufe: 2, name: 'Das Komma vor «aber» und «sondern» setzen', vorlagen: ['komma2-gegensatz', 'komma2-welche'] },
  { id: 'ko3-anrede', stufe: 3, name: 'Eine Anrede mit Komma abtrennen', vorlagen: ['komma3-anrede', 'komma3-sinn'] },
  { id: 'ko3-ausruf', stufe: 3, name: 'Einen Ausruf und eine Antwort mit Komma abtrennen', vorlagen: ['komma3-ausruf', 'komma3-nachricht'] },
  { id: 'ko4-nebensatz', stufe: 4, name: 'Kommas bei Nebensätzen setzen, auch nach W-Wörtern', vorlagen: ['komma4-nebensatz', 'komma4-wwort'] },
  { id: 'ko4-als', stufe: 4, name: 'Bei «als» und «wie» entscheiden: Vergleich oder Nebensatz?', vorlagen: ['komma4-vergleich', 'komma4-umbau'] },
  { id: 'ko5-um', stufe: 5, name: 'Das Komma bei «um … zu», «ohne … zu» und «statt … zu» setzen', vorlagen: ['komma5-um', 'komma5-bauen'] },
  { id: 'ko5-zu', stufe: 5, name: 'Das Komma bei anderen Gruppen mit «zu» setzen', vorlagen: ['komma5-gruppe', 'komma5-oder'] },
  { id: 'ko6-einschub', stufe: 6, name: 'Einen Einschub finden und mit Kommas abtrennen', vorlagen: ['komma6-finden', 'komma6-trennen'] },
  { id: 'ko6-zusatz', stufe: 6, name: 'Zusätze mit «vor allem», «zum Beispiel» oder «und zwar» abtrennen', vorlagen: ['komma6-zusatz', 'komma6-schreiben'] },
  { id: 'ko7-regel', stufe: 7, name: 'Ein Komma mit der passenden Regel begründen', vorlagen: ['komma7-warum', 'komma7-regel'] },
  { id: 'ko7-texte', stufe: 7, name: 'Fehlende und überflüssige Kommas in Sätzen und Texten finden', vorlagen: ['komma7-zuviel', 'komma7-text'] },
]

/* Thema «Nomen und die 4 Fälle» (Deutsch, docs/STUFENPLAN-FAELLE.md) */
export const LERNZIELE_FAELLE: Lernziel[] = [
  { id: 'fa1-artikel', stufe: 1, name: 'Den richtigen Artikel kennen', vorlagen: ['faelle1-artikel', 'faelle1-zusammen'] },
  { id: 'fa1-anzahl', stufe: 1, name: 'Einzahl und Mehrzahl bilden', vorlagen: ['faelle1-mehrzahl', 'faelle1-anzahl'] },
  { id: 'fa2-fragen', stufe: 2, name: 'Nominativ und Akkusativ mit Fragen finden', vorlagen: ['faelle2-antippen', 'faelle2-frage'] },
  { id: 'fa2-ersatz', stufe: 2, name: 'Mit der Ersatzprobe prüfen und bilden', vorlagen: ['faelle2-ersatz', 'faelle2-form'] },
  { id: 'fa3-finden', stufe: 3, name: 'Den Dativ finden', vorlagen: ['faelle3-antippen', 'faelle3-fall'] },
  { id: 'fa3-bilden', stufe: 3, name: 'Den Dativ bilden', vorlagen: ['faelle3-form', 'faelle3-luecken'] },
  { id: 'fa4-genitiv', stufe: 4, name: 'Den Genitiv erkennen und bilden', vorlagen: ['faelle4-antippen', 'faelle4-von'] },
  { id: 'fa4-alle', stufe: 4, name: 'Alle vier Fälle unterscheiden', vorlagen: ['faelle4-tabelle', 'faelle4-fall'] },
  { id: 'fa5-satz', stufe: 5, name: 'Alle Fälle im ganzen Satz bestimmen', vorlagen: ['faelle5-anmalen', 'faelle5-fehler'] },
  { id: 'fa5-verben', stufe: 5, name: 'Wissen, welchen Fall ein Verb verlangt', vorlagen: ['faelle5-verben', 'faelle5-bauen'] },
  { id: 'fa6-praep', stufe: 6, name: 'Den Fall nach Präpositionen kennen', vorlagen: ['faelle6-sortieren', 'faelle6-form'] },
  { id: 'fa6-wo', stufe: 6, name: '«Wo?» und «Wohin?» unterscheiden', vorlagen: ['faelle6-wo', 'faelle6-bild'] },
  { id: 'fa7-form', stufe: 7, name: 'Gleiche Formen und ungewohnte Sätze durchschauen', vorlagen: ['faelle7-gleich', 'faelle7-wer'] },
  { id: 'fa7-endung', stufe: 7, name: 'Endungen sicher setzen und Fehler verbessern', vorlagen: ['faelle7-endungen', 'faelle7-fehler'] },
]

/** Alle Lernziele (Grundoperationen, Kopfrechnen, Brüche, Terme und Variablen, Winkel, Wortarten) */
export const LERNZIELE: Lernziel[] = [
  { id: 'grund1-plusminus', themaId: 'm1', stufe: 1, name: 'Plus und Minus bis 100 sicher rechnen', vorlagen: ['grund1-mauer', 'grund1-ziel'] },
  { id: 'grund1-malteilen', themaId: 'm1', stufe: 1, name: 'Einmaleins und Teilen sicher können', vorlagen: ['grund1-rechteck', 'grund1-gitter'] },
  /* Die alten Lernziele von Level 1 bis 7 (Kennungen mit «grund-l»): keine Aufgaben mehr, aber im Verlauf der Kinder stehen noch Antworten dazu */
  { id: 'grund-l1-bild', themaId: 'm1', stufe: 1, name: 'Grundoperationen anhand von Bildern erkennen', vorlagen: ['grund-bild', 'grund-rechnung'] },
  { id: 'grund-l1-geschichte', themaId: 'm1', stufe: 1, name: 'Geschichten, Rechnungen und Fragen einander zuordnen', vorlagen: ['grund-geschichte', 'grund-frage'] },
  { id: 'grund2-plusminus', themaId: 'm1', stufe: 2, name: 'Plus und Minus geschickt rechnen', vorlagen: ['grund2-sprung', 'grund2-gleich'] },
  { id: 'grund2-pruefen', themaId: 'm1', stufe: 2, name: 'Schriftlich rechnen und Ergebnisse prüfen', vorlagen: ['grund2-klecks', 'grund2-ueberschlag'] },
  { id: 'grund-l2-ausgleich', themaId: 'm1', stufe: 2, name: 'Bei Plus und Minus mit runden Zahlen rechnen', vorlagen: ['grund-hilfsrechnung', 'grund-denkfehler'] },
  { id: 'grund3-mal', themaId: 'm1', stufe: 3, name: 'Mehrstellig malrechnen', vorlagen: ['grund3-feld', 'grund3-ziffern'] },
  { id: 'grund3-teilen', themaId: 'm1', stufe: 3, name: 'Teilen, auch mit Rest', vorlagen: ['grund3-rest', 'grund3-etappen'] },
  { id: 'grund-l3-mal', themaId: 'm1', stufe: 3, name: 'Beim Malrechnen in Zehner und Einer zerlegen', vorlagen: ['grund-mal-zerlegen'] },
  { id: 'grund-l3-teilen', themaId: 'm1', stufe: 3, name: 'Beim Teilen eine passende Zerlegung finden', vorlagen: ['grund-teilen-zerlegen'] },
  { id: 'grund4-reihenfolge', themaId: 'm1', stufe: 4, name: 'In der richtigen Reihenfolge rechnen', vorlagen: ['grund4-schrumpfen', 'grund4-fehler'] },
  { id: 'grund4-klammern', themaId: 'm1', stufe: 4, name: 'Klammern gezielt einsetzen', vorlagen: ['grund4-klammern', 'grund4-ziel'] },
  { id: 'grund-l4-reihenfolge', themaId: 'm1', stufe: 4, name: 'Rechenschritte in der richtigen Reihenfolge ausführen', vorlagen: ['grund-rechne-zuerst', 'grund-rechenluecke'] },
  { id: 'grund-l4-klammern', themaId: 'm1', stufe: 4, name: 'Mit Klammern rechnen und Rechenfehler finden', vorlagen: ['grund-setze-klammern', 'grund-fehler-im-rechenweg'] },
  { id: 'grund5-plan', themaId: 'm1', stufe: 5, name: 'Wichtiges finden und einen Plan machen', vorlagen: ['grund5-detektiv', 'grund5-plan'] },
  { id: 'grund5-alltag', themaId: 'm1', stufe: 5, name: 'Rechnen im Alltag', vorlagen: ['grund5-kasse', 'grund5-reise'] },
  { id: 'grund-l5-produkte', themaId: 'm1', stufe: 5, name: 'Beim Multiplizieren die Faktoren geschickt ändern', vorlagen: ['grund-passendes-produkt', 'grund-fehlender-faktor'] },
  { id: 'grund-l5-klug-rechnen', themaId: 'm1', stufe: 5, name: 'Malrechnungen zusammenfassen und Rechenwege prüfen', vorlagen: ['grund-fasse-zusammen', 'grund-umformfehler'] },
  { id: 'grund6-umkehren', themaId: 'm1', stufe: 6, name: 'Rechenwege umkehren', vorlagen: ['grund6-maschine', 'grund6-schloss'] },
  { id: 'grund6-unbekannt', themaId: 'm1', stufe: 6, name: 'Unbekannte Zahlen finden', vorlagen: ['grund6-waage', 'grund6-symbole'] },
  { id: 'grund-l6-rueckwaerts', themaId: 'm1', stufe: 6, name: 'Rechenketten rückwärts lösen und Lücken füllen', vorlagen: ['grund-maschine-rueckwaerts', 'grund-mittlere-luecke'] },
  { id: 'grund-l6-pruefen', themaId: 'm1', stufe: 6, name: 'Rückwege und verschiedene Lösungen prüfen', vorlagen: ['grund-rueckweg-fehler', 'grund-mehrere-wege'] },
  { id: 'grund7-nutzen', themaId: 'm1', stufe: 7, name: 'Zusammenhänge nutzen, statt alles auszurechnen', vorlagen: ['grund7-wenn', 'grund7-abkuerzung'] },
  { id: 'grund7-begruenden', themaId: 'm1', stufe: 7, name: 'Behauptungen prüfen und Muster nutzen', vorlagen: ['grund7-widerlege', 'grund7-summen'] },
  { id: 'grund-l7-vereinfachen', themaId: 'm1', stufe: 7, name: 'Zahlen geschickt umformen und Produkte vergleichen', vorlagen: ['grund-vereinfachen', 'grund-produktvergleich'] },
  { id: 'grund-l7-begruenden', themaId: 'm1', stufe: 7, name: 'Ergebnisse mit Grenzen und Gegenbeispielen prüfen', vorlagen: ['grund-abschaetzen', 'grund-gegenbeispiel'] },
  /* Kopfrechnen: pro Aufgabentyp ein Lernziel, zwei in jedem Level */
  ...KOPF_TYPEN.map((x) => ({ id: x.vorlage, themaId: KOPF_THEMA, stufe: x.stufe, name: x.lernziel, vorlagen: [x.vorlage] })),
  ...LERNZIELE_BRUECHE.map((z) => ({ ...z, themaId: 'm2' })), ...LERNZIELE_TERME.map((z) => ({ ...z, themaId: 'm6' })), ...LERNZIELE_WINKEL.map((z) => ({ ...z, themaId: 'm9' })), ...LERNZIELE_FLAECHEN.map((z) => ({ ...z, themaId: 'm7' })), ...LERNZIELE_NEGATIV.map((z) => ({ ...z, themaId: 'm13' })), ...LERNZIELE_WURZELN.map((z) => ({ ...z, themaId: 'm15' })), ...LERNZIELE_DEZIMAL.map((z) => ({ ...z, themaId: 'm3' })), ...LERNZIELE_GLEICHUNG.map((z) => ({ ...z, themaId: 'm12' })), ...LERNZIELE_TEILER.map((z) => ({ ...z, themaId: 'm14' })), ...LERNZIELE_WORTARTEN.map((z) => ({ ...z, themaId: 'd1' })), ...LERNZIELE_VERBEN.map((z) => ({ ...z, themaId: 'd5' })), ...LERNZIELE_WORTSCHATZ.map((z) => ({ ...z, themaId: 'd10' })), ...LERNZIELE_SATZGLIEDER.map((z) => ({ ...z, themaId: 'd4' })), ...LERNZIELE_NEBENSATZ.map((z) => ({ ...z, themaId: 'd11' })), ...LERNZIELE_SAETZE.map((z) => ({ ...z, themaId: 'd15' })), ...LERNZIELE_KOMMA.map((z) => ({ ...z, themaId: 'd7' })), ...LERNZIELE_FAELLE.map((z) => ({ ...z, themaId: 'd6' }))]

/** Teilziele gibt es nur in «Lernen»: Ein grosses Lernziel ist dort auf mehrere Schritte verteilt.
    Sidequests kennt nur das ganze Lernziel (eltern), darum bleiben Runden und Sterne gleich. */
interface Teilziel { id: string; eltern: string; name: string; passt: (vorlage: string | undefined, schwierigkeit: number | undefined) => boolean }
const TEILZIELE: Teilziel[] = [
  { id: 'tv-7-6-plusminus', eltern: 'tv-7-6', name: 'In Formeln Plus und Minus umkehren', passt: (v, s) => v === 'umstellen-alltag' || (v === 'umstellen-plusminus' && s !== 3) },
  { id: 'tv-7-6-maldurch', eltern: 'tv-7-6', name: 'In Formeln Mal und Durch umkehren', passt: (v, s) => v === 'umstellen-produkt' || (v === 'umstellen-einsetzen' && s === 1) || (v === 'umstellen-pruefen' && s !== 2) },
  { id: 'tv-7-6-schritte', eltern: 'tv-7-6', name: 'Formeln in mehreren Schritten umstellen', passt: (v, s) => v === 'umstellen-rueckwaerts' || (v === 'umstellen-plusminus' && s === 3) || (v === 'umstellen-einsetzen' && s !== 1) || (v === 'umstellen-pruefen' && s === 2) },
  { id: 'tv-7-4-nenner', eltern: 'tv-7-4', name: 'Mit einem Buchstaben im Nenner rechnen', passt: (v) => !!v?.startsWith('bruch-nenner-') },
  { id: 'tv-7-4-zusammen', eltern: 'tv-7-4', name: 'Terme mit Brüchen zusammenfassen', passt: (v) => v === 'bruch-term-gleichnamig' || v === 'bruch-term-alltag' },
  { id: 'tv-7-4-kuerzen', eltern: 'tv-7-4', name: 'Terme mit Brüchen kürzen', passt: (v) => v === 'bruch-term-kuerzen' },
  { id: 'tv-7-4-einsetzen', eltern: 'tv-7-4', name: 'Zahlen in Terme mit Brüchen einsetzen', passt: (v) => v === 'bruch-term-einsetzen' },
  { id: 'tv-7-5-hochzahl', eltern: 'tv-7-5', name: 'Potenzen als Kette schreiben und Zahlen einsetzen', passt: (v) => v === 'potenz-ausschreiben' },
  { id: 'tv-7-5-mal', eltern: 'tv-7-5', name: 'Potenzen mit demselben Buchstaben malnehmen', passt: (v) => v === 'potenz-mal' || v === 'potenz-pruefen' },
  { id: 'tv-7-5-hoch', eltern: 'tv-7-5', name: 'Eine Potenz in der Klammer mit einer Hochzahl zusammenfassen', passt: (v) => v === 'potenz-potenz' },
  { id: 'tv-7-5-teilen', eltern: 'tv-7-5', name: 'Potenzen mit demselben Buchstaben teilen', passt: (v) => v === 'potenz-kuerzen' || v === 'potenz-teilen' || v === 'potenz-ergaenzen' },
  { id: 'tv-6-2-klammern', eltern: 'tv-6-2', name: 'Klammer mal Klammer mit vier Feldern ausmultiplizieren', passt: (v) => !!v?.startsWith('klammern-') },
  { id: 'tv-6-2-quadrat', eltern: 'tv-6-2', name: 'Eine Klammer im Quadrat mit Flächen erklären und ausmultiplizieren', passt: (v, s) => v === 'binom-flaeche' || (v === 'binom-ausmult' && s === 1) || (v === 'binom-pruefen' && s !== 2) },
  { id: 'tv-6-2-formeln', eltern: 'tv-6-2', name: 'Die drei Formeln erkennen und damit geschickt rechnen', passt: (v, s) => v === 'binom-rechnen' || (v === 'binom-ausmult' && s !== 1) || (v === 'binom-pruefen' && s === 2) },
  { id: 'tv-5-4-flaeche', eltern: 'tv-5-4', name: 'Die Fläche einer Figur aus mehreren Teilen als Term schreiben', passt: (v) => v === 'figur-flaeche' || v === 'figur-wert' },
  { id: 'tv-5-4-raum', eltern: 'tv-5-4', name: 'Den Rauminhalt von Quadern als Term schreiben', passt: (v) => v === 'figur-raum' },
  { id: 'tv-5-4-umfang', eltern: 'tv-5-4', name: 'Den Umfang einer Figur als Term schreiben', passt: (v) => v === 'figur-umfang' },
  { id: 'tv-6-4-quadrat', eltern: 'tv-6-4', name: 'Flächen mit n² zusammensetzen und ein Loch abziehen', passt: (v) => v === 'flaeche-zusammen' || v === 'flaeche-loch' || v === 'flaeche-pruefen' },
  { id: 'tv-7-1-zahlen', eltern: 'tv-7-1', name: 'Gerade, ungerade und benachbarte Zahlen als Term schreiben', passt: (v) => v === 'begruenden-paare' || v === 'begruenden-nachbar' },
  { id: 'tv-7-1-gerade', eltern: 'tv-7-1', name: 'Mit einem Term zeigen, ob eine Summe gerade oder ungerade ist', passt: (v) => v === 'begruenden-gerade' || v === 'begruenden-summe' },
  { id: 'tv-7-1-ziffern', eltern: 'tv-7-1', name: 'Zahlen mit getauschten Ziffern als Term untersuchen', passt: (v) => v === 'begruenden-ziffern' || v === 'begruenden-tausch' },
  { id: 'tv-7-1-quadrat', eltern: 'tv-7-1', name: 'Den Unterschied von zwei Quadratzahlen mit einem Term erklären', passt: (v) => v === 'begruenden-quadrat' || v === 'begruenden-rand' },
  /* Die Lektion der 1. Sek übt nur die Beweise, nicht die Aufgaben der 3. Sek */
  { id: 'tv-7-1', eltern: 'tv-7-1', name: 'Mit einem Term zeigen, dass eine Aussage immer stimmt', passt: (v) => !v?.startsWith('begruenden-') },
  { id: 'tv-6-4-kreis', eltern: 'tv-6-4', name: 'Flächen mit Kreisen und Halbkreisen als Term schreiben', passt: (v) => !!v?.startsWith('kreis-') },
  { id: 'tv-7-5-raum', eltern: 'tv-7-5', name: 'Den Rauminhalt von Prisma und Zylinder als Term schreiben', passt: (v) => !!v?.startsWith('raum-') },
  { id: 'tv-7-5-doppelt', eltern: 'tv-7-5', name: 'Mit einem Term erklären, wie Fläche und Rauminhalt wachsen', passt: (v) => !!v?.startsWith('doppelt-') },
  { id: 'tv-6-4-schraeg', eltern: 'tv-6-4', name: 'Die Fläche von Dreieck, Parallelogramm und Trapez als Term schreiben', passt: (v) => v === 'flaeche-formen' },
  { id: 'tv-6-5-fibonacci', eltern: 'tv-6-5', name: 'Die Fibonacci-Folge weiterführen und fehlende Zahlen finden', passt: (v, s) => v === 'folgen-fibonacci' || (v === 'folgen-pruefen' && s === 1) },
  { id: 'tv-6-5-treppen', eltern: 'tv-6-5', name: 'Quadrate und Treppen aus Kästchen zählen', passt: (v, s) => v === 'folgen-treppe' || (v === 'folgen-pruefen' && s !== 1) },
  { id: 'tv-6-5-regeln', eltern: 'tv-6-5', name: 'Erkennen, nach welcher Regel eine Folge wächst', passt: (v) => v === 'folgen-unterscheiden' },
  { id: 'tv-7-2-einsetzen', eltern: 'tv-7-2', name: 'Terme mit zwei Buchstaben aufschreiben und berechnen', passt: (v) => v === 'mehr-buchstaben-situation' || v === 'mehr-buchstaben-einsetzen' },
  { id: 'tv-7-2-zusammen', eltern: 'tv-7-2', name: 'Terme mit zwei Buchstaben zusammenfassen', passt: (v) => v === 'mehr-buchstaben-zusammen' },
  { id: 'tv-7-2-klammer', eltern: 'tv-7-2', name: 'Klammern mit zwei Buchstaben auflösen', passt: (v) => v === 'mehr-buchstaben-klammer' },
]
type AufgabeArt = { vorlage?: string; schwierigkeit?: number }
/** Gehört die Aufgabe zu diesem Lernziel oder Teilziel? */
export function gehoertZu(a: AufgabeArt, zielId: string): boolean {
  const t = TEILZIELE.find((x) => x.id === zielId)
  return lernzielVon(a.vorlage)?.id === (t?.eltern ?? zielId) && (!t || t.passt(a.vorlage, a.schwierigkeit))
}
/** Das passende dieser Ziele (in «Vertiefen»: die Ziele der Lektion), sonst das ganze Lernziel */
export function zielVonAufgabe(a: AufgabeArt, ziele: string[] = []): string | undefined { return ziele.find((z) => gehoertZu(a, z)) ?? lernzielVon(a.vorlage)?.id }
export const zielName = (id: string): string | undefined => (LERNZIELE.find((z) => z.id === id) ?? TEILZIELE.find((z) => z.id === id))?.name
export const zielHatVorlagen = (id: string): boolean => TEILZIELE.some((z) => z.id === id) || (LERNZIELE.find((z) => z.id === id)?.vorlagen.length ?? 0) > 0

/** Zu welchem Lernziel gehört ein Aufgabentyp? */
export function lernzielVon(vorlage: string | undefined): Lernziel | undefined {
  return vorlage ? LERNZIELE.find((z) => z.vorlagen.includes(vorlage)) : undefined
}
