/*
  Ablauf der Adler-Animation (aus dem Video «Start, Flug, Landung» gemessen, nicht von Hand ändern).
  Die Bilder liegen in figuren/adler: flug (jedes zweite Bild des Videos, 30 pro Sekunde, vom Abheben bis zur Landung) und steht.
  Der Adler fliegt nicht im Takt wiederholter Schritte, sondern einmal vom Start bis zur Landung. Die Bilder zeigen den ganzen Flug
  (auch die Höhe), darum ist das Bild hoch. Der Weg ist so lang wie im Video; die Seite streckt ihn auf die Länge zwischen zwei Punkten.
  Der Adler steht in jedem Bild so, dass Körper und Füsse (nicht der Flügel oder Schwanz) auf der Bildmitte liegen; so landet er mittig auf dem Punkt wie die anderen Figuren.
  Alle Wege in Bildpunkten des Videos (Bildhöhe 619).
*/
import type { Laufplan } from './katzeAblauf'

export const ADLER_BREITE = 782
export const ADLER_HOEHE = 619
export const ADLER_FPS = 30
/** Leerer Rand unter den Füssen, als Anteil der Bildhöhe */
export const ADLER_UNTEN = 0.02
export const ADLER_BILDER = 127

const FLUG_X = [0, 0, 0, -2, -2, -7, -16, -28, -39, -46, -46, -42, -36, -30, -24, -20, -13, -3, 15, 39, 68, 91, 101, 110, 120, 130, 138, 143, 145, 146, 146, 151, 159, 170, 183, 197, 210, 224, 236, 248, 258, 266, 273, 281, 292, 308, 331, 358, 386, 404, 415, 426, 437, 447, 457, 467, 476, 484, 492, 499, 505, 512, 520, 528, 536, 546, 556, 567, 578, 589, 601, 612, 623, 635, 646, 657, 668, 678, 687, 696, 704, 712, 719, 726, 732, 738, 743, 748, 752, 756, 760, 762, 765, 767, 769, 771, 772, 773, 774, 775, 775, 775, 776, 776, 777, 778, 781, 785, 789, 795, 800, 806, 811, 816, 820, 824, 826, 828, 830, 831, 831, 831, 831, 831, 832, 832, 832]

export function adlerPlan(_weg: number): Laufplan {
  const gesamt = FLUG_X[FLUG_X.length - 1]
  return { frames: FLUG_X.map((_, i) => i), x: [...FLUG_X, gesamt], gesamt }
}
