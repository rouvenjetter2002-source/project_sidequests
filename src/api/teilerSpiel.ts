/*
  Spielregeln zu «Teilbarkeit und Primzahlen»: Start, Lösung, Text und Prüfung der Handlungen
  (Vielfache antippen, Zahlen eintippen, Rechtecke sammeln, Teilerpaare für den Regenbogen finden).
  Die Eingaben sind immer eine Liste von Texten («ein»). Gezeichnet wird in TeilerSpiel.vue, die Aufgaben stehen in teilerStufe1.ts.
*/
import type { SpielPruefung } from './grundStufe1'

export interface TFehler { wert: number; text: string }
export interface TFeld { name: string; wert: number; einheit: string; fehler: TFehler[] }
export type TeilerSpiel =
  /** Alle Vielfachen von «teiler» antippen. Eingaben: pro Zahl «x» oder nichts */
  | { art: 'tTippen'; zahlen: number[]; teiler: number }
  /** Zahlen eintippen. «licht»: Zeitleiste mit den ersten drei Blinkern. «haufen»: Plättchen, daneben leere Reihen. «bogen»: Teiler-Regenbogen, null ist eine Lücke */
  | { art: 'tZahlen'; felder: TFeld[]; tipp: string; licht?: number; haufen?: { n: number; reihen: number }; bogen?: (number | null)[] }
  /** Alle Rechtecke aus n Plättchen sammeln. Eingaben: «x» an der Stelle der kürzeren Seite (1, 2, 3 und so weiter) */
  | { art: 'tRechtecke'; n: number }
  /** Alle Teiler als Paare finden. Eingaben: immer zwei Zahlen gehören zusammen, leere Paare zählen nicht */
  | { art: 'tPaare'; n: number }

/** Alle Teiler, der Grösse nach */
export const teilerVon = (n: number): number[] => Array.from({ length: n }, (_, i) => i + 1).filter((t) => n % t === 0)
/** Teilerpaare, die kleinere Zahl zuerst: 18 → [1, 18], [2, 9], [3, 6] */
export const paareVon = (n: number): [number, number][] => teilerVon(n).filter((t) => t * t <= n).map((t) => [t, n / t])
/** Nur Ziffern, höchstens vier */
export const nurZiffern = (t: string): string => t.replace(/\D/g, '').slice(0, 4)
const zahl = (t = ''): number => (/^\d+$/.test(t.trim()) ? Number(t) : NaN)
/** So viele Paare haben in der Aufgabe Platz */
export const PAARE_MAX = 6
export const paareAus = (ein: string[]): [string, string][] => Array.from({ length: ein.length / 2 }, (_, i) => [ein[2 * i], ein[2 * i + 1]])

export function spielStartT(s: TeilerSpiel): string[] {
  switch (s.art) {
    case 'tTippen': return s.zahlen.map(() => '')
    case 'tZahlen': return s.felder.map(() => '')
    case 'tRechtecke': return Array.from({ length: Math.floor(Math.sqrt(s.n)) }, () => '')
    case 'tPaare': return ['', '']
  }
}
export function spielLoesungT(s: TeilerSpiel): string[] {
  switch (s.art) {
    case 'tTippen': return s.zahlen.map((z) => (z % s.teiler === 0 ? 'x' : ''))
    case 'tZahlen': return s.felder.map((f) => String(f.wert))
    case 'tRechtecke': return spielStartT(s).map((_, i) => (s.n % (i + 1) === 0 ? 'x' : ''))
    case 'tPaare': return paareVon(s.n).flatMap(([a, b]) => [String(a), String(b)])
  }
}
export const spielBereitT = (s: TeilerSpiel, ein: string[]): boolean => {
  if (s.art === 'tTippen' || s.art === 'tRechtecke') return ein.includes('x')
  if (s.art === 'tZahlen') return ein.length > 0 && ein.every((x) => !Number.isNaN(zahl(x)))
  const l = paareAus(ein)
  return l.some(([a, b]) => a && b) && l.every(([a, b]) => !a === !b)
}
export function spielTextT(s: TeilerSpiel, ein: string[]): string {
  switch (s.art) {
    case 'tTippen': return s.zahlen.filter((_, i) => ein[i]).join(', ')
    case 'tZahlen': return ein.map((x, i) => `${x}${s.felder[i]?.einheit ? ` ${s.felder[i].einheit}` : ''}`).join(' und ')
    case 'tRechtecke': return ein.flatMap((x, i) => (x ? [`${i + 1} ⋅ ${s.n / (i + 1)}`] : [])).join(', ')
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
  if (s.felder.length === 2) {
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
export function pruefeSpielT(s: TeilerSpiel, ein: string[]): SpielPruefung {
  switch (s.art) {
    case 'tTippen': return pruefeTippen(s, ein)
    case 'tZahlen': return pruefeZahlen(s, ein)
    case 'tRechtecke': return pruefeRechtecke(s, ein)
    case 'tPaare': return pruefePaare(s, ein)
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
