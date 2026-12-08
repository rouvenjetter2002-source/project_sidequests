/*
  Ablauf der Adler-Animation (aus dem Video «Start, Flug, Landung» gemessen, nicht von Hand ändern).
  Die Bilder liegen in figuren/adler: flug (jedes zweite Bild des Videos, 30 pro Sekunde, vom Abheben bis zur Landung) und steht.
  Der Adler fliegt nicht im Takt wiederholter Schritte, sondern einmal vom Start bis zur Landung. Die Bilder zeigen den ganzen Flug
  (auch die Höhe), darum ist das Bild hoch. Der Weg ist so lang wie im Video; die Seite streckt ihn auf die Länge zwischen zwei Punkten.
  Alle Wege in Bildpunkten des Videos (Bildhöhe 611).
*/
import type { Laufplan } from './katzeAblauf'

export const ADLER_BREITE = 904
export const ADLER_HOEHE = 611
export const ADLER_FPS = 30
/** Leerer Rand unter den Füssen, als Anteil der Bildhöhe */
export const ADLER_UNTEN = 0.02
export const ADLER_BILDER = 131

const FLUG_X = [0, 0, 0, -2, -4, -8, -17, -30, -42, -48, -48, -43, -37, -32, -28, -24, -18, -7, 11, 37, 67, 88, 98, 107, 118, 127, 135, 139, 142, 142, 144, 149, 157, 169, 182, 196, 210, 223, 235, 246, 256, 263, 270, 278, 288, 305, 328, 356, 384, 401, 412, 423, 433, 443, 454, 463, 472, 481, 489, 496, 502, 510, 517, 525, 534, 543, 553, 564, 575, 587, 598, 609, 621, 632, 643, 654, 665, 675, 684, 693, 701, 709, 717, 723, 730, 736, 742, 747, 751, 755, 758, 761, 764, 766, 768, 770, 771, 772, 773, 773, 774, 774, 774, 774, 775, 776, 779, 782, 787, 792, 797, 803, 808, 813, 817, 821, 824, 826, 828, 829, 830, 830, 831, 831, 832, 832, 832, 832, 832, 832, 832]

export function adlerPlan(_weg: number): Laufplan {
  const gesamt = FLUG_X[FLUG_X.length - 1]
  return { frames: FLUG_X.map((_, i) => i), x: [...FLUG_X, gesamt], gesamt }
}
