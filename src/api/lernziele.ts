/*
  Lernziele: Jeder Aufgabentyp gehört zu einem Lernziel.
  Eine Runde prüft jedes Lernziel der Stufe mindestens einmal. Wer alles richtig hat, hat alle Lernziele gezeigt.
*/
import type { Stufe } from './types'

export interface Lernziel {
  id: string
  stufe: Stufe
  name: string
  /** Aufgabentypen (Vorlagen), die zu diesem Lernziel gehören */
  vorlagen: string[]
}

export const LERNZIELE: Lernziel[] = [
  /* Level 1: Brüche erkennen und schreiben */
  { id: 'l1-erkennen', stufe: 1, name: 'Bruch am Bild erkennen', vorlagen: ['bruchteil-gefaerbt', 'bruch-zu-bild'] },
  { id: 'l1-zaehler-nenner', stufe: 1, name: 'Zähler und Nenner kennen', vorlagen: ['zaehler-nenner', 'stimmt-das'] },
  { id: 'l1-schreiben', stufe: 1, name: 'Bruch schreiben und färben', vorlagen: ['bruch-schreiben', 'bruch-faerben'] },
  { id: 'l1-sprechen', stufe: 1, name: 'Brüche sagen', vorlagen: ['bruch-sprechen'] },
  /* Level 2: Brüche vergleichen und einordnen */
  { id: 'l2-vergleichen', stufe: 2, name: 'Brüche vergleichen', vorlagen: ['bruch-vergleichen', 'bruch-vergleichen-zaehler'] },
  { id: 'l2-haelfte', stufe: 2, name: 'Mit der Hälfte vergleichen', vorlagen: ['bruch-haelfte'] },
  { id: 'l2-zahlenstrahl', stufe: 2, name: 'Brüche am Zahlenstrahl', vorlagen: ['zahlenstrahl-ablesen', 'zahlenstrahl-setzen'] },
  { id: 'l2-ordnen', stufe: 2, name: 'Brüche ordnen', vorlagen: ['bruch-ordnen'] },
  { id: 'l2-menge', stufe: 2, name: 'Bruch einer Menge', vorlagen: ['bruch-menge'] },
  /* Level 3: Erweitern und Kürzen */
  { id: 'l3-erweitern', stufe: 3, name: 'Erweitern', vorlagen: ['erweitern-bild', 'erweitern-zahlen', 'erweitern-ergaenzen', 'erweitern-eingabe'] },
  { id: 'l3-kuerzen', stufe: 3, name: 'Kürzen', vorlagen: ['kuerzen-bild', 'kuerzen-zahlen', 'kuerzen-eingabe'] },
  { id: 'l3-maximal', stufe: 3, name: 'So weit wie möglich kürzen', vorlagen: ['kuerzen-maximal'] },
  { id: 'l3-gleichwertig', stufe: 3, name: 'Gleichwertige Brüche erkennen', vorlagen: ['gleichwertig'] },
  /* Level 4: Brüche mit verschiedenen Nennern vergleichen */
  { id: 'l4-gleichnennerig', stufe: 4, name: 'Gleichen Nenner finden', vorlagen: ['gleichen-nenner', 'gleichnennerig-eingabe'] },
  { id: 'l4-vergleichen', stufe: 4, name: 'Brüche mit verschiedenen Nennern vergleichen', vorlagen: ['bruch-vergleichen-verschieden'] },
  { id: 'l4-ordnen', stufe: 4, name: 'Brüche mit verschiedenen Nennern ordnen', vorlagen: ['bruch-ordnen-verschieden'] },
  { id: 'l4-zahlenstrahl', stufe: 4, name: 'Brüche mit anderem Nenner am Zahlenstrahl', vorlagen: ['zahlenstrahl-anderer-nenner'] },
  /* Level 5: Brüche addieren und subtrahieren */
  { id: 'l5-addieren', stufe: 5, name: 'Brüche mit gleichem Nenner addieren', vorlagen: ['addieren-bild', 'addieren-eingabe'] },
  { id: 'l5-subtrahieren', stufe: 5, name: 'Brüche mit gleichem Nenner subtrahieren', vorlagen: ['subtrahieren-bild', 'subtrahieren-eingabe'] },
  { id: 'l5-verschieden', stufe: 5, name: 'Brüche mit verschiedenen Nennern addieren und subtrahieren', vorlagen: ['verschieden-rechnen'] },
  { id: 'l5-ergebnis', stufe: 5, name: 'Ergebnisse kürzen und Ergebnisse über 1 schreiben', vorlagen: ['ergebnis-kuerzen'] },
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

/** Zu welchem Lernziel gehört ein Aufgabentyp? */
export function lernzielVon(vorlage: string | undefined): Lernziel | undefined {
  return vorlage ? LERNZIELE.find((z) => z.vorlagen.includes(vorlage)) : undefined
}
