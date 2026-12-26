/*
  Spielregeln zu «Dezimalzahlen»: Start, Lösung, Text und Prüfung der Handlungen
  (Zahl eintippen, Schokolade legen, Plättchen in der Stellentafel schieben oder verteilen).
  Gerechnet wird immer mit ganzen Tausendsteln (1.34 ist 1340), damit keine Rechenfehler des Computers entstehen.
  Die Eingaben sind immer eine Liste von Texten («ein»). Gezeichnet wird in DezimalSpiel.vue, die Aufgaben stehen in dezimalStufe1.ts.
*/
import type { SpielPruefung } from './grundStufe1'

/** «wert» in Tausendsteln */
export interface DFehler { wert: number; text: string }
/** Schokolade: Tafeln (1), Reihen (0.1), Stückchen (0.01) */
export interface DSchoko { t: number; r: number; s: number }
/** Zeiger auf einer Skala mit zwei Abschnitten. «von»: erste angeschriebene Zahl. «gross»: so viel ist ein Abschnitt. «teile»: gleiche Teile pro Abschnitt. Alles in Tausendsteln */
export interface DSkala { art: 'waage' | 'becher' | 'band'; von: number; gross: number; teile: number; wert: number }
export type DezimalSpiel =
  /** Eine Dezimalzahl eintippen. «ziffer»: grosse Zahl, die Ziffer an dieser Stelle des Textes ist farbig. «funk»: Funkgerät und Stellentafel, die mitschreibt */
  | { art: 'dZahl'; wert: number; einheit: string; fehler: DFehler[]; tipp: string; schoko?: DSchoko; ziffer?: { text: string; stelle: number }; skala?: DSkala; funk?: true }
  /** Schokolade für diese Zahl legen. Eingaben: Tafeln, Reihen, Stückchen */
  | { art: 'dLegen'; wert: number }
  /** Plättchen in der Stellentafel verschieben und die neue Zahl eintippen. Eingaben: Einer, Zehntel, Hundertstel, Zahl */
  | { art: 'dSchieben'; stellen: number[]; von: number; zu: number; k: number; fehler: DFehler[]; tipp: string }
  /** Alle k Plättchen verteilen: die kleinste Zahl über der Grenze oder die grösste darunter. Eingaben: Einer, Zehntel, Hundertstel */
  | { art: 'dVerteilen'; k: number; ziel: 'kleinste' | 'groesste'; grenze: number }

export const STELLEN = ['Einer', 'Zehntel', 'Hundertstel', 'Tausendstel']
/** Wert der Stellen in Tausendsteln */
export const STELLENWERT = [1000, 100, 10, 1]
export const LEGEN_MAX = [3, 12, 12]
export const PLAETTCHEN_MAX = 9

/** 1340 → «1.34» */
export const dez = (t: number): string => String(t / 1000)
/** Eingabe mit Punkt oder Komma in Tausendsteln: «1,34» → 1340. Eine Null am Schluss schadet nicht */
export const liesT = (x = ''): number => { const t = x.trim().replace(',', '.'); return /^(\d+\.?\d*|\.\d+)$/.test(t) ? Math.round(Number(t) * 1e9) / 1e6 : NaN }
/** Nur Ziffern und ein Punkt oder Komma bleiben stehen */
export const nurDezimal = (x: string): string => { const [ganz, ...rest] = x.replace(/[^\d.,]/g, '').split(/(?=[.,])/); return ((ganz ?? '') + (rest.length ? rest[0] + rest.slice(1).join('').replace(/\D/g, '') : '')).slice(0, 7) }
export const stellenWert = (l: number[]): number => l.reduce((a, n, i) => a + n * STELLENWERT[i], 0)
const zahlen = (ein: string[]) => ein.map((x) => Number(x || 0))
/** Nach dem Schieben liegt so viel in jeder Spalte */
export const geschoben = (s: Extract<DezimalSpiel, { art: 'dSchieben' }>): number[] => s.stellen.map((n, i) => n - (i === s.von ? s.k : 0) + (i === s.zu ? s.k : 0))
/** Alle Möglichkeiten, k Plättchen auf drei Spalten zu verteilen */
export const verteilungen = (k: number): number[][] => Array.from({ length: k + 1 }, (_, a) => Array.from({ length: k - a + 1 }, (_, b) => [a, b, k - a - b])).flat().filter((l) => l.every((n) => n <= PLAETTCHEN_MAX))
export function besteVerteilung(s: { k: number; ziel: 'kleinste' | 'groesste'; grenze: number }): number[] | null {
  const l = verteilungen(s.k).filter((x) => (s.ziel === 'kleinste' ? stellenWert(x) > s.grenze : stellenWert(x) < s.grenze)).sort((a, b) => stellenWert(a) - stellenWert(b))
  return (s.ziel === 'kleinste' ? l[0] : l[l.length - 1]) ?? null
}
const schoko = (n: number, ein: string, viele: string) => (n ? [`${n} ${n === 1 ? ein : viele}`] : [])
export const schokoText = ({ t, r, s }: DSchoko): string => { const l = [...schoko(t, 'Tafel', 'Tafeln'), ...schoko(r, 'Reihe', 'Reihen'), ...schoko(s, 'Stückchen', 'Stückchen')]; return l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} und ${l[l.length - 1]}` }

export function spielStartD(s: DezimalSpiel): string[] {
  switch (s.art) {
    case 'dZahl': return ['']
    case 'dLegen': case 'dVerteilen': return ['', '', '']
    case 'dSchieben': return [...s.stellen.map((n) => String(n || '')), '']
  }
}
export function spielLoesungD(s: DezimalSpiel): string[] {
  const text = (l: number[]) => l.map((n) => String(n || ''))
  switch (s.art) {
    case 'dZahl': return [dez(s.wert)]
    case 'dLegen': return text([Math.floor(s.wert / 1000), Math.floor(s.wert / 100) % 10, Math.floor(s.wert / 10) % 10])
    case 'dSchieben': return [...text(geschoben(s)), dez(stellenWert(geschoben(s)))]
    case 'dVerteilen': return text(besteVerteilung(s) ?? [])
  }
}
export function spielBereitD(s: DezimalSpiel, ein: string[]): boolean {
  if (s.art === 'dZahl') return !Number.isNaN(liesT(ein[0]))
  if (s.art === 'dSchieben') return !Number.isNaN(liesT(ein[3]))
  return ein.some(Boolean)
}
export function spielTextD(s: DezimalSpiel, ein: string[]): string {
  switch (s.art) {
    case 'dZahl': return `${ein[0]}${s.einheit ? ` ${s.einheit}` : ''}`
    case 'dLegen': { const [t, r, st] = zahlen(ein); return schokoText({ t, r, s: st }) }
    case 'dSchieben': return ein[3]
    case 'dVerteilen': return dez(stellenWert(zahlen(ein)))
  }
}

export function pruefeSpielD(s: DezimalSpiel, ein: string[]): SpielPruefung {
  const antwort = (gut: boolean, rueck: string, marken: SpielPruefung['marken']): SpielPruefung => ({ richtig: gut, rueck: gut ? '' : rueck, marken })
  if (s.art === 'dZahl') { const w = liesT(ein[0]), gut = w === s.wert; return antwort(gut, s.fehler.find((f) => f.wert === w)?.text ?? s.tipp, [gut ? 'richtig' : 'fast']) }
  if (s.art === 'dSchieben') {
    const w = liesT(ein[3]), gut = w === stellenWert(geschoben(s))
    return antwort(gut, s.fehler.find((f) => f.wert === w)?.text ?? s.tipp, ['', '', '', gut ? 'richtig' : 'fast'])
  }
  const l = zahlen(ein), w = stellenWert(l)
  if (s.art === 'dLegen') {
    const gut = w === s.wert, soll = zahlen(spielLoesungD(s))
    const rueck = l[1] === soll[2] && l[2] === soll[1] && l[0] === soll[0] ? 'Eine Reihe ist 0.1, ein Stückchen ist 0.01.' : w > s.wert ? 'Das ist zu viel.' : 'Das ist noch zu wenig.'
    return antwort(gut, `Du hast ${dez(w)} gelegt. ${rueck}`, l.map((n) => (gut ? (n ? 'richtig' : '') : n ? 'fast' : '')))
  }
  const da = l.reduce((a, b) => a + b, 0), klein = s.ziel === 'kleinste', gut = da === s.k && w === stellenWert(besteVerteilung(s) ?? [])
  const rueck = da !== s.k ? `Du musst alle ${s.k} Plättchen brauchen. In der Tafel liegen erst ${da}.`
    : w === s.grenze ? `Deine Zahl ist genau ${dez(w)}. Sie muss ${klein ? 'grösser' : 'kleiner'} sein.`
      : klein ? (w < s.grenze ? `Deine Zahl ist kleiner als ${dez(s.grenze)}.` : `Deine Zahl ist grösser als ${dez(s.grenze)}. Es gibt aber eine kleinere.`)
        : (w > s.grenze ? `Deine Zahl ist grösser als ${dez(s.grenze)}.` : `Deine Zahl ist kleiner als ${dez(s.grenze)}. Es gibt aber eine grössere.`)
  return antwort(gut, rueck, l.map((n) => (n ? (gut ? 'richtig' : 'fast') : '')))
}
