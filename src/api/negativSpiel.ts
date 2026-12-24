/*
  Spielregeln zu «Negative Zahlen»: Start, Lösung, Text und Prüfung der Handlungen
  (Thermometer einstellen, Zahlen mit Vorzeichen eintippen, die Null antippen, Kärtchen aufhängen, den Frosch ablesen).
  Die Eingaben sind immer eine Liste von Texten («ein»). Gezeichnet wird in NegativSpiel.vue, die Aufgaben stehen in negativStufe1.ts.
*/
import type { SpielPruefung } from './grundStufe1'

export interface NFehler { wert: number; text: string }
/** Eine Zahl mit Vorzeichen. «vorzeichen»: Tipp, wenn nur das Vorzeichen falsch ist */
export interface NFeld { name: string; wert: number; einheit: string; vorzeichen: string; fehler?: NFehler[] }
/** Bild mit einer Null: oben und unten sind Meter */
export interface NSzene { art: 'meer' | 'baum' | 'haus'; oben: number; unten: number }
export type NegativSpiel =
  /** Säule einstellen. «jede»: Jede so vielte Zahl ist angeschrieben. «start»: So steht die Säule am Anfang */
  | { art: 'nThermometer'; von: number; bis: number; jede: number; start: number; wert: number; fehler: NFehler[]; tipp: string }
  | { art: 'nZahlen'; szene?: NSzene; felder: NFeld[]; tipp: string }
  /** Antippen, wo die Null ist (nur in den Erklärungen). Die Zeilen stehen von oben nach unten */
  | { art: 'nTippen'; szene?: NSzene; zeilen: string[]; richtig: number; tipp: string }
  /** Wäscheleine mit Haken von «von» bis «bis». «da»: Diese Zahlen hängen schon. Eingaben: pro Kärtchen die Zahl seines Hakens */
  | { art: 'nHaengen'; von: number; bis: number; schritt: number; da: number[]; karten: number[] }
  /** Zahlenstrahl mit einem Frosch. «strich» 0: keine Striche. «schrift»: Diese Zahlen sind angeschrieben */
  | { art: 'nFrosch'; von: number; bis: number; strich: number; schrift: number[]; wert: number; fehler: NFehler[]; tipp: string }

/** Zahl mit richtigem Minuszeichen: −4 */
export const mz = (n: number): string => (n < 0 ? `−${-n}` : String(n))
/** Eingabe als ganze Zahl: Minus als «−», «-» oder «–», ein Plus davor schadet nicht */
export const liesGanz = (t = ''): number => { const x = t.trim().replace(/[−–]/g, '-'); return /^[+-]?\d+$/.test(x) ? Number(x) + 0 || 0 : NaN }
/** Nur Vorzeichen und Ziffern bleiben stehen */
export const nurGanz = (t: string): string => { const x = t.trim(); return (/^[−–-]/.test(x) ? '−' : /^\+/.test(x) ? '+' : '') + x.replace(/\D/g, '').slice(0, 4) }
export const wechsle = (t: string): string => (/^[−–-]/.test(t) ? t.slice(1) : `−${t.replace(/^\+/, '')}`)

export function spielStartN(s: NegativSpiel): string[] {
  return s.art === 'nZahlen' ? s.felder.map(() => '') : s.art === 'nHaengen' ? s.karten.map(() => '') : ['']
}
export function spielLoesungN(s: NegativSpiel): string[] {
  switch (s.art) {
    case 'nZahlen': return s.felder.map((f) => mz(f.wert))
    case 'nHaengen': return s.karten.map(mz)
    case 'nTippen': return [String(s.richtig)]
    default: return [mz(s.wert)]
  }
}
export const spielBereitN = (s: NegativSpiel, ein: string[]): boolean => ein.length === spielStartN(s).length && ein.every((x) => !Number.isNaN(liesGanz(x)))
export function spielTextN(s: NegativSpiel, ein: string[]): string {
  switch (s.art) {
    case 'nThermometer': return `${ein[0]} °C`
    case 'nZahlen': return s.felder.map((f, i) => `${s.felder.length > 1 ? `${f.name}: ` : ''}${ein[i]}${f.einheit ? ` ${f.einheit}` : ''}`).join(', ')
    case 'nTippen': return s.zeilen[Number(ein[0])] ?? ''
    case 'nHaengen': return s.karten.every((k, i) => liesGanz(ein[i]) === k) ? `${s.karten.map(mz).join(', ')} am richtigen Haken` : s.karten.map((k, i) => `${mz(k)} am Haken für ${ein[i]}`).join(', ')
    case 'nFrosch': return ein[0]
  }
}

function haengeTipp(s: Extract<NegativSpiel, { art: 'nHaengen' }>, w: number[]): string {
  const seite = s.karten.findIndex((k, i) => Math.sign(k) !== Math.sign(w[i]))
  if (seite >= 0) { const k = s.karten[seite]; return `${mz(k)} ist ${k < 0 ? 'kleiner' : 'grösser'} als 0. Auf welcher Seite hängen die ${k < 0 ? 'kleineren' : 'grösseren'} Zahlen?` }
  for (let i = 0; i < w.length; i++) for (let j = i + 1; j < w.length; j++) {
    const a = s.karten[i], b = s.karten[j]
    if (Math.sign(a) === Math.sign(b) && (a < b) !== (w[i] < w[j])) return `Schau auf ${mz(a)} und ${mz(b)}. Welche der beiden Zahlen ist näher bei der Null?`
  }
  /* Neben der Null fehlt eine Zahl: Der Schritt muss zuerst ausgerechnet werden */
  if (!s.da.includes(s.schritt)) return `Von Haken zu Haken ist es hier mehr als 1. Schau dir ${s.da.map(mz).join(' und ')} an.`
  return 'Beginne bei der Null und zähle die Haken.'
}

/** Stimmt die Eingabe? Wenn nicht: ein Tipp zum Fehler, der die Lösung nicht verrät */
export function pruefeSpielN(s: NegativSpiel, ein: string[]): SpielPruefung {
  const w = ein.map((x) => liesGanz(x)), soll = spielLoesungN(s).map(liesGanz)
  const marken = soll.map((x, i) => (x === w[i] ? 'richtig' as const : 'fast' as const)), i = marken.indexOf('fast')
  if (i < 0) return { richtig: true, rueck: '', marken }
  const aus = (l: NFehler[]) => l.find((f) => f.wert === w[i])?.text
  if (s.art === 'nZahlen') { const f = s.felder[i]; return { richtig: false, rueck: w[i] === -f.wert ? f.vorzeichen : aus(f.fehler ?? []) ?? s.tipp, marken } }
  return { richtig: false, rueck: s.art === 'nHaengen' ? haengeTipp(s, w) : s.art === 'nTippen' ? s.tipp : aus(s.fehler) ?? s.tipp, marken }
}
