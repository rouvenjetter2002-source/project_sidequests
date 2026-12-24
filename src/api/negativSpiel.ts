/*
  Spielregeln zu «Negative Zahlen»: Start, Lösung, Text und Prüfung der Handlungen
  (Thermometer einstellen, Zahlen mit Vorzeichen eintippen, die Null antippen, Kärtchen aufhängen, den Frosch ablesen).
  Ab Level 2: ordnen, passende Zahlen antippen, Zahlen aus Karten bauen, den Frosch spiegeln, zwei Zahlen finden.
  Ab Level 3: Lift fahren, eine Buchung bestimmen, einen Sprung zeichnen.
  Ab Level 4: Plättchen legen und wegnehmen, eine Zahlenmauer ausfüllen, Rechnungen mit gleichem Ergebnis verbinden.
  Ab Level 5: eine Reihe von Rechnungen fortsetzen, Anzahlen antippen, zwei Karten mit einem Produkt finden.
  Ab Level 6: Dezimalzahlen und Brüche auf den Zahlenstrahl setzen (auch mit der Lupe), eine Zahl zwischen zwei Grenzen finden, den ersten Rechenschritt antippen.
  Ab Level 7: ein magisches Quadrat füllen, Karten für das beste Ergebnis legen, Beispiel und Gegenbeispiel finden, Vorzeichen aus Spuren bestimmen.
  Die Eingaben sind immer eine Liste von Texten («ein»). Gezeichnet wird in NegativSpiel.vue, die Aufgaben stehen in negativStufe1.ts bis negativStufe7.ts.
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
/** Behauptung über eine Zahl: Was macht man mit ihr, und wie soll das Ergebnis sein? «quadrat»: mal sich selbst. «gegen»: die Gegenzahl */
export interface NRegel { tut: 'mal' | 'geteilt' | 'plus' | 'minus' | 'quadrat' | 'gegen'; n: number; dann: 'groesser' | 'kleiner' | 'positiv' | 'negativ' }
/** Spur zu verdeckten Zahlen. «k»: Nummern der Karten. «ist»: Vorzeichen des Ergebnisses, 0 heisst null. «groesser»: Die erste Zahl ist grösser als die zweite */
export interface NSpur { art: 'mal' | 'plus' | 'groesser'; k: number[]; ist?: -1 | 0 | 1 }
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
  /** Magisches Quadrat, 9 Felder von oben links nach unten rechts. «offen»: Diese Felder füllt das Kind. «leer»: Diese Felder bleiben leer.
      «fragtSumme»: Auch die Summe ist gesucht. Eingaben: (Summe,) offene Felder */
  | { art: 'nQuadrat'; zahlen: number[]; offen: number[]; leer?: number[]; summe: number; fragtSumme?: true }
  /** Karten in eine Rechnung legen, damit das Ergebnis so gross oder so klein wie möglich ist. «beste»: eine Lösung. Eingaben: Karten (, Ergebnis) */
  | { art: 'nBeste'; karten: number[]; op: '⋅' | '−'; ziel: 'gross' | 'klein'; beste: number[]; rechnen: boolean }
  /** Eine Zahl finden, bei der die Behauptung stimmt, und eine, bei der sie nicht stimmt. «ja» und «nein»: Beispiele für die Lösung */
  | { art: 'nBeispiel'; regel: NRegel; ja: number; nein: number }
  /** Vorzeichen verdeckter Zahlen aus Spuren bestimmen. «unsicher»: Auch «nicht sicher» steht zur Wahl. «tipp»: Tipp, wenn eine sichere Karte falsch ist. Eingaben: pro Karte «+», «−» oder «?» */
  | { art: 'nKrimi'; farben: string[]; spuren: NSpur[]; unsicher?: true; tipp: string }

/* ---------- Magisches Quadrat ---------- */
export const LINIEN: { name: string; felder: [number, number, number] }[] = [
  { name: 'Die oberste Zeile', felder: [0, 1, 2] }, { name: 'Die mittlere Zeile', felder: [3, 4, 5] }, { name: 'Die unterste Zeile', felder: [6, 7, 8] },
  { name: 'Die linke Spalte', felder: [0, 3, 6] }, { name: 'Die mittlere Spalte', felder: [1, 4, 7] }, { name: 'Die rechte Spalte', felder: [2, 5, 8] },
  { name: 'Die Diagonale von oben links nach unten rechts', felder: [0, 4, 8] }, { name: 'Die Diagonale von oben rechts nach unten links', felder: [2, 4, 6] },
]
export const FELDNAMEN = ['oben links', 'oben in der Mitte', 'oben rechts', 'links in der Mitte', 'ganz in der Mitte', 'rechts in der Mitte', 'unten links', 'unten in der Mitte', 'unten rechts']

/* ---------- Das beste Ergebnis ---------- */
export const rechnungAus = (l: number[], op: string): string => l.map((n, i) => (i ? klammer(n) : mz(n))).join(`\u00a0${op}\u00a0`)
export const ergebnisAus = (l: number[], op: string): number => l.reduce((a, b) => (op === '⋅' ? a * b : a - b))

/* ---------- Behauptung über eine Zahl ---------- */
export const regelWert = ({ tut, n }: NRegel, x: number): number => (tut === 'mal' ? x * n : tut === 'geteilt' ? x / n : tut === 'plus' ? x + n : tut === 'minus' ? x - n : tut === 'quadrat' ? x * x : -x)
export const regelStimmt = (r: NRegel, x: number): boolean => { const w = rund(regelWert(r, x)); return r.dann === 'groesser' ? w > x : r.dann === 'kleiner' ? w < x : r.dann === 'positiv' ? w > 0 : w < 0 }
/** −3 ⋅ 2 */
export const regelTerm = (r: NRegel, x: number): string => rechnungAus([x, r.tut === 'quadrat' ? x : r.n], { mal: '⋅', geteilt: '÷', plus: '+', minus: '−', quadrat: '⋅', gegen: '' }[r.tut])
export const regelRechnung = (r: NRegel, x: number): string => (r.tut === 'gegen' ? `Die Gegenzahl von ${mz(x)} ist ${mz(-x || 0)}.` : `${regelTerm(r, x)} = ${mz(rund(regelWert(r, x)))}.`)

/* ---------- Vorzeichen-Krimi ---------- */
const VERDECKT = [3, 2, 1, -1, -2, -3]
export const VORZEICHEN: Record<string, string> = { '+': 'positiv', '−': 'negativ', '?': 'nicht sicher' }
const wieIst = (n = 0) => (n > 0 ? 'positiv' : n < 0 ? 'negativ' : '0')
export const spurText = (s: NSpur, farben: string[]): string => { const l = s.k.map((i) => farben[i]); return s.art === 'groesser' ? `${l[0]} ist grösser als ${l[1]}.` : `${l.join(s.art === 'mal' ? ' mal ' : ' plus ')} ist ${wieIst(s.ist)}.` }
const spurStimmt = (s: NSpur, w: number[]) => { const l = s.k.map((i) => w[i]); return s.art === 'groesser' ? l[0] > l[1] : Math.sign(s.art === 'mal' ? l.reduce((a, b) => a * b) : l.reduce((a, b) => a + b)) === s.ist }
/** Alle Zahlen (zur Probe von −3 bis 3, ohne null), die zu den Spuren passen */
export const passende = (spuren: NSpur[], n: number): number[][] => Array.from({ length: n }).reduce<number[][]>((l) => l.flatMap((x) => VERDECKT.map((v) => [...x, v])), [[]]).filter((w) => spuren.every((s) => spurStimmt(s, w)))
/** Alle Vorzeichen, die zu den Spuren passen: «+−» */
export const moeglich = (spuren: NSpur[], n: number): string[] => [...new Set(passende(spuren, n).map((w) => w.map((x) => (x > 0 ? '+' : '−')).join('')))]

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
    case 'nQuadrat': return [...(s.fragtSumme ? [''] : []), ...s.offen.map(() => '')]
    case 'nBeste': return [...s.beste.map(() => ''), ...(s.rechnen ? [''] : [])]
    case 'nBeispiel': return ['', '']
    case 'nKrimi': return s.farben.map(() => '')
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
    case 'nQuadrat': return [...(s.fragtSumme ? [mz(s.summe)] : []), ...s.offen.map((i) => mz(s.zahlen[i]))]
    case 'nBeste': return [...s.beste.map(mz), ...(s.rechnen ? [mz(ergebnisAus(s.beste, s.op))] : [])]
    case 'nBeispiel': return [mz(s.ja), mz(s.nein)]
    case 'nKrimi': { const l = moeglich(s.spuren, s.farben.length); return s.farben.map((_, i) => (l.every((x) => x[i] === l[0][i]) ? l[0][i] : '?')) }
    case 'nLegen': return [String((s.anzahl + s.wert) / 2), String((s.anzahl - s.wert) / 2)]
    case 'nSetzen': return [...(s.lupe ? [mz(Math.floor(s.ziele[0].wert))] : []), ...s.ziele.map((z) => mz(z.wert))]
    case 'nZuerst': return [String(s.richtig), mz(s.wert)]
    case 'nVerbinden': { const l = [...new Set(s.karten.map((k) => k.wert))]; return s.karten.map((k) => String(l.indexOf(k.wert) + 1)) }
    default: return [mz(s.wert)]
  }
}
export const spielBereitN = (s: NegativSpiel, ein: string[]): boolean => s.art === 'nAuswahl' || s.art === 'nAnzahl' ? ein.includes('x') : s.art === 'nKarten' ? ein.filter(Boolean).length === 2 : s.art === 'nLegen' ? ein.some((x) => Number(x) > 0) : s.art === 'nVerbinden' || s.art === 'nKrimi' ? ein.length > 0 && ein.every((x) => !!x) : s.art === 'nBauen' ? !!ein[1] && !!ein[2] : s.art === 'nBuchung' ? !!ein[0] && !Number.isNaN(liesGanz(ein[1])) : ein.length === spielStartN(s).length && ein.every((x) => !Number.isNaN(liesDez(x)))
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
    case 'nQuadrat': return [...(s.fragtSumme ? [`Summe ${ein[0]}`] : []), ...s.offen.map((f, i) => `${FELDNAMEN[f]} ${ein[i + (s.fragtSumme ? 1 : 0)]}`)].join(', ')
    case 'nBeste': return `${rechnungAus(ein.slice(0, s.beste.length).map((x) => liesGanz(x)), s.op)}${s.rechnen ? ` = ${ein[s.beste.length]}` : ''}`
    case 'nBeispiel': return `stimmt bei ${punkt(ein[0])}, stimmt nicht bei ${punkt(ein[1])}`
    case 'nKrimi': return s.farben.map((f, i) => `${f} ${VORZEICHEN[ein[i]] ?? '…'}`).join(', ')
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

const markiert = (l: boolean[]) => l.map((x) => (x ? 'richtig' as const : 'fast' as const))
function pruefeQuadrat(s: Extract<NegativSpiel, { art: 'nQuadrat' }>, ein: string[]): SpielPruefung {
  const w = ein.map((x) => liesGanz(x)), soll = spielLoesungN(s).map((x) => liesGanz(x)), marken = markiert(soll.map((x, i) => x === w[i])), mitte = s.zahlen[4]
  if (!marken.includes('fast')) return { richtig: true, rueck: '', marken }
  if (s.fragtSumme && w[0] !== s.summe) {
    const rueck = w[0] === mitte ? `${mz(mitte)} ist nur die Zahl in der Mitte. Eine Zeile hat drei Zahlen.` : w[0] === -s.summe ? `Die Zahl in der Mitte ist ${mitte < 0 ? 'negativ' : 'positiv'}. Prüfe das Vorzeichen der Summe.` : 'Das ist noch nicht die Summe. Sie hängt nur von der Zahl in der Mitte ab.'
    return { richtig: false, rueck, marken }
  }
  const voll = s.zahlen.map((x, i) => { const k = s.offen.indexOf(i); return k < 0 ? x : w[k + (s.fragtSumme ? 1 : 0)] })
  /* Am liebsten eine Linie, in der nur eine einzige Zahl falsch ist */
  const falsch = LINIEN.filter((l) => !l.felder.some((f) => s.leer?.includes(f))).map((l) => ({ ...l, ist: l.felder.reduce((a, f) => a + voll[f], 0), n: l.felder.filter((f) => voll[f] !== s.zahlen[f]).length })).filter((l) => l.ist !== s.summe).sort((a, b) => a.n - b.n)[0]
  return { richtig: false, rueck: falsch ? `${falsch.name} hat jetzt die Summe ${mz(falsch.ist)}. Sie soll ${mz(s.summe)} sein.` : 'Rechne jede Zeile, Spalte und Diagonale nach.', marken }
}
function pruefeBeste(s: Extract<NegativSpiel, { art: 'nBeste' }>, ein: string[]): SpielPruefung {
  const l = ein.slice(0, s.beste.length).map((x) => liesGanz(x)), ist = ergebnisAus(l, s.op), soll = ergebnisAus(s.beste, s.op), gut = ist === soll, zahl = liesGanz(ein[l.length]), rechnet = !s.rechnen || zahl === soll
  const marken = [...l.map(() => (gut ? 'richtig' as const : 'fast' as const)), ...(s.rechnen ? [gut ? (rechnet ? 'richtig' as const : 'fast' as const) : '' as const] : [])]
  if (gut && rechnet) return { richtig: true, rueck: '', marken }
  const t = `${rechnungAus(l, s.op)} = ${tausender(ist)}.`, noch = `Es geht noch ${s.ziel === 'gross' ? 'grösser' : 'kleiner'}.`
  if (gut) {
    const minus = l.filter((x) => x < 0).length
    return { richtig: false, rueck: `Die Karten stimmen. ${s.op === '−' ? `Rechne nochmals: Du startest bei ${mz(l[0])} und gehst nach ${l[1] > 0 ? 'links' : 'rechts'}.` : zahl === -soll ? 'Zähle nochmals, wie viele Zahlen negativ sind.' : `Rechne Schritt für Schritt: zuerst ${rechnungAus(l.slice(0, 2), s.op)}${minus ? ', dann mal die dritte Zahl' : ''}.`}`, marken }
  }
  if (s.op === '−') { const um = ergebnisAus([s.beste[1], s.beste[0]], '−'); return { richtig: false, rueck: ist === um ? `${t} Das ist das ${s.ziel === 'gross' ? 'kleinste' : 'grösste'} Ergebnis. Gesucht ist das ${s.ziel === 'gross' ? 'grösste' : 'kleinste'}.` : `${t} ${noch} Welche Karte nimmst du weg?`, marken } }
  const falschesZeichen = s.ziel === 'gross' ? ist < 0 : ist > 0
  return { richtig: false, rueck: falschesZeichen ? `Dieses Ergebnis ist ${ist < 0 ? 'negativ' : 'positiv'}. Wann ist ein Produkt ${ist < 0 ? 'positiv' : 'negativ'}?` : `${t} ${noch}${l.length === 2 ? ' Hast du alle Paare geprüft?' : ''}`, marken }
}
function pruefeBeispiel(s: Extract<NegativSpiel, { art: 'nBeispiel' }>, ein: string[]): SpielPruefung {
  const w = ein.map((x) => liesDez(x)), gut = [regelStimmt(s.regel, w[0]), !regelStimmt(s.regel, w[1])], marken = markiert(gut)
  if (!gut.includes(false)) return { richtig: true, rueck: '', marken }
  const i = gut.indexOf(false), x = w[i], r = s.regel, t = `${r.tut === 'gegen' ? '' : 'Rechne nach: '}${regelRechnung(r, x)}`, e = mz(rund(regelWert(r, x)))
  return { richtig: false, rueck: i ? `${t} Hier stimmt die Behauptung. Gesucht ist eine Zahl, bei der sie nicht stimmt.` : `${t} Ist ${e} ${r.dann === 'groesser' || r.dann === 'kleiner' ? `${r.dann === 'kleiner' ? 'kleiner' : 'grösser'} als ${mz(x)}` : r.dann}?`, marken }
}
function pruefeKrimi(s: Extract<NegativSpiel, { art: 'nKrimi' }>, ein: string[]): SpielPruefung {
  const l = spielLoesungN(s), marken = markiert(l.map((x, i) => x === ein[i])), i = marken.indexOf('fast'), n = s.farben.length
  if (i < 0) return { richtig: true, rueck: '', marken }
  /* Bei nur zwei oder drei Möglichkeiten würde ein grüner oder oranger Rand pro Karte die Lösung verraten. Darum sind alle gleich markiert. */
  marken.fill('fast')
  const soll = l[i]
  if (soll === '?') {
    /* Zwei Beispiele, die beide passen, zeigen: Hier ist nichts sicher */
    const offen = l.flatMap((x, k) => (x === '?' ? [k] : [])), alle = passende(s.spuren, n), eins = alle.find((w) => w[i] > 0)!, gegen = eins.map((x, k) => (offen.includes(k) ? -x : x))
    const zwei = alle.some((w) => w.every((x, k) => x === gegen[k])) ? gegen : alle.find((w) => w[i] < 0)!, zeig = (w: number[]) => offen.map((k) => mz(w[k])).join(' und '), nr = s.spuren.findIndex((x) => x.k.length === offen.length && x.k.every((k) => offen.includes(k)))
    return { richtig: false, rueck: `Setze für ${offen.map((k) => s.farben[k]).join(' und ')} einmal ${zeig(eins)} ein, dann ${zeig(zwei)}. Passt beides zu ${nr < 0 ? 'den Spuren' : `Spur ${nr + 1}`}?`, marken }
  }
  /* Die erste Spur, die mit diesen Vorzeichen nicht mehr stimmen kann */
  const nr = s.spuren.findIndex((x) => x.k.every((k) => ein[k] !== '?') && !moeglich([x], n).some((m) => x.k.every((k) => m[k] === ein[k])))
  if (nr < 0) return { richtig: false, rueck: s.tipp, marken }
  const x = s.spuren[nr], f = x.k.map((k) => s.farben[k])
  if (x.art === 'groesser') return { richtig: false, rueck: `Dann ist ${f[0]} kleiner als ${f[1]}. Spur ${nr + 1} sagt etwas anderes.`, marken }
  const minus = x.k.filter((k) => ein[k] === '−').length, ist = x.art === 'mal' ? (minus % 2 ? 'negativ' : 'positiv') : minus ? 'negativ' : 'positiv'
  return { richtig: false, rueck: `Dann ist ${f.join(x.art === 'mal' ? ' mal ' : ' plus ')} ${ist}. Spur ${nr + 1} sagt ${wieIst(x.ist)}.`, marken }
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
  if (s.art === 'nQuadrat') return pruefeQuadrat(s, ein)
  if (s.art === 'nBeste') return pruefeBeste(s, ein)
  if (s.art === 'nBeispiel') return pruefeBeispiel(s, ein)
  if (s.art === 'nKrimi') return pruefeKrimi(s, ein)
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
