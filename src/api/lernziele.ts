/*
  Lernziele: Jeder Aufgabentyp gehört zu einem Lernziel.
  Eine Runde prüft jedes Lernziel der Stufe mindestens einmal. Wer alles richtig hat, hat alle Lernziele gezeigt.
*/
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
  Thema «Terme und Variablen» (Mathe, 1. Sek): die Lernziele, die die Schülerinnen und Schüler am Ende können.
  Alles ist neu; die alten Lernziele (Level 1 bis 7) sind gelöscht.
  Noch ohne Level (keine «stufe»): Aus den Lektionen der 1., 2. und 3. Sek werden später die Level.
  Aufgaben-Vorlagen kommen einzeln dazu (zuerst beschreiben, dann nach dem OK der Lehrperson bauen).
  Thema «Gleichungen» hat noch keine Lernziele.
*/
export const LERNZIELE_TERME: Lernziel[] = [
  { id: 'tv-figurenfolgen-weiter', name: 'Figurenfolgen weiterführen und darstellen', vorlagen: ['figur-legen', 'figur-zahl', 'figur-rueckwaerts'] },
  { id: 'tv-figurenfolgen-term', name: 'Figurenfolgen mit einem Term beschreiben', vorlagen: [] },
  { id: 'tv-terme-x', name: 'Terme mit x finden', vorlagen: [] },
  { id: 'tv-proportional', name: 'Proportionale Situationen erkennen', vorlagen: [] },
  { id: 'tv-quadratisch', name: 'Quadratisch wachsende Figurenfolgen', vorlagen: [] },
  { id: 'tv-strecken', name: 'Summen mit Variablen auf Strecken darstellen', vorlagen: [] },
  { id: 'tv-summen-vereinfachen', name: 'Summenterme vereinfachen', vorlagen: [] },
  { id: 'tv-klammern', name: 'Klammern auflösen und vereinfachen', vorlagen: [] },
  { id: 'tv-rechteck', name: 'Produkte mit dem Rechteckmodell darstellen', vorlagen: [] },
  { id: 'tv-teilbarkeit', name: 'Terme aufstellen und Teilbarkeit begründen', vorlagen: [] },
]

/* TEST: Winkel und Konstruktionen (Aufgaben in vorlagenWinkel.ts). Zum Löschen: diesen Block und «...LERNZIELE_WINKEL…» unten entfernen. */
export const LERNZIELE_WINKEL: Lernziel[] = [
  { id: 'w1-arten', stufe: 1, name: 'Winkelarten erkennen (spitz, recht, stumpf, gestreckt, überstumpf)', vorlagen: ['winkel-art', 'winkel-uhr'] },
  { id: 'w1-teile', stufe: 1, name: 'Teile eines Winkels benennen und Winkel vergleichen', vorlagen: ['winkel-teile', 'winkel-vergleichen'] },
  { id: 'w2-messen', stufe: 2, name: 'Winkel mit dem Geodreieck messen (auch über 180°) und bezeichnen', vorlagen: ['winkel-messen', 'winkel-ueberstumpf', 'winkel-bezeichnen'] },
  { id: 'w2-schaetzen', stufe: 2, name: 'Winkel schätzen und in Grad angeben', vorlagen: ['winkel-schaetzen', 'winkel-uhr-grad'] },
  { id: 'w3-neben', stufe: 3, name: 'Nebenwinkel und Winkel rund um einen Punkt berechnen', vorlagen: ['nebenwinkel', 'vollwinkel'] },
  { id: 'w3-scheitel', stufe: 3, name: 'Scheitelwinkel und Nebenwinkel an zwei Geraden', vorlagen: ['scheitelwinkel', 'winkel-paare'] },
  { id: 'w4-dreieck', stufe: 4, name: 'Winkelsumme im Dreieck (180°)', vorlagen: ['dreieck-winkel', 'dreieck-moeglich'] },
  { id: 'w4-viereck', stufe: 4, name: 'Winkelsumme im Viereck und im Vieleck', vorlagen: ['viereck-winkel', 'vieleck-summe'] },
  { id: 'w5-parallelen', stufe: 5, name: 'Stufen- und Wechselwinkel an Parallelen', vorlagen: ['parallelen-winkel', 'parallelen-paare'] },
  { id: 'w5-dreiecke', stufe: 5, name: 'Gleichschenklige und gleichseitige Dreiecke', vorlagen: ['gleichschenklig', 'dreieck-art'] },
  { id: 'w6-konstruieren', stufe: 6, name: 'Grundkonstruktionen erkennen und Schritte ordnen', vorlagen: ['konstruktion-erkennen', 'konstruktion-reihenfolge'] },
  { id: 'w6-eigenschaften', stufe: 6, name: 'Eigenschaften der Grundkonstruktionen nutzen', vorlagen: ['konstruktion-eigenschaft', 'konstruktion-rechnen'] },
  { id: 'w7-dreieck', stufe: 7, name: 'Dreiecke konstruieren: möglich und eindeutig?', vorlagen: ['dreiecksungleichung', 'dreieck-eindeutig'] },
  { id: 'w7-kreise', stufe: 7, name: 'Umkreis, Inkreis und Thaleskreis', vorlagen: ['umkreis-inkreis', 'thaleskreis'] },
]

/** Alle Lernziele (Brüche, Terme und Variablen, Winkel) */
export const LERNZIELE: Lernziel[] = [...LERNZIELE_BRUECHE.map((z) => ({ ...z, themaId: 'm2' })), ...LERNZIELE_TERME.map((z) => ({ ...z, themaId: 'm6' })), ...LERNZIELE_WINKEL.map((z) => ({ ...z, themaId: 'm9' }))]

/** Zu welchem Lernziel gehört ein Aufgabentyp? */
export function lernzielVon(vorlage: string | undefined): Lernziel | undefined {
  return vorlage ? LERNZIELE.find((z) => z.vorlagen.includes(vorlage)) : undefined
}
