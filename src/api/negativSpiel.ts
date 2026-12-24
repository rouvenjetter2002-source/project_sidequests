/*
  Spielregeln zu «Negative Zahlen»: Start, Lösung, Text und Prüfung der Handlungen
  (Thermometer einstellen, Zahlen mit Vorzeichen eintippen, die Null antippen, Kärtchen aufhängen, den Frosch ablesen).
  Ab Level 2: ordnen, passende Zahlen antippen, Zahlen aus Karten bauen, den Frosch spiegeln, zwei Zahlen finden.
  Ab Level 3: Lift fahren, eine Buchung bestimmen, einen Sprung zeichnen.
  Ab Level 4: Plättchen legen und wegnehmen, eine Zahlenmauer ausfüllen, Rechnungen mit gleichem Ergebnis verbinden.
  Ab Level 5: eine Reihe von Rechnungen fortsetzen, Anzahlen antippen, zwei Karten mit einem Produkt finden.
  Ab Level 6: Dezimalzahlen und Brüche auf den Zahlenstrahl setzen (auch mit der Lupe), eine Zahl zwischen zwei Grenzen finden, den ersten Rechenschritt antippen.
  Die Eingaben sind immer eine Liste von Texten («ein»). Gezeichnet wird in NegativSpiel.vue, die Aufgaben stehen in negativStufe1.ts bis negativStufe6.ts.
*/
import { tausender } from './zahlAnzeige'
import type { SpielPruefung } from './grundStufe1'

export interface NFehler { wert: number; text: string }
/** Eine Zahl mit Vorzeichen. «vorzeichen»: Tipp, wenn nur das Vorzeichen falsch ist */
export interface NFeld { name: string; wert: number; einheit: string; vorzeichen: string; fehler?: NFehler[] }
/** Bild mit einer Null: oben und unten sind Meter */
export interface NSzene { art: 'meer' | 'baum' | 'haus'; oben: number; unten: number }
/** Plättchen zum Ausprobieren über dem Feld. «paare»: Berühren nimmt ein Paar weg. «weg»: Berühren nimmt ein Plättchen weg.
    «dazu»: So viele Paare braucht es vorher (dann gibt es den Knopf dafür). «nimm»: So viele Minus kommen am Schluss weg */
export interface NPlaettchen { plus: number; minus: number; tut: 'paare' | 'weg'; dazu?: number; nimm?: number }
/** Maschine: links geht eine Zahl hinein, rechts kommt eine heraus. null: Diese Zahl ist gesucht */
export interface NMaschine { rechnung: string; ein: number | null; aus: number | null }
/** Ein Ziel auf dem Zahlenstrahl. «name»: So steht die Zahl in der Frage, ein Bruch als {3|4} */
export interface NZiel { name: string; wert: number }
export type NegativSpiel =
  /** Säule einstellen. «jede»: Jede so vielte Zahl ist angeschrieben. «start»: So steht die Säule am Anfang */
  | { art: 'nThermometer'; von: number; bis: number; jede: number; start: number; wert: number; fehler: NFehler[]; tipp: string }
  /** «strahl»: Zahlenstrahl mit einem Strich pro Zahl über den Feldern. «sprung»: Dieser Sprung ist schon gemacht. «auszug»: Zeilen eines Kontoauszugs. «mauer»: 3 Steine unten, 2 in der Mitte, 1 oben; in den leeren (null) stehen die Felder der Reihe nach. «reihe»: Rechnungen untereinander, bei null steht ein Feld. «schalter»: So oft schaltet die Lampe um, sie beginnt bei Plus */
  | { art: 'nZahlen'; szene?: NSzene; strahl?: { von: number; bis: number; schrift: number[]; sprung?: [number, number]; /** Abstand der Striche, sonst 1 */ strich?: number }; auszug?: [string, number][]; plaettchen?: NPlaettchen; mauer?: (number | null)[]; reihe?: [string, number | null][]; schalter?: number; maschine?: NMaschine; /** Thermometer zum Anschauen */ thermo?: { von: number; bis: number; jede: number; wert: number }; /** Auch Dezimalzahlen eintippen */ dezimal?: true; felder: NFeld[]; tipp: string }
  /** Antippen, wo die Null ist (nur in den Erklärungen). Die Zeilen stehen von oben nach unten */
  | { art: 'nTippen'; szene?: NSzene; zeilen: string[]; richtig: number; tipp: string }
  /** Wäscheleine mit Haken von «von» bis «bis». «da»: Diese Zahlen hängen schon. Eingaben: pro Kärtchen die Zahl seines Hakens */
  | { art: 'nHaengen'; von: number; bis: number; schritt: number; da: number[]; karten: number[] }
  /** Zahlenstrahl mit einem Frosch. «strich» 0: keine Striche. «schrift»: Diese Zahlen sind angeschrieben */
  | { art: 'nFrosch'; von: number; bis: number; strich: number; schrift: number[]; wert: number; fehler: NFehler[]; tipp: string }
  /** Temperaturen von der kältesten zur wärmsten ordnen. Eingaben: pro Platz die Zahl */
  | { art: 'nOrdnen'; karten: number[]; /** Gewöhnliche Zahlen statt Temperaturen, von der kleinsten zur grössten */ zahlen?: true }
  /** Alle ganzen Zahlen zwischen «unter» und «ueber» antippen, zur Auswahl stehen «von» bis «bis». Eingaben: pro Zahl «x» oder nichts */
  | { art: 'nAuswahl'; von: number; bis: number; unter: number; ueber: number }
  /** Aus einer Minuskarte und Ziffernkarten eine Zahl mit zwei Ziffern bauen. Eingaben: «−» oder nichts, Zehner, Einer */
  | { art: 'nBauen'; ziffern: number[]; wert: number; fehler: NFehler[]; tipp: string }
  /** Der Frosch sitzt bei «sitzt». Das Kind setzt ihn auf die andere Seite des Spiegels bei der Null */
  | { art: 'nSpiegel'; von: number; bis: number; sitzt: number; wert: number }
  /** Zwei Zahlen finden, die Reihenfolge ist egal. «einzeln»: Tipp, wenn genau eine stimmt */
  | { art: 'nPaar'; werte: [number, number]; fehler: { werte: [number, number]; text: string }[]; einzeln: string; tipp: string; /** Gesucht über Produkt und Summe: Der Tipp rechnet mit den eingetippten Zahlen nach */ produkt?: number }
  /** Haus mit einem Stockwerk pro Zahl. Das Kind stellt den Lift ein, am Anfang steht er bei «start» */
  | { art: 'nLift'; von: number; bis: number; start: number; wert: number; fehler: NFehler[]; tipp: string }
  /** Was ist zwischen zwei Kontoständen passiert? Eingaben: «einbezahlt» oder «ausgegeben», Betrag */
  | { art: 'nBuchung'; vorher: number; nachher: number; fehler: NFehler[]; tipp: string }
  /** Sprung auf dem Zahlenstrahl. «offen»: Auch der Start wird gesetzt. Eingaben: (Start,) Landung */
  | { art: 'nSprung'; von: number; bis: number; start: number; offen: boolean; wert: number; fehler: NFehler[]; tipp: string }
  /** Mit genau so vielen Plättchen eine Zahl legen. Eingaben: Anzahl Plus, Anzahl Minus */
  | { art: 'nLegen'; anzahl: number; wert: number }
  /** Rechnungen mit dem gleichen Ergebnis zu Paaren verbinden. Eingaben: pro Karte die Nummer ihres Paars */
  | { art: 'nVerbinden'; karten: { text: string; wert: number; /** Tipp, wenn diese Karte falsch verbunden ist */ tipp?: string }[] }
  /** «anzahl» Zahlen werden multipliziert. Wie viele davon dürfen negativ sein? Alle passenden Anzahlen antippen. Eingaben: pro Anzahl «x» oder nichts */
  | { art: 'nAnzahl'; anzahl: number; positiv: boolean }
  /** Die zwei Karten mit diesem Produkt antippen. Eingaben: pro Karte «x» oder nichts */
  | { art: 'nKarten'; karten: number[]; produkt: number }
  /** Den Frosch auf eine Zahl setzen, die Striche sind «strich» auseinander. Bei zwei Zielen sind es zwei Frösche. Eingaben: pro Ziel die Zahl.
      «lupe»: Zuerst das Stück zwischen zwei ganzen Zahlen antippen, es wird gross und hat Zehntel. Eingaben: linke Zahl des Stücks, Zahl */
  | { art: 'nSetzen'; von: number; bis: number; strich: number; ziele: NZiel[]; lupe?: true }
  /** Irgendeine Zahl zwischen «unter» und «ueber» eintippen. «namen»: So stehen die Grenzen in der Frage. «wert»: Beispiel für die Lösung */
  | { art: 'nDazwischen'; unter: number; ueber: number; namen: [string, string]; wert: number }
  /** Den Teil antippen, der zuerst kommt, dann das Ergebnis eintippen. Eingaben: Nummer des Teils, Ergebnis */
  | { art: 'nZuerst'; teile: string[]; richtig: number; /** Tipp, wenn der Teil falsch ist */ teilTipp: string; wert: number; vorzeichen: string; fehler: NFehler[]; tipp: string }

/** Alle Zahlen, die zum Antippen zur Auswahl stehen */
export const auswahlZahlen = (s: Extract<NegativSpiel, { art: 'nAuswahl' | 'nAnzahl' | 'nKarten' }>): number[] => {
  if (s.art === 'nKarten') return s.karten
  const [von, bis] = s.art === 'nAnzahl' ? [0, s.anzahl] : [s.von, s.bis]
  return Array.from({ length: bis - von + 1 }, (_, i) => von + i)
}
/** Nach einem Rechenzeichen steht eine negative Zahl in Klammern: 5 + (−3) */
export const klammer = (n: number): string => (n < 0 ? `(${mz(n)})` : String(n))
/** Zahl mit richtigem Minuszeichen: −4 */
export const mz = (n: number): string => (n < 0 ? `−${-n}` : String(n))
/** Eingabe als ganze Zahl: Minus als «−», «-» oder «–», ein Plus davor schadet nicht */
export const liesGanz = (t = ''): number => { const x = t.trim().replace(/[−–]/g, '-'); return /^[+-]?\d+$/.test(x) ? Number(x) + 0 || 0 : NaN }
/** Nur Vorzeichen und Ziffern bleiben stehen */
export const nurGanz = (t: string): string => { const x = t.trim(); return (/^[−–-]/.test(x) ? '−' : /^\+/.test(x) ? '+' : '') + x.replace(/\D/g, '').slice(0, 4) }
/** Rechenfehler des Computers weg: 0.1 + 0.2 ist 0.3 */
export const rund = (n: number): number => Math.round(n * 1000) / 1000 || 0
/** Eingabe als Zahl, auch mit Punkt oder Komma: −0.5 */
export const liesDez = (t = ''): number => { const x = t.trim().replace(/[−–]/g, '-').replace(',', '.'); return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(x) ? Number(x) || 0 : NaN }
/** Nur Vorzeichen, Ziffern und ein Punkt oder Komma bleiben stehen */
export const nurDez = (t: string): string => {
  const x = t.trim(), [ganz, ...rest] = x.replace(/[^\d.,]/g, '').split(/(?=[.,])/)
  return (/^[−–-]/.test(x) ? '−' : /^\+/.test(x) ? '+' : '') + ((ganz ?? '').slice(0, 5) + (rest.length ? rest[0] + rest.slice(1).join('').replace(/\D/g, '') : '')).slice(0, 7)
}
/** Brüche im Text als Dezimalzahl, zum Nachrechnen: −{3|4} wird −0.75 */
export const ohneBruch = (t: string): string => t.replace(/\{(\d+)\|(\d+)\}/g, (_, z, n) => String(rund(Number(z) / Number(n))))
export const wechsle = (t: string): string => (/^[−–-]/.test(t) ? t.slice(1) : `−${t.replace(/^\+/, '')}`)

export function spielStartN(s: NegativSpiel): string[] {
  switch (s.art) {
    case 'nZahlen': return s.felder.map(() => '')
    case 'nHaengen': case 'nOrdnen': return s.karten.map(() => '')
    case 'nAuswahl': case 'nAnzahl': case 'nKarten': return auswahlZahlen(s).map(() => '')
    case 'nBauen': return ['', '', '']
    case 'nPaar': case 'nBuchung': case 'nZuerst': return ['', '']
    case 'nSetzen': return s.lupe ? ['', ''] : s.ziele.map(() => '')
    case 'nSprung': return s.offen ? ['', ''] : ['']
    case 'nLegen': return ['0', '0']
    case 'nVerbinden': return s.karten.map(() => '')
    default: return ['']
  }
}
export function spielLoesungN(s: NegativSpiel): string[] {
  switch (s.art) {
    case 'nZahlen': return s.felder.map((f) => mz(f.wert))
    case 'nHaengen': return s.karten.map(mz)
    case 'nTippen': return [String(s.richtig)]
    case 'nOrdnen': return [...s.karten].sort((a, b) => a - b).map(mz)
    case 'nAuswahl': return auswahlZahlen(s).map((z) => (z > s.unter && z < s.ueber ? 'x' : ''))
    case 'nAnzahl': return auswahlZahlen(s).map((n) => ((n % 2 === 0) === s.positiv ? 'x' : ''))
    case 'nKarten': return s.karten.map((a, i) => (s.karten.some((b, j) => i !== j && a * b === s.produkt) ? 'x' : ''))
    case 'nBauen': return [s.wert < 0 ? '−' : '', ...String(Math.abs(s.wert))]
    case 'nPaar': return s.werte.map(mz)
    case 'nBuchung': return [s.nachher > s.vorher ? 'einbezahlt' : 'ausgegeben', String(Math.abs(s.nachher - s.vorher))]
    case 'nSprung': return [...(s.offen ? [mz(s.start)] : []), mz(s.wert)]
    case 'nLegen': return [String((s.anzahl + s.wert) / 2), String((s.anzahl - s.wert) / 2)]
    case 'nSetzen': return [...(s.lupe ? [mz(Math.floor(s.ziele[0].wert))] : []), ...s.ziele.map((z) => mz(z.wert))]
    case 'nZuerst': return [String(s.richtig), mz(s.wert)]
    case 'nVerbinden': { const l = [...new Set(s.karten.map((k) => k.wert))]; return s.karten.map((k) => String(l.indexOf(k.wert) + 1)) }
    default: return [mz(s.wert)]
  }
}
export const spielBereitN = (s: NegativSpiel, ein: string[]): boolean => s.art === 'nAuswahl' || s.art === 'nAnzahl' ? ein.includes('x') : s.art === 'nKarten' ? ein.filter(Boolean).length === 2 : s.art === 'nLegen' ? ein.some((x) => Number(x) > 0) : s.art === 'nVerbinden' ? ein.every((x) => !!x) : s.art === 'nBauen' ? !!ein[1] && !!ein[2] : s.art === 'nBuchung' ? !!ein[0] && !Number.isNaN(liesGanz(ein[1])) : ein.length === spielStartN(s).length && ein.every((x) => !Number.isNaN(liesDez(x)))
const punkt = (t = '') => t.replace(',', '.')
export function spielTextN(s: NegativSpiel, ein: string[]): string {
  switch (s.art) {
    case 'nThermometer': return `${ein[0]} °C`
    case 'nZahlen': return s.felder.map((f, i) => `${s.felder.length > 1 ? `${f.name}: ` : ''}${punkt(ein[i])}${f.einheit ? ` ${f.einheit}` : ''}`).join(', ')
    case 'nTippen': return s.zeilen[Number(ein[0])] ?? ''
    case 'nHaengen': return s.karten.every((k, i) => liesGanz(ein[i]) === k) ? `${s.karten.map(mz).join(', ')} am richtigen Haken` : s.karten.map((k, i) => `${mz(k)} am Haken für ${ein[i]}`).join(', ')
    case 'nOrdnen': return ein.map((x) => (s.zahlen ? x : `${x} °C`)).join(', ')
    case 'nAuswahl': return auswahlZahlen(s).filter((_, i) => ein[i]).map(mz).join(', ')
    case 'nAnzahl': return ein.flatMap((x, i) => (x ? [String(i)] : [])).join(', ')
    case 'nKarten': return s.karten.filter((_, i) => ein[i]).map(mz).join(' und ')
    case 'nBauen': return ein.join('')
    case 'nPaar': return ein.join(' und ')
    case 'nFrosch': case 'nSpiegel': return ein[0]
    case 'nSetzen': return (s.lupe ? ein.slice(1) : ein).join(' und ')
    case 'nDazwischen': return punkt(ein[0])
    case 'nZuerst': return `Zuerst ${s.teile[Number(ein[0])]}, Ergebnis ${punkt(ein[1])}`
    case 'nLift': return `Stock ${ein[0]}`
    case 'nBuchung': return `${ein[1]} Franken ${ein[0]}`
    case 'nSprung': return s.offen ? `Start ${ein[0]}, Landung ${ein[1]}` : ein[0]
    case 'nLegen': return `${ein[0]} Plus und ${ein[1]} Minus`
    case 'nVerbinden': return [...new Set(ein.filter(Boolean))].map((n) => s.karten.filter((_, i) => ein[i] === n).map((k) => k.text).join(' und ')).join(', ')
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

function ordneTipp(w: number[]): string {
  if (w.every((x, i) => !i || w[i - 1] > x)) return 'Du hast bei der wärmsten Temperatur begonnen. Beginne bei der kältesten.'
  const minus = w.filter((x) => x < 0), i = minus.findIndex((x, k) => k > 0 && minus[k - 1] > x)
  return i > 0 ? `Die negativen Temperaturen stimmen noch nicht. Was ist kälter: ${mz(minus[i - 1])} °C oder ${mz(minus[i])} °C?` : 'Über der Null ist es wärmer als unter der Null. Prüfe die Temperaturen ohne Minus.'
}
/** Zahlen ordnen: zuerst die Reihenfolge, dann das erste negative Paar, das falsch steht */
function ordneZahlenTipp(w: number[]): string {
  if (w.every((x, i) => !i || w[i - 1] > x)) return 'Du hast mit der grössten Zahl begonnen. Zuerst kommt die kleinste.'
  const minus = w.filter((x) => x <= 0), i = minus.findIndex((x, k) => k > 0 && minus[k - 1] > x)
  if (i < 1) return `${mz(w.find((x) => x > 0)!)} ist positiv. Ist eine positive Zahl grösser oder kleiner als eine negative?`
  const [a, b] = [minus[i - 1], minus[i]], stellen = (n: number) => (String(n).split('.')[1] ?? '').length
  return Math.max(stellen(a), stellen(b)) > 1 ? `Schreibe beide Zahlen mit zwei Stellen nach dem Punkt: ${mzStellen(a)} und ${mzStellen(b)}.` : `Denk an das Thermometer: Ist es bei ${mz(a)} °C oder bei ${mz(b)} °C kälter?`
}
/** Mit zwei Stellen nach dem Punkt: −2.30 */
export const mzStellen = (n: number): string => `${n < 0 ? '−' : ''}${Math.abs(n).toFixed(2)}`
/** −0.25 als Bruch: −{1|4}. Nur für Viertel und Hälften */
export const viertel = (n: number): string => { const v = Math.round(Math.abs(n) * 4), k = v % 4 === 0 ? 4 : v % 2 === 0 ? 2 : 1; return `${n < 0 ? '−' : ''}${k === 4 ? v / 4 : `{${v / k}|${4 / k}}`}` }
function setzeTipp(s: Extract<NegativSpiel, { art: 'nSetzen' }>, z: NZiel, w: number): string {
  const bruch = z.name.includes('{'), hier = `Hier ist ${bruch ? viertel(w) : mz(w)}.`
  if (w === -z.wert) return `${hier} Auf welcher Seite der Null liegen die negativen Zahlen?`
  if (s.lupe) return `${hier} Zähle die Zehntel von ${mz(Math.ceil(z.wert))} aus nach links.`
  if (bruch) return `${hier} Zähle die Viertel von der Null aus.`
  /* Liegt eine ganze Zahl dazwischen, hilft sie beim Vergleichen */
  const g = w > z.wert ? Math.floor(w) : Math.ceil(w), dazwischen = s.strich < 0.5 && g !== w && (w > z.wert ? g > z.wert : g < z.wert)
  return dazwischen ? `${hier} Liegt ${z.name} links oder rechts von ${mz(g)}?` : `${hier} Liegt ${z.name} weiter links oder weiter rechts?`
}
function pruefeSetzen(s: Extract<NegativSpiel, { art: 'nSetzen' }>, ein: string[]): SpielPruefung {
  const w = ein.map((x) => liesDez(x)), soll = spielLoesungN(s).map((x) => liesDez(x)), marken = soll.map((x, i) => (x === w[i] ? 'richtig' as const : 'fast' as const)), i = marken.indexOf('fast')
  if (i < 0) return { richtig: true, rueck: '', marken }
  if (s.lupe && i === 0) {
    /* Verglichen wird mit dem Rand des Stücks, der näher bei der Zahl liegt */
    const z = s.ziele[0], rand = w[0] > z.wert ? w[0] : w[0] + 1
    return { richtig: false, rueck: `Hier liegen die Zahlen zwischen ${mz(w[0])} und ${mz(w[0] + 1)}. Ist ${z.name} kleiner oder grösser als ${mz(rand)}?`, marken: ['fast', 'fast'] }
  }
  return { richtig: false, rueck: setzeTipp(s, s.ziele[s.lupe ? 0 : i], w[i]), marken }
}
function pruefeDazwischen(s: Extract<NegativSpiel, { art: 'nDazwischen' }>, ein: string[]): SpielPruefung {
  const w = liesDez(ein[0]), gleich = w === s.unter ? 0 : w === s.ueber ? 1 : -1
  if (w > s.unter && w < s.ueber) return { richtig: true, rueck: '', marken: ['richtig'] }
  const rueck = w > 0 ? `${mz(w)} ist positiv. Beide Grenzen sind negativ.`
    : gleich >= 0 ? `${mz(w)} ist ${(gleich ? s.namen[1] : s.namen[0]).includes('{') ? `gleich gross wie ${gleich ? s.namen[1] : s.namen[0]}` : 'selbst eine Grenze'}. Gesucht ist eine Zahl dazwischen.`
      : w < s.unter ? `${mz(w)} ist kleiner als ${s.namen[0]}. Die Zahl liegt links davon.` : `${mz(w)} ist grösser als ${s.namen[1]}. Die Zahl liegt rechts davon.`
  return { richtig: false, rueck, marken: ['fast'] }
}
function pruefeZuerst(s: Extract<NegativSpiel, { art: 'nZuerst' }>, ein: string[]): SpielPruefung {
  const w = liesDez(ein[1]), marken = [Number(ein[0]) === s.richtig, w === s.wert].map((x) => (x ? 'richtig' as const : 'fast' as const))
  if (!marken.includes('fast')) return { richtig: true, rueck: '', marken }
  return { richtig: false, rueck: marken[0] === 'fast' ? s.teilTipp : s.fehler.find((f) => f.wert === w)?.text ?? (w === -s.wert ? s.vorzeichen : s.tipp), marken }
}
function pruefeAuswahl(s: Extract<NegativSpiel, { art: 'nAuswahl' }>, ein: string[]): SpielPruefung {
  const l = auswahlZahlen(s), passt = (z: number) => z > s.unter && z < s.ueber, an = l.filter((_, i) => ein[i])
  const marken = l.map((z, i) => (!ein[i] ? '' as const : passt(z) ? 'richtig' as const : 'fast' as const))
  const falsch = an.filter((z) => !passt(z)), fern = falsch.find((z) => z !== s.unter && z !== s.ueber)
  if (!falsch.length && an.length === l.filter(passt).length) return { richtig: true, rueck: '', marken }
  const rueck = fern !== undefined ? `${mz(fern)} ist ${fern < s.unter ? `kleiner als ${mz(s.unter)}` : `grösser als ${mz(s.ueber)}`}. Passt das?`
    : falsch.length ? `Die Zahl muss grösser als ${mz(s.unter)} und kleiner als ${mz(s.ueber)} sein. Gehören die beiden Grenzen dazu?`
      : 'Es passen noch mehr Zahlen. Geh von links nach rechts und prüfe jede.'
  return { richtig: false, rueck, marken }
}
function pruefePaar(s: Extract<NegativSpiel, { art: 'nPaar' }>, w: number[]): SpielPruefung {
  const gleich = (a: number[], b: number[]) => (a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0])
  /* Zweimal die gleiche Zahl: Nur die erste zählt */
  const marken = w.map((x, i) => ((s.werte as number[]).includes(x) && w.indexOf(x) === i ? 'richtig' as const : 'fast' as const))
  if (gleich(w, s.werte)) return { richtig: true, rueck: '', marken }
  if (s.produkt !== undefined) {
    const [a, b] = w, summe = s.werte[0] + s.werte[1], mal = `${mz(a)} ⋅ ${klammer(b)}`, plus = `${mz(a)} + ${klammer(b)}`
    const rueck = a * b === s.produkt ? `Das Produkt stimmt. Rechne auch die Summe: ${plus} gibt ${mz(a + b)}.`
      : a * b === -s.produkt ? `Das Produkt ist ${mz(a * b)} und nicht ${mz(s.produkt)}. Haben beide Zahlen das gleiche Vorzeichen?`
        : a + b === summe ? `Die Summe stimmt. Rechne auch das Produkt: ${mal} gibt ${tausender(a * b)}.` : `Rechne nach: ${mal} gibt ${tausender(a * b)}. Das Produkt soll aber ${mz(s.produkt)} sein.`
    return { richtig: false, rueck, marken: ['fast', 'fast'] }
  }
  return { richtig: false, rueck: s.fehler.find((f) => gleich(w, f.werte))?.text ?? (marken.includes('richtig') ? s.einzeln : s.tipp), marken }
}

function pruefeAnzahl(s: Extract<NegativSpiel, { art: 'nAnzahl' }>, ein: string[]): SpielPruefung {
  const l = spielLoesungN(s), marken = ein.map((x, i) => (!x ? '' as const : l[i] ? 'richtig' as const : 'fast' as const))
  if (l.every((x, i) => x === ein[i])) return { richtig: true, rueck: '', marken }
  return { richtig: false, rueck: marken.includes('fast') ? 'Eine Anzahl passt nicht. Schalte in Gedanken für jede negative Zahl einmal um.' : 'Es fehlt noch etwas. Hast du jede Anzahl geprüft?', marken }
}
function pruefeKarten(s: Extract<NegativSpiel, { art: 'nKarten' }>, ein: string[]): SpielPruefung {
  const [a, b] = s.karten.filter((_, i) => ein[i]), gut = a * b === s.produkt
  return { richtig: gut, rueck: gut ? '' : `${mz(a)} ⋅ ${klammer(b)} gibt ${tausender(a * b)}. Das Produkt soll aber ${mz(s.produkt)} sein.`, marken: ein.map((x) => (!x ? '' : gut ? 'richtig' : 'fast')) }
}

function pruefeLegen(s: Extract<NegativSpiel, { art: 'nLegen' }>, ein: string[]): SpielPruefung {
  const [p, m] = ein.map(Number), l = spielLoesungN(s), marken = l.map((x, i) => (x === ein[i] ? 'richtig' as const : 'fast' as const)), n = p + m
  if (!marken.includes('fast')) return { richtig: true, rueck: '', marken }
  const rueck = p - m === s.wert ? `Die Zahl stimmt. Es sollen aber genau ${s.anzahl} Plättchen sein. Was kannst du ${n < s.anzahl ? 'dazulegen' : 'wegnehmen'}, ohne dass sich die Zahl ändert?`
    : n === s.anzahl ? 'Die Anzahl stimmt, die Zahl noch nicht. Von welcher Sorte braucht es mehr?' : `Lege zuerst nur die Zahl ${mz(s.wert)}. Ergänze dann mit Paaren aus Plus und Minus.`
  return { richtig: false, rueck, marken }
}
function pruefeVerbinden(s: Extract<NegativSpiel, { art: 'nVerbinden' }>, ein: string[]): SpielPruefung {
  const gut = s.karten.map((k, i) => s.karten.every((q, j) => i === j || ein[i] !== ein[j] || q.wert === k.wert)), i = s.karten.findIndex((k, j) => !gut[j] && k.tipp)
  return { richtig: !gut.includes(false), rueck: i < 0 ? '' : s.karten[i].tipp!, marken: gut.map((g) => (g ? 'richtig' : 'fast')) }
}

/** Stimmt die Eingabe? Wenn nicht: ein Tipp zum Fehler, der die Lösung nicht verrät */
export function pruefeSpielN(s: NegativSpiel, ein: string[]): SpielPruefung {
  if (s.art === 'nAuswahl') return pruefeAuswahl(s, ein)
  if (s.art === 'nAnzahl') return pruefeAnzahl(s, ein)
  if (s.art === 'nKarten') return pruefeKarten(s, ein)
  if (s.art === 'nLegen') return pruefeLegen(s, ein)
  if (s.art === 'nVerbinden') return pruefeVerbinden(s, ein)
  if (s.art === 'nSetzen') return pruefeSetzen(s, ein)
  if (s.art === 'nDazwischen') return pruefeDazwischen(s, ein)
  if (s.art === 'nZuerst') return pruefeZuerst(s, ein)
  if (s.art === 'nPaar') return pruefePaar(s, ein.map((x) => liesGanz(x)))
  if (s.art === 'nBauen') {
    const l = spielLoesungN(s), zahl = liesGanz(ein.join('')), marken = l.map((x, k) => (x === ein[k] ? 'richtig' as const : 'fast' as const))
    return zahl === s.wert ? { richtig: true, rueck: '', marken } : { richtig: false, rueck: s.fehler.find((f) => f.wert === zahl)?.text ?? s.tipp, marken }
  }
  if (s.art === 'nBuchung') {
    const l = spielLoesungN(s), betrag = liesGanz(ein[1]), marken = [ein[0] === l[0], betrag === Number(l[1])].map((x) => (x ? 'richtig' as const : 'fast' as const))
    if (!marken.includes('fast')) return { richtig: true, rueck: '', marken }
    return { richtig: false, rueck: marken[0] === 'fast' ? 'Vergleiche die beiden Stände. Ist nachher mehr oder weniger auf dem Konto?' : s.fehler.find((f) => f.wert === betrag)?.text ?? s.tipp, marken }
  }
  const w = ein.map((x) => liesDez(x)), soll = spielLoesungN(s).map((x) => liesDez(x))
  const marken = soll.map((x, i) => (x === w[i] ? 'richtig' as const : 'fast' as const)), i = marken.indexOf('fast')
  if (i < 0) return { richtig: true, rueck: '', marken }
  if (s.art === 'nOrdnen') return { richtig: false, rueck: s.zahlen ? ordneZahlenTipp(w) : ordneTipp(w), marken }
  if (s.art === 'nSpiegel') return { richtig: false, rueck: w[i] === s.sitzt ? 'Dort sitzt der Frosch schon. Wo ist sein Spiegelbild?' : Math.sign(w[i]) === Math.sign(s.sitzt) ? 'Das Spiegelbild ist auf der anderen Seite der Null.' : 'Auf beiden Seiten der Null müssen es gleich viele Schritte sein.', marken }
  if (s.art === 'nSprung' && s.offen && i === 0) return { richtig: false, rueck: 'Schau auf die erste Zahl der Rechnung. Dort sitzt der Frosch am Anfang.', marken }
  const aus = (l: NFehler[]) => l.find((f) => f.wert === w[i])?.text
  if (s.art === 'nZahlen') { const f = s.felder[i]; return { richtig: false, rueck: w[i] === -f.wert ? f.vorzeichen : aus(f.fehler ?? []) ?? s.tipp, marken } }
  return { richtig: false, rueck: s.art === 'nHaengen' ? haengeTipp(s, w) : s.art === 'nTippen' ? s.tipp : aus(s.fehler) ?? s.tipp, marken }
}
