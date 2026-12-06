/*
  Ablauf der Phönix-Animation (aus dem Video «Flugzyklus» gemessen).
  Die Bilder liegen in figuren/phoenix: lauf-01 bis lauf-56 (ein ganzer Flügelschlag-Zyklus zum Wiederholen) und steht.
  Der Phönix fliegt von Punkt zu Punkt: ganze Zyklen, langsamer Start, gleichmässiger Flug, sanftes Landen.
  Er schwebt, darum gibt es keine Füsse, die rutschen könnten.
  Alle Wege in Bildpunkten der Bilder (Bildhöhe 400).
*/
import type { Laufplan } from './katzeAblauf'

export const PHOENIX_BREITE = 520
export const PHOENIX_HOEHE = 400
export const PHOENIX_FPS = 60
/** Leerer Rand unter dem Vogel, als Anteil der Bildhöhe */
export const PHOENIX_UNTEN = 0.16

/** Bilder pro Flügelschlag-Zyklus */
const N = 56
/** Weg pro Zyklus */
const LDX = 190
/** Das Stehbild ist das erste Bild des Zyklus */
const P0 = 0
const RAMPE = 0.2
const UEBERBLENDEN = 3

export function phoenixPlan(weg: number): Laufplan {
  const n = Math.max(1, Math.round(weg / LDX))
  const gesamtBilder = n * N
  const M = Math.ceil(gesamtBilder / (1 - RAMPE))
  const integral = (u: number) => (u < RAMPE ? (u * u) / (2 * RAMPE) : u <= 1 - RAMPE ? RAMPE / 2 + (u - RAMPE) : 1 - RAMPE - ((1 - u) * (1 - u)) / (2 * RAMPE))
  const frames: number[] = []
  const x: number[] = []
  const mischung: number[] = []
  for (let i = 0; i < M; i++) {
    const anteil = integral(i / M) / (1 - RAMPE)
    frames.push((P0 + Math.floor(anteil * gesamtBilder)) % N)
    x.push(anteil * n * LDX)
    mischung.push(Math.min(1, (i + 1) / UEBERBLENDEN, (M - i) / UEBERBLENDEN))
  }
  x.push(n * LDX)
  return { frames, x, gesamt: n * LDX, mischung }
}
