/*
  Lernziele: Jeder Aufgabentyp gehört zu einem Lernziel.
  Eine Runde prüft jedes Lernziel der Stufe mindestens einmal. Wer alles richtig hat, hat alle Lernziele gezeigt.
*/
import type { Stufe } from './types'

export interface Lernziel {
  id: string
  /** Zu welchem Thema das Lernziel gehört (wird automatisch gesetzt) */
  themaId?: string
  stufe: Stufe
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
  Thema «Terme und Gleichungen»: Entwurf der Lernziele über alle 7 Level (Level 1 Primar bis Level 7 Kanti).
  Aufgaben-Vorlagen kommen einzeln dazu (zuerst beschreiben, dann nach dem OK der Lehrperson bauen).
  Noch zu prüfen: Abgleich mit dem Lehrplan 21.
*/
export const LERNZIELE_TERME: Lernziel[] = [
  /* Level 1 (Primar): Lücken und Regeln */
  { id: 'tg1-luecken', stufe: 1, name: 'Lücken-Rechnungen lösen', vorlagen: [] },
  { id: 'tg1-maschine', stufe: 1, name: 'Die Regel einer Rechenmaschine erkennen', vorlagen: [] },
  /* Level 2 (Primar): Rechenregeln und Gleichgewicht */
  { id: 'tg2-reihenfolge', stufe: 2, name: 'Rechenreihenfolge: Punkt vor Strich und Klammern', vorlagen: ['reihenfolge'] },
  { id: 'tg2-worte', stufe: 2, name: 'Rechnungen in Worten schreiben und lesen', vorlagen: [] },
  { id: 'tg2-gleichgewicht', stufe: 2, name: 'Gleichgewicht: Beide Seiten sind gleich gross', vorlagen: [] },
  /* Level 3 (1. Sek): Platzhalter und Terme */
  { id: 'tg3-platzhalter', stufe: 3, name: 'Den Platzhalter x verstehen', vorlagen: ['term-platzhalter'] },
  { id: 'tg3-aufstellen', stufe: 3, name: 'Terme aufstellen', vorlagen: ['term-aufstellen'] },
  { id: 'tg3-berechnen', stufe: 3, name: 'Terme berechnen: Eine Zahl einsetzen', vorlagen: ['term-berechnen'] },
  /* Level 4 (1. Sek): Vereinfachen und einfache Gleichungen */
  { id: 'tg4-vereinfachen', stufe: 4, name: 'Terme vereinfachen', vorlagen: [] },
  { id: 'tg4-pruefen', stufe: 4, name: 'Gleichungen erkennen und durch Einsetzen prüfen', vorlagen: [] },
  { id: 'tg4-loesen', stufe: 4, name: 'Einfache Gleichungen lösen', vorlagen: [] },
  /* Level 5 (1. und 2. Sek): Zwei Schritte und Textaufgaben */
  { id: 'tg5-zwei-schritte', stufe: 5, name: 'Gleichungen in zwei Schritten lösen', vorlagen: [] },
  { id: 'tg5-text', stufe: 5, name: 'Textaufgaben in Gleichungen übersetzen und lösen', vorlagen: [] },
  /* Level 6 (2. und 3. Sek) */
  { id: 'tg6-klammern', stufe: 6, name: 'Klammern auflösen', vorlagen: [] },
  { id: 'tg6-beidseitig', stufe: 6, name: 'Gleichungen mit x auf beiden Seiten lösen', vorlagen: [] },
  { id: 'tg6-formeln', stufe: 6, name: 'Formeln umstellen', vorlagen: [] },
  { id: 'tg6-text', stufe: 6, name: 'Textaufgaben mit mehreren Schritten lösen', vorlagen: [] },
  /* Level 7 (Kanti) */
  { id: 'tg7-binom', stufe: 7, name: 'Binomische Formeln und Ausklammern', vorlagen: [] },
  { id: 'tg7-quadratisch', stufe: 7, name: 'Quadratische Gleichungen lösen', vorlagen: [] },
  { id: 'tg7-systeme', stufe: 7, name: 'Gleichungssysteme mit zwei Unbekannten lösen', vorlagen: [] },
  { id: 'tg7-bruch', stufe: 7, name: 'Bruchgleichungen lösen', vorlagen: [] },
]

/** Alle Lernziele (Brüche und Terme und Gleichungen) */
export const LERNZIELE: Lernziel[] = [...LERNZIELE_BRUECHE.map((z) => ({ ...z, themaId: 'm2' })), ...LERNZIELE_TERME.map((z) => ({ ...z, themaId: 'm6' }))]

/** Zu welchem Lernziel gehört ein Aufgabentyp? */
export function lernzielVon(vorlage: string | undefined): Lernziel | undefined {
  return vorlage ? LERNZIELE.find((z) => z.vorlagen.includes(vorlage)) : undefined
}
