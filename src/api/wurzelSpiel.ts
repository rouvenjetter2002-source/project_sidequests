/*
  Spielregeln zu «Potenzen und Wurzeln»: Start, Lösung, Text und Prüfung der Handlungen
  (Quadrat aufziehen, Karten verbinden und ordnen, Winkel anlegen, Reihe umlegen).
  Die Eingaben sind immer eine Liste von Texten («ein»). Gezeichnet wird in WurzelSpiel.vue, die Aufgaben stehen in wurzelStufe1.ts.
  Antippen von Zahlen und Zahlen ohne Bild kommen aus «Teilbarkeit» (tWaehlen, tZahlen).
*/
import type { SpielMarke, SpielPruefung } from './grundStufe1'
import { pruefeSpielT, type TFehler, type TFeld } from './teilerSpiel'

/** Karte mit einem Text und ihrem Wert. «n»: Es ist die kurze Form n² */
export interface PKarte { text: string; wert: number; n?: number }
/** «winkel»: Quadrat mit n pro Reihe, danach wächst es um einen Winkel (oder verliert ihn bei «weg»).
    «umlegen»: Quadrat mit n pro Reihe, die rechte Spalte wird zur Reihe (bei «quer» die unterste Reihe zur Spalte) */
export type PFigur = { art: 'winkel'; n: number; weg?: boolean } | { art: 'umlegen'; n: number; quer?: boolean }
export type WurzelSpiel =
  /** Ein Quadrat aus Plättchen aufziehen. «plaettchen»: Gegeben ist die Anzahl, gesucht die Länge einer Reihe. Sonst umgekehrt. Eingaben: Plättchen pro Reihe, Anzahl Reihen, Zahl */
  | { art: 'pQuadrat'; seite: number; plaettchen?: boolean; fehler: TFehler[] }
  /** Kurze Form und Zahl verbinden, vier Paare. Eingaben: pro Karte die Nummer des Paars */
  | { art: 'pPaare'; karten: PKarte[] }
  /** Karten der Grösse nach legen. Eingaben: die Texte der Karten in der gelegten Reihenfolge */
  | { art: 'pOrdnen'; karten: PKarte[] }
  /** Eine Zahl eintippen, darüber ein Bild aus Plättchen */
  | { art: 'pZahl'; feld: TFeld; tipp: string; figur: PFigur }

/** Grösstes Quadrat, das man aufziehen kann */
export const FELD_MAX = 10
const zahl = (t: string | undefined): number => (/^\d+$/.test(t ?? '') ? Number(t) : NaN)
const alsZahlen = (s: Extract<WurzelSpiel, { art: 'pZahl' }>) => ({ art: 'tZahlen' as const, felder: [s.feld], tipp: s.tipp })
const gesucht = (s: Extract<WurzelSpiel, { art: 'pQuadrat' }>) => (s.plaettchen ? s.seite : s.seite ** 2)

export function spielStartP(s: WurzelSpiel): string[] {
  switch (s.art) {
    case 'pQuadrat': return ['', '', '']
    case 'pPaare': case 'pOrdnen': return s.karten.map(() => '')
    case 'pZahl': return ['']
  }
}
export function spielLoesungP(s: WurzelSpiel): string[] {
  switch (s.art) {
    case 'pQuadrat': return [String(s.seite), String(s.seite), String(gesucht(s))]
    case 'pPaare': { const l = [...new Set(s.karten.map((k) => k.wert))]; return s.karten.map((k) => String(l.indexOf(k.wert) + 1)) }
    case 'pOrdnen': return [...s.karten].sort((a, b) => a.wert - b.wert).map((k) => k.text)
    case 'pZahl': return [String(s.feld.wert)]
  }
}
export const spielBereitP = (s: WurzelSpiel, ein: string[]): boolean =>
  s.art === 'pPaare' || s.art === 'pOrdnen' ? ein.length === s.karten.length && ein.every(Boolean) : ein.length > 0 && ein.every((x) => !Number.isNaN(zahl(x)))
export function spielTextP(s: WurzelSpiel, ein: string[]): string {
  switch (s.art) {
    case 'pQuadrat': return ein[2] ?? ''
    case 'pPaare': return [...new Set(ein.filter(Boolean))].map((nr) => s.karten.filter((_, i) => ein[i] === nr).map((k) => k.text).join(' = ')).join(', ')
    case 'pOrdnen': return ein.join(', ')
    case 'pZahl': return `${ein[0]}${s.feld.einheit ? ` ${s.feld.einheit}` : ''}`
  }
}

function pruefeQuadrat(s: Extract<WurzelSpiel, { art: 'pQuadrat' }>, ein: string[]): SpielPruefung {
  const [b, h, w] = ein.map(zahl), n = s.seite, soll = gesucht(s), gut = w === soll
  const marken = (x: boolean, y: boolean): SpielMarke[] => [x ? 'richtig' : 'fast', y ? 'richtig' : 'fast', gut ? 'richtig' : 'fast']
  const nein = (rueck: string, x = true, y = true): SpielPruefung => ({ richtig: false, rueck, marken: marken(x, y) })
  if (b !== h) return nein(`Hier sind es ${h} ${h === 1 ? 'Reihe' : 'Reihen'} mit je ${b} Plättchen. Ein Quadrat ist gleich hoch wie breit.`, false, false)
  if (b !== n) return nein(s.plaettchen ? `Dein Quadrat hat ${b * b} Plättchen. Du brauchst aber ${n * n}.` : `In deinem Quadrat liegen ${b} Plättchen in jeder Reihe. Es sollen ${n} sein.`, false, false)
  if (gut) return { richtig: true, rueck: '', marken: marken(true, true) }
  return nein(s.fehler.find((f) => f.wert === w)?.text ?? (s.plaettchen ? 'Dein Quadrat stimmt. Zähle die Plättchen in einer Reihe.' : 'Dein Quadrat stimmt. Rechne Reihen mal Plättchen pro Reihe.'))
}
/** Warum passen n² und diese Zahl nicht zusammen? */
export function paarTipp(n: number, v: number): string {
  if (n > 10 && v < 100) return `${n}² ist grösser als 10², also grösser als 100.`
  if (n < 10 && v > 100) return `${n}² ist kleiner als 10², also kleiner als 100.`
  if (n % 10 === 0 && v % 10) return `${n}² und ${v} passen nicht zusammen. ${n} ⋅ ${n} endet auf Nullen.`
  if ((n * n) % 10 !== v % 10) return `${n}² und ${v} passen nicht zusammen. Schau auf die letzte Ziffer. Auf welche Ziffer endet ${n % 10} ⋅ ${n % 10}?`
  return `${n}² und ${v} passen nicht zusammen. Rechne ${n} ⋅ ${n} noch einmal.`
}
function pruefePaare(s: Extract<WurzelSpiel, { art: 'pPaare' }>, ein: string[]): SpielPruefung {
  const nr = [...new Set(ein.filter(Boolean))], paare = nr.map((x) => s.karten.filter((_, i) => ein[i] === x))
  const stimmt = (p: PKarte[]) => p.length === 2 && p[0].wert === p[1].wert
  const marken: SpielMarke[] = ein.map((x) => (!x ? '' : stimmt(paare[nr.indexOf(x)]) ? 'richtig' : 'fast')), f = paare.find((p) => !stimmt(p))
  if (!f) return ein.every(Boolean) ? { richtig: true, rueck: '', marken } : { richtig: false, rueck: 'Verbinde alle Karten.', marken }
  const kurz = f.filter((k) => k.n !== undefined), lang = f.filter((k) => k.n === undefined)
  return { richtig: false, rueck: kurz.length === 1 && lang.length === 1 ? paarTipp(kurz[0].n!, lang[0].wert) : 'Verbinde immer eine kurze Form wie 5² mit einer Zahl.', marken }
}
/** Zwei Karten liegen verkehrt: Was soll das Kind vergleichen? */
export function ordnenTipp(a: PKarte, b: PKarte): string {
  if (a.n !== undefined && b.n !== undefined) return `${b.n} ist kleiner als ${a.n}. Also ist auch ${b.n}² kleiner als ${a.n}².`
  if (a.n === undefined && b.n === undefined) return `${b.text} ist kleiner als ${a.text}.`
  const [kurz, lang] = a.n !== undefined ? [a, b] : [b, a]
  return `Rechne ${kurz.text} aus und vergleiche mit ${lang.text}.`
}
function pruefeOrdnen(s: Extract<WurzelSpiel, { art: 'pOrdnen' }>, ein: string[]): SpielPruefung {
  const l = spielLoesungP(s), marken = l.map((x, i): SpielMarke => (!ein[i] ? '' : x === ein[i] ? 'richtig' : 'fast'))
  if (l.every((x, i) => x === ein[i])) return { richtig: true, rueck: '', marken }
  const k = ein.map((x) => s.karten.find((q) => q.text === x)), i = k.findIndex((x, j) => x && k[j + 1] && x.wert > k[j + 1]!.wert)
  return { richtig: false, rueck: i < 0 ? 'Rechne zuerst alle Quadratzahlen aus.' : ordnenTipp(k[i]!, k[i + 1]!), marken }
}
export function pruefeSpielP(s: WurzelSpiel, ein: string[]): SpielPruefung {
  switch (s.art) {
    case 'pQuadrat': return pruefeQuadrat(s, ein)
    case 'pPaare': return pruefePaare(s, ein)
    case 'pOrdnen': return pruefeOrdnen(s, ein)
    case 'pZahl': return pruefeSpielT(alsZahlen(s), ein)
  }
}

/* ---------- Plätze der Plättchen: immer mit einem kleinen Abstand nach 5 ---------- */
export const platzVon = (i: number): number => i + Math.floor(i / 5) * 0.35
