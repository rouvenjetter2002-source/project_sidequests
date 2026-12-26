/*
  Spielregeln zu «Gleichungen»: Start, Lösung, Text und Prüfung der Handlungen
  (Zahl eintippen, zwei Gewichte auf die Waage legen, ein Gewicht verschieben, Schlüssel wählen, Gleichungen ankreuzen, Zahlen ausprobieren).
  Die Eingaben sind immer eine Liste von Texten («ein»). Gezeichnet wird in GleichungSpiel.vue, die Aufgaben stehen in gleichungStufe1.ts und gleichungStufe2.ts.
*/
import type { SpielPruefung } from './grundStufe1'
import { tausender } from './zahlAnzeige'

export interface GFehler { wert: number; text: string }
/** Stück eines Bands: «w» ist die Länge, «x» heisst gesucht (alle gesuchten Stücke sind gleich lang), sonst steht die Länge da. «offen»: In der Erklärung steht die Länge erst da, wenn die Karte gelöst ist */
export interface GStueck { w: number; x?: boolean; offen?: boolean }
export interface GBand { name?: string; stuecke: GStueck[] }
export type GleichungSpiel =
  /** Eine Zahl eintippen. «waage»: Rechts fehlt das gesuchte Gewicht. «rechnung»: Gleichung mit □, das Feld steht in der Lücke. «murmeln»: k Schachteln, zusammen so viele Murmeln. «band»: Streifen. «tabelle»: zwei Terme mit x, die ersten Zeilen sind ausgefüllt */
  | { art: 'gZahl'; name: string; wert: number; einheit: string; fehler: GFehler[]; tipp: string; waage?: { links: number[]; rechts: number[] }; rechnung?: string; murmeln?: { k: number; ganz: number }; band?: { zeilen: GBand[]; zusammen?: number }; tabelle?: { terme: [string, string]; zeilen: number[] } }
  /** Zwei Gewichte aus der Auswahl rechts dazulegen. Eingaben: pro Gewicht «x» oder nichts */
  | { art: 'gLegen'; links: number[]; rechts: number[]; auswahl: number[] }
  /** Ein Gewicht von links nach rechts verschieben. Eingaben: pro Gewicht links «x» oder nichts */
  | { art: 'gSchieben'; links: number[]; rechts: number[] }
  /** Schloss mit einer Gleichung: Welcher Schlüssel passt? Eingabe: die Zahl auf dem Schlüssel */
  | { art: 'gSchloss'; links: string; rechts: string; schluessel: number[]; wert: number; fehler: GFehler[] }
  /** Alle Gleichungen ankreuzen, die mit x = wert stimmen. Eingaben: pro Gleichung «x» oder nichts */
  | { art: 'gKreuz'; gleichungen: string[]; wert: number }
  /** x durch Ausprobieren finden. Eingaben: zuerst die Antwort, dann die Probeversuche. «start»: Dieser Versuch steht schon da */
  | { art: 'gProbe'; term: string; ziel: number; wert: number; start?: number; fehler: GFehler[] }
/** Aufgaben mit einer Waage zum Antippen */
export type GWaageSpiel = Extract<GleichungSpiel, { art: 'gLegen' | 'gSchieben' }>
/** So viele Probeversuche hat das Kind */
export const VERSUCHE_G = 4

/* ---------- Terme mit x ---------- */
/** «4x − 3» mit 9 wird «4 ⋅ 9 − 3» */
export const mitZahl = (term: string, x: number): string => term.replace(/(\d)x/g, `$1 ⋅ ${x}`).replace(/x\(/g, `${x} ⋅ (`).replace(/x/g, String(x))
function rechne(t: string): number {
  const innen = /\(([^()]+)\)/.exec(t)
  if (innen) return rechne(t.replace(innen[0], String(rechne(innen[1]))))
  const teile = t.trim().split(' ')
  let ganz = 0, vor = 1, stueck = Number(teile[0])
  for (let i = 1; i < teile.length; i += 2) {
    const n = Number(teile[i + 1])
    if (teile[i] === '⋅') stueck *= n
    else if (teile[i] === '÷') stueck /= n
    else { ganz += vor * stueck; vor = teile[i] === '−' ? -1 : 1; stueck = n }
  }
  return ganz + vor * stueck
}
/** Wert eines Terms, wenn man x einsetzt */
export const einsetzen = (term: string, x: number): number => rechne(mitZahl(term, x))
/** Stimmt die Gleichung mit dieser Zahl? */
export const stimmt = (gleichung: string, x: number): boolean => { const [l, r] = gleichung.split(' = '); return einsetzen(l, x) === einsetzen(r, x) }
/** «a, b und c» */
export const und = (l: string[]): string => (l.length < 2 ? l.join() : `${l.slice(0, -1).join(', ')} und ${l[l.length - 1]}`)
export const zeigZahl = (n: number): string => `${n < 0 ? '−' : ''}${tausender(Math.abs(n))}`
/** Rückmeldung zu einer ausprobierten Zahl */
export function probeText(term: string, ziel: number, x: number): string {
  const w = einsetzen(term, x), viel = Math.abs(w - ziel) > Math.max(20, ziel) ? 'viel ' : ''
  return `Mit ${x} gibt es ${mitZahl(term, x)} = ${zeigZahl(w)}. Das ist ${viel}zu ${w > ziel ? 'hoch' : 'tief'}.`
}
const tabellenText = ([l, r]: [string, string], x: number) => { const a = einsetzen(l, x), b = einsetzen(r, x); return a < 0 || b < 0 ? `Bei x = ${x} ist ein Term schon kleiner als null. Nimm eine kleinere Zahl.` : `Bei x = ${x} sind es ${zeigZahl(a)} und ${zeigZahl(b)}. Das ist nicht gleich.` }

export const summe = (l: number[]): number => l.reduce((a, b) => a + b, 0)
/** Nur Ziffern, höchstens vier */
export const nurZiffernG = (t: string): string => t.replace(/\D/g, '').slice(0, 4)
/** So viele Gewichte muss das Kind wählen */
export const ANZAHL_G = { gLegen: 2, gSchieben: 1 } as const
/** Was nach den Eingaben auf der Waage liegt */
export function waageStand(s: GWaageSpiel, ein: string[]): { links: number[]; rechts: number[] } {
  return s.art === 'gLegen' ? { links: s.links, rechts: [...s.rechts, ...s.auswahl.filter((_, i) => ein[i])] } : { links: s.links.filter((_, i) => !ein[i]), rechts: [...s.rechts, ...s.links.filter((_, i) => ein[i])] }
}
const gerade = (w: { links: number[]; rechts: number[] }) => summe(w.links) === summe(w.rechts)
/** Alle Eingaben, bei denen die Waage gerade steht */
export function waageLoesungen(s: GWaageSpiel): string[][] {
  const l = s.art === 'gLegen' ? s.auswahl : s.links, leer = l.map(() => ''), mit = (...i: number[]) => leer.map((_, k) => (i.includes(k) ? 'x' : ''))
  const alle = s.art === 'gLegen' ? l.flatMap((_, i) => l.flatMap((__, k) => (k > i ? [mit(i, k)] : []))) : l.map((_, i) => mit(i))
  return alle.filter((ein) => gerade(waageStand(s, ein)))
}

export function spielStartG(s: GleichungSpiel): string[] {
  if (s.art === 'gZahl' || s.art === 'gSchloss') return ['']
  if (s.art === 'gProbe') return Array.from({ length: VERSUCHE_G + 1 }, () => '')
  return (s.art === 'gKreuz' ? s.gleichungen : s.art === 'gLegen' ? s.auswahl : s.links).map(() => '')
}
export function spielLoesungG(s: GleichungSpiel): string[] {
  if (s.art === 'gLegen' || s.art === 'gSchieben') return waageLoesungen(s)[0]
  if (s.art === 'gKreuz') return s.gleichungen.map((g) => (stimmt(g, s.wert) ? 'x' : ''))
  return spielStartG(s).map((_, i) => (i ? '' : String(s.wert)))
}
export function spielBereitG(s: GleichungSpiel, ein: string[]): boolean {
  if (s.art === 'gLegen' || s.art === 'gSchieben') return ein.filter(Boolean).length === ANZAHL_G[s.art]
  return s.art === 'gKreuz' ? ein.some(Boolean) : /^\d+$/.test(ein[0] ?? '')
}
export function spielTextG(s: GleichungSpiel, ein: string[]): string {
  if (s.art === 'gZahl') return `${ein[0]}${s.einheit ? ` ${s.einheit}` : ''}`
  if (s.art === 'gSchloss' || s.art === 'gProbe') return ein[0]
  if (s.art === 'gKreuz') return und(s.gleichungen.filter((_, i) => ein[i]))
  return (s.art === 'gLegen' ? s.auswahl : s.links).filter((_, i) => ein[i]).map((g) => `${g} kg`).join(' und ')
}

const sonst = (s: Extract<GleichungSpiel, { wert: number; fehler: GFehler[] }>, w: number): string => (s.art === 'gProbe' ? probeText(s.term, s.ziel, w) : s.art === 'gSchloss' ? '' : s.tabelle ? tabellenText(s.tabelle.terme, w) : s.tipp)
export function pruefeSpielG(s: GleichungSpiel, ein: string[]): SpielPruefung {
  if (s.art === 'gKreuz') {
    const falsch = s.gleichungen.some((g, i) => ein[i] && !stimmt(g, s.wert)), fehlt = s.gleichungen.some((g, i) => !ein[i] && stimmt(g, s.wert)), gut = !falsch && !fehlt
    return { richtig: gut, rueck: gut ? '' : falsch ? `Mindestens eine Gleichung stimmt nicht. Setze überall ${s.wert} für x ein.` : 'Was du angekreuzt hast, stimmt. Es fehlt aber noch etwas.', marken: ein.map((x) => (x ? (falsch ? 'fast' as const : 'richtig' as const) : '' as const)) }
  }
  if (s.art === 'gZahl' || s.art === 'gSchloss' || s.art === 'gProbe') {
    const w = /^\d+$/.test(ein[0] ?? '') ? Number(ein[0]) : NaN, gut = w === s.wert
    return { richtig: gut, rueck: gut ? '' : s.fehler.find((f) => f.wert === w)?.text ?? sonst(s, w), marken: [gut ? 'richtig' : 'fast'] }
  }
  const stand = waageStand(s, ein), l = summe(stand.links), r = summe(stand.rechts), gut = l === r && spielBereitG(s, ein)
  const marken = ein.map((x) => (x ? (gut ? 'richtig' as const : 'fast' as const) : '' as const))
  if (gut) return { richtig: true, rueck: '', marken }
  if (s.art === 'gLegen') return { richtig: false, rueck: `Links liegen ${l} kg, rechts jetzt ${r} kg. Die Waage kippt nach ${l > r ? 'links' : 'rechts'}.`, marken }
  const unterschied = summe(s.links) - summe(s.rechts), g = s.links.find((_, i) => ein[i])
  return { richtig: false, rueck: g === unterschied ? `Links wird es leichter, und rechts wird es gleichzeitig schwerer. Jetzt liegen links ${l} kg und rechts ${r} kg.` : `Links liegen jetzt ${l} kg, rechts ${r} kg. Das ist noch nicht gleich.`, marken }
}
