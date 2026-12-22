/*
  Grundoperationen, Stufe 7 «Zusammenhänge erkennen und begründen» (siehe docs/GRUNDOPERATIONEN-STUFE-7.md).
  Vier Aufgabentypen: Was passiert, wenn …?, Ohne langes Rechnen, Widerlege es!, Lange Summen. Je 40 Aufgaben pro Schwierigkeit.
  Die Eingaben sind immer eine Liste von Texten («ein»). Gezeichnet wird in GrundSpiel7.vue.
*/
import { sammle, von, type SpielMarke, type SpielPruefung } from './grundStufe1'
import type { Aufgabe, Eigenschaft, GrundSpiel7, Schwierigkeit } from './types'
import { tausender } from './zahlAnzeige'

export const GRUND7_VORLAGEN = ['grund7-wenn', 'grund7-abkuerzung', 'grund7-widerlege', 'grund7-summen'] as const
export type Grund7Vorlage = (typeof GRUND7_VORLAGEN)[number]
type Art<A extends GrundSpiel7['art']> = Extract<GrundSpiel7, { art: A }>
type Zufall = () => number

const nein = (ein: string[], rueck: string, stellen: number[]): SpielPruefung => ({ richtig: false, rueck, marken: ein.map((_, i) => (stellen.includes(i) ? 'fast' : '')) })
const ja = (ein: string[]): SpielPruefung => ({ richtig: true, rueck: '', marken: ein.map((): SpielMarke => 'richtig') })
const eine = <T,>(z: Zufall, l: readonly T[]): T => l[von(z, 0, l.length - 1)]
const ZAHLWORT = ['', 'eine', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht']
const reihe = (n: number) => Array.from({ length: n }, (_, i) => i + 1)

/* ---------- Was passiert, wenn …? ---------- */
const rechne = (a: number, op: string, b: number) => (op === '+' ? a + b : op === '−' ? a - b : a * b)
export const aenderung = (s: Art<'wenn'>) => rechne(s.a + s.da, s.op, s.b + s.db) - rechne(s.a, s.op, s.b)
export const richtung = (n: number) => (n > 0 ? 'grösser' : n < 0 ? 'kleiner' : 'gleich')
export const RICHTUNGEN = ['grösser', 'kleiner', 'gleich']
const aenderungText = (n: number) => (n ? `wird um ${Math.abs(n)} ${richtung(n)}` : 'bleibt gleich')
function pruefeWenn(s: Art<'wenn'>, ein: string[]): SpielPruefung {
  const soll = aenderung(s)
  if (ein[0] !== richtung(soll)) {
    if (s.op === '·' && s.db && ein[0] === 'gleich') return nein(ein, 'Beim Malrechnen gleicht sich das nicht aus. Zeichne beide Rechnungen als Rechteck.', [0])
    return nein(ein, 'Ändere zuerst nur eine Zahl. Was passiert dann mit dem Ergebnis?', [0])
  }
  if (!soll || Number(ein[1]) === Math.abs(soll)) return ja(ein)
  return nein(ein, s.op !== '·' ? 'Die Richtung stimmt. Schau dir beide Änderungen genau an.' : s.db ? 'Die Richtung stimmt. Wie viel kommt dazu, und wie viel fällt weg?' : `Die Richtung stimmt. Wie viele ${s.b}er sind es jetzt mehr oder weniger?`, [1])
}
export const lueckeZahl = (s: Art<'wennLuecke'>) => s.a + s.d + s.d * s.um
const lueckeUm = (s: Art<'wennLuecke'>, x: number) => (s.a + s.d) * (x - s.d) - s.a * x
export const lueckeText = (s: Art<'wennLuecke'>) => [`${s.a} · □`, `${s.a + s.d} · (□ ${s.d > 0 ? '−' : '+'} 1)`]

/* ---------- Ohne langes Rechnen ---------- */
const buendel = (s: Art<'zusammen'>) => (s.op === '+' ? s.x + s.y : s.x - s.y)
/** Die letzten Ziffern der ersten vier Ergebnisse */
export const endziffern = (basis: number) => reihe(3).reduce((l) => [...l, (l[l.length - 1] * basis) % 10], [basis])
const endziffer = (s: Art<'endziffer'>) => endziffern(s.basis)[(s.anzahl - 1) % 4]

/* ---------- Widerlege es! ---------- */
export const quersumme = (x: number) => [...String(x)].reduce((a, b) => a + Number(b), 0)
export function hatEigenschaft(e: Eigenschaft, x: number): boolean {
  switch (e.art) {
    case 'teilbar': return x % e.n === 0
    case 'endet': return x % 10 === e.n
    case 'quersumme': return quersumme(x) % e.n === 0
    case 'gerade': return x % 2 === 0
    case 'zweistellig': return x > 9 && x < 100
    case 'malDreistellig': return x * e.n > 99 && x * e.n < 1000
    case 'plusUnter100': return x + e.n < 100
  }
}
export function behauptung(s: Art<'widerlege'>): string {
  const [w, w2] = s.wenn
  const t = s.dann.n
  switch (s.dann.art) {
    case 'malDreistellig': return `Eine zweistellige Zahl mal ${t} ist immer dreistellig.`
    case 'plusUnter100': return `Eine zweistellige Zahl plus ${t} ist immer kleiner als 100.`
    case 'gerade': return `Jede Zahl, die durch ${w.n} teilbar ist, ist gerade.`
  }
  if (w.art === 'quersumme') return `Ist die Quersumme einer Zahl durch ${w.n} teilbar, dann auch die Zahl selbst.`
  if (w.art === 'endet') return `Jede Zahl, die auf ${w.n} endet, ist durch ${t} teilbar.`
  return w2.art === 'endet' ? `Jede Zahl, die durch ${w.n} teilbar ist und auf ${w2.n} endet, ist auch durch ${t} teilbar.` : `Ist eine Zahl durch ${w.n} und durch ${w2.n} teilbar, dann auch durch ${t}.`
}
export const passtZumTeil = (s: Art<'widerlege'>, x: number) => s.wenn.every((e) => hatEigenschaft(e, x))
const widerlegt = (s: Art<'widerlege'>, x: number) => x > 0 && passtZumTeil(s, x) && !hatEigenschaft(s.dann, x)
/** Zuerst zweistellige Zahlen: «4 endet auf 4» wäre ein seltsames Beispiel */
const AB_ZEHN = reihe(990).map((x) => x + 9)
export const gegenbeispiel = (s: Art<'widerlege'>) => AB_ZEHN.find((x) => widerlegt(s, x))
export const bestaetigung = (s: Art<'widerlege'>) => AB_ZEHN.find((x) => passtZumTeil(s, x) && hatEigenschaft(s.dann, x))
function fehltText(e: Eigenschaft, x: number): string {
  if (e.art === 'endet') return `${x} endet nicht auf ${e.n}.`
  if (e.art === 'zweistellig') return `${x} ist keine zweistellige Zahl.`
  if (e.art === 'quersumme') return `Die Quersumme von ${x} ist ${quersumme(x)}. Das ist nicht durch ${e.n} teilbar.`
  return `${x} ist nicht durch ${e.n} teilbar.`
}
function pruefeWiderlege(s: Art<'widerlege'>, ein: string[]): SpielPruefung {
  const x = Number(ein[0])
  if (widerlegt(s, x)) return ja(ein)
  const fehlt = s.wenn.find((e) => !hatEigenschaft(e, x))
  return nein(ein, fehlt ? `${fehltText(fehlt, x)} Davon spricht die Behauptung gar nicht.` : `Bei ${x} stimmt die Behauptung. Suche eine Zahl, bei der sie nicht stimmt.`, [0])
}
export function widerlegtText(s: Art<'widerlege'>, x: number): string {
  const [w, w2] = s.wenn
  const t = s.dann.n
  switch (s.dann.art) {
    case 'malDreistellig': return `${x} · ${t} = ${x * t}. Das ist nicht dreistellig.`
    case 'plusUnter100': return `${x} + ${t} = ${x + t}. Das ist nicht kleiner als 100.`
    case 'gerade': return `${x} ist durch ${w.n} teilbar, aber ungerade.`
  }
  if (w.art === 'quersumme') return `${x} hat die Quersumme ${quersumme(x)}. Sie ist durch ${w.n} teilbar, ${x} aber nicht.`
  if (w.art === 'endet') return `${x} endet auf ${w.n}, ist aber nicht durch ${t} teilbar.`
  return w2.art === 'endet' ? `${x} ist durch ${w.n} teilbar und endet auf ${w2.n}, ist aber nicht durch ${t} teilbar.` : `${x} ist durch ${w.n} und durch ${w2.n} teilbar, aber nicht durch ${t}.`
}

/* ---------- Immer, manchmal oder nie? ---------- */
export const URTEILE = ['immer', 'manchmal', 'nie']
type Immer = Art<'immer'>
export const wertBei = (s: Pick<Immer, 'a' | 'b'>, x: number) => s.a * x + s.b
export const stimmtBei = (s: Pick<Immer, 'a' | 'b' | 'm'>, x: number) => wertBei(s, x) % s.m === 0
/** Der Rest wiederholt sich spätestens nach m Zahlen, darum genügen die ersten m */
export function urteil(s: Pick<Immer, 'a' | 'b' | 'm'>): string {
  const n = reihe(s.m).filter((x) => stimmtBei(s, x)).length
  return n === s.m ? 'immer' : n ? 'manchmal' : 'nie'
}
const rechnungBei = (s: Immer, x: number) => `${s.k ? reihe(s.k).map((i) => x + i - 1).join(' + ') : `${x} · ${s.a} + ${s.b}`} = ${wertBei(s, x)}`
export const immerText = (s: Immer) => (s.k ? `Zählst du ${ZAHLWORT[s.k]} aufeinanderfolgende Zahlen zusammen, ist das Ergebnis durch ${s.m} teilbar.` : `Rechnest du eine Zahl mal ${s.a} und dann plus ${s.b}, ist das Ergebnis durch ${s.m} teilbar.`)
function pruefeImmer(s: Immer, ein: string[]): SpielPruefung {
  const u = urteil(s)
  if (ein[0] === 'manchmal') {
    const [x, y] = [Number(ein[1]), Number(ein[2])]
    if (!stimmtBei(s, x)) return nein(ein, `Mit ${x} stimmt die Behauptung nicht: ${rechnungBei(s, x)}.`, [1])
    if (stimmtBei(s, y)) return nein(ein, `Mit ${y} stimmt die Behauptung doch: ${rechnungBei(s, y)}.`, [2])
    return ja(ein)
  }
  if (ein[0] !== u) return nein(ein, 'Rechne die Behauptung mit mehreren Zahlen durch und vergleiche.', [0])
  return Number(ein[1]) === s.grund ? ja(ein) : nein(ein, `«${u[0].toUpperCase()}${u.slice(1)}» stimmt. Die Begründung passt aber noch nicht. Rechne zwei Beispiele und vergleiche sie.`, [1])
}

/* ---------- Lange Summen ---------- */
type Summe = Art<'summe'>
export const summenZahlen = (s: Summe) => Array.from({ length: s.anzahl }, (_, i) => s.start + i * s.schritt)
export const letzte = (s: Summe) => s.start + (s.anzahl - 1) * s.schritt
export const summenWert = (s: Summe) => ((s.start + letzte(s)) * s.anzahl) / 2
export const summenText = (s: Summe, ende: string | number = letzte(s)) => `${summenZahlen(s).slice(0, 3).join(' + ')} + … + ${ende}`
function pruefeSumme(s: Summe, ein: string[]): SpielPruefung {
  const [paar, paare, summe] = [s.start + letzte(s), s.anzahl / 2, summenWert(s)]
  const x = Number(ein[0])
  if (s.frage === 'paare') {
    if (x !== paar) return nein(ein, 'Zähle zwei Zahlen zusammen, die übereinander stehen.', [0])
    if (Number(ein[1]) !== paare) return nein(ein, Number(ein[1]) === s.anzahl ? 'Jedes Paar braucht zwei Zahlen. Wie viele Paare gibt es wirklich?' : 'Zähle die Paare im Bild.', [1])
    return Number(ein[2]) === summe ? ja(ein) : nein(ein, 'Die ersten beiden Felder stimmen. Wie viel geben alle Paare zusammen?', [2])
  }
  if (s.frage === 'summe') {
    if (x === summe) return ja(ein)
    if (x === 2 * summe) return nein(ein, 'Jedes Paar braucht zwei Zahlen. Wie viele Paare gibt es wirklich?', [0])
    if (s.schritt > 1 && x === (paar * letzte(s)) / 2) return nein(ein, 'Es kommt nicht jede Zahl vor. Wie viele Zahlen sind es?', [0])
    return nein(ein, 'Prüfe zwei Dinge: Wie viel gibt ein Paar? Wie viele Paare sind es?', [0])
  }
  if (x === letzte(s)) return ja(ein)
  const n = (x - s.start) / s.schritt + 1
  if (!Number.isInteger(n) || n < 1) return nein(ein, `${x} kommt in dieser Summe gar nicht vor.`, [0])
  return nein(ein, `Bis ${x} gibt die Summe ${n < s.anzahl ? 'erst' : 'schon'} ${tausender(((s.start + x) * n) / 2)}.`, [0])
}

/* ---------- Start, Lösung, Text, Prüfen ---------- */
export const spielStart7 = (s: GrundSpiel7): string[] => spielLoesung7(s).map(() => '')
export function spielLoesung7(s: GrundSpiel7): string[] {
  switch (s.art) {
    case 'wenn': { const n = aenderung(s); return [richtung(n), n ? String(Math.abs(n)) : ''] }
    case 'wennLuecke': return [String(lueckeZahl(s))]
    case 'nachbar': return [String((s.a + s.d) * s.b)]
    case 'zusammen': return [String(buendel(s) * s.n)]
    case 'endziffer': return [...endziffern(s.basis).slice(1), endziffer(s)].map(String)
    case 'widerlege': return [String(gegenbeispiel(s))]
    case 'immer': { const u = urteil(s); return u === 'manchmal' ? [u, ...[true, false].map((w) => String(reihe(s.m).find((x) => stimmtBei(s, x) === w)))] : [u, String(s.grund), ''] }
    case 'summe': return (s.frage === 'paare' ? [s.start + letzte(s), s.anzahl / 2, summenWert(s)] : [s.frage === 'summe' ? summenWert(s) : letzte(s)]).map(String)
  }
}
export function spielBereit7(s: GrundSpiel7, ein: string[]): boolean {
  if (s.art === 'wenn') return ein[0] === 'gleich' || ein.every(Boolean)
  if (s.art === 'immer') return ein[0] === 'manchmal' ? ein.every(Boolean) : Boolean(ein[0] && ein[1])
  return ein.every(Boolean)
}
const gross = (x: string) => (/^\d+$/.test(x) ? tausender(Number(x)) : '?')
export function spielText7(s: GrundSpiel7, ein: string[]): string {
  const e = ein.map(gross)
  switch (s.art) {
    case 'wenn': return ein[0] === 'gleich' ? 'Es bleibt gleich' : `${e[1]} ${ein[0] || '?'}`
    case 'wennLuecke': return `□ = ${e[0]}`
    case 'endziffer': return `Letzte Ziffer: ${e[3]} (Reihe: ${[s.basis, ...e.slice(0, 3)].join(', ')})`
    case 'widerlege': return `Gegenbeispiel: ${e[0]}`
    case 'immer': return ein[0] === 'manchmal' ? `manchmal: stimmt bei ${e[1]}, aber nicht bei ${e[2]}` : `${ein[0] || '?'}: ${s.gruende[Number(ein[1] || -1)] ?? '?'}`
    case 'summe': return s.frage === 'paare' ? `Ein Paar: ${e[0]}, Paare: ${e[1]}, zusammen: ${e[2]}` : e[0]
    default: return e[0]
  }
}
export function pruefeSpiel7(s: GrundSpiel7, ein: string[]): SpielPruefung {
  const x = Number(ein[0])
  switch (s.art) {
    case 'wenn': return pruefeWenn(s, ein)
    case 'wennLuecke': return x === lueckeZahl(s) ? ja(ein) : nein(ein, `Mit ${x} ${lueckeUm(s, x) ? 'wird' : 'bleibt'} das Ergebnis ${lueckeUm(s, x) ? `um ${tausender(Math.abs(lueckeUm(s, x)))} ${richtung(lueckeUm(s, x))}` : 'gleich'}. Es soll um ${Math.abs(s.um)} ${richtung(s.um)} werden.`, [0])
    case 'nachbar':
      if (x === (s.a + s.d) * s.b) return ja(ein)
      return nein(ein, x === s.a * s.b + s.d ? `Es ${s.d > 0 ? 'kommt' : 'fällt'} nicht nur ${Math.abs(s.d)} ${s.d > 0 ? 'dazu' : 'weg'}. Vergleiche: Wie oft nimmst du die ${s.b}?` : `Vergleiche beide Rechnungen. Wie viele ${s.b}er sind es ${s.d > 0 ? 'mehr' : 'weniger'}?`, [0])
    case 'zusammen': return x === buendel(s) * s.n ? ja(ein) : nein(ein, `Beide Teile bestehen aus ${s.n}ern. Wie viele ${s.op === '+' ? 'sind es zusammen' : 'bleiben übrig'}?`, [0])
    case 'endziffer': {
      const l = endziffern(s.basis)
      const i = [0, 1, 2].find((k) => Number(ein[k]) !== l[k + 1])
      if (i !== undefined) return nein(ein, `Rechne mit der letzten Ziffer weiter: ${l[i]} · ${s.basis}. Wie endet das Ergebnis?`, [i])
      return Number(ein[3]) === endziffer(s) ? ja(ein) : nein(ein, 'Nach vier Ziffern beginnt die Reihe von vorn. Zähle genau ab.', [3])
    }
    case 'widerlege': return pruefeWiderlege(s, ein)
    case 'immer': return pruefeImmer(s, ein)
    case 'summe': return pruefeSumme(s, ein)
  }
}

/* ---------- Aufgaben ---------- */
function wenn(s: Schwierigkeit): GrundSpiel7[] {
  return sammle<GrundSpiel7>(2500 + s, (z, i) => {
    if (s === 3) {
      const spiel: GrundSpiel7 = { art: 'wennLuecke', a: von(z, 8, 30), d: i % 2 ? 1 : -1, um: von(z, 2, 12) * eine(z, [1, 1, -1]) }
      const x = lueckeZahl(spiel)
      return x > 4 && x < 50 && Math.abs(x - spiel.a) > 1 ? spiel : null
    }
    if (s === 2) {
      const d = von(z, 1, 3) * eine(z, [1, -1])
      const spiel: Art<'wenn'> = { art: 'wenn', a: von(z, 11, 30), op: '·', b: von(z, 11, 30), da: d, db: -d }
      return aenderung(spiel) ? spiel : null
    }
    const op = (['·', '−', '+'] as const)[i % 3]
    const kl = () => von(z, 2, 9) * eine(z, [1, -1])
    if (op === '·') return { art: 'wenn', a: von(z, 12, 60), op, b: von(z, 3, 9), da: eine(z, [1, -1, 2]), db: 0 }
    const da = kl()
    const gleich = von(z, 0, 2) === 0
    const spiel: Art<'wenn'> = { art: 'wenn', a: von(z, 51, 90), op, b: von(z, 15, 39), da, db: gleich ? (op === '+' ? -da : da) : kl() }
    return !gleich && !aenderung(spiel) ? null : spiel
  })
}
function abkuerzung(s: Schwierigkeit): GrundSpiel7[] {
  return sammle<GrundSpiel7>(2600 + s, (z, i) => {
    if (s === 1) return { art: 'nachbar', a: 10 * von(z, 2, 9), b: eine(z, [12, 13, 14, 15, 16, 18, 23, 24, 25, 32, 35, 36, 42, 45, 48]), d: eine(z, [1, 1, -1, -1, 2]) }
    if (s === 3) { const anzahl = von(z, 9, 30); return { art: 'endziffer', basis: eine(z, [2, 3, 7, 8]), anzahl } }
    const n = von(z, 13, 89)
    if (n % 10 === 0) return null
    if (i % 2) { const x = von(z, 21, 79); return x % 10 ? { art: 'zusammen', x, y: 100 - x, n, op: '+' } : null }
    const y = eine(z, [19, 29, 37, 46, 58, 68, 79, 98, 99])
    return { art: 'zusammen', x: y + eine(z, [2, 3, 4, 10]), y, n, op: '−' }
  })
}
const ggt = (a: number, b: number): number => (b ? ggt(b, a % b) : a)
const E = (art: Eigenschaft['art'], n = 0): Eigenschaft => ({ art, n })
function widerlege(s: Schwierigkeit): GrundSpiel7[] {
  return sammle<GrundSpiel7>(2700 + s, (z, i) => {
    if (s === 3) return immer(z, URTEILE[i % 3])
    const spiel = ((): Art<'widerlege'> => {
      const w = von(z, 0, 9)
      if (s === 1) {
        if (w < 4) return { art: 'widerlege', wenn: [E('endet', von(z, 0, 9))], dann: E('teilbar', eine(z, [3, 4, 6, 7, 8, 9])) }
        if (w < 6) return { art: 'widerlege', wenn: [E('zweistellig')], dann: E('malDreistellig', von(z, 3, 9)) }
        if (w < 9) return { art: 'widerlege', wenn: [E('zweistellig')], dann: E('plusUnter100', von(z, 11, 69)) }
        return { art: 'widerlege', wenn: [E('teilbar', eine(z, [3, 5, 7, 9]))], dann: E('gerade') }
      }
      if (w < 2) { const t = eine(z, [2, 4, 5, 6, 7, 8]); return { art: 'widerlege', wenn: [E('quersumme', t)], dann: E('teilbar', t) } }
      if (w < 5) return { art: 'widerlege', wenn: [E('teilbar', von(z, 3, 9)), E('endet', von(z, 0, 9))], dann: E('teilbar', eine(z, [4, 6, 7, 8, 9])) }
      const [a, b] = [von(z, 2, 10), von(z, 4, 18)]
      return { art: 'widerlege', wenn: [E('teilbar', a), E('teilbar', b)], dann: E('teilbar', a < b && ggt(a, b) > 1 && (b % a || b === 4) ? a * b : 1) }
    })()
    const [g, b] = [gegenbeispiel(spiel), bestaetigung(spiel)]
    return g && b && g < 200 && b < 200 && spiel.dann.n !== 1 && spiel.dann.n <= 120 ? spiel : null
  })
}
function immer(z: Zufall, ziel: string): GrundSpiel7 | null {
  const k = von(z, 0, 2) ? 0 : von(z, 2, 7)
  const [a, b] = k ? [k, (k * (k - 1)) / 2] : [von(z, 2, 12), von(z, 1, 15)]
  const s = { a, b, m: von(z, 2, 9) }
  /* «nie» nur, wenn der Rest immer gleich bleibt: Dann passt die Begründung */
  if (urteil(s) !== ziel || (ziel !== 'manchmal' && a % s.m)) return null
  const wachsen = (n: number) => `Bei der nächsten Zahl wächst das Ergebnis immer um ${n}. Darum bleibt der Rest beim Teilen durch ${s.m} gleich.`
  const teile = (auch: boolean) => `Eine Zahl mal ${a} ist immer durch ${s.m} teilbar. Die ${b} ist es ${auch ? 'auch' : 'nicht'}.`
  /* Reihenfolge und Art der Begründung hängen nur von den Zahlen ab: So gibt es jede Behauptung nur einmal */
  const mitTeilen = !k && (a + b + s.m) % 2 === 1
  const auch = b % s.m === 0
  const richtig = mitTeilen ? teile(auch) : wachsen(a)
  const liste = [richtig, wachsen(a === s.m ? 1 : s.m), 'Bei 1, 2 und 3 ist es auch so. Drei Beispiele beweisen es.', k ? `Unter den Zahlen ist immer eine, die durch ${s.m} teilbar ist. Das genügt.` : teile(!auch)]
  const dreh = (3 * a + b + s.m) % 4
  const gruende = [...liste.slice(dreh), ...liste.slice(0, dreh)]
  return { art: 'immer', k, ...s, gruende, grund: ziel === 'manchmal' ? -1 : gruende.indexOf(richtig) }
}
function summen(s: Schwierigkeit): GrundSpiel7[] {
  return sammle<GrundSpiel7>(2800 + s, (z, i) => {
    if (s === 1) return { art: 'summe', start: i < 4 ? 1 : von(z, 1, 40), schritt: 1, anzahl: 2 * von(z, 3, 7), frage: 'paare' }
    const schritt = von(z, s === 2 && i % 4 ? 2 : 1, 5)
    const start = eine(z, [schritt, schritt, 1, s === 2 ? von(z, 2, 20) : 1])
    return { art: 'summe', start, schritt, anzahl: 2 * von(z, schritt === 1 ? 8 : 5, s === 2 ? 15 : 11), frage: s === 2 ? 'summe' : 'bis' }
  })
}
const ERZEUGER: Record<Grund7Vorlage, (s: Schwierigkeit) => GrundSpiel7[]> = { 'grund7-wenn': wenn, 'grund7-abkuerzung': abkuerzung, 'grund7-widerlege': widerlege, 'grund7-summen': summen }

const mal = (n: number) => (n === 1 ? 'einmal' : `${ZAHLWORT[n]}mal`)
function wennWeg(s: Art<'wenn'>): string {
  const [a2, b2, n] = [s.a + s.da, s.b + s.db, aenderung(s)]
  const probe = `Probe: ${s.a} ${s.op} ${s.b} = ${rechne(s.a, s.op, s.b)} und ${a2} ${s.op} ${b2} = ${rechne(a2, s.op, b2)}.`
  if (s.op === '·') {
    const eins = `${mal(Math.abs(s.da))} ${s.b} ${s.da > 0 ? 'mehr' : 'weniger'}`
    if (!s.db) return `Das ist ${eins}. Das Ergebnis ${aenderungText(n)}. ${probe}`
    const [plus, minus] = s.da > 0 ? [s.da * s.b, -s.db * a2] : [s.db * a2, -s.da * s.b]
    return `Zuerst ${s.a} · ${s.b} → ${a2} · ${s.b}: ${eins}. Dann ${a2} · ${s.b} → ${a2} · ${b2}: ${mal(Math.abs(s.db))} ${a2} ${s.db > 0 ? 'mehr' : 'weniger'}. Es kommen ${plus} dazu, und ${minus} fallen weg. Das Ergebnis ${aenderungText(n)}. ${probe}`
  }
  const zweite = s.op === '−' ? -s.db : s.db
  return `Wegen der ersten Zahl ${aenderungText(s.da).replace(' um', ' das Ergebnis um')}, wegen der zweiten um ${Math.abs(zweite)} ${richtung(zweite)}. Zusammen: Es ${aenderungText(n)}. ${probe}`
}
function texte(s: GrundSpiel7): { frage: string; weg: string; hinweise: string[] } {
  switch (s.art) {
    case 'wenn': {
      const dreh = s.op === '·' ? (s.db ? `Aus ${s.a} · ${s.b} wird zuerst ${s.a + s.da} · ${s.b}. Wie viel ändert das?` : `Wie viele ${s.b}er waren es vorher, und wie viele sind es jetzt?`) : `Ändere zuerst nur die ${s.a} zu ${s.a + s.da}. Wie viel ändert das?`
      return { frage: 'Wie ändert sich das Ergebnis?', weg: wennWeg(s), hinweise: ['Muss man beide Ergebnisse ausrechnen, um sie zu vergleichen?', 'Ändere zuerst nur eine Zahl und dann die andere. Was macht jeder Schritt mit dem Ergebnis?', dreh] }
    }
    case 'wennLuecke': {
      const [x, neu] = [lueckeZahl(s), s.a + s.d]
      const mehr = richtung(s.d * s.um)
      return {
        frage: `Das Ergebnis ${aenderungText(s.um)}. Welche Zahl ist □?`,
        weg: `${s.d > 0 ? `Einmal □ kommt dazu, und einmal ${neu} fällt weg` : `Einmal □ fällt weg, und einmal ${neu} kommt dazu`}. Das Ergebnis ${aenderungText(s.um)}. Also ist □ um ${Math.abs(s.um)} ${mehr} als ${neu}: ${neu} ${mehr === 'grösser' ? '+' : '−'} ${Math.abs(s.um)} = ${x}. Probe: ${s.a} · ${x} = ${tausender(s.a * x)} und ${neu} · ${x - s.d} = ${tausender(neu * (x - s.d))}.`,
        hinweise: ['Was kommt bei der neuen Rechnung dazu, und was fällt weg?', 'Ändere zuerst nur die erste Zahl und dann die zweite. Vergleiche, was dazukommt und was wegfällt.', `Aus ${s.a} · □ wird zuerst ${neu} · □. Das ist einmal □ ${s.d > 0 ? 'mehr' : 'weniger'}.`],
      }
    }
    case 'nachbar': {
      const [alt, d] = [s.a * s.b, Math.abs(s.d)]
      return {
        frage: 'Finde die Abkürzung.',
        weg: `${s.a + s.d} · ${s.b} ist ${mal(d)} ${s.b} ${s.d > 0 ? 'mehr' : 'weniger'} als ${s.a} · ${s.b}. ${tausender(alt)} ${s.d > 0 ? '+' : '−'} ${d * s.b} = ${tausender(alt + s.d * s.b)}.`,
        hinweise: ['Was ist in beiden Rechnungen gleich, und was hat sich geändert?', 'Vergleiche, wie oft du die gleiche Zahl nimmst. Zähle den Unterschied dazu oder ziehe ihn ab.', `Du nimmst die ${s.b} zuerst ${s.a}-mal und dann ${s.a + s.d}-mal.`],
      }
    }
    case 'zusammen': {
      const n = buendel(s)
      return {
        frage: 'Finde die Abkürzung.',
        weg: `Beide Teile bestehen aus ${s.n}ern. ${s.x} ${s.op} ${s.y} = ${n}. Also ${n} · ${s.n} = ${tausender(n * s.n)}.`,
        hinweise: ['Welche Zahl kommt mehrmals vor?', 'Überlege, wie oft du diese Zahl insgesamt hast. Rechne erst dann mal.', s.op === '+' ? `Du hast zuerst ${s.x} Stück und bekommst ${s.y} dazu.` : `Von ${s.x} Stück nimmst du ${s.y} weg.`],
      }
    }
    case 'endziffer': {
      const l = endziffern(s.basis)
      const rest = s.anzahl % 4
      return {
        frage: `In einer Mal-Rechnung steht ${s.anzahl}-mal die ${s.basis}. Was ist die letzte Ziffer des Ergebnisses?`,
        weg: `Die letzten Ziffern sind ${l.join(', ')} und beginnen dann von vorn. ${s.anzahl} : 4 = ${Math.floor(s.anzahl / 4)}${rest ? ` Rest ${rest}` : ''}. Also ist es die ${rest || 4}. Ziffer der Reihe: ${endziffer(s)}.`,
        hinweise: ['Musst du die ganze Zahl kennen, um die letzte Ziffer zu finden?', 'Rechne immer nur mit der letzten Ziffer weiter. Wann wiederholt sie sich?', `Rechne zuerst ${s.basis} · ${s.basis}. Nimm davon nur die letzte Ziffer und rechne wieder mal ${s.basis}.`],
      }
    }
    case 'widerlege': {
      const g = gegenbeispiel(s)!
      return {
        frage: 'Diese Behauptung ist falsch. Finde ein Gegenbeispiel.', weg: `Zum Beispiel ${g}: ${widerlegtText(s, g)}`,
        hinweise: ['Was müsste eine Zahl können, damit die Behauptung nicht stimmt?', 'Schreibe mehrere Zahlen auf, von denen die Behauptung spricht. Prüfe bei jeder, ob es stimmt.', `Bei ${bestaetigung(s)} stimmt die Behauptung. Prüfe weitere Zahlen dieser Art.`],
      }
    }
    case 'immer': {
      const u = urteil(s)
      const l = spielLoesung7(s)
      const v = (x: number) => wertBei(s, x)
      return {
        frage: 'Stimmt diese Behauptung immer, manchmal oder nie?',
        weg: u === 'manchmal' ? `Manchmal. Mit ${l[1]} stimmt es: ${rechnungBei(s, Number(l[1]))}. Mit ${l[2]} stimmt es nicht: ${rechnungBei(s, Number(l[2]))}.`
          : `${u === 'immer' ? 'Immer' : 'Nie'}. ${rechnungBei(s, 1)}. Danach kommen immer ${s.a} dazu: ${v(2)}, ${v(3)}, ${v(4)} … Beim Teilen durch ${s.m} bleibt ${u === 'immer' ? 'nie ein Rest' : `immer Rest ${s.b % s.m}`}.`,
        hinweise: ['Was passiert, wenn du verschiedene Zahlen ausprobierst?', 'Rechne mit mehreren Zahlen hintereinander. Vergleiche die Ergebnisse: Um wie viel wachsen sie, und welcher Rest bleibt?', `Beginne mit 1: ${rechnungBei(s, 1)}. Ist das durch ${s.m} teilbar? Prüfe dann 2 und 3.`],
      }
    }
    case 'summe': {
      const [paar, paare] = [s.start + letzte(s), s.anzahl / 2]
      const loesung = `${s.start} + ${letzte(s)} = ${paar}. Es sind ${s.anzahl} Zahlen, also ${paare} Paare. ${paare} · ${paar} = ${tausender(summenWert(s))}.`
      const kurz = { ...s, anzahl: s.anzahl > 10 ? s.anzahl - 6 : 4 }
      return s.frage === 'bis'
        ? { frage: 'Bis zu welcher Zahl wurde gezählt?', weg: `Bis ${letzte(s)}. Probe mit Paaren: ${loesung}`, hinweise: ['Musst du wirklich der Reihe nach zusammenzählen?', 'Probiere mit einer Zahl und rechne mit Paaren: die erste und die letzte Zahl, dann die zweite und die zweitletzte. Ist die Summe zu gross oder zu klein?', `Bis ${letzte(kurz)} gibt die Summe ${tausender(summenWert(kurz))}. Das ist noch zu wenig.`] }
        : { frage: 'Wie viel gibt die ganze Summe?', weg: loesung, hinweise: ['Musst du wirklich der Reihe nach zusammenzählen?', 'Verbinde die erste mit der letzten Zahl, dann die zweite mit der zweitletzten. Was fällt dir auf?', `Rechne zuerst ${s.start} + ${letzte(s)}.`] }
    }
  }
}

export function grundStufe7(vorlage: Grund7Vorlage): Aufgabe[] {
  return ([1, 2, 3] as Schwierigkeit[]).flatMap((schwierigkeit) => ERZEUGER[vorlage](schwierigkeit).map((spiel, i): Aufgabe => {
    const { frage, weg: rechenweg, hinweise } = texte(spiel)
    const weg = rechenweg.replace(/ ([+−·:]) /g, '\u00a0$1\u00a0')
    return {
      id: `${vorlage}-${schwierigkeit}-${i}`, vorlage, themaId: 'm1', stufe: 7, schwierigkeit,
      frage, bild: null, antworten: [{ text: spielText7(spiel, spielLoesung7(spiel)), feedback: weg }], richtig: 0, mischen: false, hinweise, spiel,
      erklaerung: { schritte: [{ titel: 'So geht es', text: weg, bild: null }], merke: hinweise[1], merkeBild: null, kontrolle: weg },
    }
  }))
}

/* ---------- Als Frage mit vier Antworten (Live-Quiz und Wandtafel) ---------- */
function vier(richtig: number, fehler: number[]): string[] {
  const nahe = [richtig + 2, richtig - 1, richtig + 1, richtig + 10, richtig + 3]
  return [richtig, ...[...new Set([...fehler, ...nahe])].filter((x) => x !== richtig && Number.isInteger(x) && x > 0).slice(0, 3)].map(tausender)
}
function wahl(s: GrundSpiel7): { frage: string; antworten: string[] } {
  switch (s.art) {
    case 'wenn': {
      const n = aenderung(s)
      const text = (x: number) => (x ? `${Math.abs(x)} ${richtung(x)}` : 'Es bleibt gleich')
      const fehler = [-n, 0, s.da + s.db, s.da - s.db, s.op === '·' ? s.da * s.b : s.da, n + 1, n - 1, n + 2]
      return { frage: `Aus ${s.a} ${s.op} ${s.b} wird ${s.a + s.da} ${s.op} ${s.b + s.db}. Wie ändert sich das Ergebnis?`, antworten: [n, ...new Set(fehler.filter((x) => x !== n).map((x) => x || 0))].slice(0, 4).map(text) }
    }
    case 'wennLuecke': { const [alt, neu] = lueckeText(s); return { frage: `Aus ${alt} wird ${neu}. Das Ergebnis ${aenderungText(s.um)}. Welche Zahl ist □?`, antworten: vier(lueckeZahl(s), [s.a + s.d * s.um, s.a + s.d - s.d * s.um]) } }
    case 'nachbar': { const alt = s.a * s.b; return { frage: `${s.a} · ${s.b} = ${tausender(alt)}. Wie viel ist ${s.a + s.d} · ${s.b}?`, antworten: vier(alt + s.d * s.b, [alt + s.d, alt - s.d * s.b, alt + s.d * s.a]) } }
    case 'zusammen': { const n = buendel(s); return { frage: `Wie viel ist ${s.x} · ${s.n} ${s.op} ${s.y} · ${s.n}?`, antworten: vier(n * s.n, [n * s.n + s.n, n * s.n - s.n, n * s.n + 10]) } }
    case 'endziffer': { const r = endziffer(s); return { frage: texte(s).frage, antworten: [r, ...endziffern(s.basis).filter((x) => x !== r)].map(String) } }
    case 'widerlege': {
      const g = gegenbeispiel(s)!
      const nah = reihe(g + 400).filter((x) => !widerlegt(s, x) && x > 9).sort((x, y) => Math.abs(x - g) - Math.abs(y - g))
      const ja = nah.filter((x) => passtZumTeil(s, x)).slice(0, 2)
      return { frage: `Welche Zahl widerlegt diese Behauptung? «${behauptung(s)}»`, antworten: [g, ...ja, ...nah.filter((x) => !ja.includes(x))].slice(0, 4).map(tausender) }
    }
    case 'immer': {
      const u = urteil(s)
      const [x, y] = u === 'manchmal' ? spielLoesung7(s).slice(1) : ['2', '3']
      const teils = [`manchmal: bei ${x} ja, bei ${y} nein`, `manchmal: bei ${y} ja, bei ${x} nein`]
      return { frage: `${immerText(s)} Stimmt das immer, manchmal oder nie?`, antworten: u === 'manchmal' ? [...teils, 'immer', 'nie'] : [u, u === 'immer' ? 'nie' : 'immer', ...teils] }
    }
    case 'summe':
      if (s.frage === 'bis') return { frage: `${summenText(s, '□')} = ${tausender(summenWert(s))}. Welche Zahl ist □?`, antworten: vier(letzte(s), [letzte(s) + s.schritt, letzte(s) - s.schritt, letzte(s) + 2 * s.schritt]) }
      return { frage: `Wie viel ist ${summenText(s)}?`, antworten: vier(summenWert(s), [2 * summenWert(s), summenWert(s) + s.start + letzte(s), summenWert(s) - s.start - letzte(s)]) }
  }
}
export function grundStufe7Auswahl(): Aufgabe[] {
  return GRUND7_VORLAGEN.flatMap((v) => grundStufe7(v)).map((a): Aufgabe => {
    const { spiel, ...rest } = a
    const w = wahl(spiel as GrundSpiel7)
    const weg = a.antworten[0].feedback.replace(/\u00a0/g, ' ')
    return { ...rest, id: `${a.id}-wahl`, frage: w.frage, richtig: 0, mischen: true, antworten: w.antworten.map((text, n) => ({ text, feedback: n ? 'Das passt nicht. Mache mit dieser Antwort die Probe.' : weg })) }
  })
}
