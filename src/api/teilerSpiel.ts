/*
  Spielregeln zu «Teilbarkeit und Primzahlen»: Start, Lösung, Text und Prüfung der Handlungen
  (Vielfache antippen, Zahlen eintippen, Rechtecke sammeln, Teilerpaare für den Regenbogen finden).
  Die Eingaben sind immer eine Liste von Texten («ein»). Gezeichnet wird in TeilerSpiel.vue, die Aufgaben stehen in teilerStufe1.ts.
*/
import type { SpielPruefung } from './grundStufe1'
import { tausender } from './zahlAnzeige'

export interface TFehler { wert: number; text: string }
export interface TFeld { name: string; wert: number; einheit: string; fehler: TFehler[] }
/** Plättchen pro Spalte, zuletzt die Einer. Bei −1 steht ein Fragezeichen */
export interface TTafel { stellen: number[]; wandern?: { von: number; zu: number; k: number } }
export type TeilerSpiel =
  /** Alle Vielfachen von «teiler» antippen. Eingaben: pro Zahl «x» oder nichts */
  | { art: 'tTippen'; zahlen: number[]; teiler: number }
  /** Zahlen eintippen. «licht»: Zeitleiste mit den ersten drei Blinkern. «haufen»: Plättchen, daneben leere Reihen. «bogen»: Teiler-Regenbogen, null ist eine Lücke */
  | { art: 'tZahlen'; felder: TFeld[]; tipp: string; licht?: number; haufen?: { n: number; reihen: number }; bogen?: (number | null)[]; /** Stellentafel mit dieser Zahl. «wandern»: Nach dem Lösen ziehen k Plättchen in eine andere Spalte */ tafel?: TTafel }
  /** Alle Rechtecke aus n Plättchen sammeln. Eingaben: «x» an der Stelle der kürzeren Seite (1, 2, 3 und so weiter) */
  | { art: 'tRechtecke'; n: number }
  /** Alle Teiler als Paare finden. Eingaben: immer zwei Zahlen gehören zusammen, leere Paare zählen nicht */
  | { art: 'tPaare'; n: number }
  /** Alle passenden Karten antippen, jede falsche hat ihren eigenen Tipp. «fleck»: Die Zahl mit einem Fleck statt der letzten Ziffer. Eingaben: pro Karte «x» oder nichts */
  | { art: 'tWaehlen'; karten: { text: string; gut: boolean; tipp: string }[]; mehr: string; fleck?: string }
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

/** Alle Teiler, der Grösse nach */
export const teilerVon = (n: number): number[] => Array.from({ length: n }, (_, i) => i + 1).filter((t) => n % t === 0)
/** Teilerpaare, die kleinere Zahl zuerst: 18 → [1, 18], [2, 9], [3, 6] */
export const paareVon = (n: number): [number, number][] => teilerVon(n).filter((t) => t * t <= n).map((t) => [t, n / t])
/** Nur Ziffern, höchstens vier */
export const nurZiffern = (t: string): string => t.replace(/\D/g, '').slice(0, 4)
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
    case 'tWaehlen': return s.karten.map(() => '')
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
    case 'tWaehlen': return s.karten.map((k) => (k.gut ? 'x' : ''))
    case 'tKisten': return s.zahlen.map((n) => String(kisteVon(n)))
    case 'tZiffern': return String(besteZahl(s)).split('')
    case 'tTafel': return [...String(s.zahl).split(''), String(quersumme(s.zahl)), s.zahl % s.teiler ? 'nein' : 'ja']
    case 'tFinde': return findeZahlen(s).map(String)
    case 'tSchere': return ['2', s.zahl % 4 ? 'nein' : 'ja']
    case 'tPaare': return paareVon(s.n).flatMap(([a, b]) => [String(a), String(b)])
  }
}
export const spielBereitT = (s: TeilerSpiel, ein: string[]): boolean => {
  if (s.art === 'tTippen' || s.art === 'tRechtecke' || s.art === 'tWaehlen') return ein.includes('x')
  if (s.art === 'tKisten' || s.art === 'tZiffern' || s.art === 'tSchere') return ein.length > 0 && ein.every(Boolean)
  if (s.art === 'tTafel') return ein.slice(0, -2).some(Boolean) && !Number.isNaN(zahl(ein[ein.length - 2])) && !!ein[ein.length - 1]
  if (s.art === 'tZahlen' || s.art === 'tFinde') return ein.length > 0 && ein.every((x) => !Number.isNaN(zahl(x)))
  const l = paareAus(ein)
  return l.some(([a, b]) => a && b) && l.every(([a, b]) => !a === !b)
}
export function spielTextT(s: TeilerSpiel, ein: string[]): string {
  switch (s.art) {
    case 'tTippen': return s.zahlen.filter((_, i) => ein[i]).join(', ')
    case 'tZahlen': return ein.map((x, i) => `${x}${s.felder[i]?.einheit ? ` ${s.felder[i].einheit}` : ''}`).join(' und ')
    case 'tRechtecke': return ein.flatMap((x, i) => (x ? [`${i + 1} ⋅ ${s.n / (i + 1)}`] : [])).join(', ')
    case 'tWaehlen': return s.karten.filter((_, i) => ein[i]).map((k) => k.text).join(', ')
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
  const w = ein.map(zahl), marken = s.felder.map((f, i) => (w[i] === f.wert ? 'richtig' as const : 'fast' as const)), i = marken.indexOf('fast')
  if (i < 0) return { richtig: true, rueck: '', marken }
  if (s.felder.length === 2 && s.bogen) {
    if (w[0] === s.felder[1].wert && w[1] === s.felder[0].wert) return { richtig: false, rueck: 'Beide Zahlen stimmen. Die Teiler stehen aber der Grösse nach: Zuerst kommt die kleinere.', marken }
    if (marken.includes('richtig')) return { richtig: false, rueck: 'Eine Zahl stimmt. Prüfe die andere mit ihrem Bogen.', marken }
  }
  return { richtig: false, rueck: s.felder[i].fehler.find((f) => f.wert === w[i])?.text ?? s.tipp, marken }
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
  const marken = s.karten.map((k, i) => (!ein[i] ? '' as const : k.gut ? 'richtig' as const : 'fast' as const)), f = marken.indexOf('fast')
  if (f >= 0) return { richtig: false, rueck: s.karten[f].tipp, marken }
  return s.karten.every((k, i) => k.gut === !!ein[i]) ? { richtig: true, rueck: '', marken } : { richtig: false, rueck: s.mehr, marken }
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
