/*
  Ablauf der Katzen-Animation (aus dem Video gemessen, nicht von Hand ändern).
  Die Bilder liegen in figuren/katze/: start (Anlauf), lauf (ein Schritt zum Wiederholen), bremse (Abbremsen), steht.
  Alle Wege in Bildpunkten des Videos (Bildhöhe 466).
*/
export const KATZE_HOEHE = 466
export const KATZE_BREITE = 464
export const KATZE_FPS = 30

const START_X = [0.0, 0.4, 1.4, 3.6, 7.2, 12.4, 19.4, 28.2, 38.2, 48.8, 60.0, 71.2, 82.4, 93.6, 104.8, 116.0]
const LAUF_X = [0.0, 11.2, 22.2, 33.4, 44.8, 56.0, 67.2, 78.2, 89.4, 100.6, 111.6, 122.8, 134.2, 145.6, 156.8, 168.0, 179.2, 190.4]
const BREMSE_X = [0.0, 11.2, 22.4, 33.8, 45.0, 56.0, 67.2, 78.4, 89.8, 101.0, 112.2, 123.4, 134.6, 145.8, 157.0, 168.0, 178.8, 189.2, 199.2, 208.8, 217.6, 225.6, 232.6, 238.8, 244.2, 248.8, 252.6, 255.6, 257.8, 259.4, 260.4, 260.8, 261.2, 261.6, 261.8, 261.8, 261.8, 261.8]
/** Weg bis der Schritt beginnt, Weg pro ganzem Schritt, Weg beim Abbremsen */
const SX = 121.6
const LDX = 201.6
const BX = 261.8

export interface Laufplan {
  /** Welches Bild (Nummer in katzeFolge) in welchem Takt gezeigt wird */
  frames: number[]
  /** Zurückgelegter Weg zu Beginn jedes Takts (eine Zahl mehr als frames) */
  x: number[]
  /** Gesamter Weg */
  gesamt: number
}

/** Plan für einen Weg der Länge «weg» (in Bildpunkten des Videos): Anlauf, n ganze Schritte, Abbremsen. */
export function katzeLaufplan(weg: number): Laufplan {
  const n = Math.max(0, Math.round((weg - SX - BX) / LDX))
  const frames: number[] = []
  const x: number[] = []
  START_X.forEach((v, i) => {
    frames.push(i)
    x.push(v)
  })
  for (let k = 0; k < n; k++) {
    LAUF_X.forEach((v, j) => {
      frames.push(START_X.length + j)
      x.push(SX + k * LDX + v)
    })
  }
  BREMSE_X.forEach((v, j) => {
    frames.push(START_X.length + LAUF_X.length + j)
    x.push(SX + n * LDX + v)
  })
  const gesamt = SX + n * LDX + BX
  x.push(gesamt)
  return { frames, x, gesamt }
}
