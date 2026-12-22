/*
  Grundoperationen, Stufe 2 «Geschickt mit grossen Zahlen» (siehe docs/GRUNDOPERATIONEN-STUFE-2.md).
  Vier Aufgabentypen: Sprungweg, Gleich viel aber einfacher, Tintenklecks, Überschlag. Je 40 Aufgaben pro Schwierigkeit.
  Die Eingaben sind immer eine Liste von Texten («ein»). Gezeichnet wird in GrundSpiel2.vue.
*/
import { mische, sammle, von, type SpielMarke, type SpielPruefung } from './grundStufe1'
import type { Aufgabe, GrundSpiel2, Rechenkarte, Schwierigkeit } from './types'
import { tausender as t } from './zahlAnzeige'

export const GRUND2_VORLAGEN = ['grund2-sprung', 'grund2-gleich', 'grund2-klecks', 'grund2-ueberschlag'] as const
export type Grund2Vorlage = (typeof GRUND2_VORLAGEN)[number]
type Art<A extends GrundSpiel2['art']> = Extract<GrundSpiel2, { art: A }>

const rechne = (a: number, op: string, b: number) => (op === '+' ? a + b : a - b)
export const kartenText = (k: Rechenkarte) => k.zahlen.map(t).join(` ${k.op} `)
export const kartenWert = (k: Rechenkarte) => k.zahlen.slice(1).reduce((x, y) => rechne(x, k.op, y), k.zahlen[0])
export const runde = (n: number, auf: number) => Math.round(n / auf) * auf
/** Das Ergebnis mit gerundeten Zahlen */
export const ueberschlag = (k: Rechenkarte, auf: number) => kartenWert({ op: k.op, zahlen: k.zahlen.map((z) => runde(z, auf)) })

/* ---------- Sprungweg: pro Sprung Zeichen, Länge, Landung ---------- */
export const sprungZiel = (s: Art<'spruenge'>) => rechne(s.start, s.op, s.weite)
export function sprungZeilen(ein: string[]): string[][] {
  return Array.from({ length: Math.ceil(ein.length / 3) }, (_, i) => ein.slice(3 * i, 3 * i + 3))
}
const andere = (op: string) => (op === '+' ? '−' : '+')
/** Zwei geschickte Sprünge: zur nächsten runden Zahl, oder etwas zu weit und zurück */
export function sprungWeg(s: Art<'spruenge'>): [string, number][] {
  const rund = s.weite < 100 ? 10 : 100
  const bis = s.op === '+' ? (rund - (s.start % rund)) % rund : s.start % rund
  const ueber = (rund - (s.weite % rund)) % rund
  if (bis > 0 && bis < s.weite && (bis <= ueber || ueber === 0)) return [[s.op, bis], [s.op, s.weite - bis]]
  return [[s.op, s.weite + ueber], [andere(s.op), ueber]]
}
/** Strich zu Strich auf dem Zahlenstrahl. Der Ausschnitt verrät das Ziel nicht. */
export function sprungStrahl(s: Art<'spruenge'>): { von: number; bis: number; schritt: number } {
  if (s.weite < 100) { const v = Math.floor(s.start / 10) * 10 - 10; return { von: v, bis: v + 110, schritt: 10 } }
  const breite = (Math.ceil(s.weite / 100) + 2) * 100
  if (s.op === '+') { const v = Math.floor(s.start / 100) * 100; return { von: v, bis: v + breite, schritt: 100 } }
  const b = Math.ceil(s.start / 100) * 100
  return { von: Math.max(0, b - breite), bis: b, schritt: 100 }
}

/* ---------- Tintenklecks ---------- */
const ziffer = (n: number, spalte: number) => Math.floor(n / 10 ** spalte) % 10
const mitZiffer = (n: number, spalte: number, z: number) => n + (z - ziffer(n, spalte)) * 10 ** spalte
/** Alle Ziffernfolgen, mit denen die Rechnung stimmt */
export function klecksLoesungen(s: Art<'klecks'>): string[][] {
  const aus: string[][] = []
  const rek = (i: number, zahlen: number[], bisher: string[]) => {
    if (i === s.offen.length) {
      if (rechne(zahlen[0], s.op, zahlen[1]) === s.ergebnis) aus.push(bisher)
      return
    }
    const [zeile, spalte] = s.offen[i]
    for (let z = spalte === String(s.zahlen[zeile]).length - 1 ? 1 : 0; z <= 9; z++) rek(i + 1, zahlen.map((n, k) => (k === zeile ? mitZiffer(n, spalte, z) : n)), [...bisher, String(z)])
  }
  rek(0, s.zahlen, [])
  return aus
}
/** Wandert in diese Spalte ein Übertrag (Plus), oder wurde aus ihr schon etwas geholt (Minus)? */
function uebertrag(s: Art<'klecks'>, spalte: number): boolean {
  const m = 10 ** spalte
  const [a, b] = s.zahlen.map((n) => n % m)
  return s.op === '+' ? a + b >= m : a < b
}
export const klecksText = (s: Art<'klecks'>, ein: string[], leer = '□') => {
  const zeile = (z: number) => String(s.zahlen[z]).split('').map((x, i, l) => { const k = s.offen.findIndex(([r, sp]) => r === z && sp === l.length - 1 - i); return k < 0 ? x : ein[k] || leer }).join('')
  return `${zeile(0)} ${s.op} ${zeile(1)} = ${s.ergebnis}`
}

/* ---------- Start, Lösung, Text ---------- */
export function spielStart2(s: GrundSpiel2): string[] {
  if (s.art === 'spruenge') return [s.op, '', '', s.op, '', '']
  if (s.art === 'gleich') return [0, 1].map((i) => (s.gegeben === i ? String(s.neu[i]) : '')).concat('')
  if (s.art === 'klecks') return s.offen.map(() => '')
  return s.karten.map(() => '')
}
export function spielLoesung2(s: GrundSpiel2): string[] {
  if (s.art === 'spruenge') {
    let hier = s.start
    return sprungWeg(s).flatMap(([op, weit]) => { hier = rechne(hier, op, weit); return [op, String(weit), String(hier)] })
  }
  if (s.art === 'gleich') return [...s.neu, rechne(s.a, s.op, s.b)].map(String)
  if (s.art === 'klecks') return s.offen.map(([z, sp]) => String(ziffer(s.zahlen[z], sp)))
  if (s.art === 'verteilen') return s.karten.map((k) => (kartenWert(k) > s.grenze ? 'g' : 'k'))
  if (s.art === 'ordnen') { const w = s.karten.map(kartenWert); return w.map((x) => String(w.filter((y) => y <= x).length)) }
  return s.karten.map((k) => (kartenWert(k) === k.ergebnis ? '' : '1'))
}
const leereZeile = (z: string[]) => !z[1] && !z[2]
export function spielBereit2(s: GrundSpiel2, ein: string[]): boolean {
  if (s.art === 'spruenge') return sprungZeilen(ein).every((z, i) => (z[1] && z[2]) || (i > 1 && leereZeile(z)))
  if (s.art === 'falsche') return ein.filter(Boolean).length === 2
  return ein.length > 0 && ein.every((x) => x !== '')
}
export function spielText2(s: GrundSpiel2, ein: string[]): string {
  const f = (x: string | undefined) => (x ? t(Number(x)) : '?')
  if (s.art === 'spruenge') return [t(s.start), ...sprungZeilen(ein).filter((z, i) => i < 2 || !leereZeile(z)).map((z) => `${z[0]} ${f(z[1])} → ${f(z[2])}`)].join(', ')
  if (s.art === 'gleich') return `${f(ein[0])} ${s.op} ${f(ein[1])} = ${f(ein[2])}`
  if (s.art === 'klecks') return klecksText(s, ein)
  if (s.art === 'verteilen') return ['k', 'g'].map((x) => `${x === 'k' ? 'kleiner' : 'grösser'}: ${s.karten.filter((_, i) => ein[i] === x).map(kartenText).join(' und ') || 'keine'}`).join(', ')
  if (s.art === 'ordnen') return s.karten.map((k, i) => ({ k, nr: Number(ein[i] || 9) })).filter((x) => x.nr < 9).sort((a, b) => a.nr - b.nr).map((x) => kartenText(x.k)).join(', dann ')
  return s.karten.filter((_, i) => ein[i]).map((k) => `${kartenText(k)} = ${t(k.ergebnis ?? 0)}`).join(' und ')
}

/* ---------- Prüfen ---------- */
const nein = (ein: string[], rueck: string, stellen: number[]): SpielPruefung => ({ richtig: false, rueck, marken: ein.map((_, i) => (stellen.includes(i) ? 'fast' : '')) })
const ja = (ein: string[]): SpielPruefung => ({ richtig: true, rueck: '', marken: ein.map((x): SpielMarke => (x ? 'richtig' : '')) })

function pruefeSpruenge(s: Art<'spruenge'>, ein: string[]): SpielPruefung {
  let hier = s.start
  const zeilen = sprungZeilen(ein).filter((z, i) => i < 2 || !leereZeile(z))
  const ziel = sprungZiel(s)
  const landungen: number[] = []
  for (const [i, [op, weit, landung]] of zeilen.entries()) {
    if (Number(weit) === 0) return nein(ein, 'Dieser Sprung hat die Länge 0. Mache einen richtigen Sprung.', [3 * i + 1])
    hier = rechne(hier, op, Number(weit))
    if (Number(landung) !== hier) return nein(ein, 'Der orange Sprung landet nicht dort. Rechne nur diesen Sprung.', [3 * i + 2])
    landungen.push(hier)
  }
  if (hier === ziel) return ja(ein)
  const letzte = 3 * (zeilen.length - 1)
  const vor = landungen[landungen.length - 2]
  const vorbei = s.op === '+' ? vor > ziel : vor < ziel
  if (vorbei && zeilen[zeilen.length - 1][0] === s.op) return nein(ein, 'Vor dem letzten Sprung bist du schon zu weit. In welche Richtung musst du zurück?', [letzte])
  return nein(ein, `Jeder Sprung ist richtig gerechnet. Zusammen musst du aber genau ${t(s.weite)} ${s.op === '+' ? 'vorwärts' : 'rückwärts'} kommen.`, [letzte + 1])
}

function pruefeGleich(s: Art<'gleich'>, ein: string[]): SpielPruefung {
  const [x, y, e] = ein.map(Number)
  const wert = rechne(s.a, s.op, s.b)
  if (rechne(x, s.op, y) !== wert) {
    if (s.gegeben === null) return nein(ein, s.op === '+' ? 'Deine neue Rechnung gibt nicht gleich viel. Wird eine Zahl grösser, muss die andere gleich viel kleiner werden.' : 'Deine neue Rechnung gibt nicht gleich viel. Bei Minus müssen sich beide Zahlen gleich verändern.', [0, 1])
    const groesser = s.neu[s.gegeben] > (s.gegeben ? s.b : s.a)
    return nein(ein, s.op === '+'
      ? `Die eine Zahl ist schon ${groesser ? 'grösser' : 'kleiner'} geworden. Was muss mit der anderen passieren, damit gleich viel herauskommt?`
      : `Du nimmst jetzt ${groesser ? 'mehr' : 'weniger'} weg als vorher. Womit musst du dann beginnen, damit gleich viel übrig bleibt?`, [1 - s.gegeben])
  }
  if (s.gegeben === null && (y === 0 || y % 100 !== 0)) return nein(ein, 'Deine Rechnung gibt gleich viel. Die zweite Zahl endet aber noch nicht auf 00.', [1])
  if (e !== wert) return nein(ein, 'Die einfachere Rechnung stimmt. Das Ergebnis passt aber noch nicht dazu.', [2])
  return ja(ein)
}

function pruefeKlecks(s: Art<'klecks'>, ein: string[]): SpielPruefung {
  const richtig = spielLoesung2(s)
  const k = ein.findIndex((x, i) => x !== richtig[i])
  if (k < 0) return ja(ein)
  const spalte = s.offen[k][1]
  if (spalte === 0) return nein(ein, 'Der orange Klecks passt noch nicht. Schau nur auf die Einer.', [k])
  if (uebertrag(s, spalte) && Math.abs(Number(ein[k]) - Number(richtig[k])) === 1) {
    return nein(ein, s.op === '+' ? 'Fast! Schau auf die Spalte rechts davon. Gibt sie mehr als 9, kommt ein Übertrag dazu.' : 'Fast! Schau auf die Spalte rechts davon. Musstest du dort einen Zehner holen?', [k])
  }
  return nein(ein, 'Der orange Klecks passt noch nicht. Schau auf diese Spalte und auf die Spalte rechts davon.', [k])
}

export function pruefeSpiel2(s: GrundSpiel2, ein: string[]): SpielPruefung {
  if (s.art === 'spruenge') return pruefeSpruenge(s, ein)
  if (s.art === 'gleich') return pruefeGleich(s, ein)
  if (s.art === 'klecks') return pruefeKlecks(s, ein)
  const richtig = spielLoesung2(s)
  if (ein.every((x, i) => x === richtig[i])) return ja(ein)
  if (s.art === 'verteilen') return nein(ein, 'Die orange Karte liegt auf der falschen Seite. Runde beide Zahlen auf Hunderter.', [ein.findIndex((x, i) => x !== richtig[i])])
  if (s.art === 'ordnen') {
    /* Die ersten zwei Nachbarn in der Reihe, die vertauscht sind */
    const reihe = ein.map((_, i) => i).sort((a, b) => Number(ein[a]) - Number(ein[b]))
    const i = reihe.findIndex((k, n) => n + 1 < reihe.length && Number(richtig[k]) > Number(richtig[reihe[n + 1]]))
    return nein(ein, 'Vergleiche die zwei orangen Karten: Runde zuerst.', [reihe[i], reihe[i + 1]])
  }
  const gefunden = ein.findIndex((x, i) => x && richtig[i])
  const marken = ein.map((x, i): SpielMarke => (!x ? '' : richtig[i] ? 'richtig' : 'fast'))
  if (gefunden < 0) return { richtig: false, marken, rueck: 'Diese zwei Ergebnisse stimmen. Runde bei den anderen auf Tausender und vergleiche.' }
  return { richtig: false, marken, rueck: `Eine Karte hast du gefunden. Prüfe bei den anderen ${falschDurchEiner(s.karten[gefunden]) ? 'den Überschlag: Runde auf Tausender' : 'nur die Einer'}.` }
}
/** Das falsche Ergebnis verrät sich durch die Einer, sonst durch den Überschlag */
export const falschDurchEiner = (k: Rechenkarte) => (kartenWert(k) - (k.ergebnis ?? 0)) % 10 !== 0

/* ---------- Aufgaben ---------- */
type Zufall = () => number
const eine = <T,>(z: Zufall, l: T[]): T => l[von(z, 0, l.length - 1)]

function spruenge(s: Schwierigkeit): GrundSpiel2[] {
  return sammle<GrundSpiel2>(500 + s, (z) => {
    if (s === 3) {
      const start = von(z, 1001, 1240)
      const weite = z() < 0.5 ? von(z, 3, 8) * 100 - von(z, 1, 15) : von(z, 210, 880)
      const nahe = start <= 1012 || 100 - (weite % 100) <= 15
      const ziel = start - weite
      return !nahe || [start, weite, ziel].some((n) => n % 10 === 0) || ziel >= 990 || ziel < 120 || start % 10 >= weite % 10 ? null : { art: 'spruenge', start, op: '−', weite, max: 2 }
    }
    const [start, weite] = s === 1 ? [von(z, 114, 188), von(z, 23, 69)] : [von(z, 145, 697), von(z, 126, 399)]
    const m = s === 1 ? 10 : 100
    const nahe = [start, weite].some((n) => m - (n % m) <= (s === 1 ? 2 : 6))
    if (!nahe || [start, weite, start + weite].some((n) => n % 10 === 0) || (start % 10) + (weite % 10) < 11 || start + weite > 990) return null
    return { art: 'spruenge', start, op: '+', weite, max: s === 1 ? 4 : 3 }
  })
}

function gleich(s: Schwierigkeit): GrundSpiel2[] {
  return sammle<GrundSpiel2>(600 + s, (z, i) => {
    const op = s === 1 || i % 2 === 0 ? '+' : '−'
    const m = s === 1 ? 10 : 100
    /* d: so viel fehlt bis zur runden Zahl (negativ: so viel ist zu viel) */
    const d = eine(z, s === 1 ? [1, 2, 2, 3, -1, -2] : [1, 2, 3, 4, 5, -2, -3, -4])
    const rund = von(z, s === 1 ? 3 : op === '−' ? 1 : 2, s === 1 ? 8 : 6) * m
    const nah = rund - d
    const rest = s === 1 ? von(z, 24, 78) : s === 3 && op === '−' ? von(z, rund + 113, rund + 780) : von(z, op === '−' ? rund + 104 : 124, op === '−' ? 940 : 588)
    /* Die andere Zahl soll nicht selbst fast rund sein */
    if (s > 1 && (rest % 100 < 13 || rest % 100 > 87)) return null
    if (rest % 10 === 0 || (rest - d) % 10 === 0 || rest === nah || (rest + (op === '−' ? d : -d)) % 100 === 0) return null
    if (op === '−') {
      const [a, b] = [rest, nah]
      return a > (s === 3 ? 1400 : 990) || (a - b) % 10 === 0 ? null : { art: 'gleich', op, a, b, gegeben: s === 3 ? null : 1, neu: [a + d, rund] }
    }
    if (nah + rest > (s === 1 ? 160 : 990) || (nah + rest) % 10 === 0) return null
    if (s === 3) return { art: 'gleich', op, a: rest, b: nah, gegeben: null, neu: [rest - d, rund] }
    return i % 4 < 2 ? { art: 'gleich', op, a: nah, b: rest, gegeben: 0, neu: [rund, rest - d] } : { art: 'gleich', op, a: rest, b: nah, gegeben: 1, neu: [rest - d, rund] }
  })
}

function klecks(s: Schwierigkeit): GrundSpiel2[] {
  return sammle<GrundSpiel2>(700 + s, (z, i) => {
    const op = s === 1 ? '+' : s === 2 ? (i % 2 ? '−' : '+') : i % 4 === 3 ? '+' : '−'
    let a = von(z, op === '+' ? 124 : 401, op === '+' ? 588 : 978)
    const b = von(z, 124, op === '+' ? 488 : 789)
    if (s === 3 && op === '−') a = mitZiffer(a, 1, 0)
    const ergebnis = rechne(a, op, b)
    if (ergebnis < 101 || ergebnis > 989 || a % 10 === 0 || b % 10 === 0) return null
    const spalten = s === 1 ? [eine(z, [1, 2])] : s === 2 ? eine(z, [[0, 1], [0, 2], [1, 2]]) : [0, 1, 2]
    /* Bei der Null oben bleibt die Null sichtbar: Darüber hinweg zu rechnen ist der Kern */
    const offen = spalten.map((sp): [number, number] => [s === 3 && op === '−' && sp === 1 ? 1 : von(z, 0, 1), sp])
    const spiel: Art<'klecks'> = { art: 'klecks', op, zahlen: [a, b], ergebnis, offen }
    if (s === 3 && new Set(offen.map(([r]) => r)).size < 2) return null
    if (s === 1 ? !uebertrag(spiel, spalten[0]) : s === 2 ? !(uebertrag(spiel, 1) || uebertrag(spiel, 2)) : !uebertrag(spiel, 1) || !uebertrag(spiel, 2)) return null
    return klecksLoesungen(spiel).length === 1 ? spiel : null
  })
}

function karte(z: Zufall, auf: number, groesste: number): Rechenkarte {
  const op = z() < 0.5 ? '+' : '−'
  const nah = () => von(z, 1, groesste) * auf + eine(z, [-1, 1]) * von(z, 1, auf / 100 * 14)
  const a = nah()
  const b = nah()
  return { op, zahlen: op === '−' && b > a ? [b, a] : [a, b] }
}
const gutLesbar = (k: Rechenkarte) => k.zahlen.every((n) => n > 100 && n % 10 !== 0) && kartenWert(k) > 0
function ueberschlaege(s: Schwierigkeit): GrundSpiel2[] {
  return sammle<GrundSpiel2>(800 + s, (z) => {
    if (s < 3) {
      const karten = Array.from({ length: 4 }, () => karte(z, 100, 9))
      const etwa = karten.map((k) => ueberschlag(k, 100))
      if (!karten.every(gutLesbar) || etwa.some((e) => e < 100 || e > 1200) || new Set(karten.map(kartenText)).size < 4 || !['+', '−'].every((op) => karten.some((k) => k.op === op))) return null
      if (s === 2) return new Set(etwa).size === 4 && etwa.some((e, i) => i > 0 && e < etwa[i - 1]) ? { art: 'ordnen', karten } : null
      const grenze = von(z, 4, 8) * 100
      const drueber = etwa.filter((e) => e > grenze).length
      return etwa.includes(grenze) || drueber === 0 || drueber === 4 ? null : { art: 'verteilen', grenze, karten }
    }
    const karten = Array.from({ length: 5 }, (_, i): Rechenkarte => {
      const k = karte(z, 1000, 7)
      const zahlen = i === 4 ? [von(z, 1, 3) * 1000 - von(z, 1, 9), von(z, 1, 3) * 1000 + von(z, 1, 9), von(z, 1, 3) * 1000 - von(z, 1, 9)] : k.zahlen
      const neu: Rechenkarte = { op: i === 4 ? '+' : k.op, zahlen }
      return { ...neu, ergebnis: kartenWert(neu) }
    })
    if (!karten.every((k) => gutLesbar(k) && kartenWert(k) > 1200 && kartenWert(k) < 9800 && kartenWert(k) % 10 !== 0) || new Set(karten.map((k) => k.op)).size < 2) return null
    const [gross, einer] = mische(z, [0, 1, 2, 3, 4])
    karten[gross].ergebnis! += eine(z, kartenWert(karten[gross]) > 2200 ? [1000, -1000] : [1000])
    const w = kartenWert(karten[einer])
    /* Nur der Einer ändert sich, der Rest bleibt */
    karten[einer].ergebnis = w - (w % 10) + ((w % 10) + eine(z, [2, 3, 7, 8])) % 10
    return { art: 'falsche', karten: mische(z, karten) }
  })
}

const ERZEUGER: Record<Grund2Vorlage, (s: Schwierigkeit) => GrundSpiel2[]> = { 'grund2-sprung': spruenge, 'grund2-gleich': gleich, 'grund2-klecks': klecks, 'grund2-ueberschlag': ueberschlaege }

/** Die Einer-Rechnung einer Karte: «6 + 8 = 14» oder «14 − 8 = 6» */
export function einerRechnung(k: Rechenkarte): string {
  const e = k.zahlen.map((n) => n % 10)
  if (k.op === '+') return `${e.join(' + ')} = ${e.reduce((a, b) => a + b, 0)}`
  const oben = e[0] < e[1] ? e[0] + 10 : e[0]
  return `${oben} − ${e[1]} = ${oben - e[1]}`
}

/** Woran man das falsche Ergebnis erkennt */
const warumFalsch = (k: Rechenkarte) => falschDurchEiner(k)
  ? `Bei ${kartenText(k)} rechnest du die Einer: ${einerRechnung(k)}. Das Ergebnis muss also auf ${kartenWert(k) % 10} enden.`
  : `${kartenText(k)} ist ungefähr ${t(ueberschlag(k, 1000))}, nicht ${t(k.ergebnis!)}.`

function texte(s: GrundSpiel2): { frage: string; weg: string; hinweise: string[] } {
  if (s.art === 'spruenge') {
    const weg = sprungWeg(s)
    let hier = s.start
    return {
      frage: `Rechne ${t(s.start)} ${s.op} ${t(s.weite)} in Sprüngen. Mache ${s.max === 2 ? 'genau 2 Sprünge' : `2 bis ${s.max} Sprünge`}.`,
      weg: `Zum Beispiel: ${weg.map(([op, w]) => { const vor = hier; hier = rechne(hier, op, w); return `${t(vor)} ${op} ${t(w)} = ${t(hier)}` }).join(', ')}.`,
      hinweise: ['Welche runde Zahl liegt in der Nähe?', 'Springe zuerst zu einer runden Zahl. Oder springe etwas zu weit und dann ein Stück zurück.', `Beginne mit ${weg[0][0]} ${t(weg[0][1])}.`],
    }
  }
  if (s.art === 'gleich') {
    const ergebnis = t(rechne(s.a, s.op, s.b))
    const nr = s.gegeben ?? 1
    const alt = nr ? s.b : s.a
    const d = Math.abs(s.neu[nr] - alt)
    return {
      frage: s.gegeben === null
        ? `Mache aus ${t(s.a)} ${s.op} ${t(s.b)} eine einfachere Rechnung, die gleich viel gibt. Die zweite Zahl soll auf 00 enden.`
        : 'Beide Rechnungen geben gleich viel. Welche Zahlen fehlen?',
      weg: `${s.gegeben === null ? 'Zum Beispiel: ' : ''}${t(s.a)} ${s.op} ${t(s.b)} = ${t(s.neu[0])} ${s.op} ${t(s.neu[1])} = ${ergebnis}.`,
      hinweise: [
        s.gegeben === null ? 'Welche runde Zahl liegt nahe bei der zweiten Zahl?' : 'Um wie viel hat sich die eine Zahl verändert?',
        s.op === '+' ? 'Was du bei der einen Zahl dazugibst, nimmst du bei der anderen weg.' : 'Verändere beide Zahlen gleich: beide grösser oder beide kleiner.',
        `Von ${t(alt)} bis ${t(s.neu[nr])} ${d === 1 ? 'ist es 1' : `sind es ${d}`}.`,
      ],
    }
  }
  if (s.art === 'klecks') {
    const [a, b] = s.zahlen
    const einer = s.offen.find(([, sp]) => sp === 0)
    return {
      frage: s.offen.length === 1 ? 'Auf der Rechnung ist ein Tintenklecks. Welche Ziffer steht darunter?' : 'Auf der Rechnung sind Tintenkleckse. Welche Ziffern stehen darunter?',
      weg: `${a} ${s.op} ${b} = ${s.ergebnis}.`,
      hinweise: [
        'In welcher Spalte beginnst du beim schriftlichen Rechnen?',
        s.op === '+' ? 'Gibt eine Spalte mehr als 9, kommt ein Übertrag in die nächste Spalte.' : 'Ist die obere Ziffer zu klein, holst du einen Zehner aus der nächsten Spalte.',
        einer ? `Bei den Einern: ${einer[0] === 0 ? `□ ${s.op} ${b % 10}` : `${a % 10} ${s.op} □`} muss hinten eine ${s.ergebnis % 10} geben.` : `Beginne bei den Einern: ${einerRechnung({ op: s.op, zahlen: s.zahlen })}.`,
      ],
    }
  }
  const erste = s.karten[0]
  const gerundet = (k: Rechenkarte, auf: number) => kartenText({ op: k.op, zahlen: k.zahlen.map((n) => runde(n, auf)) })
  if (s.art === 'falsche') {
    const falsch = s.karten.filter((k) => kartenWert(k) !== k.ergebnis)
    const gross = falsch.find((k) => !falschDurchEiner(k))!
    const einer = falsch.find(falschDurchEiner)!
    const echt = s.karten.find((k) => kartenWert(k) === k.ergebnis)!
    return {
      frage: 'Zwei dieser Ergebnisse können nicht stimmen. Welche?',
      weg: `${warumFalsch(gross)} ${warumFalsch(einer)}`,
      hinweise: ['Welche runden Zahlen liegen in der Nähe?', 'Prüfe zuerst mit gerundeten Zahlen. Schau danach nur auf die Einer.', `${kartenText(echt)} ist ungefähr ${gerundet(echt, 1000)}. Prüfe die anderen Karten auch so.`],
    }
  }
  const etwa = s.karten.map((k) => t(ueberschlag(k, 100)))
  return {
    frage: s.art === 'verteilen' ? `Ist das Ergebnis kleiner oder grösser als ${s.grenze}? Du musst nicht genau rechnen.` : 'Ordne die Karten nach dem Ergebnis. Tippe zuerst auf das kleinste. Du musst nicht genau rechnen.',
    weg: `Gerundet geben die Karten von oben nach unten ${etwa.slice(0, -1).join(', ')} und ${etwa[etwa.length - 1]}.`,
    hinweise: ['Welche runden Zahlen liegen in der Nähe?', 'Runde jede Zahl auf Hunderter und rechne damit.', `${kartenText(erste)} ist ungefähr ${gerundet(erste, 100)}.`],
  }
}

export function grundStufe2(vorlage: Grund2Vorlage): Aufgabe[] {
  return ([1, 2, 3] as Schwierigkeit[]).flatMap((schwierigkeit) => ERZEUGER[vorlage](schwierigkeit).map((spiel, i): Aufgabe => {
    const { frage, weg: rechenweg, hinweise } = texte(spiel)
    const weg = rechenweg.replace(/ ([+−=]) /g, '\u00a0$1\u00a0')
    return {
      id: `${vorlage}-${schwierigkeit}-${i}`, vorlage, themaId: 'm1', stufe: 2, schwierigkeit,
      frage, bild: null, antworten: [{ text: spielText2(spiel, spielLoesung2(spiel)), feedback: weg }], richtig: 0, mischen: false, hinweise, spiel,
      erklaerung: { schritte: [{ titel: 'So geht es', text: weg, bild: null }], merke: hinweise[1], merkeBild: null, kontrolle: weg },
    }
  }))
}

/* ---------- Als Frage mit vier Antworten (Live-Quiz und Wandtafel) ---------- */
function wahl(s: GrundSpiel2, nr: number): { frage: string; antworten: string[] } {
  const zahlen = (richtig: number, falsch: number[]) => {
    const l = [...new Set(falsch)].filter((n) => n !== richtig && n > 0)
    const start = nr % Math.max(1, l.length - 2)
    return [richtig, ...l.slice(start, start + 3)].map(t)
  }
  if (s.art === 'spruenge') { const z = sprungZiel(s); const u = 2 * Math.min(...sprungWeg(s).map((x) => x[1])); return { frage: `Wie viel ist ${t(s.start)} ${s.op} ${t(s.weite)}?`, antworten: zahlen(z, [z + 10, z - 10, z + (u < 40 ? u : 2), z - (u < 40 ? u : 2), z + 100, z - 1]) } }
  if (s.art === 'gleich') {
    if (s.gegeben !== null) {
      const o = 1 - s.gegeben
      const alt = o ? s.b : s.a
      const d = s.neu[o] - alt
      const neu = s.neu.map((n, i) => (i === o ? '□' : t(n))).join(` ${s.op} `)
      return { frage: `Beide Rechnungen geben gleich viel: ${t(s.a)} ${s.op} ${t(s.b)} = ${neu}. Welche Zahl fehlt?`, antworten: zahlen(s.neu[o], [alt - d, alt, alt + 2 * d, s.neu[o] + 10]) }
    }
    const [x, y] = s.neu
    const d = x - s.a
    const text = (a: number) => `${t(a)} ${s.op} ${t(y)}`
    return { frage: `Welche Rechnung gibt gleich viel wie ${t(s.a)} ${s.op} ${t(s.b)}?`, antworten: [text(x), text(s.a - d), text(s.a), text(s.a + 2 * d)] }
  }
  if (s.art === 'klecks') {
    /* Reihenfolge wie beim Lesen: obere Zahl zuerst, von links nach rechts */
    const reihe = s.offen.map((o, i) => ({ o, i })).sort((a, b) => a.o[0] - b.o[0] || b.o[1] - a.o[1]).map((x) => x.i)
    const l = spielLoesung2(s)
    const lesen = (x: string[]) => reihe.map((i) => x[i]).join(', ')
    const anders = (i: number, d: number) => l.map((x, k) => (k === i ? String((Number(x) + d + 10) % 10) : x))
    const letzte = l.length - 1
    const kandidaten = [anders(letzte, 1), anders(letzte, -1), anders(0, 1), anders(0, -1), anders(letzte, 2), anders(letzte, -2)].map(lesen)
    return { frage: `${klecksText(s, [])}. ${l.length === 1 ? 'Welche Ziffer fehlt' : 'Welche Ziffern fehlen, von links nach rechts'}?`, antworten: [lesen(l), ...[...new Set(kandidaten)].filter((x) => x !== lesen(l)).slice(0, 3)] }
  }
  if (s.art === 'verteilen') { const k = s.karten[nr % 4]; const e = ueberschlag(k, 100); return { frage: `Wie viel ist ${kartenText(k)} ungefähr?`, antworten: zahlen(e, [e + 100, e - 100, e + 200, e - 200, e + 300]) } }
  if (s.art === 'ordnen') {
    const l = [...s.karten].sort((a, b) => (nr % 2 ? 1 : -1) * (kartenWert(a) - kartenWert(b)))
    return { frage: `Welche Rechnung gibt am ${nr % 2 ? 'wenigsten' : 'meisten'}? Rechne mit gerundeten Zahlen.`, antworten: l.map(kartenText) }
  }
  const mit = (k: Rechenkarte) => `${kartenText(k)} = ${t(k.ergebnis!)}`
  const falsch = s.karten.filter((k) => kartenWert(k) !== k.ergebnis)
  return { frage: 'Welches Ergebnis kann nicht stimmen?', antworten: [mit(falsch[nr % 2]), ...s.karten.filter((k) => kartenWert(k) === k.ergebnis).map(mit)] }
}

export function grundStufe2Auswahl(): Aufgabe[] {
  return GRUND2_VORLAGEN.flatMap((v) => grundStufe2(v)).map((a, i): Aufgabe => {
    const { spiel, ...rest } = a
    const w = wahl(spiel as GrundSpiel2, i)
    const s = spiel as GrundSpiel2
    /* Der Lösungsweg gehört zur gestellten Frage, nicht zur ganzen Aufgabe */
    const k = s.art === 'verteilen' ? s.karten[i % 4] : null
    const weg = s.art === 'ordnen' ? `${w.antworten[0]} gibt am ${i % 2 ? 'wenigsten' : 'meisten'}, ungefähr ${t(ueberschlag(s.karten.find((x) => kartenText(x) === w.antworten[0])!, 100))}.`
      : s.art === 'falsche' ? warumFalsch(s.karten.filter((x) => kartenWert(x) !== x.ergebnis)[i % 2])
      : k ? `Gerundet: ${kartenText({ op: k.op, zahlen: k.zahlen.map((n) => runde(n, 100)) })} = ${w.antworten[0]}.`
      : a.antworten[0].feedback.replace(/\u00a0/g, ' ')
    return {
      ...rest, id: `${a.id}-wahl`, frage: w.frage, richtig: 0, mischen: true,
      antworten: w.antworten.map((text, n) => ({ text, feedback: n ? 'Das passt nicht. Rechne noch einmal.' : weg })),
      erklaerung: { ...a.erklaerung, schritte: [{ titel: 'So geht es', text: weg, bild: null }], kontrolle: weg },
    }
  })
}
