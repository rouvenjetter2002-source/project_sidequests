/*
  Ablauf der Steingolem-Animation (aus dem Video «schwerer Gang» gemessen, nicht von Hand ändern).
  Die Bilder liegen in figuren/steingolem: lauf-01 bis lauf-82 (ein ganzer Schritt-Zyklus zum Wiederholen) und steht.
  Der Golem läuft pro Station ganze Zyklen. Er geht langsam an, in der Mitte läuft er im Takt des Videos (ein Bild pro Takt),
  so rutschen die Füsse nicht, egal wie gross die Figur gezeichnet wird.
  Alle Wege in Bildpunkten der Bilder (Bildhöhe 400).
*/
import type { Laufplan } from './katzeAblauf'

export const STEINGOLEM_BREITE = 378
export const STEINGOLEM_HOEHE = 400
export const STEINGOLEM_FPS = 60
/** Leerer Rand unter den Füssen, als Anteil der Bildhöhe */
export const STEINGOLEM_UNTEN = 0.029

/** Bilder pro Schritt-Zyklus */
const N = 82
/** Weg pro Zyklus (203.5 Bildpunkte im Video, umgerechnet auf Bildhöhe 400) */
const LDX = 168.9
/** Bild im Zyklus, das dem Stehen am ähnlichsten sieht (Start und Ende, ist auch das Stehbild) */
const P0 = 21

/** Anteil der Zeit, in dem der Golem anfährt und abbremst: schwer und langsam */
const RAMPE = 0.2
/** So viele Bilder lang wird vom Stehbild ein- und wieder ausgeblendet */
const UEBERBLENDEN = 3

/** Plan für einen Weg der Länge «weg»: ganze Zyklen, langsamer Anfang und langsames Ende, Überblendung vom und zum Stehbild. */
export function steingolemPlan(weg: number): Laufplan {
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
