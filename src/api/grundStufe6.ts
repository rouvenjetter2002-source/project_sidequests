/*
  Grundoperationen, Stufe 6 «Rückwärts denken» (siehe docs/GRUNDOPERATIONEN-STUFE-6.md).
  Vier Aufgabentypen: Rechenmaschine, Zahlenschloss, Waage, Symbolrätsel. Je 40 Aufgaben pro Schwierigkeit.
  Die Eingaben sind immer eine Liste von Zahlen als Text («ein»). Gezeichnet wird in GrundSpiel6.vue.
*/
import { mische, sammle, von, type SpielMarke, type SpielPruefung } from './grundStufe1'
import type { Aufgabe, GrundSpiel6, SchlossSatz, Schwierigkeit, SymbolZeile } from './types'

export const GRUND6_VORLAGEN = ['grund6-maschine', 'grund6-schloss', 'grund6-waage', 'grund6-symbole'] as const
export type Grund6Vorlage = (typeof GRUND6_VORLAGEN)[number]
type Art<A extends GrundSpiel6['art']> = Extract<GrundSpiel6, { art: A }>
type Station = Art<'maschine'>['stationen'][number]
type Zufall = () => number

const nein = (ein: string[], rueck: string, stellen: number[]): SpielPruefung => ({ richtig: false, rueck, marken: ein.map((_, i) => (stellen.includes(i) ? 'fast' : '')) })
const ja = (ein: string[]): SpielPruefung => ({ richtig: true, rueck: '', marken: ein.map((): SpielMarke => 'richtig') })
const minus = (n: number) => String(n).replace('-', '−')
const reihung = (l: (string | number)[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} und ${l.at(-1)}`)
const mehr = (n: number, eins: string, viele: string) => `${n} ${n === 1 ? eins : viele}`

/* ---------- Rechenmaschine ---------- */
export const GEGEN = { '+': '−', '−': '+', '·': ':', ':': '·' } as const
const WORT = { '+': 'Plus', '−': 'Minus', '·': 'Mal', ':': 'Geteilt' } as const
const rechne = (a: number, { zeichen, zahl }: Station) => (zeichen === '+' ? a + zahl : zeichen === '−' ? a - zahl : zeichen === '·' ? a * zahl : a / zahl)
/** Alle Zahlen vom Start bis zum Ergebnis */
export const lauf = (s: Art<'maschine'>) => s.stationen.reduce((l, st) => [...l, rechne(l[l.length - 1], st)], [s.start])
export const maschinenZiel = (s: Art<'maschine'>) => lauf(s).at(-1)!
function pruefeMaschine(s: Art<'maschine'>, ein: string[]): SpielPruefung {
  const soll = lauf(s)
  for (let i = ein.length - 1; i >= 0; i--) {
    if (Number(ein[i]) === soll[i]) continue
    const st = s.stationen[i]
    return nein(ein, Number(ein[i]) === rechne(soll[i + 1], st) ? `Du gehst rückwärts. Was ist das Gegenteil von ${WORT[st.zeichen]}?` : 'Rechne vom orangen Kästchen aus vorwärts. Kommst du zur nächsten Zahl?', [i])
  }
  return ja(ein)
}
const regelWert = (s: Art<'regel'>, x: number, mal: number, zahl: number) => x * mal + (s.zeichen === '+' ? zahl : -zahl)
function pruefeRegel(s: Art<'regel'>, ein: string[]): SpielPruefung {
  const [mal, zahl] = ein.map(Number)
  const falsch = s.paare.find(([x, y]) => regelWert(s, x, mal, zahl) !== y)
  if (!falsch) return ja(ein)
  const gut = s.paare.find(([x, y]) => regelWert(s, x, mal, zahl) === y)
  const wert = minus(regelWert(s, falsch[0], mal, zahl))
  return nein(ein, gut ? `Bei ${gut[0]} stimmt deine Maschine. Bei ${falsch[0]} kommt aber ${wert} heraus statt ${falsch[1]}.` : `Bei ${falsch[0]} kommt mit deiner Maschine ${wert} heraus statt ${falsch[1]}.`, [0, 1])
}

/* ---------- Zahlenschloss ---------- */
export function satzPasst(k: SchlossSatz, n: number): boolean {
  const [z, e] = [Math.floor(n / 10), n % 10]
  switch (k.art) {
    case 'zwischen': return n > k.a && n < k.b
    case 'teilbar': return n % k.a === 0
    case 'rest': return n % k.a === k.b
    case 'quadrat': return Number.isInteger(Math.sqrt(n))
    case 'gerade': return n % 2 === k.a
    case 'summe': return z + e === k.a
    case 'mal': return k.b ? e === z * k.a : z === e * k.a
    case 'groesser': return k.b ? e - z === k.a : z - e === k.a
    case 'tausch': return e * 10 + z - n === k.a
  }
}
export function satzText(k: SchlossSatz): string {
  switch (k.art) {
    case 'zwischen': return `Der Code liegt zwischen ${k.a} und ${k.b}.`
    case 'teilbar': return `Der Code ist durch ${k.a} teilbar.`
    case 'rest': return `Teilst du den Code durch ${k.a}, bleibt Rest ${k.b}.`
    case 'quadrat': return 'Der Code ist eine Quadratzahl.'
    case 'gerade': return `Der Code ist eine ${k.a ? 'ungerade' : 'gerade'} Zahl.`
    case 'summe': return `Beide Ziffern geben zusammen ${k.a}.`
    case 'mal': return `Die ${k.b ? 'zweite' : 'erste'} Ziffer ist ${k.a === 2 ? 'doppelt' : 'dreimal'} so gross wie die ${k.b ? 'erste' : 'zweite'}.`
    case 'groesser': return `Die ${k.b ? 'zweite' : 'erste'} Ziffer ist um ${k.a} grösser als die ${k.b ? 'erste' : 'zweite'}.`
    case 'tausch': return `Vertauschst du die Ziffern, wird die Zahl um ${Math.abs(k.a)} ${k.a > 0 ? 'grösser' : 'kleiner'}.`
  }
}
const alleCodes = Array.from({ length: 90 }, (_, i) => i + 10)
export const passende = (saetze: SchlossSatz[]) => alleCodes.filter((n) => saetze.every((k) => satzPasst(k, n)))
const eindeutig = (saetze: SchlossSatz[]) => passende(saetze).length === 1 && saetze.every((_, i) => passende(saetze.filter((_, k) => k !== i)).length > 1)

/* ---------- Waage ---------- */
type Schale = Art<'waage'>['links']
const schaleWert = (s: Schale, wert: number) => s.wuerfel * wert + s.kg
export const schaleText = (s: Schale) => [s.wuerfel ? mehr(s.wuerfel, 'Würfel', 'Würfel') : '', s.kg ? `${s.kg} kg` : ''].filter(Boolean).join(' und ')
/** Seite mit mehr Würfeln zuerst */
const sortiert = (s: Art<'waage'>): [Schale, Schale] => (s.links.wuerfel > s.rechts.wuerfel ? [s.links, s.rechts] : [s.rechts, s.links])
export function waageRest(s: Art<'waage'>) {
  const [viel, wenig] = sortiert(s)
  return { viel, wenig, wuerfel: viel.wuerfel - wenig.wuerfel, kg: wenig.kg - viel.kg }
}
function pruefeWaage(s: Art<'waage'>, ein: string[]): SpielPruefung {
  const [zahl, r] = [Number(ein[0]), waageRest(s)]
  if (zahl * r.wuerfel === r.kg) return ja(ein)
  if (zahl === r.kg) return nein(ein, 'So schwer sind mehrere Würfel zusammen. Gesucht ist ein Würfel.', [0])
  if (zahl * r.viel.wuerfel === r.wenig.kg || zahl * r.wuerfel === r.wenig.kg) return nein(ein, 'Neben den Würfeln liegt noch ein Gewicht.', [0])
  if (r.wenig.wuerfel && zahl * r.viel.wuerfel === r.kg) return nein(ein, 'Auf beiden Seiten liegen Würfel. Nimm überall gleich viele weg.', [0])
  return nein(ein, `Setze deine Zahl ein: Links wären es ${schaleWert(s.links, zahl)} kg, rechts ${schaleWert(s.rechts, zahl)} kg.`, [0])
}
export const tauschText = (s: Art<'tausch'>) => `${mehr(s.kugeln, 'Kugel', 'Kugeln')}${s.plus ? ` und ${s.plus} kg` : ''}`
function pruefeTausch(s: Art<'tausch'>, ein: string[]): SpielPruefung {
  const [kugel, wuerfel] = ein.map(Number)
  const unten = s.wuerfel * wuerfel + s.kugelnDazu * kugel
  if (wuerfel !== s.kugeln * kugel + s.plus) return nein(ein, `Die obere Waage stimmt noch nicht. Ein Würfel ist so schwer wie ${tauschText(s)}.`, [1])
  return unten === s.kg ? ja(ein) : nein(ein, `Oben stimmt es. Unten wären es aber ${unten} kg statt ${s.kg} kg.`, [0, 1])
}

/* ---------- Symbolrätsel ---------- */
export const SYMBOLE = ['●', '▲', '■']
const zeilenWert = (z: SymbolZeile, w: number[]) => z.zeichen.slice(1).reduce((a, x) => (z.op === '+' ? a + w[x] : z.op === '−' ? a - w[x] : a * w[x]), w[z.zeichen[0]])
export const zeileText = (z: SymbolZeile) => `${z.zeichen.map((x) => SYMBOLE[x]).join(` ${z.op} `)} = ${z.ergebnis}`
function pruefeSymbole(s: Art<'symbole'>, ein: string[]): SpielPruefung {
  const w = ein.map(Number)
  const i = s.zeilen.findIndex((z) => zeilenWert(z, w) !== z.ergebnis)
  return i < 0 ? ja(ein) : nein(ein, `Setze deine Zahlen in Zeile ${i + 1} ein. Es kommt ${minus(zeilenWert(s.zeilen[i], w))} heraus statt ${s.zeilen[i].ergebnis}.`, s.zeilen[i].zeichen)
}
interface Muster { zeilen: ([string, SymbolZeile['op']])[]; weg: (w: number[], n: string[]) => string; hinweise: (w: number[], n: string[]) => string[] }
const EINFACH = ['In welcher Zeile kommt nur ein einziges Zeichen vor? Beginne dort.', 'Setze die gefundene Zahl in eine andere Zeile ein.']
/** Muster mit den Zeichen A, B, C. «w» sind ihre Zahlen, «n» die gezeichneten Zeichen. */
const MUSTER: Record<Schwierigkeit, Muster[]> = {
  1: [
    { zeilen: [['AA', '+'], ['AB', '+']], weg: ([a, b], [A, B]) => `${A} = ${2 * a} : 2 = ${a}. ${B} = ${a + b} − ${a} = ${b}.`, hinweise: ([a], [A]) => [...EINFACH, `Zwei ${A} geben zusammen ${2 * a}. Teile durch 2.`] },
    { zeilen: [['AAA', '+'], ['BA', '+']], weg: ([a, b], [A, B]) => `${A} = ${3 * a} : 3 = ${a}. ${B} = ${a + b} − ${a} = ${b}.`, hinweise: ([a], [A]) => [...EINFACH, `Drei ${A} geben zusammen ${3 * a}. Teile durch 3.`] },
    { zeilen: [['AA', '+'], ['BA', '−']], weg: ([a, b], [A, B]) => `${A} = ${2 * a} : 2 = ${a}. ${B} = ${b - a} + ${a} = ${b}.`, hinweise: ([a], [A]) => [...EINFACH, `Zwei ${A} geben zusammen ${2 * a}. Teile durch 2.`] },
  ],
  2: [
    { zeilen: [['AAA', '+'], ['ABB', '+']], weg: ([a, b], [A, B]) => `${A} = ${3 * a} : 3 = ${a}. Zwei ${B} = ${a + 2 * b} − ${a} = ${2 * b}. ${B} = ${2 * b} : 2 = ${b}.`, hinweise: ([a], [A]) => [...EINFACH, `Drei ${A} geben zusammen ${3 * a}. Teile durch 3.`] },
    { zeilen: [['AA', '+'], ['AB', '·']], weg: ([a, b], [A, B]) => `${A} = ${2 * a} : 2 = ${a}. ${B} = ${a * b} : ${a} = ${b}.`, hinweise: ([a], [A]) => [...EINFACH, `Zwei ${A} geben zusammen ${2 * a}. Teile durch 2.`] },
    { zeilen: [['AA', '+'], ['AB', '+'], ['BBC', '+']], weg: ([a, b, c], [A, B, C]) => `${A} = ${2 * a} : 2 = ${a}. ${B} = ${a + b} − ${a} = ${b}. ${C} = ${2 * b + c} − ${b} − ${b} = ${c}.`, hinweise: ([a], [A]) => [...EINFACH, `Zwei ${A} geben zusammen ${2 * a}. Teile durch 2.`] },
    { zeilen: [['AAAA', '+'], ['BBA', '+']], weg: ([a, b], [A, B]) => `${A} = ${4 * a} : 4 = ${a}. Zwei ${B} = ${2 * b + a} − ${a} = ${2 * b}. ${B} = ${2 * b} : 2 = ${b}.`, hinweise: ([a], [A]) => [...EINFACH, `Vier ${A} geben zusammen ${4 * a}. Teile durch 4.`] },
  ],
  3: [
    { zeilen: [['AB', '+'], ['AB', '−']], weg: ([a, b], [A, B]) => `Beide Zeilen zusammen sind zwei ${A}: ${a + b} + ${a - b} = ${2 * a}. ${A} = ${2 * a} : 2 = ${a}. ${B} = ${a + b} − ${a} = ${b}.`, hinweise: ([a, b], [, B]) => ['Was ist in beiden Zeilen gleich, was ist verschieden?', `Zähle beide Zeilen zusammen. ${B} fällt dabei weg.`, `Rechne zuerst ${a + b} + ${a - b}.`] },
    { zeilen: [['AB', '+'], ['BC', '+'], ['AC', '+']], weg: ([a, b, c], [A, B, C]) => `Alle drei Zeilen zusammen: ${a + b} + ${b + c} + ${a + c} = ${2 * (a + b + c)}. Darin steckt jedes Zeichen zweimal: ${2 * (a + b + c)} : 2 = ${a + b + c}. ${A} = ${a + b + c} − ${b + c} = ${a}. ${B} = ${a + b + c} − ${a + c} = ${b}. ${C} = ${a + b + c} − ${a + b} = ${c}.`, hinweise: ([a, b, c]) => ['Wie oft kommt jedes Zeichen insgesamt vor?', 'Zähle alle drei Zeilen zusammen. Überlege dann, wie viel ein Zeichen von jeder Sorte zusammen gibt.', `Rechne zuerst ${a + b} + ${b + c} + ${a + c}.`] },
    { zeilen: [['AAB', '+'], ['AB', '+']], weg: ([a, b], [A, B]) => `Eine Zeile hat ein ${A} mehr als die andere: ${A} = ${2 * a + b} − ${a + b} = ${a}. ${B} = ${a + b} − ${a} = ${b}.`, hinweise: ([a, b]) => ['Was ist in beiden Zeilen gleich, was ist verschieden?', 'Eine Zeile hat ein Zeichen mehr als die andere. Darum ist auch ihr Ergebnis grösser.', `Rechne zuerst ${2 * a + b} − ${a + b}.`] },
    { zeilen: [['AAB', '+'], ['ABB', '+']], weg: ([a, b], [A, B]) => `Beide Zeilen zusammen: ${2 * a + b} + ${a + 2 * b} = ${3 * (a + b)}. Darin steckt jedes Zeichen dreimal: ${3 * (a + b)} : 3 = ${a + b}. ${A} = ${2 * a + b} − ${a + b} = ${a}. ${B} = ${a + 2 * b} − ${a + b} = ${b}.`, hinweise: ([a, b]) => ['Wie oft kommt jedes Zeichen insgesamt vor?', 'Zähle beide Zeilen zusammen. Überlege dann, wie viel ein Zeichen von jeder Sorte zusammen gibt.', `Rechne zuerst ${2 * a + b} + ${a + 2 * b}.`] },
  ],
}
/** Zahlen und Zeichen in der Reihenfolge A, B, C */
export const symbolSicht = (s: Art<'symbole'>, schwierigkeit: Schwierigkeit) => ({ m: MUSTER[schwierigkeit][s.muster], w: s.platz.map((p) => s.werte[p]), n: s.platz.map((p) => SYMBOLE[p]) })

/* ---------- Start, Lösung, Text, Prüfen ---------- */
export const spielStart6 = (s: GrundSpiel6): string[] => spielLoesung6(s).map(() => '')
export function spielLoesung6(s: GrundSpiel6): string[] {
  switch (s.art) {
    case 'maschine': return lauf(s).slice(0, -1).map(String)
    case 'regel': return [s.mal, s.zahl].map(String)
    case 'schloss': return [...String(passende(s.saetze)[0])]
    case 'waage': { const r = waageRest(s); return [String(r.kg / r.wuerfel)] }
    case 'tausch': { const k = (s.kg - s.wuerfel * s.plus) / (s.wuerfel * s.kugeln + s.kugelnDazu); return [k, k * s.kugeln + s.plus].map(String) }
    case 'symbole': return s.werte.map(String)
  }
}
export const spielBereit6 = (_: GrundSpiel6, ein: string[]): boolean => ein.every(Boolean)
export function spielText6(s: GrundSpiel6, ein: string[]): string {
  const e = ein.map((x) => x || '?')
  switch (s.art) {
    case 'maschine': return `Startzahl: ${e[0]} (dann ${[...e.slice(1), maschinenZiel(s)].join(', ')})`
    case 'regel': return `· ${e[0]}, dann ${s.zeichen} ${e[1]}`
    case 'schloss': return `Code: ${e.join('')}`
    case 'waage': return `Ein Würfel: ${e[0]} kg`
    case 'tausch': return `Eine Kugel: ${e[0]} kg, ein Würfel: ${e[1]} kg`
    case 'symbole': return e.map((x, i) => `${SYMBOLE[i]} = ${x}`).join(', ')
  }
}
export function pruefeSpiel6(s: GrundSpiel6, ein: string[]): SpielPruefung {
  switch (s.art) {
    case 'maschine': return pruefeMaschine(s, ein)
    case 'regel': return pruefeRegel(s, ein)
    case 'schloss': { const i = s.saetze.findIndex((k) => !satzPasst(k, Number(ein.join('')))); return i < 0 ? ja(ein) : nein(ein, `Satz ${i + 1} passt noch nicht zu deiner Zahl.`, [0, 1]) }
    case 'waage': return pruefeWaage(s, ein)
    case 'tausch': return pruefeTausch(s, ein)
    case 'symbole': return pruefeSymbole(s, ein)
  }
}

/* ---------- Aufgaben ---------- */
const eine = <T,>(z: Zufall, l: readonly T[]): T => l[von(z, 0, l.length - 1)]
const alleVerschieden = <T,>(l: T[]) => new Set(l).size === l.length
const STATIONEN: Record<1 | 2, string[]> = { 1: ['·−', '·+', ':+', '+·', '−·', ':−', '+:'], 2: ['−·+', '+·−', '·+:', ':+·', '−:+', '·−:', '+:−', ':−·'] }
function maschine(s: Schwierigkeit): GrundSpiel6[] {
  return sammle<GrundSpiel6>(2100 + s, (z, i) => {
    if (s === 3) {
      const [mal, zahl, zeichen] = [von(z, 2, 9), von(z, 1, 20), eine(z, ['+', '+', '−'] as const)]
      const x = Array.from({ length: 3 }, () => von(z, 2, 12)).sort((a, b) => a - b)
      const spiel: Art<'regel'> = { art: 'regel', paare: [], mal, zeichen, zahl }
      const paare = x.map((n): [number, number] => [n, regelWert(spiel, n, mal, zahl)])
      return !alleVerschieden(x) || mal === zahl || paare[0][1] < 1 ? null : { ...spiel, paare }
    }
    const muster = STATIONEN[s][i % STATIONEN[s].length]
    const stationen = [...muster].map((zeichen): Station => ({ zeichen: zeichen as Station['zeichen'], zahl: '·:'.includes(zeichen) ? von(z, 2, 9) : von(z, 3, s === 1 ? 30 : 40) }))
    const spiel: Art<'maschine'> = { art: 'maschine', start: von(z, 3, muster[0] === ':' ? 90 : 40), stationen }
    const l = lauf(spiel)
    return l.every((n) => Number.isInteger(n) && n >= 2 && n <= 400) && alleVerschieden(l) ? spiel : null
  })
}
function schloss(s: Schwierigkeit): GrundSpiel6[] {
  return sammle<GrundSpiel6>(2200 + s, (z) => {
    const n = von(z, 12, 98)
    const [a, b] = [Math.floor(n / 10), n % 10]
    if (a === b || b === 0) return null
    const teiler = [3, 4, 6, 7, 8, 9].filter((t) => n % t === 0)
    const rest = (): SchlossSatz => { const t = eine(z, [3, 4, 5, 6, 7, 8, 9]); return n % t ? { art: 'rest', a: t, b: n % t } : { art: 'teilbar', a: t, b: 0 } }
    const breite = 10 * von(z, 2, 3)
    const unten = Math.min(Math.floor((n - 1) / 10) * 10 - 10 * von(z, 0, 1), 100 - breite)
    const zwischen: SchlossSatz = { art: 'zwischen', a: unten, b: unten + breite }
    const summe: SchlossSatz = { art: 'summe', a: a + b, b: 0 }
    const groesser: SchlossSatz = { art: 'groesser', a: Math.abs(a - b), b: b > a ? 1 : 0 }
    const tausch: SchlossSatz = { art: 'tausch', a: 9 * (b - a), b: 0 }
    const parit: SchlossSatz = { art: 'gerade', a: n % 2, b: 0 }
    const teil: SchlossSatz | null = teiler.length ? { art: 'teilbar', a: eine(z, teiler), b: 0 } : null
    const mal: SchlossSatz | null = b === 2 * a || a === 2 * b ? { art: 'mal', a: 2, b: b > a ? 1 : 0 } : b === 3 * a || a === 3 * b ? { art: 'mal', a: 3, b: b > a ? 1 : 0 } : null
    const quadrat: SchlossSatz | null = Number.isInteger(Math.sqrt(n)) ? { art: 'quadrat', a: 0, b: 0 } : null
    const wahl: (SchlossSatz | null)[][] = s === 1 ? [[zwischen, teil, rest()], [zwischen, teil, parit], [zwischen, rest(), rest()], [zwischen, teil, teil && { art: 'teilbar', a: eine(z, teiler), b: 0 }]]
      : s === 2 ? [[summe, groesser], [mal, summe], [mal, teil], [quadrat, summe], [groesser, teil], [summe, teil, parit]]
        : [[summe, tausch], [tausch, teil], [tausch, rest(), parit], [quadrat, tausch], [rest(), rest(), summe]]
    const saetze = eine(z, wahl)
    if (saetze.some((k) => !k)) return null
    const fertig = (saetze as SchlossSatz[]).map((k) => ({ art: k.art, a: k.a, b: k.b ?? 0 }) as SchlossSatz)
    return fertig[0].art === 'zwischen' && (fertig[0].a ?? 0) < 10 ? null : eindeutig(fertig) ? { art: 'schloss', saetze: fertig } : null
  })
}
function waage(s: Schwierigkeit): GrundSpiel6[] {
  return sammle<GrundSpiel6>(2300 + s, (z, i) => {
    if (s === 3) {
      const [kugel, kugeln, wuerfel, kugelnDazu] = [von(z, 2, 12), i % 2 ? von(z, 1, 2) : von(z, 2, 4), von(z, 1, 3), von(z, 1, 4)]
      const plus = i % 2 ? von(z, 2, 9) : 0
      if (wuerfel * kugeln + kugelnDazu > 10 || wuerfel * kugeln + kugelnDazu < 3) return null
      return { art: 'tausch', kugeln, plus, wuerfel, kugelnDazu, kg: wuerfel * (kugeln * kugel + plus) + kugelnDazu * kugel }
    }
    const wert = von(z, 3, 15)
    const da = s === 1 ? 0 : von(z, 1, 3)
    const viel: Schale = { wuerfel: da + von(z, 2, s === 1 ? 5 : 3), kg: von(z, 2, 20) }
    const wenig: Schale = { wuerfel: da, kg: (viel.wuerfel - da) * wert + viel.kg }
    return von(z, 0, 1) ? { art: 'waage', links: viel, rechts: wenig } : { art: 'waage', links: wenig, rechts: viel }
  })
}
function symbole(s: Schwierigkeit): GrundSpiel6[] {
  return sammle<GrundSpiel6>(2400 + s, (z, i) => {
    const nr = i % MUSTER[s].length
    const m = MUSTER[s][nr]
    const anzahl = new Set(m.zeilen.map(([t]) => t).join('')).size
    const platz = mische(z, Array.from({ length: anzahl }, (_, k) => k))
    const abc = platz.map(() => von(z, m.zeilen.some(([, op]) => op === '·') ? 3 : 2, m.zeilen.some(([, op]) => op === '·') ? 12 : 25))
    if (!alleVerschieden(abc)) return null
    const werte = platz.map((_, k) => abc[platz.indexOf(k)])
    const zeilen = m.zeilen.map(([t, op]): SymbolZeile => { const zeichen = [...t].map((x) => platz['ABC'.indexOf(x)]); return { zeichen, op, ergebnis: zeilenWert({ zeichen, op, ergebnis: 0 }, werte) } })
    return zeilen.some((x) => x.ergebnis < 2) ? null : { art: 'symbole', zeilen: s === 1 ? zeilen : mische(z, zeilen), werte, muster: nr, platz }
  })
}
const ERZEUGER: Record<Grund6Vorlage, (s: Schwierigkeit) => GrundSpiel6[]> = { 'grund6-maschine': maschine, 'grund6-schloss': schloss, 'grund6-waage': waage, 'grund6-symbole': symbole }

/** Die Sätze, die am wenigsten Zahlen übrig lassen (ein oder zwei Sätze) */
function schlossWeg(saetze: SchlossSatz[]): string {
  const gruppen = saetze.flatMap((_, i) => (saetze.length > 2 ? saetze.flatMap((_, k) => (k > i ? [[i, k]] : [])) : [[i]]))
  const zahl = (g: number[]) => passende(g.map((i) => saetze[i])).length
  const beste = gruppen.reduce((a, b) => (zahl(b) < zahl(a) ? b : a))
  const andere = saetze.map((_, i) => i).filter((i) => !beste.includes(i))
  return `Zu Satz ${reihung(beste.map((i) => i + 1))}${beste.length > 1 ? ' zusammen' : ''} passen ${reihung(passende(beste.map((i) => saetze[i])))}. Nur ${passende(saetze)[0]} passt auch zu Satz ${andere[0] + 1}.`
}
function texte(s: GrundSpiel6, schwierigkeit: Schwierigkeit): { frage: string; weg: string; hinweise: string[] } {
  switch (s.art) {
    case 'maschine': {
      const l = lauf(s)
      const zurueck = s.stationen.map((st, i) => `${l[i + 1]} ${GEGEN[st.zeichen]} ${st.zahl}`)
      return {
        frage: 'Welche Zahl ging in die Maschine hinein? Fülle alle Kästchen aus.',
        weg: `Rückwärts gerechnet: ${zurueck.map((t, i) => `${t} = ${l[i]}`).reverse().join(', dann ')}.`,
        hinweise: ['Bei welcher Zahl kannst du sicher anfangen?', 'Rechne von hinten nach vorne und immer das Gegenteil: Aus Plus wird Minus, aus Mal wird Geteilt. Und umgekehrt.', `Rechne zuerst ${zurueck.at(-1)}.`],
      }
    }
    case 'regel': {
      const [[x1, y1], [x2, y2]] = s.paare
      const schritte = x2 - x1
      return {
        frage: 'Was macht die Maschine? Sie rechnet bei jeder Zahl gleich.',
        weg: `Von ${x1} bis ${x2} ${schritte === 1 ? 'ist es 1 Schritt' : `sind es ${schritte} Schritte`}. Das Ergebnis wächst um ${y2} − ${y1} = ${y2 - y1}. ${schritte === 1 ? '' : `${y2 - y1} : ${schritte} = ${s.mal}. `}Also zuerst · ${s.mal}. Probe: ${x1} · ${s.mal} ${s.zeichen} ${s.zahl} = ${y1}.`,
        hinweise: ['Vergleiche zwei Zahlenpaare miteinander. Wie stark wächst das Ergebnis?', 'Wächst die erste Zahl um eins, wächst das Ergebnis immer gleich viel. Das ist die Malzahl.', `Von ${x1} bis ${x2} wächst das Ergebnis von ${y1} auf ${y2}. Wie viel ist das pro Schritt?`],
      }
    }
    case 'schloss': {
      const code = passende(s.saetze)[0]
      const kandidat = passende([s.saetze[0]]).find((n) => n !== code)!
      return {
        frage: 'Öffne das Schloss. Der Code passt zu allen Sätzen.', weg: `${schlossWeg(s.saetze)} Der Code ist ${code}.`,
        hinweise: ['Welcher Satz lässt am wenigsten Zahlen übrig?', 'Schreibe die Zahlen auf, die zu diesem Satz passen. Prüfe sie dann mit den anderen Sätzen.', `Zu Satz 1 passt zum Beispiel ${kandidat}. Passt ${kandidat} auch zu den anderen Sätzen? Suche so weiter.`],
      }
    }
    case 'waage': {
      const r = waageRest(s)
      const beide = r.wenig.wuerfel ? `${r.wenig.wuerfel} Würfel und ${r.viel.kg} kg` : `${r.viel.kg} kg`
      return {
        frage: 'Die Waage steht gerade. Wie schwer ist ein Würfel?',
        weg: `Nimm auf beiden Seiten ${beide} weg. Dann sind ${r.wuerfel} Würfel so schwer wie ${r.wenig.kg} − ${r.viel.kg} = ${r.kg} kg. ${r.kg} : ${r.wuerfel} = ${r.kg / r.wuerfel} kg.`,
        hinweise: ['Was kannst du auf beiden Seiten wegnehmen, damit die Waage gerade bleibt?', 'Nimm weg, bis auf einer Seite nur noch Würfel liegen und auf der anderen nur noch Gewichte. Teile dann.', `Nimm auf beiden Seiten ${r.viel.kg} kg weg.`],
      }
    }
    case 'tausch': {
      const [kugel, wuerfel] = spielLoesung6(s).map(Number)
      const [neu, alle, kg] = [s.wuerfel * s.kugeln, s.wuerfel * s.kugeln + s.kugelnDazu, s.wuerfel * s.plus]
      return {
        frage: 'Beide Waagen stehen gerade. Wie schwer sind eine Kugel und ein Würfel?',
        weg: `Tausche unten ${s.wuerfel === 1 ? 'den Würfel' : 'alle Würfel'} gegen ${mehr(neu, 'Kugel', 'Kugeln')}${kg ? ` und ${kg} kg` : ''}. Dann liegen dort ${s.kugelnDazu ? `${neu} + ${s.kugelnDazu} = ${alle}` : alle} Kugeln${kg ? ` und ${kg} kg` : ''}. ${kg ? `${s.kg} − ${kg} = ${s.kg - kg} kg. ` : ''}Kugel: ${s.kg - kg} : ${alle} = ${kugel} kg. Würfel: ${s.kugeln > 1 ? `${s.kugeln} · ` : ''}${kugel}${s.plus ? ` + ${s.plus}` : ''}${s.kugeln > 1 || s.plus ? ` = ${wuerfel}` : ''} kg.`,
        hinweise: ['Was kannst du gegeneinander tauschen, ohne dass die Waage kippt?', 'Tausche unten alle Würfel. Dann liegen dort nur noch Kugeln und vielleicht Gewichte.', `Tausche einen Würfel gegen ${tauschText(s)}. Tippe dafür auf den Würfel.`],
      }
    }
    case 'symbole': {
      const { m, w, n } = symbolSicht(s, schwierigkeit)
      return { frage: 'Welche Zahl steckt hinter jedem Zeichen? Gleiche Zeichen sind gleiche Zahlen.', weg: m.weg(w, n), hinweise: m.hinweise(w, n) }
    }
  }
}

export function grundStufe6(vorlage: Grund6Vorlage): Aufgabe[] {
  return ([1, 2, 3] as Schwierigkeit[]).flatMap((schwierigkeit) => ERZEUGER[vorlage](schwierigkeit).map((spiel, i): Aufgabe => {
    const { frage, weg: rechenweg, hinweise } = texte(spiel, schwierigkeit)
    const weg = rechenweg.replace(/ ([+−·:]) /g, '\u00a0$1\u00a0')
    return {
      id: `${vorlage}-${schwierigkeit}-${i}`, vorlage, themaId: 'm1', stufe: 6, schwierigkeit,
      frage, bild: null, antworten: [{ text: spielText6(spiel, spielLoesung6(spiel)), feedback: weg }], richtig: 0, mischen: false, hinweise, spiel,
      erklaerung: { schritte: [{ titel: 'So geht es', text: weg, bild: null }], merke: hinweise[1], merkeBild: null, kontrolle: weg },
    }
  }))
}

/* ---------- Als Frage mit vier Antworten (Live-Quiz und Wandtafel) ---------- */
function vier(richtig: number, fehler: number[]): string[] {
  const nahe = [richtig + 2, richtig - 1, richtig + 1, richtig + 10, richtig + 3]
  return [richtig, ...[...new Set([...fehler, ...nahe])].filter((x) => x !== richtig && Number.isInteger(x) && x > 0 && x < 1000).slice(0, 3)].map(String)
}
function wahl(s: GrundSpiel6): { frage: string; antworten: string[] } {
  switch (s.art) {
    case 'maschine': {
      const l = lauf(s)
      const wort = { '+': 'plus', '−': 'minus', '·': 'mal', ':': 'geteilt durch' }
      const vorwaerts = s.stationen.reduce(rechne, l.at(-1)!)
      return { frage: `Ich denke mir eine Zahl. Ich rechne ${s.stationen.map((st) => `${wort[st.zeichen]} ${st.zahl}`).join(', dann ')}. Es gibt ${l.at(-1)}. Wie heisst meine Zahl?`, antworten: vier(s.start, [l[1], vorwaerts]) }
    }
    case 'regel': {
      const text = (m: number, k: number) => `· ${m}, dann ${s.zeichen} ${k}`
      /* Diese Maschinen passen nur bei einem der Paare */
      const andere = s.paare.flatMap(([x, y]) => [1, -1, 2].map((d) => [s.mal + d, s.zeichen === '+' ? y - x * (s.mal + d) : x * (s.mal + d) - y])).filter(([m, k]) => m > 1 && k > 0)
      return { frage: `Eine Maschine rechnet immer gleich. Aus ${s.paare.map(([x, y]) => `${x} wird ${y}`).join(', aus ')}. Was macht sie?`, antworten: [text(s.mal, s.zahl), ...new Set([...andere, [s.mal, s.zahl + 1], [s.mal, s.zahl + 2], [s.mal + 1, s.zahl]].map(([m, k]) => text(m, k)))].filter((x, i, l) => l.indexOf(x) === i).slice(0, 4) }
    }
    case 'schloss': {
      const code = passende(s.saetze)[0]
      /* Zahlen, bei denen nur ein Satz nicht stimmt, möglichst nah beim Code */
      const fast = s.saetze.flatMap((_, i) => passende(s.saetze.filter((_, k) => k !== i))).sort((x, y) => Math.abs(x - code) - Math.abs(y - code))
      return { frage: `Welche Zahl passt zu allen Sätzen? ${s.saetze.map((k) => satzText(k).replace('Der Code', 'Die Zahl').replace('du den Code', 'du die Zahl')).join(' ')}`, antworten: vier(code, fast.filter((n) => n !== code)) }
    }
    case 'waage': {
      const r = waageRest(s)
      return { frage: `Eine Waage steht gerade. Links liegen ${schaleText(s.links)}. Rechts liegen ${schaleText(s.rechts)}. Wie viele kg wiegt ein Würfel?`, antworten: vier(r.kg / r.wuerfel, [r.kg, r.wenig.kg / r.viel.wuerfel, r.wenig.kg / r.wuerfel, r.kg / r.viel.wuerfel]) }
    }
    case 'tausch': {
      const [kugel, wuerfel] = spielLoesung6(s).map(Number)
      return { frage: `Ein Würfel ist so schwer wie ${tauschText(s)}. ${s.wuerfel} Würfel${s.kugelnDazu ? ` und ${mehr(s.kugelnDazu, 'Kugel', 'Kugeln')}` : ''} ${s.wuerfel + s.kugelnDazu > 1 ? 'wiegen' : 'wiegt'} zusammen ${s.kg} kg. Wie viele kg wiegt eine Kugel?`, antworten: vier(kugel, [wuerfel, s.kg / (s.wuerfel + s.kugelnDazu)]) }
    }
    case 'symbole': {
      const z = s.platz[s.platz.length - 1]
      return { frage: `Gleiche Zeichen sind gleiche Zahlen. ${s.zeilen.map(zeileText).join(' und ')}. Welche Zahl ist ${SYMBOLE[z]}?`, antworten: vier(s.werte[z], s.werte.filter((_, i) => i !== z)) }
    }
  }
}
export function grundStufe6Auswahl(): Aufgabe[] {
  return GRUND6_VORLAGEN.flatMap((v) => grundStufe6(v)).map((a): Aufgabe => {
    const { spiel, ...rest } = a
    const w = wahl(spiel as GrundSpiel6)
    const weg = a.antworten[0].feedback.replace(/\u00a0/g, ' ')
    return { ...rest, id: `${a.id}-wahl`, frage: w.frage, richtig: 0, mischen: true, antworten: w.antworten.map((text, n) => ({ text, feedback: n ? 'Das passt nicht. Mache mit dieser Antwort die Probe.' : weg })) }
  })
}
