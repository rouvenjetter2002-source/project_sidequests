/*
  Ablauf der Katzen-Animation (aus dem 60-Bilder-Video (1600×900) gemessen, nicht von Hand ändern).
  Die Bilder liegen in figuren/katze/: start (Anlauf), lauf (ein Schritt zum Wiederholen), bremse (Abbremsen), steht.
  Alle Wege in Bildpunkten des Videos (Bildhöhe 580).
*/
export const KATZE_HOEHE = 580
export const KATZE_BREITE = 570
export const KATZE_FPS = 60

const START_X = [0, 0, 0, 0, 1, 2, 4, 6, 8, 11, 15, 19, 24, 29, 35, 41, 47, 54, 61, 68, 75, 82, 89, 96, 103, 110, 117, 124, 131, 138]
const LAUF_X = [0, 7, 14, 21, 28, 35, 42, 49, 56, 63, 70, 77, 84, 91, 98, 105, 112, 119, 126, 133, 140, 147, 154, 161, 168, 175, 182, 189, 196, 203, 210, 217, 224, 231, 238, 245]
const BREMSE_X = [0, 6, 12, 18, 24, 29, 34, 39, 44, 48, 52, 56, 59, 63, 66, 68, 71, 73, 75, 77, 79, 80, 81, 82, 83, 83, 83, 84, 84, 84, 84, 84, 84, 84, 84, 84, 84, 84, 84, 84, 84]
/** Weg bis der Schritt beginnt, Weg pro ganzem Schritt, Weg beim Abbremsen */
const SX = 145
const LDX = 251.0
const BX = 84

export interface Laufplan {
  /** Welches Bild (Nummer in der Folge) in welchem Takt gezeigt wird */
  frames: number[]
  /** Zurückgelegter Weg zu Beginn jedes Takts (eine Zahl mehr als frames) */
  x: number[]
  /** Gesamter Weg */
  gesamt: number
  /** Deckkraft des Laufbilds über dem Stehbild pro Takt (ohne Angabe: die ersten Bilder werden eingeblendet) */
  mischung?: number[]
  /** Nur beim Fliegen: zusätzliche Höhe über dem Video pro Takt (Bildpunkte, eine Zahl mehr als frames) */
  hebung?: number[]
  /** Nur beim Fliegen: Höhe der Füsse über dem Boden pro Takt, für den Schatten (Bildpunkte, eine Zahl mehr als frames) */
  boden?: number[]
}

/** Gemessene Wege einer Lauf-Animation: Anlauf, ein Schritt zum Wiederholen, Abbremsen */
export interface AblaufDaten {
  START_X: number[]
  LAUF_X: number[]
  BREMSE_X: number[]
  /** Weg bis der Schritt beginnt, Weg pro ganzem Schritt, Weg beim Abbremsen */
  SX: number
  LDX: number
  BX: number
}

/** Plan für einen Weg der Länge «weg» (in Bildpunkten des Videos): Anlauf, n ganze Schritte, Abbremsen. */
export function laufplan(d: AblaufDaten, weg: number): Laufplan {
  const n = Math.max(0, Math.round((weg - d.SX - d.BX) / d.LDX))
  const frames: number[] = []
  const x: number[] = []
  d.START_X.forEach((v, i) => {
    frames.push(i)
    x.push(v)
  })
  for (let k = 0; k < n; k++) {
    d.LAUF_X.forEach((v, j) => {
      frames.push(d.START_X.length + j)
      x.push(d.SX + k * d.LDX + v)
    })
  }
  d.BREMSE_X.forEach((v, j) => {
    frames.push(d.START_X.length + d.LAUF_X.length + j)
    x.push(d.SX + n * d.LDX + v)
  })
  const gesamt = d.SX + n * d.LDX + d.BX
  x.push(gesamt)
  return { frames, x, gesamt }
}

export const KATZE_DATEN: AblaufDaten = { START_X, LAUF_X, BREMSE_X, SX, LDX, BX }
export const katzeLaufplan = (weg: number): Laufplan => laufplan(KATZE_DATEN, weg)
