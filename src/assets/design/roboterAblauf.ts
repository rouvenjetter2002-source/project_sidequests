/*
  Ablauf der Roboter-Animation (aus dem Video «fliessender Gang» (1600×900, 60 Bilder pro Sekunde) gemessen, nicht von Hand ändern).
  Die Bilder liegen in figuren/roboter: lauf (ein ganzer Schritt-Zyklus zum Wiederholen) und steht.
  Der Roboter läuft pro Station ganze Zyklen. Er beginnt und endet langsam, in der Mitte läuft er im Takt des Videos,
  so rutschen die Füsse nicht, egal wie gross die Figur gezeichnet wird.
  Alle Wege in Bildpunkten der Bilder (Bildhöhe 594).
*/
import type { Laufplan } from './katzeAblauf'

export const ROBOTER_BREITE = 354
export const ROBOTER_HOEHE = 594
export const ROBOTER_FPS = 60
/** Leerer Rand unter den Füssen, als Anteil der Bildhöhe */
export const ROBOTER_UNTEN = 0.025

/** Bilder pro Schritt-Zyklus */
const N = 56
/** Weg pro Zyklus */
const LDX = 226.9
/** Bild im Zyklus, das dem Stehen am ähnlichsten sieht (Start und Ende) */
const P0 = 25

/** Anteil der Zeit, in dem der Roboter anfährt und abbremst */
const RAMPE = 0.15
/** So viele Bilder lang wird vom Stehbild ein- und wieder ausgeblendet */
const UEBERBLENDEN = 3

/** Plan für einen Weg der Länge «weg»: ganze Zyklen, langsamer Anfang und langsames Ende, Überblendung vom und zum Stehbild. */
export function roboterPlan(weg: number): Laufplan {
  const n = Math.max(1, Math.round(weg / LDX))
  const gesamtBilder = n * N
  /* Höchstens ein Bild pro Takt: kein Überspringen */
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
