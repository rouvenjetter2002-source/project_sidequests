/*
  Spielregeln zu «Potenzen und Wurzeln»: Start, Lösung, Text und Prüfung der Handlungen
  (Quadrat aufziehen, Karten verbinden und ordnen, Winkel anlegen, Reihe umlegen, Potenz schreiben, Waage, Rakete, grosse Zahlen).
  Die Eingaben sind immer eine Liste von Texten («ein»). Gezeichnet wird in WurzelSpiel.vue, die Aufgaben stehen in wurzelStufe1.ts.
  Antippen von Zahlen und Zahlen ohne Bild kommen aus «Teilbarkeit» (tWaehlen, tZahlen).
*/
import type { SpielMarke, SpielPruefung } from './grundStufe1'
import { pruefeSpielT, type TFehler, type TFeld } from './teilerSpiel'
import { tausender } from './zahlAnzeige'

/** Kleine Hochzahl aus gewöhnlichen Ziffern */
export const hoch = (n: number): string => [...String(n)].map((z) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(z)]).join('')
/** Karte mit einem Text und ihrem Wert. «n»: Es ist die kurze Form n². «potenz»: Es ist eine Potenz mit beliebiger Hochzahl */
export interface PKarte { text: string; wert: number; n?: number; potenz?: boolean; /** Hochzahl der Zehnerpotenz bei Karten wie 2.5 ⋅ 10⁴ */ zehn?: number }
/** Reihe von Feldern, auf denen immer mehr liegt: Reiskörner, Lagen Papier, Personen */
export interface PBrett { form: 'korn' | 'lage' | 'person'; werte: number[]; namen: string[]; /** So viele Felder sind schon zu sehen */ da: number }
/** «winkel»: Quadrat mit n pro Reihe, danach wächst es um einen Winkel (oder verliert ihn bei «weg»).
    «umlegen»: Quadrat mit n pro Reihe, die rechte Spalte wird zur Reihe (bei «quer» die unterste Reihe zur Spalte) */
export type PFigur = { art: 'winkel'; n: number; weg?: boolean } | { art: 'umlegen'; n: number; quer?: boolean }
  /** n Behälter mit je n Dingen, sie gehen beim Antippen auf */
  | { art: 'kisten'; n: number; ding: string }
  | ({ art: 'brett' } & PBrett)
/** «zoom»: Bilder, jedes 10-mal so breit wie das davor, das Kind zoomt selbst. «tafel»: Die Zahl erscheint beim Tippen in der Stellentafel */
export type PGrossFigur = 'zoom' | 'tafel'
export type WurzelSpiel =
  /** Ein Quadrat aus Plättchen aufziehen. «plaettchen»: Gegeben ist die Anzahl, gesucht die Länge einer Reihe. Sonst umgekehrt. Eingaben: Plättchen pro Reihe, Anzahl Reihen, Zahl */
  | { art: 'pQuadrat'; seite: number; plaettchen?: boolean; fehler: TFehler[] }
  /** Kurze Form und Zahl verbinden, vier Paare. Eingaben: pro Karte die Nummer des Paars */
  | { art: 'pPaare'; karten: PKarte[] }
  /** Karten der Grösse nach legen. Eingaben: die Texte der Karten in der gelegten Reihenfolge */
  | { art: 'pOrdnen'; karten: PKarte[] }
  /** Potenz schreiben: Grundzahl unten, Hochzahl oben. «kette»: Genau diese Kette ist gemeint. Mit «zahl» zuerst die Anzahl. Eingaben: (Zahl), Grundzahl, Hochzahl */
  | { art: 'pPotenz'; basis: number; hoch: number; kette?: boolean; /** Gesucht ist die Zehnerpotenz: Unten muss die 10 stehen */ zehner?: boolean; zahl?: TFeld; tipp: string }
  /** Welche Karte ist mehr wert? Mit einer Waage, bei «offen» klappen beide Karten danach in der Stellentafel auf. Eingabe: «a», «b» oder «gleich» */
  | { art: 'pWaage'; a: PKarte; b: PKarte; tippA: string; tippB: string; tippGleich: string; offen?: boolean }
  /** Eine Zahl eintippen, darüber ein Bild */
  | { art: 'pZahl'; feld: TFeld; tipp: string; figur: PFigur }
  /** Rakete, die bei 1 startet: Jede Stufe hängt eine Null an. Eingabe: Anzahl gezündeter Stufen */
  | { art: 'pRakete'; ziel: number }
  /** Eine sehr grosse Zahl oder eine Dezimalzahl eintippen (Punkt oder Komma) */
  | { art: 'pGross'; feld: TFeld; tipp: string; figur?: PGrossFigur }

/** Grösstes Quadrat, das man aufziehen kann */
export const FELD_MAX = 10
const zahl = (t: string | undefined): number => (/^\d+$/.test(t ?? '') ? Number(t) : NaN)
/** So viele Stufen hat die Rakete höchstens */
export const STUFEN_MAX = 10
/** Eingabe einer grossen Zahl oder einer Dezimalzahl. Punkt und Komma zählen beide */
export const liesGross = (t = ''): number => { const x = t.replace(',', '.'); return /^(\d+\.?\d*|\.\d+)$/.test(x) ? Number(Number(x).toPrecision(14)) : NaN }
/** Was man eintippen darf: höchstens 14 Ziffern und ein Dezimalzeichen */
export function nurGross(t: string): string {
  const x = t.replace(/[^\d.,]/g, ''), i = x.search(/[.,]/), ganz = (i < 0 ? x : x.slice(0, i)).slice(0, 14)
  return i < 0 ? ganz : ganz + x[i] + x.slice(i + 1).replace(/[.,]/g, '').slice(0, 6)
}
/** Grosse Zahlen mit Apostroph, das Dezimalzeichen bleibt so, wie es getippt wurde */
export const zeigGross = (t: string): string => { const [, ganz, rest] = /^(\d*)(.*)$/.exec(t)!; return ganz.replace(/\B(?=(\d{3})+(?!\d))/g, "'") + rest }
const alsZahlen = (s: Extract<WurzelSpiel, { art: 'pZahl' }>) => ({ art: 'tZahlen' as const, felder: [s.feld], tipp: s.tipp })
const gesucht = (s: Extract<WurzelSpiel, { art: 'pQuadrat' }>) => (s.plaettchen ? s.seite : s.seite ** 2)

export function spielStartP(s: WurzelSpiel): string[] {
  switch (s.art) {
    case 'pQuadrat': return ['', '', '']
    case 'pPaare': case 'pOrdnen': return s.karten.map(() => '')
    case 'pZahl': case 'pWaage': case 'pGross': return ['']
    case 'pRakete': return ['0']
    case 'pPotenz': return s.zahl ? ['', '', ''] : ['', '']
  }
}
export function spielLoesungP(s: WurzelSpiel): string[] {
  switch (s.art) {
    case 'pQuadrat': return [String(s.seite), String(s.seite), String(gesucht(s))]
    case 'pPaare': { const l = [...new Set(s.karten.map((k) => k.wert))]; return s.karten.map((k) => String(l.indexOf(k.wert) + 1)) }
    case 'pOrdnen': return [...s.karten].sort((a, b) => a.wert - b.wert).map((k) => k.text)
    case 'pZahl': case 'pGross': return [String(s.feld.wert)]
    case 'pRakete': return [String(s.ziel)]
    case 'pPotenz': return [...(s.zahl ? [String(s.zahl.wert)] : []), String(s.basis), String(s.hoch)]
    case 'pWaage': return [s.a.wert > s.b.wert ? 'a' : s.a.wert < s.b.wert ? 'b' : 'gleich']
  }
}
export const spielBereitP = (s: WurzelSpiel, ein: string[]): boolean =>
  s.art === 'pWaage' ? !!ein[0] : s.art === 'pRakete' ? Number(ein[0]) > 0 : s.art === 'pGross' ? !Number.isNaN(liesGross(ein[0])) : s.art === 'pPaare' || s.art === 'pOrdnen' ? ein.length === s.karten.length && ein.every(Boolean) : ein.length > 0 && ein.every((x) => !Number.isNaN(zahl(x)))
export function spielTextP(s: WurzelSpiel, ein: string[]): string {
  switch (s.art) {
    case 'pQuadrat': return ein[2] ?? ''
    case 'pPaare': return [...new Set(ein.filter(Boolean))].map((nr) => s.karten.filter((_, i) => ein[i] === nr).map((k) => k.text).join(' = ')).join(', ')
    case 'pOrdnen': return ein.join(', ')
    case 'pPotenz': { const [b, h] = ein.slice(-2); return `${s.zahl ? `${ein[0]} = ` : ''}${b}${hoch(Number(h))}` }
    case 'pWaage': return ein[0] === 'a' ? s.a.text : ein[0] === 'b' ? s.b.text : 'beide gleich viel'
    case 'pRakete': return tausender(10 ** Number(ein[0]))
    case 'pGross': return `${zeigGross(ein[0] ?? '')}${s.feld.einheit ? ` ${s.feld.einheit}` : ''}`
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
  if (a.zehn !== undefined && b.zehn !== undefined) return a.zehn === b.zehn ? `Beide haben 10${hoch(a.zehn)}. Jetzt entscheidet die Zahl vorne.` : 'Die Zahl vorne allein reicht nicht. Vergleiche zuerst die Hochzahlen.'
  if (a.potenz && b.potenz) return `Die Grundzahl allein reicht nicht. Rechne ${a.text} und ${b.text} aus.`
  if (a.n !== undefined && b.n !== undefined) return `${b.n} ist kleiner als ${a.n}. Also ist auch ${b.n}² kleiner als ${a.n}².`
  if (a.n === undefined && b.n === undefined) return `${b.text} ist kleiner als ${a.text}.`
  const [kurz, lang] = a.n !== undefined ? [a, b] : [b, a]
  return `Rechne ${kurz.text} aus und vergleiche mit ${lang.text}.`
}
function pruefeOrdnen(s: Extract<WurzelSpiel, { art: 'pOrdnen' }>, ein: string[]): SpielPruefung {
  const l = spielLoesungP(s), marken = l.map((x, i): SpielMarke => (!ein[i] ? '' : x === ein[i] ? 'richtig' : 'fast'))
  if (l.every((x, i) => x === ein[i])) return { richtig: true, rueck: '', marken }
  const k = ein.map((x) => s.karten.find((q) => q.text === x)), i = k.findIndex((x, j) => x && k[j + 1] && x.wert > k[j + 1]!.wert)
  return { richtig: false, rueck: i < 0 ? (s.karten[0].zehn !== undefined ? 'Vergleiche zuerst die Hochzahlen.' : s.karten[0].potenz ? 'Rechne zuerst alle Potenzen aus.' : 'Rechne zuerst alle Quadratzahlen aus.') : ordnenTipp(k[i]!, k[i + 1]!), marken }
}
function pruefePotenz(s: Extract<WurzelSpiel, { art: 'pPotenz' }>, ein: string[]): SpielPruefung {
  const [b, h] = ein.slice(-2).map(zahl), wert = s.basis ** s.hoch, w = s.zahl ? zahl(ein[0]) : NaN, zahlGut = !s.zahl || w === s.zahl.wert
  /* Ausser bei einer Kette zählt jede Potenz mit dem gleichen Wert, zum Beispiel 4² für 2⁴ */
  const gut = b === s.basis && h === s.hoch, potenzGut = gut || (!s.kette && !s.zehner && h > 1 && b ** h === wert)
  const marken: SpielMarke[] = [...(s.zahl ? [zahlGut ? 'richtig' : 'fast'] as SpielMarke[] : []), ...(potenzGut ? ['richtig', 'richtig'] : [b === s.basis ? 'richtig' : 'fast', h === s.hoch ? 'richtig' : 'fast']) as SpielMarke[]]
  if (zahlGut && potenzGut) return { richtig: true, rueck: '', marken }
  const nein = (rueck: string): SpielPruefung => ({ richtig: false, rueck, marken })
  if (s.zehner) {
    if (b !== 10) return nein(b === s.hoch && h === 10 ? 'Unten steht immer die 10. Die Anzahl Nullen kommt nach oben.' : b ** h === wert ? 'Das ist gleich viel wert. Bei einer Zehnerpotenz steht unten aber immer die 10.' : 'Bei einer Zehnerpotenz steht unten immer die 10.')
    return nein(h === s.hoch + 1 ? 'Zähle nur die Nullen, nicht alle Ziffern.' : s.tipp)
  }
  if (!zahlGut) return nein(s.zahl!.fehler.find((f) => f.wert === w)?.text ?? s.tipp)
  if (b === s.hoch && h === s.basis) return nein('Unten steht die Zahl, die multipliziert wird. Schau, wo sie bei dir steht.')
  if (s.kette) {
    if (b === s.basis) return nein(h === s.hoch - 1 ? 'Zähle die Zahlen in der Kette, nicht die Malzeichen.' : `Zähle noch einmal, wie oft die ${b} in der Kette steht.`)
    return nein(b ** h === wert ? 'Das ist gleich viel wert. In der Kette steht aber eine andere Zahl.' : 'Unten steht die Zahl, die in der Kette immer wieder vorkommt.')
  }
  return nein(b === s.basis ? `Die Anzahl stimmt. ${s.tipp}` : 'Die Anzahl stimmt. Unten steht die Zahl, mit der du immer wieder multiplizierst.')
}
function pruefeWaage(s: Extract<WurzelSpiel, { art: 'pWaage' }>, ein: string[]): SpielPruefung {
  if (ein[0] === spielLoesungP(s)[0]) return { richtig: true, rueck: '', marken: ['richtig'] }
  return { richtig: false, rueck: ein[0] === 'a' ? s.tippA : ein[0] === 'b' ? s.tippB : s.tippGleich, marken: ['fast'] }
}
function pruefeRakete(s: Extract<WurzelSpiel, { art: 'pRakete' }>, ein: string[]): SpielPruefung {
  const n = Number(ein[0])
  if (n === s.ziel) return { richtig: true, rueck: '', marken: ['richtig'] }
  return { richtig: false, marken: ['fast'], rueck: n === s.ziel + 1 ? 'Die Rakete startet bei 1, nicht bei 10. Zähle die Nullen noch einmal.' : n === s.ziel - 1 ? `Das ist 10${hoch(n)}. Es fehlt noch eine Null.` : `Das ist 10${hoch(n)}. Du brauchst ${n < s.ziel ? 'mehr' : 'weniger'} Stufen.` }
}
function pruefeGross(s: Extract<WurzelSpiel, { art: 'pGross' }>, ein: string[]): SpielPruefung {
  const w = liesGross(ein[0])
  if (w === s.feld.wert) return { richtig: true, rueck: '', marken: ['richtig'] }
  return { richtig: false, rueck: s.feld.fehler.find((f) => f.wert === w)?.text ?? s.tipp, marken: ['fast'] }
}
export function pruefeSpielP(s: WurzelSpiel, ein: string[]): SpielPruefung {
  switch (s.art) {
    case 'pQuadrat': return pruefeQuadrat(s, ein)
    case 'pPaare': return pruefePaare(s, ein)
    case 'pOrdnen': return pruefeOrdnen(s, ein)
    case 'pPotenz': return pruefePotenz(s, ein)
    case 'pWaage': return pruefeWaage(s, ein)
    case 'pRakete': return pruefeRakete(s, ein)
    case 'pGross': return pruefeGross(s, ein)
    case 'pZahl': return pruefeSpielT(alsZahlen(s), ein)
  }
}

/* ---------- Plätze der Plättchen: immer mit einem kleinen Abstand nach 5 ---------- */
export const platzVon = (i: number): number => i + Math.floor(i / 5) * 0.35
