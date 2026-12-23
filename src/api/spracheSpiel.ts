/* Spiel-Aufgaben für die Sprachfächer: Karten in Körbe legen, ein Wort wählen (auch in eine Lücke), eine Form eintippen.
   Hier stehen Aufbau, Lösung und Prüfung. Gezeichnet wird in SpracheSpiel.vue. */
import type { SpielMarke, SpielPruefung } from './grundStufe1'

export const WORTARTEN = ['Nomen', 'Verb', 'Adjektiv'] as const
export type SpracheSpiel =
  /** farbig: Die Körbe sind die Wortarten und tragen ihre Farbe */
  | { art: 'sKoerbe'; koerbe: string[]; karten: string[]; richtig: number[]; farbig?: boolean; tipp: string }
  /** satz: Das Wort kommt in diese Lücke. lang: Karten untereinander. wortart: Danach noch die Wortart wählen */
  | { art: 'sWahl'; satz?: [string, string]; wort?: string; karten: string[]; richtig: number; lang?: boolean; wortart?: number; tipps: string[] }
  /** reihe: Zeilen mit Formen, «□» ist die Lücke */
  | { art: 'sForm'; reihe: string[]; richtig: string[]; fehler: { wert: string; text: string }[]; schwach?: string; tipp: string }

/** Gross/klein, Umlaute als ae/oe/ue und ß spielen beim Vergleichen keine Rolle */
export const wortSchluessel = (t: string) => t.trim().toLowerCase().normalize('NFC').replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/\s+/g, ' ')

export function spielStartS(s: SpracheSpiel): string[] {
  if (s.art === 'sKoerbe') return s.karten.map(() => '')
  return s.art === 'sWahl' && s.wortart !== undefined ? ['', ''] : ['']
}
export function spielLoesungS(s: SpracheSpiel): string[] {
  if (s.art === 'sKoerbe') return s.richtig.map(String)
  if (s.art === 'sForm') return [s.richtig[0]]
  return s.wortart === undefined ? [String(s.richtig)] : [String(s.richtig), String(s.wortart)]
}
export const spielBereitS = (_: SpracheSpiel, ein: string[]) => ein.every((x) => x.trim() !== '')
export function spielTextS(s: SpracheSpiel, ein: string[]): string {
  if (s.art === 'sKoerbe') return s.koerbe.map((k, i) => `${k}: ${s.karten.filter((_, j) => ein[j] === String(i)).join(', ') || '–'}`).join(' | ')
  if (s.art === 'sForm') return ein[0]
  return [ein[0] === '' ? '' : s.karten[Number(ein[0])], s.wortart === undefined || !ein[1] ? '' : WORTARTEN[Number(ein[1])]].filter(Boolean).join(' | ')
}
export function pruefeSpielS(s: SpracheSpiel, ein: string[]): SpielPruefung {
  const nein = (rueck: string, marken: SpielMarke[]): SpielPruefung => ({ richtig: false, rueck, marken })
  const gut: SpielPruefung = { richtig: true, rueck: '', marken: ein.map((): SpielMarke => 'richtig') }
  if (s.art === 'sKoerbe') {
    const weg = s.richtig.map((r, i) => ein[i] !== String(r))
    const n = weg.filter(Boolean).length
    return n ? nein(`${n === 1 ? 'Eine Karte liegt' : `${n} Karten liegen`} noch falsch. ${s.tipp}`, weg.map((x, i): SpielMarke => (x && ein[i] ? 'fast' : ''))) : gut
  }
  if (s.art === 'sWahl') {
    if (ein[0] !== String(s.richtig)) return nein(s.tipps[Number(ein[0] || 0)] || 'Prüfe noch einmal.', ['fast', ''])
    return s.wortart !== undefined && ein[1] !== String(s.wortart) ? nein(`${s.lang ? 'Die Probe' : 'Das Wort'} stimmt. Überlege noch einmal, zu welcher Wortart ${s.lang ? 'diese Probe' : 'es'} gehört.`, ['richtig', 'fast']) : gut
  }
  const e = wortSchluessel(ein[0])
  if (s.richtig.some((r) => wortSchluessel(r) === e)) return gut
  const f = s.fehler.find((x) => wortSchluessel(x.wert) === e)
  return nein(f?.text ?? (s.schwach && /te$/.test(e) ? `«${ein[0].trim()}» sagt man nicht. ${s.schwach}` : s.tipp), ['fast'])
}
/** Reine Auswahl: Ein Klick zählt sofort, es braucht kein «Prüfen» */
export const spielDirekt = (s: { art: string }): boolean => s.art === 'sWahl' && (s as SpracheSpiel & { wortart?: number }).wortart === undefined
