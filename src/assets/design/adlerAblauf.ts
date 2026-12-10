/*
  Ablauf der Adler-Animation (aus dem Video «Legendärer Adler» der Lehrperson gemessen, nicht von Hand ändern).
  Die Bilder liegen in figuren/adler: flug (jedes zweite Bild des Videos, 30 pro Sekunde, vom Stehen über den Flug bis zum Stehen) und steht.
  Der Adler fliegt nicht im Takt wiederholter Schritte, sondern einmal vom Start bis zur Landung. Die Bilder zeigen den ganzen Flug
  (auch die Höhe), darum ist das Bild hoch.
  Jedes Bild ist ein Ausschnitt aus dem Video. Solange der Adler am Boden steht (Start und Landung), bleibt der Ausschnitt fest:
  die Füsse stehen dann im Bild still, genau wie im Video. In der Luft wandert der Ausschnitt mit dem Adler mit (FLUG_X).
  Am Anfang und am Schluss stehen die Füsse an derselben Stelle im Bild wie auf dem Stehbild; so landet er mittig auf dem Punkt.
  Alle Wege in Bildpunkten des Videos (Bildhöhe 619).
*/
import type { Laufplan } from './katzeAblauf'

export const ADLER_BREITE = 782
export const ADLER_HOEHE = 619
export const ADLER_FPS = 30
/** Leerer Rand unter den Füssen, als Anteil der Bildhöhe */
export const ADLER_UNTEN = 0.02
export const ADLER_BILDER = 127

const FLUG_X = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 16, 23, 32, 42, 52, 63, 73, 84, 94, 105, 117, 128, 140, 152, 163, 174, 183, 192, 202, 211, 220, 229, 240, 252, 265, 280, 294, 309, 324, 339, 353, 367, 381, 395, 409, 422, 435, 449, 462, 475, 488, 500, 511, 521, 531, 541, 551, 561, 571, 581, 591, 601, 611, 622, 632, 643, 654, 665, 675, 686, 697, 707, 717, 726, 735, 744, 753, 760, 768, 775, 781, 787, 792, 797, 802, 806, 809, 812, 815, 818, 820, 822, 824, 826, 827, 830, 832, 832, 832, 832, 832, 832, 832, 832, 832, 832, 832, 832, 832, 832, 832, 832, 832, 832, 832, 832, 832, 832, 832, 832, 832, 832]

/** Letztes Bild am Boden vor dem Abheben und erstes Bild, in dem er nach der Landung wieder steht */
const BODEN_BIS = 12
const BODEN_AB = 101

/**
 * Am Boden darf nichts gestreckt werden, sonst rutschen die Füsse. Am Boden bewegt sich der Ausschnitt ohnehin nicht;
 * nur der Flug in der Luft wird so gestreckt, dass der ganze Weg genau bis zum nächsten Punkt reicht.
 */
export function adlerPlan(weg: number): Laufplan {
  const luftImVideo = FLUG_X[BODEN_AB] - FLUG_X[BODEN_BIS]
  const k = Math.max(0.2, weg / luftImVideo)
  const x = FLUG_X.map((v, i) => (i <= BODEN_BIS ? v : i >= BODEN_AB ? FLUG_X[BODEN_AB] * k : v * k))
  const gesamt = x[x.length - 1]
  return { frames: x.map((_, i) => i), x: [...x, gesamt], gesamt }
}
