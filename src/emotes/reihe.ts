/*
  Wer kommt wann auf die Tafel? Die Emotes schweben links und rechts am Rand hinauf.
  Pro Seite höchstens drei gleichzeitig, mit Abstand. Kommt das gleiche Emote kurz danach nochmals, wächst das erste («×3»).
  Alle Zeiten in Sekunden.
*/
import type { Emote } from './zeichnen'

export interface EmoteMeldung { id: number; emote: Emote; name: string }
export interface Schweber {
  id: number
  emote: Emote
  name: string
  seite: 0 | 1
  start: number
  anzahl: number
  /** Wann zuletzt eines dazukam (für den kleinen Sprung) */
  zuletzt: number
}

export const SCHWEBE_DAUER = 3.8
export const ABSTAND = 1.3
/** So lange nach dem Start zählt ein gleiches Emote noch dazu */
const SAMMELN = 2.4
/** Wer länger warten müsste, fällt weg: Ein Emote von vorhin passt nicht mehr */
const WARTEN = 6

export function einreihen(liste: Schweber[], neu: EmoteMeldung[], jetzt: number): Schweber[] {
  const da = liste.filter((s) => jetzt - s.start < SCHWEBE_DAUER)
  for (const m of neu) {
    const gleich = da.find((s) => s.emote === m.emote && jetzt - s.start < SAMMELN)
    if (gleich) {
      gleich.anzahl++
      gleich.zuletzt = jetzt
      continue
    }
    const frei = ([0, 1] as const).map((seite) => Math.max(jetzt, ...da.filter((s) => s.seite === seite).map((s) => s.start + ABSTAND)))
    /* Auf die Seite, die zuerst frei ist; bei Gleichstand dorthin, wo zuletzt keines war */
    const letzte = da.length ? da[da.length - 1].seite : 1
    const seite: 0 | 1 = frei[0] === frei[1] ? (letzte === 0 ? 1 : 0) : frei[0] < frei[1] ? 0 : 1
    if (frei[seite] - jetzt > WARTEN) continue
    da.push({ ...m, seite, start: frei[seite], anzahl: 1, zuletzt: -10 })
  }
  return da
}
