/*
  Spielregeln zu «Gleichungen»: Start, Lösung, Text und Prüfung der Handlungen
  (Zahl eintippen, zwei Gewichte auf die Waage legen, ein Gewicht verschieben, Schlüssel wählen, Gleichungen ankreuzen, Zahlen ausprobieren, Schritte legen, Dominosteine anlegen).
  Die Eingaben sind immer eine Liste von Texten («ein»). Gezeichnet wird in GleichungSpiel.vue, die Aufgaben stehen in gleichungStufe1.ts bis gleichungStufe3.ts.
*/
import type { SpielPruefung } from './grundStufe1'
import { tausender } from './zahlAnzeige'

export interface GFehler { wert: number; text: string }
/** Stück eines Bands: «w» ist die Länge, «x» heisst gesucht (alle gesuchten Stücke sind gleich lang), sonst steht die Länge da. «offen»: In der Erklärung steht die Länge erst da, wenn die Karte gelöst ist */
export interface GStueck { w: number; x?: boolean; offen?: boolean }
export interface GBand { name?: string; stuecke: GStueck[] }
export type GleichungSpiel =
  /** Eine Zahl eintippen. «waage»: Rechts fehlt das gesuchte Gewicht. «rechnung»: Gleichung mit □, das Feld steht in der Lücke. «murmeln»: k Schachteln, zusammen so viele Murmeln. «band»: Streifen. «tabelle»: zwei Terme mit x, die ersten Zeilen sind ausgefüllt. «gleichung»: Bei einem anderen Fehler wird die Zahl hier eingesetzt */
  | { art: 'gZahl'; name: string; wert: number; einheit: string; fehler: GFehler[]; tipp: string; waage?: { links: number[]; rechts: number[] }; rechnung?: string; murmeln?: { k: number; ganz: number }; band?: { zeilen: GBand[]; zusammen?: number }; tabelle?: { terme: [string, string]; zeilen: number[] }; gleichung?: string }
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
  /** Schritte legen («plaetze» in der richtigen Reihenfolge) und x eintippen. Eingaben: pro Platz die Karte, dann die Zahl. «hin»: die Schritte der Gleichung. «falsch»: Tipp zu «Platz|Karte».
      «zeig»: Taschenrechner, Pfeilkette (Rückweg oder Hinweg legen), Bild mit Socken und Schuhen, Liste ohne Bild */
  | { art: 'gWeg'; zeig: 'taste' | 'zurueck' | 'hin' | 'schuhe' | 'liste'; gleichung: string; hin: string[]; karten: string[]; plaetze: string[]; wert: number; fehler: GFehler[]; falsch: Record<string, string> }
  /** Domino: zu jeder Gleichung den Stein mit der Lösung legen, ein Stein bleibt übrig. Eingaben: pro Gleichung die Zahl auf dem Stein */
  | { art: 'gDomino'; gleichungen: string[]; werte: number[]; steine: number[] }
  /** Mehrere Gleichungen lösen, auch mit Dezimalzahlen (Punkt oder Komma). «fehler» gehört zur ersten Gleichung */
  | { art: 'gZahlen'; gleichungen: string[]; werte: number[]; fehler: GFehler[] }
/** Aufgaben mit einer Waage zum Antippen */
export type GWaageSpiel = Extract<GleichungSpiel, { art: 'gLegen' | 'gSchieben' }>
/** So viele Probeversuche hat das Kind */
export const VERSUCHE_G = 4

/* ---------- Terme mit x ---------- */
/** «4x − 3» mit 9 wird «4 ⋅ 9 − 3» */
export const mitZahl = (term: string, x: number): string => term.replace(/(\d)x/g, `$1 ⋅ ${x}`).replace(/(\d)\(/g, '$1 ⋅ (').replace(/x\(/g, `${x} ⋅ (`).replace(/x/g, String(x))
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
export const einsetzen = (term: string, x: number): number => rund(rechne(mitZahl(term, x)))
/** Ohne Rundungsfehler des Computers (0.1 + 0.2) */
const rund = (n: number) => Math.round(n * 1e6) / 1e6
/** Ein Rechenschritt wie «+ 8» oder «÷ 3» */
export function schritt(n: number, op: string): number {
  const z = Number(op.slice(2))
  return rund(op[0] === '+' ? n + z : op[0] === '−' ? n - z : op[0] === '⋅' ? n * z : n / z)
}
/** Die Umkehrung: aus «+ 8» wird «− 8» */
export const gegen = (op: string): string => ({ '+': '−', '−': '+', '⋅': '÷', '÷': '⋅' })[op[0]] + op.slice(1)
/** Tipp zu einer falschen Zahl: Das kommt heraus, wenn man sie einsetzt */
export function einsetzText(gleichung: string, x: number): string {
  const [l, r] = gleichung.split(' = '), w = einsetzen(l, x), t = mitZahl(l, x)
  if (!Number.isFinite(w)) return 'Durch 0 kann man nicht teilen.'
  if (w < 0) return `Setze ein: ${t} ist kleiner als null. Es sollen aber ${r} sein.`
  return rund(w * 100) % 1 ? `Setze ein: ${t} gibt nicht\u00a0${r}.` : `Setze ein: ${t} = ${zeigZahl(w)}, nicht\u00a0${r}.`
}
/** Stimmt die Gleichung mit dieser Zahl? */
export const stimmt = (gleichung: string, x: number): boolean => { const [l, r] = gleichung.split(' = '); return einsetzen(l, x) === einsetzen(r, x) }
/** «a, b und c» */
export const und = (l: string[]): string => (l.length < 2 ? l.join() : `${l.slice(0, -1).join(', ')} und ${l[l.length - 1]}`)
export const zeigZahl = (n: number): string => `${n < 0 ? '−' : ''}${Number.isInteger(n) ? tausender(Math.abs(n)) : Math.abs(n)}`
/** Rückmeldung zu einer ausprobierten Zahl */
export function probeText(term: string, ziel: number, x: number): string {
  const w = einsetzen(term, x), viel = Math.abs(w - ziel) > Math.max(20, ziel) ? 'viel ' : ''
  return `Mit ${x} gibt es ${mitZahl(term, x)} = ${zeigZahl(w)}. Das ist ${viel}zu ${w > ziel ? 'hoch' : 'tief'}.`
}
const tabellenText = ([l, r]: [string, string], x: number) => { const a = einsetzen(l, x), b = einsetzen(r, x); return a < 0 || b < 0 ? `Bei x = ${x} ist ein Term schon kleiner als null. Nimm eine kleinere Zahl.` : `Bei x = ${x} sind es ${zeigZahl(a)} und ${zeigZahl(b)}. Das ist nicht gleich.` }

export const summe = (l: number[]): number => l.reduce((a, b) => a + b, 0)
/** Nur Ziffern, höchstens vier */
export const nurDezimalG = (t: string): string => t.replace(/[^\d.,]/g, '').slice(0, 6)
const DEZIMAL = /^\d+([.,]\d+)?$/
const alsZahl = (t: string | undefined) => (DEZIMAL.test(t ?? '') ? Number(t!.replace(',', '.')) : NaN)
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
  if (s.art === 'gWeg') return [...s.plaetze.map(() => ''), '']
  if (s.art === 'gDomino' || s.art === 'gZahlen') return s.werte.map(() => '')
  if (s.art === 'gProbe') return Array.from({ length: VERSUCHE_G + 1 }, () => '')
  return (s.art === 'gKreuz' ? s.gleichungen : s.art === 'gLegen' ? s.auswahl : s.links).map(() => '')
}
export function spielLoesungG(s: GleichungSpiel): string[] {
  if (s.art === 'gLegen' || s.art === 'gSchieben') return waageLoesungen(s)[0]
  if (s.art === 'gKreuz') return s.gleichungen.map((g) => (stimmt(g, s.wert) ? 'x' : ''))
  if (s.art === 'gWeg') return [...s.plaetze, String(s.wert)]
  if (s.art === 'gDomino' || s.art === 'gZahlen') return s.werte.map(String)
  return spielStartG(s).map((_, i) => (i ? '' : String(s.wert)))
}
export function spielBereitG(s: GleichungSpiel, ein: string[]): boolean {
  if (s.art === 'gLegen' || s.art === 'gSchieben') return ein.filter(Boolean).length === ANZAHL_G[s.art]
  if (s.art === 'gWeg') return s.plaetze.every((_, i) => ein[i]) && /^\d+$/.test(ein[s.plaetze.length] ?? '')
  if (s.art === 'gDomino') return ein.every(Boolean)
  if (s.art === 'gZahlen') return ein.every((x) => DEZIMAL.test(x))
  return s.art === 'gKreuz' ? ein.some(Boolean) : /^\d+$/.test(ein[0] ?? '')
}
export function spielTextG(s: GleichungSpiel, ein: string[]): string {
  if (s.art === 'gZahl') return `${ein[0]}${s.einheit ? ` ${s.einheit}` : ''}`
  if (s.art === 'gSchloss' || s.art === 'gProbe') return ein[0]
  if (s.art === 'gWeg') return `${ein.slice(0, -1).join(', dann ')}, x = ${ein[ein.length - 1]}`
  if (s.art === 'gDomino' || s.art === 'gZahlen') return und(ein)
  if (s.art === 'gKreuz') return und(s.gleichungen.filter((_, i) => ein[i]))
  return (s.art === 'gLegen' ? s.auswahl : s.links).filter((_, i) => ein[i]).map((g) => `${g} kg`).join(' und ')
}

const sonst = (s: Extract<GleichungSpiel, { wert: number; fehler: GFehler[] }>, w: number): string => (s.art === 'gProbe' ? probeText(s.term, s.ziel, w) : s.art === 'gSchloss' ? '' : s.art === 'gWeg' ? einsetzText(s.gleichung, w) : s.tabelle ? tabellenText(s.tabelle.terme, w) : s.gleichung ? einsetzText(s.gleichung, w) : s.tipp)
export function pruefeSpielG(s: GleichungSpiel, ein: string[]): SpielPruefung {
  if (s.art === 'gKreuz') {
    const falsch = s.gleichungen.some((g, i) => ein[i] && !stimmt(g, s.wert)), fehlt = s.gleichungen.some((g, i) => !ein[i] && stimmt(g, s.wert)), gut = !falsch && !fehlt
    return { richtig: gut, rueck: gut ? '' : falsch ? `Mindestens eine Gleichung stimmt nicht. Setze überall ${s.wert} für x ein.` : 'Was du angekreuzt hast, stimmt. Es fehlt aber noch etwas.', marken: ein.map((x) => (x ? (falsch ? 'fast' as const : 'richtig' as const) : '' as const)) }
  }
  if (s.art === 'gDomino' || s.art === 'gZahlen') {
    const stimmen = s.werte.map((w, i) => alsZahl(ein[i]) === w), i = stimmen.indexOf(false), w = alsZahl(ein[i])
    return { richtig: i < 0, rueck: i < 0 ? '' : (s.art === 'gZahlen' && !i && s.fehler.find((f) => f.wert === w)?.text) || einsetzText(s.gleichungen[i], w), marken: stimmen.map((x) => (x ? 'richtig' as const : 'fast' as const)) }
  }
  if (s.art === 'gWeg') {
    const n = s.plaetze.length, w = alsZahl(ein[n]), karten = s.plaetze.map((p, i) => ein[i] === p), i = karten.indexOf(false), gut = w === s.wert
    const rueck = i >= 0 ? s.falsch[`${i}|${ein[i]}`] ?? '' : gut ? '' : s.fehler.find((f) => f.wert === w)?.text ?? sonst(s, w)
    return { richtig: i < 0 && gut, rueck, marken: [...karten, gut].map((x) => (x ? 'richtig' as const : 'fast' as const)) }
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
