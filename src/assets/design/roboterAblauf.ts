/*
  Ablauf der Roboter-Animation (aus den Videos gemessen, nicht von Hand ändern).
  Die Bilder liegen in figuren/roboter-1 bis roboter-3: lauf (ein ganzer Schritt-Zyklus zum Wiederholen) und steht.
  Der Roboter läuft pro Station ganze Zyklen. Er beginnt und endet langsam, in der Mitte läuft er im Takt des Videos,
  so rutschen die Füsse nicht, egal wie gross die Figur gezeichnet wird.
  Alle Wege in Bildpunkten der Bilder (Bildhöhe 299).
*/
import type { Laufplan } from './katzeAblauf'

export const ROBOTER_BREITE = 264
export const ROBOTER_HOEHE = 299
export const ROBOTER_FPS = 30
/** Leerer Rand unter den Füssen, als Anteil der Bildhöhe */
export const ROBOTER_UNTEN = 0.035

interface Zyklus {
  /** Bilder pro Schritt-Zyklus */
  N: number
  /** Weg pro Zyklus */
  LDX: number
  /** Bild im Zyklus, das dem Stehen am ähnlichsten sieht (Start und Ende) */
  P0: number
}
export const ROBOTER_ZYKLEN: Record<number, Zyklus> = {
  1: { N: 20, LDX: 127.2, P0: 6 },
  2: { N: 24, LDX: 117.4, P0: 6 },
  3: { N: 32, LDX: 116.8, P0: 9 },
}

/** Anteil der Zeit, in dem der Roboter anfährt und abbremst */
const RAMPE = 0.3
/** So viele Bilder lang wird vom Stehbild ein- und wieder ausgeblendet */
const UEBERBLENDEN = 6

/** Plan für einen Weg der Länge «weg»: ganze Zyklen, langsamer Anfang und langsames Ende, Überblendung vom und zum Stehbild. */
export function roboterPlan(stufe: number, weg: number): Laufplan {
  const { N, LDX, P0 } = ROBOTER_ZYKLEN[stufe]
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
