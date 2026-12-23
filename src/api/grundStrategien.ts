/* Aufbau der Erklärung «Klug rechnen» (GrundStrategieErklaerung.vue) */
export type GrundStrategieAktion =
  | { art: 'zahl'; wert: number }
  | { art: 'wahl'; optionen: string[]; richtig: number }
  | { art: 'faktoren'; produkte: [{ faktoren: string[]; richtig: number }, { faktoren: string[]; richtig: number }] }

export interface GrundStrategieSchritt {
  titel: string
  frage: string
  rechnungen: string[]
  aktion: GrundStrategieAktion
  tipp: string
  ergebnis: string[]
}
