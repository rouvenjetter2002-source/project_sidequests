/*
  Grundoperationen, Stufe 4 «Reihenfolge und Klammern» (siehe docs/GRUNDOPERATIONEN-STUFE-4.md).
  Vier Aufgabentypen: Rechnung schrumpfen, Fehlerjagd im Heft, Klammern setzen, Ziel-Zahl. Je 40 Aufgaben pro Schwierigkeit.
  Die Eingaben sind immer eine Liste von Texten («ein»). Gezeichnet wird in GrundSpiel4.vue.
*/
import { ersetzeSchritt, leseRechnung, rechenkette, rechenText, rechenzeichen, type Rechenstein, type Rechenzeichen } from './grundRechenweg'
import { mische, sammle, von, type SpielMarke, type SpielPruefung } from './grundStufe1'
import type { Aufgabe, GrundSpiel4, Schwierigkeit } from './types'

export const GRUND4_VORLAGEN = ['grund4-schrumpfen', 'grund4-fehler', 'grund4-klammern', 'grund4-ziel'] as const
export type Grund4Vorlage = (typeof GRUND4_VORLAGEN)[number]
type Art<A extends GrundSpiel4['art']> = Extract<GrundSpiel4, { art: A }>
type Steine = Rechenstein[]

const nein = (ein: string[], rueck: string, stellen: number[]): SpielPruefung => ({ richtig: false, rueck, marken: ein.map((_, i) => (stellen.includes(i) ? 'fast' : '')) })
const ja = (ein: string[]): SpielPruefung => ({ richtig: true, rueck: '', marken: ein.map((x): SpielMarke => (x ? 'richtig' : '')) })

export const lies = (text: string): Steine => leseRechnung(text.replace(/\s/g, ''))!
const rechneZwei = (a: number, op: Rechenstein, b: number) => (op === '+' ? a + b : op === '−' ? a - b : op === '·' ? a * b : a / b)
const punkt = (s: Rechenstein | undefined) => s === '·' || s === ':'
const klammer = (s: Rechenstein | undefined) => s === '(' || s === ')'
/** Der Wert einer Rechnung (NaN, wenn sie nicht aufgeht, zum Beispiel durch 0). Läuft beim Würfeln sehr oft, darum kurz und schnell. */
export function wertVon(z: Steine): number {
  let i = 0
  const teil = (): number => {
    const x = z[i++]
    if (x !== '(') return typeof x === 'number' ? x : NaN
    const innen = summe()
    return z[i++] === ')' ? innen : NaN
  }
  const produkt = (): number => { let w = teil(); while (punkt(z[i])) w = rechneZwei(w, z[i++], teil()); return w }
  const summe = (): number => { let w = produkt(); while (z[i] === '+' || z[i] === '−') w = rechneZwei(w, z[i++], produkt()); return w }
  const w = summe()
  return i === z.length && Number.isFinite(w) ? w : NaN
}
const gleich = (a: number, b: number) => Math.abs(a - b) < 1e-9

/* ---------- Rechnung schrumpfen: pro Schritt das Zeichen (seine Stelle in der Zeile) und das Ergebnis ---------- */
/** Warum dieses Zeichen noch nicht drankommt («» = es darf drankommen) */
export function warumNicht(z: Steine, op: number): string {
  const [l, r, vor, nach] = [z[op - 1], z[op + 1], z[op - 2], z[op + 2]]
  if (klammer(l) || klammer(r)) {
    let tiefe = 0
    for (let i = 0; i < op; i++) tiefe += z[i] === '(' ? 1 : z[i] === ')' ? -1 : 0
    return tiefe > 0 ? 'In dieser Klammer steckt noch eine Klammer.' : 'Schau zuerst in die Klammer.'
  }
  if (!punkt(z[op]) && (punkt(vor) || punkt(nach))) return 'Beim orangen Zeichen: Daneben steht ein Zeichen, das vor Plus und Minus drankommt.'
  if (vor !== undefined && rechenzeichen(vor) && punkt(vor) === punkt(z[op])) return `${punkt(vor) ? 'Mal und Geteilt' : 'Plus und Minus'} sind gleich stark. In welche Richtung rechnest du dann?`
  return ''
}
/** Stehen links und rechts vom Zeichen fertige Zahlen? */
const rechenbar = (z: Steine, op: number) => typeof z[op - 1] === 'number' && typeof z[op + 1] === 'number'
/** Rechnet das Stück beim Zeichen «op» aus. Eine Klammer um das Ergebnis fällt weg. */
export function schrumpfe(z: Steine, op: number, wert: number): { zeile: Steine; stelle: number } {
  let [a, b] = [op - 1, op + 1]
  while (z[a - 1] === '(' && z[b + 1] === ')') { a--; b++ }
  return { zeile: ersetzeSchritt(z, { operator: op, von: a, bis: b, tiefe: 0, zeichen: z[op] as Rechenzeichen, text: '', wert }), stelle: a }
}
/** Die sichtbaren Zeilen. «stelle» ist der Platz der Eingabe (−1 in der ersten Zeile). */
export function schrumpfZeilen(s: Art<'schrumpfen'>, ein: string[]): { zeile: Steine; stelle: number }[] {
  const aus = [{ zeile: lies(s.text), stelle: -1 }]
  for (let i = 0; i < ein.length; i += 2) {
    if (!ein[i] || !rechenbar(aus[aus.length - 1].zeile, Number(ein[i]))) break
    aus.push(schrumpfe(aus[aus.length - 1].zeile, Number(ein[i]), ein[i + 1] ? Number(ein[i + 1].replace('−', '-')) : NaN))
    if (!ein[i + 1]) break
  }
  return aus
}
/** Der Weg, wie ihn eine Lehrperson aufschreibt: innerste Klammer, dann Punkt vor Strich, von links */
export function musterSchritte(text: string): { op: number; wert: number; stueck: string }[] {
  const kette = rechenkette(lies(text))!
  return kette.slice(0, -1).map((z, i) => {
    const naechste = rechenText(kette[i + 1])
    const op = z.findIndex((x, k) => rechenzeichen(x) && typeof z[k - 1] === 'number' && typeof z[k + 1] === 'number' && !warumNicht(z, k) && rechenText(schrumpfe(z, k, rechneZwei(z[k - 1] as number, x, z[k + 1] as number)).zeile) === naechste)
    return { op, wert: rechneZwei(z[op - 1] as number, z[op], z[op + 1] as number), stueck: `${z[op - 1]} ${z[op]} ${z[op + 1]}` }
  })
}
function pruefeSchrumpfen(s: Art<'schrumpfen'>, ein: string[]): SpielPruefung {
  let z = lies(s.text)
  for (let i = 0; i < ein.length; i += 2) {
    const op = Number(ein[i])
    const grund = warumNicht(z, op)
    if (grund) return nein(ein, grund, [i])
    const w = rechneZwei(z[op - 1] as number, z[op], z[op + 1] as number)
    if (Number(ein[i + 1]) !== w) return nein(ein, 'Das richtige Stück hast du gewählt. Das orange Ergebnis stimmt aber nicht.', [i + 1])
    z = schrumpfe(z, op, w).zeile
  }
  return ja(ein)
}

/* ---------- Fehlerjagd: Nummer der Zeile («0» = alles stimmt) und das richtige Ergebnis ---------- */
const fehlerWert = (s: Art<'fehler'>) => wertVon(lies(s.zeilen[0]))
function pruefeFehler(s: Art<'fehler'>, ein: string[]): SpielPruefung {
  const wahl = Number(ein[0])
  if (wahl === s.falsch) return wahl === 0 || Number(ein[1]) === fehlerWert(s) ? ja(ein) : nein(ein, 'Die falsche Zeile hast du gefunden. Rechne ab der Zeile darüber neu.', [1])
  if (wahl === 0) return nein(ein, 'Eine Zeile gibt nicht mehr gleich viel. Vergleiche jede Zeile mit der Zeile darüber.', [0])
  return nein(ein, s.falsch > 0 && wahl > s.falsch ? 'Der Fehler kommt schon früher.' : 'Diese Zeile passt zur Zeile darüber. Prüfe auch die anderen.', [0])
}

/* ---------- Klammern setzen: pro Klammer «erste-letzte» Zahl ---------- */
export function mitKlammern(s: Art<'klammern'>, paare: string[]): Steine {
  const p = paare.filter(Boolean).map((x) => x.split('-').map(Number))
  return s.zahlen.flatMap((n, i): Steine => [
    ...(i ? [s.ops[i - 1]] : []), ...p.filter(([a]) => a === i).map((): Rechenstein => '('), n, ...p.filter(([, b]) => b === i).map((): Rechenstein => ')'),
  ])
}
/** Alle sinnvollen Klammern: mindestens zwei Zahlen, aber nicht alle */
export const klammerPaare = (n: number) => Array.from({ length: n }, (_, a) => Array.from({ length: n - a - 1 }, (_, k) => `${a}-${a + k + 1}`)).flat().filter((p) => p !== `0-${n - 1}`)
/** Zwei Klammern dürfen nebeneinander oder ineinander stehen, sich aber nicht überschneiden */
export function klammernPassen(p: string, q: string): boolean {
  const [[a, b], [c, d]] = [p, q].map((x) => x.split('-').map(Number))
  return p !== q && (b < c || d < a || (a <= c && d <= b) || (c <= a && b <= d))
}
export function klammerWahl(s: Art<'klammern'>): string[][] {
  const p = klammerPaare(s.zahlen.length)
  return s.anzahl === 1 ? p.map((x) => [x]) : p.flatMap((x, i) => p.slice(i + 1).filter((y) => klammernPassen(x, y)).map((y) => [x, y]))
}
export const klammerLoesung = (s: Art<'klammern'>) => klammerWahl(s).find((p) => gleich(wertVon(mitKlammern(s, p)), s.ziel))!
const zahlText = (w: number) => (Number.isInteger(w) ? String(w).replace('-', '−') : '')
function pruefeKlammern(s: Art<'klammern'>, ein: string[]): SpielPruefung {
  const w = wertVon(mitKlammern(s, ein))
  if (gleich(w, s.ziel)) return ja(ein)
  const mehrere = s.anzahl > 1
  const ohne = wertVon(mitKlammern(s, []))
  const unnuetz = ein.findIndex((_, i) => gleich(w, wertVon(mitKlammern(s, ein.filter((_, k) => k !== i)))))
  if (gleich(w, ohne)) return nein(ein, `${mehrere ? 'Diese Klammern ändern' : 'Diese Klammer ändert'} nichts. Es gibt gleich viel wie ohne Klammer.`, ein.map((_, i) => i))
  if (mehrere && unnuetz >= 0) return nein(ein, 'Eine deiner Klammern ändert nichts. Setze sie an einen anderen Ort.', [unnuetz])
  return nein(ein, `${zahlText(w) ? `So gibt es ${zahlText(w)}.` : 'So geht die Rechnung nicht auf.'} Gesucht ist ${s.ziel}.`, ein.map((_, i) => i))
}

/* ---------- Ziel-Zahl: «ein» ist die gebaute Rechnung, Stein für Stein ---------- */
const offen = (ein: string[]) => ein.filter((x) => x === '(').length - ein.filter((x) => x === ')').length
/** Darf dieser Stein jetzt kommen? */
export function steinPasst(s: { zahlen: number[] }, ein: string[], stein: string): boolean {
  const vor = ein.at(-1)
  const nachZahl = vor !== undefined && (/\d/.test(vor) || vor === ')')
  if (/\d/.test(stein)) return !nachZahl && !ein.includes(stein) && s.zahlen.includes(Number(stein))
  if (stein === '(') return !nachZahl && offen(ein) < 2
  if (stein === ')') return nachZahl && offen(ein) > 0
  return nachZahl && s.zahlen.some((n) => !ein.includes(String(n)))
}
const zielSteine = (ein: string[]) => ein.map((x) => (/\d/.test(x) ? Number(x) : x) as Rechenstein)
const istZiel = (s: Art<'zielzahl'>, ein: string[]) => gleich(wertVon(zielSteine(ein)), s.ziel)
function pruefeZiel(s: Art<'zielzahl'>, ein: string[]): SpielPruefung {
  if (istZiel(s, ein)) return ja(ein)
  const w = wertVon(zielSteine(ein))
  const zahl = zahlText(w)
  if (!zahl) return nein(ein, `Deine Rechnung geht nicht auf. Gesucht ist ${s.ziel}.`, [])
  if (!ein.includes('(')) {
    const basis: Art<'klammern'> = { art: 'klammern', zahlen: ein.filter((x) => /\d/.test(x)).map(Number), ops: ein.filter((x) => !/\d/.test(x)) as Rechenzeichen[], ziel: s.ziel, anzahl: 1 }
    if (klammerLoesung(basis)) return nein(ein, `Deine Rechnung gibt ${zahl}, denn Mal und Geteilt kommen zuerst. Was hilft, damit ein anderes Stück zuerst drankommt?`, [])
  }
  return nein(ein, `Deine Rechnung gibt ${zahl}. Gesucht ist ${s.ziel}.`, [])
}

/* ---------- Start, Lösung, Text, Prüfen ---------- */
export function spielStart4(s: GrundSpiel4): string[] {
  if (s.art === 'schrumpfen') return Array(2 * lies(s.text).filter(rechenzeichen).length).fill('')
  if (s.art === 'fehler') return ['', '']
  return s.art === 'klammern' ? Array(s.anzahl).fill('') : []
}
export function spielLoesung4(s: GrundSpiel4): string[] {
  if (s.art === 'schrumpfen') return musterSchritte(s.text).flatMap((x) => [String(x.op), String(x.wert)])
  if (s.art === 'fehler') return s.falsch ? [String(s.falsch), String(fehlerWert(s))] : ['0', '']
  return s.art === 'klammern' ? klammerLoesung(s) : lies(s.muster).map(String)
}
export function spielBereit4(s: GrundSpiel4, ein: string[]): boolean {
  /* Neben dem gewählten Zeichen steht noch eine Klammer: So geht es nicht weiter, das Kind darf prüfen und bekommt den Tipp */
  if (s.art === 'schrumpfen') { const l = schrumpfZeilen(s, ein); const op = ein[2 * (l.length - 1)]; if (op && !rechenbar(l[l.length - 1].zeile, Number(op))) return true }
  if (s.art === 'fehler') return ein[0] === '0' || (!!ein[0] && !!ein[1])
  if (s.art === 'zielzahl') return s.zahlen.every((n) => ein.includes(String(n))) && offen(ein) === 0
  return ein.length > 0 && ein.every((x) => x !== '' && x !== '-')
}
export function spielText4(s: GrundSpiel4, ein: string[]): string {
  if (s.art === 'schrumpfen') return schrumpfZeilen(s, ein).map((z) => rechenText(z.zeile).replace(/NaN/g, '?').replace(/-/g, '−')).join(' = ')
  if (s.art === 'fehler') return ein[0] === '0' ? 'Alles stimmt' : `Zeile ${Number(ein[0]) + 1 || '?'}, richtiges Ergebnis: ${ein[1] || '?'}`
  if (s.art === 'klammern') return `${rechenText(mitKlammern(s, ein))} = ${s.ziel}`
  return ein.length ? rechenText(zielSteine(ein)) : '?'
}
export function pruefeSpiel4(s: GrundSpiel4, ein: string[]): SpielPruefung {
  if (s.art === 'schrumpfen') return pruefeSchrumpfen(s, ein)
  if (s.art === 'fehler') return pruefeFehler(s, ein)
  return s.art === 'klammern' ? pruefeKlammern(s, ein) : pruefeZiel(s, ein)
}

/* ---------- Aufgaben ---------- */
type Zufall = () => number
const eine = <T,>(z: Zufall, l: readonly T[]): T => l[von(z, 0, l.length - 1)]
/** Setzt Zahlen in ein Muster ein: neben Mal und Geteilt kleine, sonst grössere */
function fuelle(z: Zufall, muster: string): string {
  const m = muster.replace(/ /g, '')
  return muster.replace(/[a-g]/g, (b) => {
    const i = m.indexOf(b)
    if (m[i + 1] === ':') return String(von(z, 12, 72))
    if ('·:'.includes(m[i - 1] ?? 'x') || m[i + 1] === '·') return String(von(z, 2, 9))
    return String(m[i + 1] === '−' ? von(z, 11, 60) : von(z, 2, 24))
  })
}
/** Alle Zwischenergebnisse sind ganze Zahlen von 1 bis 200, und jede Zahl ist mindestens 2 */
function saubere(text: string): Steine[] | null {
  const kette = rechenkette(lies(text))
  return kette?.every((z) => z.every((x) => typeof x !== 'number' || (Number.isInteger(x) && x >= 1 && x <= 200))) ? kette : null
}
/** Ergebnis, wenn man stur von links nach rechts rechnet und Klammern übersieht */
function stur(text: string): number {
  const s = lies(text).filter((x) => !klammer(x))
  let w = s[0] as number
  for (let i = 1; i < s.length; i += 2) w = rechneZwei(w, s[i], s[i + 1] as number)
  return w
}
const MUSTER: Record<Schwierigkeit, string[]> = {
  1: ['a − b · c', 'a + b · c', 'a − b + c', 'a + b : c', 'a − b : c', 'a − b · c', 'a : b · c'],
  2: ['a − b · (c + d)', 'a + b · (c − d)', 'a · b + c · d', 'a − (b + c) : d', 'a : (b − c) + d', 'a · b − c : d', 'a · (b − c) + d'],
  3: ['a + b · (c − d · (e + f))', 'a − (b + c · (d − e)) : f', '(a − b · (c + d)) · e + f', 'a · (b − (c + d) : e) − f', 'a − b · (c − (d + e) : f)'],
}

function schrumpfen(s: Schwierigkeit): GrundSpiel4[] {
  return sammle<GrundSpiel4>(1300 + s, (z, i) => {
    const text = fuelle(z, MUSTER[s][i % MUSTER[s].length])
    if (!saubere(text) || wertVon(lies(text)) === lies(text)[0]) return null
    return i % 7 !== 2 && stur(text) === wertVon(lies(text)) && s > 1 ? null : { art: 'schrumpfen', text }
  })
}

/** Falsche Schritte an dieser Zeile: das Stück, das noch nicht dran ist, trotzdem gerechnet */
function denkfehler(z: Steine): { zeile: Steine; grund: string }[] {
  const aus: { zeile: Steine; grund: string }[] = []
  z.forEach((op, i) => {
    if (!rechenzeichen(op)) return
    const [a, b] = [z[i - 1], z[i + 1]]
    if (typeof a === 'number' && typeof b === 'number' && warumNicht(z, i)) {
      const w = rechneZwei(a, op, b)
      if (Number.isInteger(w) && w > 0) aus.push({ zeile: schrumpfe(z, i, w).zeile, grund: `wurde ${a} ${op} ${b} zu früh gerechnet` })
    }
    /* «50 − (20 − 8)» wird zu «50 − 20 − 8»: nur bei einer einfachen Klammer nach Minus */
    if (op === '−' && b === '(' && z[i + 5] === ')' && !punkt(z[i + 3]) && !punkt(z[i + 6])) aus.push({ zeile: z.filter((_, k) => k !== i + 1 && k !== i + 5), grund: 'ist die Klammer verschwunden, ohne dass sie ausgerechnet wurde' })
  })
  return aus
}
const FEHLER_MUSTER: Record<Schwierigkeit, string[]> = {
  1: ['a + b · c', 'a · b + c · d', 'a − b · c', 'a · b − c + d', 'a − b + c', 'a + b · c − d'],
  2: ['a − b · (c + d)', 'a + b · (c − d)', 'a · (b − c) + d', 'a − b · (c − d)', '(a + b) · c − d'],
  3: ['a − (b − c) + d', 'a − b · (c − d) + e', 'a − (b + c) − d · e', 'a + b · (c − d) − e', 'a − (b − c) + d · e'],
}
function fehlerjagd(s: Schwierigkeit): GrundSpiel4[] {
  return sammle<GrundSpiel4>(1400 + s, (z, i) => {
    const text = fuelle(z, eine(z, FEHLER_MUSTER[s]))
    const kette = saubere(text)
    if (!kette) return null
    if (s > 1 && i % 5 === 4) return { art: 'fehler', zeilen: kette.map(rechenText), falsch: 0, grund: '' }
    /* Bis «ab» ist alles richtig, dann kommt der Denkfehler, danach geht es richtig weiter */
    const ab = i % 2 ? 1 : 0
    const falsche = kette[ab] ? denkfehler(kette[ab]) : []
    if (!falsche.length) return null
    const f = s === 3 && ab === 0 ? falsche.find((x) => x.grund.includes('Klammer')) : eine(z, falsche)
    const rest = f && rechenkette(f.zeile)
    if (!rest || rest.some((l) => l.some((x) => typeof x === 'number' && (!Number.isInteger(x) || x < 1 || x > 999)))) return null
    return wertVon(f.zeile) === wertVon(lies(text)) ? null : { art: 'fehler', zeilen: [...kette.slice(0, ab + 1), ...rest].map(rechenText), falsch: ab + 1, grund: f.grund }
  })
}

function klammern(s: Schwierigkeit): GrundSpiel4[] {
  return sammle<GrundSpiel4>(1500 + s, (z) => {
    const n = s === 1 ? 4 : s === 2 ? 5 : eine(z, [4, 5])
    const ops = Array.from({ length: n - 1 }, () => eine(z, s === 1 ? (['+', '·', '−', '+'] as const) : (['+', '−', '·', ':', '·'] as const)))
    if (!ops.some(punkt) || ops.every(punkt) || ops.filter((o) => o === ':').length > 1 || ops.filter(punkt).length > 2) return null
    const zahlen = ops.concat('+').map((o, i) => (punkt(o) || punkt(ops[i - 1]) ? von(z, 2, 9) : von(z, 2, 24)))
    zahlen[0] = von(z, 3, s === 1 ? 30 : 60)
    const spiel: Art<'klammern'> = { art: 'klammern', zahlen, ops, ziel: 0, anzahl: s === 3 ? 2 : 1 }
    const ohne = wertVon(mitKlammern(spiel, []))
    if (!Number.isInteger(ohne) || ohne < 1) return null
    const wahl = eine(z, klammerWahl(spiel))
    const ziel = saubere(rechenText(mitKlammern(spiel, wahl))) ? wertVon(mitKlammern(spiel, wahl)) : 0
    if (ziel < 2 || gleich(ziel, ohne)) return null
    const einzeln = klammerPaare(n).map((p) => wertVon(mitKlammern(spiel, [p])))
    if (s === 3 && einzeln.some((w) => gleich(w, ziel))) return null
    /* Höchstens zwei Lösungen, damit man nicht zufällig trifft */
    return klammerWahl(spiel).filter((p) => gleich(wertVon(mitKlammern(spiel, p)), ziel)).length > (s === 1 ? 1 : 2) ? null : { ...spiel, ziel }
  })
}

const ALLE_OPS = ['+', '−', '·', ':'] as const
/** Alle Reihenfolgen einer Liste */
const reihenfolgen = <T,>(l: T[]): T[][] => (l.length < 2 ? [l] : l.flatMap((x, i) => reihenfolgen([...l.slice(0, i), ...l.slice(i + 1)]).map((r) => [x, ...r])))
/** Schnell gerechnet ohne Klammern: Punkt vor Strich. «nurStrich»: nur Plus und Minus sind erlaubt. */
function ohneKlammerLoesbar(zahlen: number[], ziel: number, nurStrich = false): boolean {
  const ops = nurStrich ? 2 : 4
  const rek = (r: number[], i: number, summe: number, glied: number): boolean => {
    if (i === r.length) return gleich(summe + glied, ziel)
    for (let o = 0; o < ops; o++) {
      const n = r[i]
      if (o === 0 ? rek(r, i + 1, summe + glied, n) : o === 1 ? rek(r, i + 1, summe + glied, -n) : rek(r, i + 1, summe, o === 2 ? glied * n : glied / n)) return true
    }
    return false
  }
  return reihenfolgen(zahlen).some((r) => rek(r, 1, 0, r[0]))
}
const ZIEL_MUSTER: Record<Schwierigkeit, string[]> = {
  1: ['a + b · c', 'a · b − c', 'a · b + c', 'a : b + c', 'a − b · c', 'a · b : c'],
  2: ['(a + b) · c', '(a − b) · c', '(a + b) : c', 'a : (b − c)', 'a · (b − c)', 'a : (b + c)', '(a − b) : c'],
  3: ['(a + b) · (c − d)', 'a · b : (c − d)', '(a + b) · c − d', 'a · (b + c) − d', '(a − b) · c + d', 'a : (b − c) + d', '(a + b − c) · d', '(a + b) · c : d'],
}
function zielzahl(s: Schwierigkeit): GrundSpiel4[] {
  return sammle<GrundSpiel4>(1600 + s, (z, i) => {
    const vorlage = ZIEL_MUSTER[s][i % ZIEL_MUSTER[s].length]
    const muster = vorlage.replace(/[a-d]/g, () => String(von(z, 2, z() < 0.3 ? 24 : 9)))
    const zahlen = lies(muster).filter((x): x is number => typeof x === 'number')
    const kette = saubere(muster)
    const ziel = kette ? wertVon(kette[0]) : 0
    if (!kette || (s > 1 && kette.some((l) => l.includes(1))) || new Set(zahlen).size < zahlen.length || ziel < 2 || ziel > (s === 1 ? 80 : 100) || zahlen.includes(ziel)) return null
    if (s === 1 ? ohneKlammerLoesbar(zahlen, ziel, true) : ohneKlammerLoesbar(zahlen, ziel)) return null
    return { art: 'zielzahl', zahlen: mische(z, zahlen), ziel, muster }
  })
}
const ERZEUGER: Record<Grund4Vorlage, (s: Schwierigkeit) => GrundSpiel4[]> = { 'grund4-schrumpfen': schrumpfen, 'grund4-fehler': fehlerjagd, 'grund4-klammern': klammern, 'grund4-ziel': zielzahl }

export const ketteText = (text: string) => rechenkette(lies(text))!.map(rechenText).join(' = ')
function texte(s: GrundSpiel4): { frage: string; weg: string; hinweise: string[] } {
  if (s.art === 'schrumpfen') return {
    frage: 'Tippe auf das Rechenzeichen, das als nächstes drankommt, und rechne das Stück aus.',
    weg: `${ketteText(s.text)}.`,
    hinweise: ['Gibt es eine Klammer? Gibt es Mal oder Geteilt?', 'Zuerst die Klammer, dann Mal und Geteilt, dann Plus und Minus. Sonst von links nach rechts.', `Beginne mit ${musterSchritte(s.text)[0].stueck}.`],
  }
  if (s.art === 'fehler') return {
    frage: 'Welche Zeile ist als erste falsch? Schreibe auch das richtige Ergebnis.',
    weg: s.falsch ? `In Zeile ${s.falsch + 1} ${s.grund}. Richtig: ${ketteText(s.zeilen[0])}.` : `Jede Zeile gibt gleich viel: ${ketteText(s.zeilen[0])}.`,
    hinweise: ['Was hat sich von einer Zeile zur nächsten verändert?', 'Prüfe bei jeder Zeile: Wurde das Richtige zuerst gerechnet?', `In der ersten Zeile kommt ${musterSchritte(s.zeilen[0])[0].stueck} zuerst dran.`],
  }
  if (s.art === 'klammern') {
    const l = klammerLoesung(s)
    return {
      frage: s.anzahl === 1 ? 'Setze eine Klammer, damit die Rechnung stimmt.' : 'Setze zwei Klammern, damit die Rechnung stimmt.',
      weg: `${ketteText(rechenText(mitKlammern(s, l)))}.`,
      hinweise: ['Ist das Ergebnis ohne Klammer zu gross oder zu klein?', 'Eine Klammer hilft dort, wo ein Stück früher drankommen soll als sonst.', `Ohne Klammer gibt es ${wertVon(mitKlammern(s, []))}. Welches Stück soll früher drankommen?`],
    }
  }
  const erstes = musterSchritte(s.muster)[0].stueck
  return {
    frage: `Baue eine Rechnung, die ${s.ziel} gibt. Brauche jede Zahl genau einmal.`,
    weg: `Zum Beispiel: ${ketteText(s.muster)}.`,
    hinweise: ['Welche zwei Zahlen bringen dich schon in die Nähe des Ziels?', s.muster.includes('(') ? 'Du brauchst eine Klammer. Überlege rückwärts: Mit welcher deiner Zahlen könntest du am Schluss rechnen?' : 'Du brauchst keine Klammer. Probiere zuerst eine Malrechnung oder eine Geteiltrechnung aus.', `Rechne zuerst ${erstes}.`],
  }
}

/** Das Stück, das zuerst drankommt */
export const ersterSchritt = (text: string) => musterSchritte(text)[0].stueck

export function grundStufe4(vorlage: Grund4Vorlage): Aufgabe[] {
  return ([1, 2, 3] as Schwierigkeit[]).flatMap((schwierigkeit) => ERZEUGER[vorlage](schwierigkeit).map((spiel, i): Aufgabe => {
    const { frage, weg: rechenweg, hinweise } = texte(spiel)
    const weg = rechenweg.replace(/ ([+−·:]) /g, '\u00a0$1\u00a0')
    return {
      id: `${vorlage}-${schwierigkeit}-${i}`, vorlage, themaId: 'm1', stufe: 4, schwierigkeit,
      frage, bild: null, antworten: [{ text: spielText4(spiel, spielLoesung4(spiel)), feedback: weg }], richtig: 0, mischen: false, hinweise, spiel,
      erklaerung: { schritte: [{ titel: 'So geht es', text: weg, bild: null }], merke: hinweise[1], merkeBild: null, kontrolle: weg },
    }
  }))
}

/* ---------- Als Frage mit vier Antworten (Live-Quiz und Wandtafel) ---------- */
/** Falsche Ergebnisse, die durch falsche Reihenfolge entstehen */
export function irrwege(text: string): number[] {
  const kette = rechenkette(lies(text))!
  return [...kette.flatMap((z) => denkfehler(z).map((f) => wertVon(f.zeile))), stur(text)]
}
function wahl(s: GrundSpiel4, nr: number): { frage: string; antworten: string[]; weg?: string } {
  if (s.art === 'schrumpfen' || s.art === 'fehler') {
    const text = s.art === 'fehler' ? s.zeilen[0] : s.text
    const w = wertVon(lies(text))
    const falsch = [...new Set([...irrwege(text), w + 10, w - 2, w + 2, w + 1])].filter((x) => x !== w && Number.isInteger(x) && x > 0 && x < 1000).slice(0, 3)
    return { frage: `Wie viel ist ${text}?`, antworten: [w, ...falsch].map(String), weg: `${ketteText(text)}.` }
  }
  const verschiedene = (richtig: string, andere: string[]) => {
    const l = [...new Set(andere)].filter((x) => x !== richtig)
    const start = nr % Math.max(1, l.length - 2)
    return [richtig, ...l.slice(start, start + 3)]
  }
  if (s.art === 'klammern') {
    const l = klammerLoesung(s)
    const p = klammerPaare(s.zahlen.length)
    const andere = [...klammerWahl(s), ...p.map((x) => [x]), []].map((x) => mitKlammern(s, x)).filter((x) => !gleich(wertVon(x), s.ziel)).map(rechenText)
    /* Lieber Rechnungen, die ganz aufgehen */
    const gute = andere.filter((x) => saubere(x))
    return { frage: `Welche Rechnung gibt ${s.ziel}?`, antworten: verschiedene(rechenText(mitKlammern(s, l)), new Set(gute).size < 3 ? [...gute, ...andere].slice(0, gute.length + 3) : gute) }
  }
  const zahlen = lies(s.muster).filter((x): x is number => typeof x === 'number')
  const andere = [s.muster, s.muster.replace(/[()]/g, '')].flatMap((m) => reihenfolgen(zahlen).map((r) => { let k = 0; return m.replace(/\d+/g, () => String(r[k++])) })).filter((x) => { const w = wertVon(lies(x)); return Number.isInteger(w) && w > 0 && w !== s.ziel })
  if (new Set(andere).size < 3) andere.push(...ALLE_OPS.slice(0, 3).map((o) => s.muster.replace(/[+−·:]/, o)).filter((x) => !gleich(wertVon(lies(x)), s.ziel)), zahlen.join(' + '), zahlen.join(' · '))
  return { frage: `Welche Rechnung gibt ${s.ziel}?`, antworten: verschiedene(s.muster, andere) }
}

export function grundStufe4Auswahl(): Aufgabe[] {
  return GRUND4_VORLAGEN.flatMap((v) => grundStufe4(v)).map((a, i): Aufgabe => {
    const { spiel, ...rest } = a
    const w = wahl(spiel as GrundSpiel4, i)
    const weg = w.weg ?? a.antworten[0].feedback.replace(/\u00a0/g, ' ').replace('Zum Beispiel: ', '')
    return {
      ...rest, id: `${a.id}-wahl`, frage: w.frage, richtig: 0, mischen: true,
      antworten: w.antworten.map((text, n) => ({ text, feedback: n ? 'Das passt nicht. Achte auf die Reihenfolge.' : weg })),
      erklaerung: { ...a.erklaerung, schritte: [{ titel: 'So geht es', text: weg, bild: null }], kontrolle: weg },
    }
  })
}
