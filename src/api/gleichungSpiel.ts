/*
  Spielregeln zu «Gleichungen»: Start, Lösung, Text und Prüfung der Handlungen
  (Zahl eintippen, zwei Gewichte auf die Waage legen, ein Gewicht verschieben).
  Die Eingaben sind immer eine Liste von Texten («ein»). Gezeichnet wird in GleichungSpiel.vue, die Aufgaben stehen in gleichungStufe1.ts.
*/
import type { SpielPruefung } from './grundStufe1'

export interface GFehler { wert: number; text: string }
/** Stück eines Bands: «w» ist die Länge, «x» heisst gesucht (alle gesuchten Stücke sind gleich lang), sonst steht die Länge da. «offen»: In der Erklärung steht die Länge erst da, wenn die Karte gelöst ist */
export interface GStueck { w: number; x?: boolean; offen?: boolean }
export interface GBand { name?: string; stuecke: GStueck[] }
export type GleichungSpiel =
  /** Eine Zahl eintippen. «waage»: Rechts fehlt das gesuchte Gewicht. «rechnung»: Gleichung mit □, das Feld steht in der Lücke. «murmeln»: k Schachteln, zusammen so viele Murmeln. «band»: Streifen */
  | { art: 'gZahl'; name: string; wert: number; einheit: string; fehler: GFehler[]; tipp: string; waage?: { links: number[]; rechts: number[] }; rechnung?: string; murmeln?: { k: number; ganz: number }; band?: { zeilen: GBand[]; zusammen?: number } }
  /** Zwei Gewichte aus der Auswahl rechts dazulegen. Eingaben: pro Gewicht «x» oder nichts */
  | { art: 'gLegen'; links: number[]; rechts: number[]; auswahl: number[] }
  /** Ein Gewicht von links nach rechts verschieben. Eingaben: pro Gewicht links «x» oder nichts */
  | { art: 'gSchieben'; links: number[]; rechts: number[] }

export const summe = (l: number[]): number => l.reduce((a, b) => a + b, 0)
/** Nur Ziffern, höchstens vier */
export const nurZiffernG = (t: string): string => t.replace(/\D/g, '').slice(0, 4)
/** So viele Gewichte muss das Kind wählen */
export const ANZAHL_G = { gLegen: 2, gSchieben: 1 } as const
/** Was nach den Eingaben auf der Waage liegt */
export function waageStand(s: Exclude<GleichungSpiel, { art: 'gZahl' }>, ein: string[]): { links: number[]; rechts: number[] } {
  return s.art === 'gLegen' ? { links: s.links, rechts: [...s.rechts, ...s.auswahl.filter((_, i) => ein[i])] } : { links: s.links.filter((_, i) => !ein[i]), rechts: [...s.rechts, ...s.links.filter((_, i) => ein[i])] }
}
const gerade = (w: { links: number[]; rechts: number[] }) => summe(w.links) === summe(w.rechts)
/** Alle Eingaben, bei denen die Waage gerade steht */
export function waageLoesungen(s: Exclude<GleichungSpiel, { art: 'gZahl' }>): string[][] {
  const l = s.art === 'gLegen' ? s.auswahl : s.links, leer = l.map(() => ''), mit = (...i: number[]) => leer.map((_, k) => (i.includes(k) ? 'x' : ''))
  const alle = s.art === 'gLegen' ? l.flatMap((_, i) => l.flatMap((__, k) => (k > i ? [mit(i, k)] : []))) : l.map((_, i) => mit(i))
  return alle.filter((ein) => gerade(waageStand(s, ein)))
}

export const spielStartG = (s: GleichungSpiel): string[] => (s.art === 'gZahl' ? [''] : (s.art === 'gLegen' ? s.auswahl : s.links).map(() => ''))
export const spielLoesungG = (s: GleichungSpiel): string[] => (s.art === 'gZahl' ? [String(s.wert)] : waageLoesungen(s)[0])
export const spielBereitG = (s: GleichungSpiel, ein: string[]): boolean => (s.art === 'gZahl' ? /^\d+$/.test(ein[0] ?? '') : ein.filter(Boolean).length === ANZAHL_G[s.art])
export function spielTextG(s: GleichungSpiel, ein: string[]): string {
  if (s.art === 'gZahl') return `${ein[0]}${s.einheit ? ` ${s.einheit}` : ''}`
  return (s.art === 'gLegen' ? s.auswahl : s.links).filter((_, i) => ein[i]).map((g) => `${g} kg`).join(' und ')
}

export function pruefeSpielG(s: GleichungSpiel, ein: string[]): SpielPruefung {
  if (s.art === 'gZahl') {
    const w = /^\d+$/.test(ein[0] ?? '') ? Number(ein[0]) : NaN, gut = w === s.wert
    return { richtig: gut, rueck: gut ? '' : s.fehler.find((f) => f.wert === w)?.text ?? s.tipp, marken: [gut ? 'richtig' : 'fast'] }
  }
  const stand = waageStand(s, ein), l = summe(stand.links), r = summe(stand.rechts), gut = l === r && spielBereitG(s, ein)
  const marken = ein.map((x) => (x ? (gut ? 'richtig' as const : 'fast' as const) : '' as const))
  if (gut) return { richtig: true, rueck: '', marken }
  if (s.art === 'gLegen') return { richtig: false, rueck: `Links liegen ${l} kg, rechts jetzt ${r} kg. Die Waage kippt nach ${l > r ? 'links' : 'rechts'}.`, marken }
  const unterschied = summe(s.links) - summe(s.rechts), g = s.links.find((_, i) => ein[i])
  return { richtig: false, rueck: g === unterschied ? `Links wird es leichter, und rechts wird es gleichzeitig schwerer. Jetzt liegen links ${l} kg und rechts ${r} kg.` : `Links liegen jetzt ${l} kg, rechts ${r} kg. Das ist noch nicht gleich.`, marken }
}
