/* Bretter auf der Werkbank (Lektion «Terme umformen»): gemeinsamer Zustand für alle Stationen mit BretterBank.vue */
import { BREITE_CM, BREITE_N, type Brett } from '../../api/lernenL4'

/** Ein liegendes Stück; von = Nummer der Rahmenseite, von der es kommt */
export interface Liegt { id: number; b: Brett; von?: number }
let zaehler = 0
export const neuesBrett = (b: Brett, von?: number): Liegt => ({ id: (zaehler += 1), b, ...(von === undefined ? {} : { von }) })
export const brettBreite = (b: Brett) => (b ? b * BREITE_CM : BREITE_N)
