/*
  Spielregeln zu «Teilbarkeit und Primzahlen»: Start, Lösung, Text und Prüfung der Handlungen
  (Vielfache antippen, Zahlen eintippen, Rechtecke sammeln, Teilerpaare für den Regenbogen finden).
  Die Eingaben sind immer eine Liste von Texten («ein»). Gezeichnet wird in TeilerSpiel.vue, die Aufgaben stehen in teilerStufe1.ts.
*/
import type { SpielMarke, SpielPruefung } from './grundStufe1'
import { tausender } from './zahlAnzeige'

export interface TFehler { wert: number; text: string }
export interface TFeld { name: string; wert: number; einheit: string; fehler: TFehler[]; /** Tipp zu jeder anderen Zahl, sonst gilt der Tipp der Aufgabe */ sonst?: string }
/** Plättchen pro Spalte, zuletzt die Einer. Bei −1 steht ein Fragezeichen */
export interface TTafel { stellen: number[]; wandern?: { von: number; zu: number; k: number } }
/** Ja-Nein-Frage nach dem Antippen */
export interface TDann { frage: string; ja: boolean; tipp: string }
export type TeilerSpiel =
  /** Alle Vielfachen von «teiler» antippen. Eingaben: pro Zahl «x» oder nichts */
  | { art: 'tTippen'; zahlen: number[]; teiler: number }
  /** Zahlen eintippen. «licht»: Zeitleiste mit den ersten drei Blinkern. «haufen»: Plättchen, daneben leere Reihen. «bogen»: Teiler-Regenbogen, null ist eine Lücke */
  | { art: 'tZahlen'; felder: TFeld[]; tipp: string; licht?: number; haufen?: { n: number; reihen: number }; bogen?: (number | null)[]; /** Stellentafel mit dieser Zahl. «wandern»: Nach dem Lösen ziehen k Plättchen in eine andere Spalte */ tafel?: TTafel; /** Zahlenbaum als Bild, «?» ist noch verdeckt */ baum?: string[]; /** Primbausteine als Bild */ steine?: number[]; /** Die Reihenfolge der Zahlen ist egal */ frei?: boolean; /** Säckli zum Verteilen */ saeckli?: { namen: string[]; mengen: number[]; k: number }; /** Boden in Kästchen, die Platten lassen sich einstellen */ boden?: { b: number; l: number }; /** Zwei Kreise mit den Primfaktoren von a und b, die gemeinsamen liegen schon in der Mitte */ kreise?: { a: number; b: number }; /** n Stück, k pro Schachtel */ schachteln?: { name: string; n: number; k: number }; /** Diese Zahl mit einem Knopf zum Tauschen der Ziffern */ tausch?: number }
  /** Alle Rechtecke aus n Plättchen sammeln. Eingaben: «x» an der Stelle der kürzeren Seite (1, 2, 3 und so weiter) */
  | { art: 'tRechtecke'; n: number }
  /** Alle Teiler als Paare finden. Eingaben: immer zwei Zahlen gehören zusammen, leere Paare zählen nicht */
  | { art: 'tPaare'; n: number }
  /** Alle passenden Karten antippen, jede falsche hat ihren eigenen Tipp. «fleck»: Die Zahl mit einem Fleck statt der letzten Ziffer. «fehlt»: Tipp, wenn diese richtige Karte fehlt. «dann»: Danach kommt eine Frage mit ja oder nein. Eingaben: pro Karte «x» oder nichts, am Schluss «ja» oder «nein» */
  | { art: 'tWaehlen'; karten: { text: string; gut: boolean; tipp: string; fehlt?: string }[]; mehr: string; fleck?: string; dann?: TDann }
  /** Zahlen in drei Kisten legen: durch 2 und nicht durch 5, durch 5 und nicht durch 2, durch beide. Eingaben: pro Zahl die Nummer der Kiste */
  | { art: 'tKisten'; zahlen: number[] }
  /** Aus Ziffernkarten eine dreistellige Zahl legen: die grösste oder kleinste, die durch «teiler» teilbar ist. Eingaben: drei Ziffern */
  | { art: 'tZiffern'; karten: number[]; teiler: number; gross: boolean }
  /** Hinten das kleinste Stück abschneiden, das für die 4 zählt, und dann entscheiden. Eingaben: Anzahl Ziffern hinten, «ja» oder «nein» */
  | { art: 'tSchere'; zahl: number }
  /** Eine Zahl mit Plättchen in die Stellentafel legen, die Plättchen zählen und entscheiden. Eingaben: Plättchen pro Spalte, Anzahl, «ja» oder «nein» */
  | { art: 'tTafel'; zahl: number; teiler: number }
  /** Alle Zahlen finden, die zum Muster passen (□ ist eine versteckte Ziffer) und durch beide Teiler teilbar sind. Eingaben: die Zahlen in beliebiger Reihenfolge */
  | { art: 'tFinde'; muster: string; teiler: [number, number] }
  /** Eine Zahl ist keine Primzahl: Welche, und durch welche Zahl ist sie teilbar? Eingaben: Platz der Zahl (0, 1, 2, 3), ein Teiler */
  | { art: 'tBegruende'; zahlen: number[] }
  /** Primzahlzwillinge zwischen zwei Grenzen. Eingaben: zwei Zahlen in beliebiger Reihenfolge */
  | { art: 'tZwilling'; von: number; bis: number }
  /** Zahlenbaum. Platz 0 steht oben, unter Platz i hängen die Plätze 2i + 1 und 2i + 2. «vor»: was schon dasteht, «?» ist ein leeres Feld. «fest»: Es wird nur ausgefüllt, nicht weiter aufgeteilt */
  | { art: 'tBaum'; vor: string[]; fest?: boolean }
  /** Eine Zahl aus Primbausteinen bauen. Eingaben: pro Baustein, wie oft er liegt */
  | { art: 'tBauen'; zahl: number; karten: number[] }
  /** Wann treffen sich alle Takte zum ersten Mal wieder? «uhr»: Startzeit in Minuten, gesucht ist dann die Uhrzeit. «bild»: Busse zum Hüpfen oder Räder zum Drehen. Eingaben: eine Anzahl oder Stunden und Minuten */
  | { art: 'tTreffen'; takte: number[]; sache: 'bus' | 'rad'; uhr?: number; bild?: boolean }
  /** Zwei Kreise: die gemeinsamen Primfaktoren von a und b in die Mitte legen. Eingaben: pro Primzahl (kreisPrim), wie oft sie in der Mitte liegt */
  | { art: 'tKreise'; a: number; b: number }
  /** Alle Teiler einer Zahl, deren Primfaktoren dastehen. Eingaben: die Teiler in beliebiger Reihenfolge, Felder dürfen leer bleiben */
  | { art: 'tTeiler'; n: number }
  /** Welcher Wochentag ist in n Tagen? Mit Tageskreis. Eingaben: Nummer des Tages */
  | { art: 'tRunde'; start: number; n: number }
  /** Die kleinste Zahl (oder die zwischen «von» und «bis»), die bei allen Teilern den gleichen Rest lässt */
  | { art: 'tRest'; teiler: number[]; rest: number; von?: number; bis?: number }
  /** n Schränke, die Kinder 1 bis k waren da. Eingaben: pro Schrank «x», wenn er offen ist */
  | { art: 'tSchraenke'; n: number; k: number }
  /** Wie viele Kinder drehen an Schrank n, und wie ist er am Schluss? Eingaben: Anzahl, «offen» oder «zu» */
  | { art: 'tTuer'; n: number }
  /** n als Summe von zwei Primzahlen. Eingaben: immer zwei Zahlen gehören zusammen */
  | { art: 'tSumme'; n: number; paare: number }
  /** Ein Beispiel und ein Gegenbeispiel zu einer Behauptung. Eingaben: «stimmt bei», «stimmt nicht bei» */
  | { art: 'tBeispiel'; regel: TRegel }
  /** Zahl mit den Ziffern a und b aus dem Unterschied beim Tauschen finden und den Grund wählen. «gruende»: Reihenfolge der Antworten. Eingaben: Zahl, Nummer des Grundes in GRUENDE */
  | { art: 'tTausch'; a: number; b: number; gruende: number[] }

/** Behauptungen: Primzahl plus d, das Doppelte einer Primzahl plus d, durch a teilbar heisst durch b teilbar, Endziffer e heisst durch k teilbar */
export type TRegel = { art: 'primPlus' | 'primDoppelt'; d: number } | { art: 'teilbar'; a: number; b: number } | { art: 'endet'; e: number; k: number }
/** Der erste Grund stimmt */
export const GRUENDE = ['Eine Ziffer ist als Zehner 10-mal so viel wert wie als Einer. Beim Tauschen ändert sich ihr Wert um 9-mal die Ziffer.', 'Beide Zahlen sind durch 9 teilbar.', 'Die beiden Ziffern ergeben zusammen 9.', 'Das ist Zufall. Mit anderen Ziffern klappt es nicht.']

/** Alle Teiler, der Grösse nach */
export const teilerVon = (n: number): number[] => Array.from({ length: n }, (_, i) => i + 1).filter((t) => n % t === 0)
/** Teilerpaare, die kleinere Zahl zuerst: 18 → [1, 18], [2, 9], [3, 6] */
export const paareVon = (n: number): [number, number][] => teilerVon(n).filter((t) => t * t <= n).map((t) => [t, n / t])
/** So viele Ziffern passen in ein Zahlenfeld. Bei «tZahlen» gibt es auch grössere Zahlen, zum Beispiel 10⁴ */
export const ziffernMax = (s: TeilerSpiel): number => (s.art === 'tZahlen' ? 6 : 4)
/** Nur Ziffern, höchstens «max» */
export const nurZiffern = (t: string, max = 4): string => t.replace(/\D/g, '').slice(0, max)
export const KISTEN = ['durch 2, nicht durch 5', 'durch 5, nicht durch 2', 'durch 2 und durch 5']
export const kisteVon = (n: number): number => (n % 10 === 0 ? 2 : n % 2 === 0 ? 0 : 1)
/** Alle dreistelligen Zahlen aus den Karten, jede Karte höchstens einmal */
export const ausKarten = (k: number[]): number[] => k.flatMap((a, i) => k.flatMap((b, j) => k.flatMap((c, l) => (a && i !== j && i !== l && j !== l ? [100 * a + 10 * b + c] : []))))
export const besteZahl = (s: { karten: number[]; teiler: number; gross: boolean }): number => { const l = ausKarten(s.karten).filter((n) => n % s.teiler === 0); return s.gross ? Math.max(...l) : Math.min(...l) }
export const quersumme = (n: number): number => String(n).split('').reduce((q, z) => q + Number(z), 0)
export const SPALTEN = ['Tausender', 'Hunderter', 'Zehner', 'Einer']
/** Mehr als neun Plättchen haben in einer Spalte nicht Platz */
export const SPALTE_MAX = 9
/** Alle Zahlen zu einem Muster wie «3□4□» */
const zuMuster = (muster: string): number[] => muster.split('').reduce<string[]>((l, z) => l.flatMap((t) => (z === '□' ? '0123456789'.split('').map((x) => t + x) : [t + z])), ['']).filter((t) => t[0] !== '0').map(Number)
export const findeZahlen = (s: { muster: string; teiler: number[] }): number[] => zuMuster(s.muster).filter((n) => s.teiler.every((d) => n % d === 0))
/** Primfaktoren, der Grösse nach: 60 → [2, 2, 3, 5] */
export function primfaktoren(n: number): number[] {
  const l: number[] = []
  for (let p = 2; n > 1; p++) while (n % p === 0) { l.push(p); n /= p }
  return l
}
export const istPrim = (n: number): boolean => n > 1 && primfaktoren(n).length === 1
export const produkt = (l: number[]): number => l.reduce((a, b) => a * b, 1)
/** Alle Paare von Primzahlzwillingen zwischen den Grenzen */
export const zwillinge = (von: number, bis: number): [number, number][] => Array.from({ length: Math.max(0, bis - von - 3) }, (_, i) => von + 1 + i).filter((n) => istPrim(n) && istPrim(n + 2)).map((n) => [n, n + 2])
/** Fertiger Baum zu diesen Primzahlen. Zuerst teilt sich die Zahl möglichst in der Mitte */
export function baumAus(primzahlen: number[], plaetze: number, baum: string[] = Array.from({ length: plaetze }, () => ''), i = 0): string[] {
  baum[i] = String(produkt(primzahlen))
  const m = Math.floor(primzahlen.length / 2)
  if (m) { baumAus(primzahlen.slice(0, m), plaetze, baum, 2 * i + 1); baumAus(primzahlen.slice(m), plaetze, baum, 2 * i + 2) }
  return baum
}
/** Hat dieser Platz Äste? */
export const geteilt = (baum: string[], i: number): boolean => !!baum[2 * i + 1]
/** Was unten steht, von links nach rechts */
export const unten = (baum: string[], i = 0): number[] => (geteilt(baum, i) ? [...unten(baum, 2 * i + 1), ...unten(baum, 2 * i + 2)] : [i])
const ggt2 = (a: number, b: number): number => (b ? ggt2(b, a % b) : a)
export const ggt = (...l: number[]): number => l.reduce(ggt2)
export const kgv = (...l: number[]): number => l.reduce((a, b) => (a * b) / ggt2(a, b))
/** Minuten ab Mitternacht als Uhrzeit: 516 → 8:36 */
export const uhrText = (min: number): string => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`
export const WOCHENTAGE = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag']
export const MAL = ['nie', 'einmal', 'zweimal', 'dreimal', 'viermal', 'fünfmal', 'sechsmal']
/** Alle Paare von Primzahlen mit dieser Summe, die kleinere zuerst */
export const summenPaare = (n: number): [number, number][] => Array.from({ length: Math.max(0, Math.floor(n / 2) - 1) }, (_, i) => i + 2).filter((p) => istPrim(p) && istPrim(n - p)).map((p) => [p, n - p])
/** Diese Kinder (Nummern bis k) drehen an der Tür */
export const kinderAn = (tuer: number, k: number): number[] => teilerVon(tuer).filter((t) => t <= k)
/** Spricht die Behauptung überhaupt von dieser Zahl? */
export const passtRegel = (r: TRegel, n: number): boolean => (r.art === 'teilbar' ? n % r.a === 0 : r.art === 'endet' ? n % 10 === r.e : istPrim(n))
const ergebnis = (r: { art: 'primPlus' | 'primDoppelt'; d: number }, n: number) => (r.art === 'primPlus' ? n : 2 * n) + r.d
export const regelStimmt = (r: TRegel, n: number): boolean => (r.art === 'teilbar' ? n % r.b === 0 : r.art === 'endet' ? n % r.k === 0 : istPrim(ergebnis(r, n)))
/** «7 + 2 = 9, keine Primzahl» oder «9 ist nicht durch 6 teilbar» */
export function regelRechnung(r: TRegel, n: number): string {
  const ja = regelStimmt(r, n)
  if (r.art === 'teilbar' || r.art === 'endet') return `${n} ist ${ja ? '' : 'nicht '}durch ${r.art === 'teilbar' ? r.b : r.k} teilbar`
  return `${r.art === 'primPlus' ? n : `2 ⋅ ${n}`} + ${r.d} = ${ergebnis(r, n)}, ${ja ? 'eine' : 'keine'} Primzahl`
}
/** Alle Primzahlen, die in a oder b stecken, jede einmal */
export const kreisPrim = (s: { a: number; b: number }): number[] => [...new Set([...primfaktoren(s.a), ...primfaktoren(s.b)])].sort((x, y) => x - y)
const wieOft = (n: number, p: number): number => primfaktoren(n).filter((x) => x === p).length
/** Dieser Baustein von x fehlt im Vorrat oder kommt dort zu wenig oft vor */
export const stein = (x: number, vorrat: number[]): number | undefined => { const l = [...vorrat]; return primfaktoren(x).find((p) => { const i = l.indexOf(p); if (i >= 0) l.splice(i, 1); return i < 0 }) }
const gebaut = (s: { karten: number[] }, ein: string[]): number[] => s.karten.flatMap((k, i) => Array.from({ length: Number(ein[i] || 0) }, () => k))
/** So viele Bausteine haben nebeneinander Platz */
export const STEINE_MAX = 6
const zahl = (t = ''): number => (/^\d+$/.test(t.trim()) ? Number(t) : NaN)
/** So viele Paare haben in der Aufgabe Platz */
export const PAARE_MAX = 6
export const paareAus = (ein: string[]): [string, string][] => Array.from({ length: ein.length / 2 }, (_, i) => [ein[2 * i], ein[2 * i + 1]])

export function spielStartT(s: TeilerSpiel): string[] {
  switch (s.art) {
    case 'tTippen': return s.zahlen.map(() => '')
    case 'tZahlen': return s.felder.map(() => '')
    case 'tRechtecke': return Array.from({ length: Math.floor(Math.sqrt(s.n)) }, () => '')
    case 'tPaare': case 'tSchere': return ['', '']
    case 'tWaehlen': return [...s.karten.map(() => ''), ...(s.dann ? [''] : [])]
    case 'tBegruende': case 'tZwilling': return ['', '']
    case 'tBaum': return [...s.vor]
    case 'tBauen': return s.karten.map(() => '')
    case 'tTreffen': return s.uhr === undefined ? [''] : ['', '']
    case 'tKreise': return kreisPrim(s).map(() => '')
    case 'tTeiler': return teilerVon(s.n).map(() => '')
    case 'tRunde': case 'tRest': return ['']
    case 'tSchraenke': return Array.from({ length: s.n }, () => '')
    case 'tTuer': case 'tBeispiel': case 'tTausch': return ['', '']
    case 'tSumme': return Array.from({ length: 2 * s.paare }, () => '')
    case 'tKisten': return s.zahlen.map(() => '')
    case 'tZiffern': return ['', '', '']
    case 'tTafel': return [...String(s.zahl).split('').map(() => ''), '', '']
    case 'tFinde': return findeZahlen(s).map(() => '')
  }
}
export function spielLoesungT(s: TeilerSpiel): string[] {
  switch (s.art) {
    case 'tTippen': return s.zahlen.map((z) => (z % s.teiler === 0 ? 'x' : ''))
    case 'tZahlen': return s.felder.map((f) => String(f.wert))
    case 'tRechtecke': return spielStartT(s).map((_, i) => (s.n % (i + 1) === 0 ? 'x' : ''))
    case 'tWaehlen': return [...s.karten.map((k) => (k.gut ? 'x' : '')), ...(s.dann ? [s.dann.ja ? 'ja' : 'nein'] : [])]
    case 'tBegruende': { const i = s.zahlen.findIndex((n) => !istPrim(n)); return [String(i), String(primfaktoren(s.zahlen[i])[0])] }
    case 'tZwilling': return zwillinge(s.von, s.bis)[0].map(String)
    case 'tBaum': { if (!s.fest) return baumAus(primfaktoren(Number(s.vor[0])), s.vor.length); const i = s.vor.indexOf('?'), p = primfaktoren(Number(s.vor[(i - 1) / 2])); return s.vor.map((x, j) => (j === i ? String(p[0]) : j === i + 1 ? String(p[1]) : x)) }
    case 'tBauen': return s.karten.map((k) => String(primfaktoren(s.zahl).filter((p) => p === k).length || ''))
    case 'tTreffen': return s.uhr === undefined ? [String(kgv(...s.takte))] : uhrText(s.uhr + kgv(...s.takte)).split(':')
    case 'tKreise': return kreisPrim(s).map((p) => String(wieOft(ggt(s.a, s.b), p) || ''))
    case 'tTeiler': return teilerVon(s.n).map(String)
    case 'tRunde': return [String((s.start + s.n) % 7)]
    case 'tRest': return [String(kgv(...s.teiler) + s.rest)]
    case 'tSchraenke': return Array.from({ length: s.n }, (_, i) => (kinderAn(i + 1, s.k).length % 2 ? 'x' : ''))
    case 'tTuer': { const n = teilerVon(s.n).length; return [String(n), n % 2 ? 'offen' : 'zu'] }
    case 'tSumme': return summenPaare(s.n).slice(0, s.paare).flat().map(String)
    case 'tBeispiel': { const l = Array.from({ length: 150 }, (_, i) => i + 1).filter((n) => passtRegel(s.regel, n)); return [true, false].map((ja) => String(l.find((n) => regelStimmt(s.regel, n) === ja))) }
    case 'tTausch': return [String(10 * s.a + s.b), '0']
    case 'tKisten': return s.zahlen.map((n) => String(kisteVon(n)))
    case 'tZiffern': return String(besteZahl(s)).split('')
    case 'tTafel': return [...String(s.zahl).split(''), String(quersumme(s.zahl)), s.zahl % s.teiler ? 'nein' : 'ja']
    case 'tFinde': return findeZahlen(s).map(String)
    case 'tSchere': return ['2', s.zahl % 4 ? 'nein' : 'ja']
    case 'tPaare': return paareVon(s.n).flatMap(([a, b]) => [String(a), String(b)])
  }
}
export const spielBereitT = (s: TeilerSpiel, ein: string[]): boolean => {
  if (s.art === 'tWaehlen' && s.dann) return ein.slice(0, -1).includes('x') && !!ein[ein.length - 1]
  if (s.art === 'tBegruende') return !!ein[0] && !Number.isNaN(zahl(ein[1]))
  if (s.art === 'tBaum') return geteilt(ein, 0) && !ein.includes('?')
  if (s.art === 'tBauen' || s.art === 'tKreise' || s.art === 'tTeiler' || s.art === 'tRunde') return ein.some(Boolean)
  if (s.art === 'tTuer' || s.art === 'tTausch') return !Number.isNaN(zahl(ein[0])) && !!ein[1]
  if (s.art === 'tSchraenke' || s.art === 'tTippen' || s.art === 'tRechtecke' || s.art === 'tWaehlen') return ein.includes('x')
  if (s.art === 'tKisten' || s.art === 'tZiffern' || s.art === 'tSchere') return ein.length > 0 && ein.every(Boolean)
  if (s.art === 'tTafel') return ein.slice(0, -2).some(Boolean) && !Number.isNaN(zahl(ein[ein.length - 2])) && !!ein[ein.length - 1]
  if (s.art === 'tZahlen' || s.art === 'tFinde' || s.art === 'tZwilling' || s.art === 'tTreffen' || s.art === 'tRest' || s.art === 'tSumme' || s.art === 'tBeispiel') return ein.length > 0 && ein.every((x) => !Number.isNaN(zahl(x)))
  const l = paareAus(ein)
  return l.some(([a, b]) => a && b) && l.every(([a, b]) => !a === !b)
}
export function spielTextT(s: TeilerSpiel, ein: string[]): string {
  switch (s.art) {
    case 'tTippen': return s.zahlen.filter((_, i) => ein[i]).join(', ')
    case 'tZahlen': return ein.map((x, i) => `${x}${s.felder[i]?.einheit ? ` ${s.felder[i].einheit}` : ''}`).join(' und ')
    case 'tRechtecke': return ein.flatMap((x, i) => (x ? [`${i + 1} ⋅ ${s.n / (i + 1)}`] : [])).join(', ')
    case 'tWaehlen': return `${s.karten.filter((_, i) => ein[i]).map((k) => k.text).join(', ')}${s.dann ? `; ${ein[s.karten.length]}` : ''}`
    case 'tBegruende': return `${s.zahlen[Number(ein[0])]}, teilbar durch ${ein[1]}`
    case 'tZwilling': return ein.join(' und ')
    case 'tBaum': return `${ein[0]} = ${unten(ein).map((i) => ein[i]).join(' ⋅ ')}`
    case 'tBauen': return gebaut(s, ein).join(' ⋅ ')
    case 'tTreffen': return s.uhr === undefined ? `${ein[0]} ${s.sache === 'bus' ? 'Minuten' : 'Zähne'}` : `${ein[0]}:${ein[1].padStart(2, '0')} Uhr`
    case 'tKreise': return kreisPrim(s).flatMap((p, i) => Array.from({ length: Number(ein[i] || 0) }, () => p)).join(', ')
    case 'tTeiler': return ein.filter(Boolean).map(Number).sort((a, b) => a - b).join(', ')
    case 'tRunde': return WOCHENTAGE[Number(ein[0])] ?? ''
    case 'tRest': return ein[0]
    case 'tSchraenke': return `offen: ${ein.flatMap((x, i) => (x ? [i + 1] : [])).join(', ')}`
    case 'tTuer': return `${ein[0]} Kinder, ${ein[1]}`
    case 'tSumme': return paareAus(ein).map(([a, b]) => `${a} + ${b}`).join(', ')
    case 'tBeispiel': return `stimmt bei ${ein[0]}, stimmt nicht bei ${ein[1]}`
    case 'tTausch': return `${ein[0]}. ${GRUENDE[Number(ein[1])] ?? ''}`
    case 'tKisten': return KISTEN.map((k, i) => `${k}: ${s.zahlen.filter((_, j) => ein[j] === String(i)).join(', ') || 'keine'}`).join('; ')
    case 'tZiffern': return ein.join('')
    case 'tTafel': return `${ein[ein.length - 2]} Plättchen, ${ein[ein.length - 1] === 'ja' ? 'teilbar' : 'nicht teilbar'}`
    case 'tFinde': return ein.map((x) => tausender(Number(x))).join(' und ')
    case 'tSchere': return `${String(s.zahl).slice(-Number(ein[0] || 0))}, ${ein[1] === 'ja' ? 'teilbar' : 'nicht teilbar'}`
    case 'tPaare': return [...new Set(ein.filter(Boolean).map(Number))].sort((a, b) => a - b).join(', ')
  }
}

function pruefeTippen(s: Extract<TeilerSpiel, { art: 'tTippen' }>, ein: string[]): SpielPruefung {
  const passt = (z: number) => z % s.teiler === 0, falsch = s.zahlen.find((z, i) => ein[i] && !passt(z))
  const marken = s.zahlen.map((z, i) => (!ein[i] ? '' as const : passt(z) ? 'richtig' as const : 'fast' as const))
  if (falsch !== undefined) return { richtig: false, rueck: `${falsch} kommt in der ${s.teiler}er-Reihe nicht vor. Prüfe diese Zahl noch einmal.`, marken }
  if (s.zahlen.every((z, i) => passt(z) === !!ein[i])) return { richtig: true, rueck: '', marken }
  return { richtig: false, rueck: 'Alle gefangenen Zahlen stimmen. Es gibt aber noch mehr.', marken }
}
function pruefeZahlen(s: Extract<TeilerSpiel, { art: 'tZahlen' }>, ein: string[]): SpielPruefung {
  const roh = ein.map(zahl), dreh = s.frei && roh.length === 2 && (roh[0] === s.felder[1].wert || roh[1] === s.felder[0].wert) && roh[0] !== s.felder[0].wert && roh[1] !== s.felder[1].wert
  if (dreh) { const p = pruefeZahlen({ ...s, frei: false }, [ein[1], ein[0]]); return { ...p, marken: [...(p.marken ?? [])].reverse() } }
  const w = roh, marken = s.felder.map((f, i) => (w[i] === f.wert ? 'richtig' as const : 'fast' as const)), i = marken.indexOf('fast')
  if (i < 0) return { richtig: true, rueck: '', marken }
  if (s.felder.length === 2 && s.bogen) {
    if (w[0] === s.felder[1].wert && w[1] === s.felder[0].wert) return { richtig: false, rueck: 'Beide Zahlen stimmen. Die Teiler stehen aber der Grösse nach: Zuerst kommt die kleinere.', marken }
    if (marken.includes('richtig')) return { richtig: false, rueck: 'Eine Zahl stimmt. Prüfe die andere mit ihrem Bogen.', marken }
  }
  return { richtig: false, rueck: s.felder[i].fehler.find((f) => f.wert === w[i])?.text ?? s.felder[i].sonst ?? s.tipp, marken }
}
function pruefeRechtecke(s: Extract<TeilerSpiel, { art: 'tRechtecke' }>, ein: string[]): SpielPruefung {
  const l = spielLoesungT(s), marken = ein.map((x) => (x ? 'richtig' as const : '' as const))
  if (l.every((x, i) => x === ein[i])) return { richtig: true, rueck: '', marken }
  return { richtig: false, rueck: ein[0] ? 'Deine Rechtecke stimmen. Es gibt aber noch mehr. Probiere jede Anzahl Reihen aus.' : 'Auch eine einzige lange Reihe ist ein Rechteck.', marken }
}
function pruefePaare(s: Extract<TeilerSpiel, { art: 'tPaare' }>, ein: string[]): SpielPruefung {
  const l = paareAus(ein).map(([a, b]): [number, number] => [zahl(a), zahl(b)]), da = new Set<number>()
  let rueck = ''
  const marken = l.flatMap(([a, b], i) => {
    if (!ein[2 * i] && !ein[2 * i + 1]) return ['' as const, '' as const]
    const klein = Math.min(a, b), gut = a * b === s.n && !da.has(klein)
    if (a * b !== s.n) {
      const kein = [a, b].find((x) => !x || s.n % x !== 0)
      rueck ||= kein === undefined ? `${a} ⋅ ${b} gibt nicht ${s.n}. Welche Zahl gehört zu ${klein}?` : !kein || kein > s.n ? `${kein} ist kein Teiler von ${s.n}.` : `Teilst du ${s.n} durch ${kein}, bleibt ein Rest.`
    } else if (!gut) rueck ||= `Das Paar ${klein} und ${s.n / klein} hast du zweimal. Dreh die Zahlen nicht um, sondern suche ein neues Paar.`
    else da.add(klein)
    return gut ? ['richtig' as const, 'richtig' as const] : ['fast' as const, 'fast' as const]
  })
  if (!rueck && da.size === paareVon(s.n).length) return { richtig: true, rueck: '', marken }
  return { richtig: false, rueck: rueck || (da.has(1) ? 'Alle deine Teiler stimmen. Es gibt aber noch mehr.' : 'Welche Zahl teilt jede Zahl? Und welches ist ihr Partner?'), marken }
}
function pruefeWaehlen(s: Extract<TeilerSpiel, { art: 'tWaehlen' }>, ein: string[]): SpielPruefung {
  const marken: SpielMarke[] = s.karten.map((k, i) => (!ein[i] ? '' : k.gut ? 'richtig' : 'fast')), f = marken.indexOf('fast')
  if (f >= 0) return { richtig: false, rueck: s.karten[f].tipp, marken: s.dann ? [...marken, ''] : marken }
  const zu = s.karten.find((k, i) => k.gut && !ein[i])
  if (s.dann) marken.push(!ein[s.karten.length] ? '' : (ein[s.karten.length] === 'ja') === s.dann.ja ? 'richtig' : 'fast')
  if (zu) return { richtig: false, rueck: zu.fehlt ?? s.mehr, marken }
  return s.dann && marken[s.karten.length] !== 'richtig' ? { richtig: false, rueck: s.dann.tipp, marken } : { richtig: true, rueck: '', marken }
}
function pruefeBegruende(s: Extract<TeilerSpiel, { art: 'tBegruende' }>, ein: string[]): SpielPruefung {
  const n = s.zahlen[Number(ein[0] || -1)], t = zahl(ein[1]), soll = s.zahlen.find((x) => !istPrim(x))!
  if (n !== soll) return { richtig: false, rueck: `${n} ist eine Primzahl. Prüfe bei den anderen Zahlen ${soll % 3 ? 'die 7er-Reihe' : 'die Quersumme'}.`, marken: ['fast', ''] }
  if (t > 1 && t < n && n % t === 0) return { richtig: true, rueck: '', marken: ['richtig', 'richtig'] }
  const q = Math.floor(n / t)
  const rueck = t === 1 || t === n ? `Die Zahl stimmt. Gesucht ist aber ein Teiler ausser 1 und ${n}.` : !t || t > n ? `Die Zahl stimmt. Aber ${t} ist kein Teiler von ${n}.` : q === 1 ? `Die Zahl stimmt. Aber ${n} liegt zwischen ${t} und ${2 * t}. Suche einen anderen Teiler.` : `Die Zahl stimmt. Aber ${q} ⋅ ${t} = ${q * t} und ${q + 1} ⋅ ${t} = ${(q + 1) * t}. Suche einen anderen Teiler.`
  return { richtig: false, rueck, marken: ['richtig', 'fast'] }
}
function pruefeZwilling(s: Extract<TeilerSpiel, { art: 'tZwilling' }>, ein: string[]): SpielPruefung {
  const w = ein.map(zahl), drin = (n: number) => n > s.von && n < s.bis, marken = w.map((n) => (drin(n) && istPrim(n) ? 'richtig' as const : 'fast' as const))
  const raus = w.find((n) => !drin(n)), kein = w.filter((n) => !istPrim(n)), gut = w.find((n) => istPrim(n)), d = Math.abs(w[0] - w[1])
  if (raus !== undefined) return { richtig: false, rueck: Number.isNaN(raus) ? 'Tippe zwei Zahlen ein.' : `${raus} liegt nicht zwischen ${s.von} und ${s.bis}.`, marken }
  if (kein.length) return { richtig: false, rueck: gut === undefined ? `${kein[0]} ist keine Primzahl, denn ${kein[0]} ist durch ${primfaktoren(kein[0])[0]} teilbar.` : `${gut} ist eine Primzahl. ${kein[0]} ist aber durch ${primfaktoren(kein[0])[0]} teilbar.`, marken }
  if (d === 2) return { richtig: true, rueck: '', marken }
  return { richtig: false, rueck: d ? `Beide sind Primzahlen. Der Unterschied ist aber ${d}.` : 'Das ist zweimal die gleiche Zahl. Zwillinge haben den Unterschied 2.', marken: ['fast', 'fast'] }
}
function pruefeBaum(s: Extract<TeilerSpiel, { art: 'tBaum' }>, ein: string[]): SpielPruefung {
  const marken = ein.map((x, i) => (!x || (s.vor[i] && s.vor[i] !== '?') ? '' as const : 'richtig' as 'richtig' | 'fast' | '')), faul = (...l: number[]) => l.forEach((i) => { if (marken[i]) marken[i] = 'fast' })
  let rueck = ''
  ein.forEach((x, i) => {
    if (!x || !geteilt(ein, i)) return
    const [l, r] = [2 * i + 1, 2 * i + 2], a = zahl(ein[l]), b = zahl(ein[r]), n = Number(x)
    if (a * b === n && a !== 1 && b !== 1) return
    faul(l, r)
    rueck ||= a === 1 || b === 1 ? (istPrim(n) ? `${n} ist eine Primzahl. Hier hört der Baum auf.` : '1 ist keine Primzahl. Suche zwei andere Zahlen.') : Number.isNaN(a * b) ? 'Fülle alle Felder aus.' : `${a} ⋅ ${b} = ${a * b}. Du brauchst aber ${n}.`
  })
  const offen = unten(ein).filter((i) => !istPrim(Number(ein[i])))
  if (!rueck && !offen.length) return { richtig: true, rueck: '', marken }
  if (!rueck) { faul(...offen); rueck = `${ein[offen[0]]} ist noch keine Primzahl. Teile sie weiter auf.` }
  return { richtig: false, rueck, marken }
}
function pruefeBauen(s: Extract<TeilerSpiel, { art: 'tBauen' }>, ein: string[]): SpielPruefung {
  const l = gebaut(s, ein), p = produkt(l), fremd = l.find((x) => s.zahl % x), marken = s.karten.map((k, i) => (!ein[i] ? '' as const : k === fremd ? 'fast' as const : 'richtig' as const))
  if (l.length && p === s.zahl) return { richtig: true, rueck: '', marken }
  const rechnung = l.length > 1 ? `${l.join(' ⋅ ')} = ${p}.` : `Erst liegt die ${p}.`
  return { richtig: false, rueck: !l.length ? 'Lege zuerst einen Baustein.' : fremd ? `${rechnung} Ist ${s.zahl} durch ${fremd} teilbar?` : p > s.zahl ? `${rechnung} Das ist zu gross.` : s.zahl % p ? `${rechnung} Ist ${s.zahl} durch ${p} teilbar?` : `${rechnung} Es fehlt noch etwas bis ${s.zahl}.`, marken }
}
function pruefeTreffen(s: Extract<TeilerSpiel, { art: 'tTreffen' }>, ein: string[]): SpielPruefung {
  const w = ein.map(zahl), n = kgv(...s.takte), uhr = s.uhr !== undefined, t = uhr ? 60 * w[0] + w[1] - s.uhr! : w[0], soll = spielLoesungT(s).map(Number)
  const marken = w.map((x, i) => (x === soll[i] ? 'richtig' as const : 'fast' as const)), nein = (rueck: string): SpielPruefung => ({ richtig: false, rueck, marken })
  if (!marken.includes('fast')) return { richtig: true, rueck: '', marken }
  if (uhr && w[1] > 59) return nein(t === n ? 'Die Minuten stimmen. Aber eine Stunde hat nur 60 Minuten.' : 'Eine Stunde hat nur 60 Minuten.')
  if (uhr && t <= 0) return nein(t ? `Das ist vor ${uhrText(s.uhr!)} Uhr.` : 'Das ist die Startzeit. Gesucht ist das nächste Mal.')
  if (!t) return nein('Das ist der Anfang. Gesucht ist das nächste Mal.')
  const [a, b] = s.takte, da = s.takte.filter((k) => t % k === 0), alle = s.takte.length > 2 ? 'alle drei Busse' : 'beide Busse', wann = uhr ? `Um ${uhrText(t + s.uhr!)} Uhr` : `Nach ${t} Minuten`
  if (s.sache === 'rad') {
    if (da.length === 2) return nein(`Nach ${t} Zähnen passt es. Es geht aber schon früher.`)
    if (da.length) return nein(`Nach ${t} Zähnen steht nur der Punkt auf dem ${da[0] === a ? 'kleinen' : 'grossen'} Rad am Anfang.`)
    return nein(t === a + b ? `${t} ist die Summe. Suche eine Zahl aus der ${a}er- und der ${b}er-Reihe.` : `Nach ${t} Zähnen steht noch kein Punkt am Anfang.`)
  }
  if (da.length === s.takte.length) return nein(`${wann} fahren ${alle}. Es geht aber schon früher.`)
  if (s.takte.length > 2) return nein(da.length === 2 ? `${t} liegt in der ${da[0]}er- und in der ${da[1]}er-Reihe, aber nicht in der ${s.takte.find((k) => t % k)}er-Reihe.` : da.length ? `${wann} fährt nur der Bus, der alle ${da[0]} Minuten fährt.` : `${wann} fährt keiner der drei Busse.`)
  return nein(da.length ? `${wann} fährt nur Bus ${da[0] === a ? 'A' : 'B'}.` : `${wann} fährt keiner der beiden Busse. Zähle in ${a}er- und in ${b}er-Schritten.`)
}
function pruefeKreise(s: Extract<TeilerSpiel, { art: 'tKreise' }>, ein: string[]): SpielPruefung {
  const p = kreisPrim(s), da = p.map((_, i) => Number(ein[i] || 0)), soll = p.map((x) => wieOft(ggt(s.a, s.b), x)), marken = da.map((n, i) => (!n ? '' as const : n > soll[i] ? 'fast' as const : 'richtig' as const)), f = marken.indexOf('fast')
  if (f >= 0) { const n = wieOft(s.a, p[f]) < wieOft(s.b, p[f]) ? s.a : s.b, k = soll[f]; return { richtig: false, rueck: k ? `Die ${p[f]} steckt in ${n} nur ${MAL[k]}.` : `Die ${p[f]} kommt in ${n} nicht vor.`, marken } }
  const liegt = da.reduce((a, b) => a + b, 0), fehlt = soll.reduce((a, b) => a + b, 0) - liegt
  if (!fehlt) return { richtig: true, rueck: '', marken }
  return { richtig: false, rueck: `${!liegt ? 'Die Mitte ist noch leer.' : liegt === 1 ? `Die ${p[da.indexOf(1)]} stimmt.` : 'Diese Primfaktoren stimmen.'} Es gibt noch ${fehlt === 1 ? 'einen gemeinsamen Primfaktor' : 'mehr gemeinsame Primfaktoren'}.`, marken }
}
function pruefeTeiler(s: Extract<TeilerSpiel, { art: 'tTeiler' }>, ein: string[]): SpielPruefung {
  const l = primfaktoren(s.n), w = ein.map(zahl), da = w.filter((n) => !Number.isNaN(n)), fehlt = teilerVon(s.n).filter((t) => !da.includes(t))
  const marken = w.map((n, i) => (Number.isNaN(n) ? '' as const : n && s.n % n === 0 && w.indexOf(n) === i ? 'richtig' as const : 'fast' as const)), f = marken.indexOf('fast'), n = w[f], nein = (rueck: string): SpielPruefung => ({ richtig: false, rueck, marken })
  if (f >= 0) {
    if (!n) return nein('0 ist kein Teiler.')
    if (n > s.n) return nein(`${n} ist grösser als ${s.n}. Ein Teiler ist nie grösser als die Zahl selbst.`)
    if (s.n % n === 0) return nein(`${n} steht zweimal da.`)
    const p = stein(n, l)!, zerlegt = istPrim(n) ? '' : `${n} = ${primfaktoren(n).join(' ⋅ ')}. `
    return nein(l.includes(p) ? `${zerlegt}So viele ${p} hat ${s.n} nicht.` : `${zerlegt}Der Baustein ${p} kommt in ${s.n} nicht vor.`)
  }
  if (!fehlt.length) return { richtig: true, rueck: '', marken }
  if (da.every(istPrim)) return nein('Das sind Primfaktoren. Multipliziere auch mehrere miteinander.')
  if (fehlt.every((t) => t === 1 || t === s.n)) return nein(`Es ${fehlt.length === 1 ? 'fehlt noch ein Teiler. Denke an die Teiler, die' : 'fehlen noch zwei Teiler. Denke an die Teiler, die'} jede Zahl hat.`)
  return nein('Deine Zahlen stimmen. Es gibt aber noch mehr Teiler. Welche Bausteine kannst du noch miteinander multiplizieren?')
}
function pruefeRunde(s: Extract<TeilerSpiel, { art: 'tRunde' }>, ein: string[]): SpielPruefung {
  const soll = (s.start + s.n) % 7, da = Number(ein[0] || -1), heute = WOCHENTAGE[s.start]
  if (da === soll) return { richtig: true, rueck: '', marken: ['richtig'] }
  return { richtig: false, rueck: da === s.start ? `Nach 7 Tagen ist wieder ${heute}. Es sind aber ${s.n} Tage.` : (da + 1) % 7 === soll ? 'Zähle heute nicht mit. Morgen ist Tag 1.' : `Zähle noch einmal von ${heute} aus. Morgen ist Tag 1.`, marken: ['fast'] }
}
function pruefeRest(s: Extract<TeilerSpiel, { art: 'tRest' }>, ein: string[]): SpielPruefung {
  const n = zahl(ein[0]), soll = kgv(...s.teiler) + s.rest, nein = (rueck: string): SpielPruefung => ({ richtig: false, rueck, marken: ['fast'] }), l = s.teiler, zwei = l.length === 2
  if (n === soll) return { richtig: true, rueck: '', marken: ['richtig'] }
  if (n && l.every((t) => n % t === 0)) return nein(`${n} ist ${zwei ? `durch ${l[0]} und durch ${l[1]}` : `durch alle ${l.length === 3 ? 'drei' : 'vier'} Zahlen`} teilbar. Es bleibt also kein Rest.`)
  if (s.von !== undefined && (n <= s.von || n >= s.bis!)) return nein(`${n} liegt nicht zwischen ${s.von} und ${s.bis}.`)
  if (n <= s.rest) return nein(`Gesucht ist eine Zahl, die grösser als ${s.rest} ist.`)
  const t = l.find((x) => n % x !== s.rest)
  if (!t) return nein(`${n} passt. Es gibt aber eine kleinere Zahl.`)
  const gut = zwei ? l.find((x) => n % x === s.rest) : undefined, was = n % t ? `bei ${n} ÷ ${t} bleibt der Rest ${n % t}.` : `${n} ÷ ${t} geht auf.`
  return nein(gut ? `Durch ${gut} passt der Rest. Aber ${was}` : was[0].toUpperCase() + was.slice(1))
}
const und = (l: number[]) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} und ${l[l.length - 1]}` : String(l[0]))
function pruefeSchraenke(s: Extract<TeilerSpiel, { art: 'tSchraenke' }>, ein: string[]): SpielPruefung {
  const soll = spielLoesungT(s), marken = soll.map((x, i) => (!ein[i] ? '' as const : x ? 'richtig' as const : 'fast' as const)), f = marken.indexOf('fast'), fehlt = soll.filter((x, i) => x && !ein[i]).length
  if (f >= 0) { const l = kinderAn(f + 1, s.k); return { richtig: false, rueck: `An Schrank ${f + 1} drehen die Kinder ${und(l)}. Wie steht die Tür, wenn man ${MAL[l.length]} dreht?`, marken } }
  return fehlt ? { richtig: false, rueck: `Es ${fehlt === 1 ? 'ist noch ein Schrank' : 'sind noch mehr Schränke'} offen. Welche Kinder drehen an welcher Tür?`, marken } : { richtig: true, rueck: '', marken }
}
function pruefeTuer(s: Extract<TeilerSpiel, { art: 'tTuer' }>, ein: string[]): SpielPruefung {
  const [soll, wie] = spielLoesungT(s), n = zahl(ein[0]), d = Number(soll) - n, marken = [d === 0 ? 'richtig' as const : 'fast' as const, ein[1] === wie ? 'richtig' as const : 'fast' as const], nein = (rueck: string): SpielPruefung => ({ richtig: false, rueck, marken })
  if (!d) return marken[1] === 'richtig' ? { richtig: true, rueck: '', marken } : nein('Die Anzahl stimmt. Nach zweimal Drehen ist die Tür wieder zu. Wie ist es hier?')
  if (d === 1 || d === 2) return nein(`${d === 1 ? 'Ein Kind fehlt' : 'Zwei Kinder fehlen'} noch. Denke auch an Kind 1 und an Kind ${s.n}.`)
  if (d > 0) return nein(`Es drehen mehr Kinder. Suche alle Teiler von ${s.n}.`)
  let x = 2
  while (s.n % x === 0) x++
  return nein(`Das sind zu viele. Kind ${x} dreht zum Beispiel nicht an Schrank ${s.n}, denn ${s.n} ist nicht durch ${x} teilbar.`)
}
/** Warum n keine Primzahl ist */
const keinePrim = (n: number): string => { const p = primfaktoren(n)[0]; return n > 1 ? `${n} ist keine Primzahl, denn ${n} = ${p} ⋅ ${n / p}.` : `${n} ist keine Primzahl. Eine Primzahl hat genau zwei Teiler.` }
function pruefeSumme(s: Extract<TeilerSpiel, { art: 'tSumme' }>, ein: string[]): SpielPruefung {
  const da = new Set<number>()
  let rueck = ''
  const marken = paareAus(ein).flatMap(([x, y]) => {
    const [a, b] = [zahl(x), zahl(y)], kein = [a, b].find((n) => !istPrim(n)), klein = Math.min(a, b)
    if (kein !== undefined) rueck ||= Number.isNaN(kein) ? 'Fülle alle Felder aus.' : keinePrim(kein)
    else if (a + b !== s.n) rueck ||= `Beide sind Primzahlen. Aber ${a} + ${b} = ${a + b}, gesucht ist ${s.n}.`
    else if (da.has(klein)) rueck ||= 'Das ist zweimal das gleiche Paar. Suche ein neues.'
    else { da.add(klein); return ['richtig' as const, 'richtig' as const] }
    return [a, b].map((n) => (kein !== undefined && istPrim(n) ? 'richtig' as const : 'fast' as const))
  })
  return { richtig: !rueck && da.size === s.paare, rueck, marken }
}
function pruefeBeispiel(s: Extract<TeilerSpiel, { art: 'tBeispiel' }>, ein: string[]): SpielPruefung {
  const r = s.regel, w = ein.map(zahl), gut = w.map((n, i) => passtRegel(r, n) && regelStimmt(r, n) === !i), marken = gut.map((g) => (g ? 'richtig' as const : 'fast' as const)), i = gut.indexOf(false), n = w[i]
  if (i < 0) return { richtig: true, rueck: '', marken }
  if (Number.isNaN(n)) return { richtig: false, rueck: 'Fülle beide Felder aus.', marken }
  if (passtRegel(r, n)) return { richtig: false, rueck: `${regelRechnung(r, n)}. In welches Feld gehört die ${n}?`, marken }
  return { richtig: false, rueck: r.art === 'teilbar' ? `${n} ist nicht durch ${r.a} teilbar. Die Behauptung spricht nur von Zahlen der ${r.a}er-Reihe.` : r.art === 'endet' ? `${n} endet nicht auf ${r.e}. Die Behauptung spricht nur von solchen Zahlen.` : `${n} ist keine Primzahl. Die Behauptung spricht nur von Primzahlen.`, marken }
}
function pruefeTausch(s: Extract<TeilerSpiel, { art: 'tTausch' }>, ein: string[]): SpielPruefung {
  const soll = 10 * s.a + s.b, n = zahl(ein[0]), g = Number(ein[1] || -1), e = n % 10, m = 10 * e + s.a, d = 9 * (s.a - s.b), marken = [n === soll ? 'richtig' as const : 'fast' as const, g === 0 ? 'richtig' as const : 'fast' as const], nein = (rueck: string): SpielPruefung => ({ richtig: false, rueck, marken })
  if (n === 10 * s.b + s.a) return nein(`Die Zahl beginnt mit ${s.a}. Du hast die Ziffern schon getauscht.`)
  if (Math.floor(n / 10) !== s.a) return nein(`Die Zahl hat zwei Ziffern und beginnt mit ${s.a}.`)
  if (n !== soll) return nein(e > s.a ? `${n} wird beim Tauschen grösser, nicht kleiner.` : e === s.a ? `Bei ${n} ändert das Tauschen nichts.` : `${n} − ${m} = ${n - m}. Der Unterschied soll aber ${d} sein.`)
  if (g === 0) return { richtig: true, rueck: '', marken }
  return nein(`Die Zahl stimmt. ${g === 1 ? `Prüfe den Grund mit der Quersumme: Ist ${n} durch 9 teilbar?` : g === 2 ? 'Prüfe den Grund: Zähle die beiden Ziffern zusammen.' : `Prüfe den Grund mit ${n === 41 ? '52 und 25' : '41 und 14'}. Ist der Unterschied auch ein Vielfaches von 9?`}`)
}
function pruefeKisten(s: Extract<TeilerSpiel, { art: 'tKisten' }>, ein: string[]): SpielPruefung {
  const marken = s.zahlen.map((n, i) => (!ein[i] ? '' as const : ein[i] === String(kisteVon(n)) ? 'richtig' as const : 'fast' as const)), f = marken.indexOf('fast')
  if (f < 0) return marken.includes('') ? { richtig: false, rueck: 'Lege alle Zahlen in eine Kiste.', marken } : { richtig: true, rueck: '', marken }
  const n = s.zahlen[f], e = n % 10, soll = kisteVon(n), ist = Number(ein[f])
  /* Die falsche oder die fehlende Regel nachfragen */
  const fuenf = soll === 0 || (soll === 2 && ist === 0)
  return { richtig: false, rueck: `${n} endet auf ${e}. ${fuenf ? `Endet eine Zahl der 5er-Reihe auf ${e}?` : `Ist ${e} gerade?`}`, marken }
}
function pruefeZiffern(s: Extract<TeilerSpiel, { art: 'tZiffern' }>, ein: string[]): SpielPruefung {
  const soll = String(besteZahl(s)), n = Number(ein.join('')), marken = ein.map((x, i) => (!x ? '' as const : x === soll[i] ? 'richtig' as const : 'fast' as const))
  if (ein.join('') === soll) return { richtig: true, rueck: '', marken }
  const rueck = ein[0] === '0' ? 'Eine dreistellige Zahl beginnt nicht mit 0.' : n % s.teiler ? `${n} ist nicht durch ${s.teiler} teilbar.` : `${n} ist durch ${s.teiler} teilbar. Es gibt aber eine ${s.gross ? 'grössere' : 'kleinere'} Zahl.`
  return { richtig: false, rueck, marken: marken.map((m) => (m ? 'fast' as const : m)) }
}
function pruefeSchere(s: Extract<TeilerSpiel, { art: 'tSchere' }>, ein: string[]): SpielPruefung {
  const [stueck, antwort] = spielLoesungT(s), marken = [ein[0] === stueck ? 'richtig' as const : 'fast' as const, ein[1] === antwort ? 'richtig' as const : 'fast' as const]
  if (!marken.includes('fast')) return { richtig: true, rueck: '', marken }
  const rueck = ein[0] === '1' ? 'Eine Ziffer genügt nicht, denn 10 ist nicht durch 4 teilbar.' : ein[0] !== stueck ? 'Das geht auch, aber ein kleineres Stück genügt.' : `Kommt ${s.zahl % 100} in der 4er-Reihe vor?`
  return { richtig: false, rueck, marken }
}
function pruefeTafel(s: Extract<TeilerSpiel, { art: 'tTafel' }>, ein: string[]): SpielPruefung {
  const l = spielLoesungT(s), n = l.length - 2, stimmt = l.map((x, i) => (i < n ? Number(ein[i] || 0) === Number(x) : i === n ? zahl(ein[i]) === Number(x) : ein[i] === x))
  const marken = stimmt.map((g) => (g ? 'richtig' as const : 'fast' as const)), i = stimmt.indexOf(false)
  if (i < 0) return { richtig: true, rueck: '', marken }
  const da = Number(ein[i] || 0), spalte = SPALTEN[SPALTEN.length - n + i]
  const rueck = i < n ? `Bei den ${spalte}n ${da === 1 ? 'liegt 1' : `liegen ${da || 'keine'}`} Plättchen. Schau die ${['erste', 'zweite', 'dritte', 'vierte'][i]} Ziffer von ${s.zahl} an.` : i === n ? 'Zähle alle Plättchen in der Tafel zusammen.' : `Prüfe die Anzahl Plättchen: Ist sie durch ${s.teiler} teilbar?`
  return { richtig: false, rueck, marken }
}
function pruefeFinde(s: Extract<TeilerSpiel, { art: 'tFinde' }>, ein: string[]): SpielPruefung {
  const gut = findeZahlen(s), w = ein.map(zahl), [a, b] = s.teiler, muster = s.muster.replace(/^(.)(...)$/, "$1'$2")
  const marken = w.map((n, i) => (gut.includes(n) && w.indexOf(n) === i ? 'richtig' as const : 'fast' as const)), i = marken.indexOf('fast')
  if (i < 0) return { richtig: true, rueck: '', marken }
  const n = w[i], t = tausender(n)
  const rueck = gut.includes(n) ? 'Das ist zweimal die gleiche Zahl. Es gibt noch eine andere.' : !zuMuster(s.muster).includes(n) ? `Deine Zahl muss so aussehen: ${muster}.`
    : n % a && n % b ? `${t} ist weder durch ${a} noch durch ${b} teilbar.` : n % a ? `${t} ist durch ${b} teilbar, aber nicht durch ${a}.` : `${t} ist durch ${a} teilbar, aber nicht durch ${b}.`
  return { richtig: false, rueck, marken }
}
export function pruefeSpielT(s: TeilerSpiel, ein: string[]): SpielPruefung {
  switch (s.art) {
    case 'tTippen': return pruefeTippen(s, ein)
    case 'tZahlen': return pruefeZahlen(s, ein)
    case 'tRechtecke': return pruefeRechtecke(s, ein)
    case 'tPaare': return pruefePaare(s, ein)
    case 'tWaehlen': return pruefeWaehlen(s, ein)
    case 'tBegruende': return pruefeBegruende(s, ein)
    case 'tZwilling': return pruefeZwilling(s, ein)
    case 'tBaum': return pruefeBaum(s, ein)
    case 'tBauen': return pruefeBauen(s, ein)
    case 'tTreffen': return pruefeTreffen(s, ein)
    case 'tKreise': return pruefeKreise(s, ein)
    case 'tTeiler': return pruefeTeiler(s, ein)
    case 'tRunde': return pruefeRunde(s, ein)
    case 'tRest': return pruefeRest(s, ein)
    case 'tSchraenke': return pruefeSchraenke(s, ein)
    case 'tTuer': return pruefeTuer(s, ein)
    case 'tSumme': return pruefeSumme(s, ein)
    case 'tBeispiel': return pruefeBeispiel(s, ein)
    case 'tTausch': return pruefeTausch(s, ein)
    case 'tKisten': return pruefeKisten(s, ein)
    case 'tZiffern': return pruefeZiffern(s, ein)
    case 'tSchere': return pruefeSchere(s, ein)
    case 'tTafel': return pruefeTafel(s, ein)
    case 'tFinde': return pruefeFinde(s, ein)
  }
}

/* ---------- Plätze der Plättchen: immer mit einem kleinen Abstand nach 5 ---------- */
const luecke = (i: number) => i + Math.floor(i / 5) * 0.35
export interface TPlatz { x: number; y: number; rest: boolean }
/** n Plättchen in gleich langen Reihen. Was übrig bleibt, liegt unten in einer eigenen Reihe. reihen 0: ein Haufen in Zehnerreihen */
export function plaettchenPlaetze(n: number, reihen: number): TPlatz[] {
  const spalten = reihen ? Math.floor(n / reihen) : 10, voll = reihen ? reihen * spalten : n
  return Array.from({ length: n }, (_, i) => (i < voll ? { x: luecke(i % spalten), y: luecke(Math.floor(i / spalten)), rest: false } : { x: luecke(i - voll), y: luecke(reihen - 1) + 1.6, rest: true }))
}
