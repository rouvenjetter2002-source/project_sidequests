/* Thema «Kopfrechnen» (m21): kurze Rechnungen ohne Bild, 7 Levels. Das Kind tippt immer eine Zahl ein.
   Pro Aufgabe: Rückmeldungen zu typischen Fehlern und drei Hinweise (Frage, Vorgehen, erster Rechenschritt).
   Kennung: Aufgabentyp, dann die Rechnung ohne Reihenfolge (zum Beispiel «4x9»), dann die genaue Form. */
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import { tausender as t } from './zahlAnzeige'

export const KOPF_THEMA = 'm21'

type Fehler = [wert: number, text: string]
interface Rechnung {
  /** Gleiche Rechnung, andere Form: 4 ⋅ 9, 9 ⋅ 4 und 4 ⋅ ? = 36 haben denselben Namen */
  gleich: string
  form: string
  frage: string
  wert: number
  weg: string
  hinweise: [string, string, string]
  fehler?: Fehler[]
  tipp: string
  luecke?: boolean
}
type Grade = Record<Schwierigkeit, Rechnung[]>
interface Typ { vorlage: string; stufe: Stufe; name: string; lernziel: string; grade: () => Grade }

const reihe = (von: number, bis: number, schritt = 1): number[] => Array.from({ length: Math.floor((bis - von) / schritt) + 1 }, (_, i) => von + i * schritt)
const paare = (as: number[], bs: number[]): [number, number][] => as.flatMap((a) => bs.map((b): [number, number] => [a, b]))
/** Beide Reihenfolgen, jede Rechnung nur einmal */
const beide = (l: [number, number][]): [number, number][] => {
  const da = new Map<string, [number, number]>()
  for (const [a, b] of l) { da.set(`${a}x${b}`, [a, b]); da.set(`${b}x${a}`, [b, a]) }
  return [...da.values()]
}
/** Höchstens «n» gleichmässig verteilte Rechnungen */
const auswahl = <T>(l: T[], n: number): T[] => (l.length <= n ? l : Array.from({ length: n }, (_, i) => l[Math.floor((i * l.length) / n)]))
const malName = (a: number, b: number) => `${Math.min(a, b)}x${Math.max(a, b)}`

/* ---------- Einmaleins ---------- */

/** So hilft man sich bei «a ⋅ b»: Vorgehen und erster Schritt. Zerlegt wird die einfachere der beiden Zahlen. */
function malHilfe(a: number, b: number): [string, string] {
  const f = [10, 2, 5, 9, 3, 4, 6, 7, 8].find((x) => x === a || x === b)!
  const m = f === a ? b : a
  switch (f) {
    case 10: return ['Mal 10 heisst: Aus jedem Einer wird ein Zehner.', `Denke an ${m} Zehner.`]
    case 2: return ['Mal 2 heisst verdoppeln.', `Rechne ${m} + ${m}.`]
    case 5: return ['Mal 5 ist die Hälfte von mal 10.', `10 ⋅ ${m} = ${10 * m}`]
    case 9: return [`Rechne zuerst mal 10. Nimm dann ${m} weg.`, `10 ⋅ ${m} = ${10 * m}`]
    case 3: return [`Verdopple die ${m}. Rechne dann noch ${m} dazu.`, `2 ⋅ ${m} = ${2 * m}`]
    case 4: return ['Mal 4 heisst: zweimal verdoppeln.', `2 ⋅ ${m} = ${2 * m}`]
    case 6: return ['Zerlege die 6 in 5 und 1.', `5 ⋅ ${m} = ${5 * m}`]
    case 7: return ['Zerlege die 7 in 5 und 2.', `5 ⋅ ${m} = ${5 * m}`]
    default: return ['Zerlege die 8 in 5 und 3.', `5 ⋅ ${m} = ${5 * m}`]
  }
}
/** Bekannte Rechnung in der Reihe von «a», nie die gesuchte */
const anker = (a: number, gesucht: number): string => { const k = [5, 2, 1, 10].find((x) => (x < gesucht || x === 10) && x * a !== gesucht)!; return `${k} ⋅ ${a} = ${k * a}` }

function mal(a: number, b: number): Rechnung {
  const w = a * b
  const fehler: Fehler[] = [
    [a + b, 'Du hast plus gerechnet. Hier steht mal.'],
  ]
  for (const [x, y] of [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]]) fehler.push([x * y, `${x * y} gehört zu ${x} ⋅ ${y}. Rechne nochmals.`])
  for (const [x, y] of paare(reihe(3, 9), reihe(3, 9))) if (x <= y && a > 2 && b > 2 && Math.abs(x * y - w) <= 15) fehler.push([x * y, `${x * y} gehört zu ${x} ⋅ ${y}. Rechne nochmals.`])
  return { gleich: malName(a, b), form: `${a}x${b}`, frage: `${a} ⋅ ${b} = ?`, wert: w, weg: `${a} ⋅ ${b} = ${w}`, fehler,
    hinweise: ['Welche Rechnung in der Nähe kennst du sicher?', ...malHilfe(a, b)], tipp: 'Beginne mit einer Rechnung, die du sicher kennst.' }
}
/** «a ⋅ ? = p» oder «? ⋅ a = p» */
function malLuecke(a: number, b: number, vorne: boolean): Rechnung {
  const p = a * b
  return { gleich: malName(a, b), form: `${a}x${b}-${vorne ? 'vorne' : 'hinten'}`, frage: vorne ? `? ⋅ ${a} = ${p}` : `${a} ⋅ ? = ${p}`, wert: b, luecke: true,
    weg: vorne ? `${b} ⋅ ${a} = ${p}` : `${a} ⋅ ${b} = ${p}`,
    fehler: [[p, `${p} ist das Ergebnis. Gesucht ist die fehlende Zahl.`], [p - a, 'Du hast minus gerechnet. Hier steht aber mal.']],
    hinweise: ['In welcher Reihe suchst du?', `Suche in der ${a}er-Reihe: Wie oft hat die ${a} in ${p} Platz?`, anker(a, b)],
    tipp: 'Mach die Probe: Setze deine Zahl beim Fragezeichen ein.' }
}
const malLuecken = (l: [number, number][]): Rechnung[] => beide(l).flatMap(([a, b]) => [malLuecke(a, b, false), malLuecke(a, b, true)])

/* ---------- Teilen ---------- */

function geteilt(d: number, q: number): Rechnung {
  const p = d * q
  return { gleich: malName(d, q), form: `${p}g${d}`, frage: `${p} : ${d} = ?`, wert: q, weg: `${p} : ${d} = ${q}, denn ${q} ⋅ ${d} = ${p}`,
    fehler: [[p - d, 'Du hast minus gerechnet. Hier steht geteilt.']],
    hinweise: ['Welche Malrechnung passt dazu?', `Überlege: Wie oft hat die ${d} in ${p} Platz?`, anker(d, q)],
    tipp: `Prüfe mit einer Malrechnung: Deine Zahl mal ${d} muss ${p} geben.` }
}
/** «p : ? = q» */
function geteiltDurchWas(d: number, q: number): Rechnung {
  const p = d * q
  return { gleich: malName(d, q), form: `${p}g-durch-${q}`, frage: `${p} : ? = ${q}`, wert: d, luecke: true, weg: `${p} : ${d} = ${q}, denn ${q} ⋅ ${d} = ${p}`,
    fehler: [[p - q, 'Du hast minus gerechnet. Hier steht geteilt.']],
    hinweise: ['Welche Malrechnung passt dazu?', `Die gesuchte Zahl mal ${q} gibt ${p}.`, anker(q, d)],
    tipp: `Prüfe mit einer Malrechnung: Deine Zahl mal ${q} muss ${p} geben.` }
}
/** «? : d = q» */
function wasGeteilt(d: number, q: number): Rechnung {
  const p = d * q
  return { gleich: malName(d, q), form: `was-g${d}-${q}`, frage: `? : ${d} = ${q}`, wert: p, luecke: true, weg: `${p} : ${d} = ${q}, denn ${q} ⋅ ${d} = ${p}`,
    fehler: [[d + q, 'Du hast plus gerechnet. Rechne umgekehrt mit mal.'], [p - d, `${p - d} : ${d} gibt ${q - 1}. Es soll aber ${q} geben.`], [p + d, `${p + d} : ${d} gibt ${q + 1}. Es soll aber ${q} geben.`]],
    hinweise: ['Ist die gesuchte Zahl grösser oder kleiner als die anderen?', `Rechne umgekehrt: ${q} ⋅ ${d}. ${malHilfe(d, q)[0]}`, malHilfe(d, q)[1]],
    tipp: `Rechne umgekehrt: ${q} ⋅ ${d}.` }
}
const teilLuecken = (l: [number, number][]): Rechnung[] => l.flatMap(([d, q]) => [geteiltDurchWas(d, q), wasGeteilt(d, q)])

/* ---------- Plus und Minus ---------- */

/** Zuerst der grosse Teil der zweiten Zahl (Zehner oder Hunderter), dann der Rest */
function plusMinus(a: number, b: number, op: '+' | '−', einheit: 10 | 100): Rechnung {
  const v = op === '+' ? 1 : -1, w = a + v * b
  const gross = Math.floor(b / einheit) * einheit, rest = b - gross
  const [viel, klein] = einheit === 10 ? ['Zehner', 'Einer'] : ['Hunderter', 'Zehner']
  const u = einheit / 10
  const ea = Math.floor(a / u) % 10, eb = Math.floor(b / u) % 10
  const fehler: Fehler[] = [
    [a - v * b, op === '+' ? 'Du hast minus gerechnet. Hier steht plus.' : 'Du hast plus gerechnet. Hier steht minus.'],
    [a + v * gross, `Rechne auch noch ${op} ${rest}.`],
    [w - einheit, `Prüfe die ${viel} nochmals. Es fehlt etwas.`],
    [w + einheit, `Prüfe die ${viel} nochmals. Es ist zu viel.`],
  ]
  if (op === '−' && ea < eb) fehler.splice(2, 0, [(Math.floor(a / einheit) - Math.floor(b / einheit)) * einheit + (eb - ea) * u + (a % u), `Du hast bei den ${klein}n ${eb} − ${ea} gerechnet. Rechne in Schritten.`])
  return { gleich: op === '+' ? `${Math.min(a, b)}p${Math.max(a, b)}` : `${a}m${b}`, form: `${a}${op === '+' ? 'p' : 'm'}${b}`, frage: `${a} ${op} ${b} = ?`, wert: w,
    weg: `${a} ${op} ${gross} = ${a + v * gross}, dann ${a + v * gross} ${op} ${rest} = ${w}`, fehler,
    hinweise: ['Womit fängst du an? Du darfst die zweite Zahl zerlegen.', `Zerlege die ${b} in ${gross} und ${rest}.`, `${a} ${op} ${gross} = ${a + v * gross}`],
    tipp: 'Rechne in zwei Schritten.' }
}
/** «a + ? = c» */
function plusLuecke(a: number, b: number): Rechnung {
  const c = a + b, voll = Math.ceil(a / 10) * 10
  return { gleich: `${Math.min(a, b)}p${Math.max(a, b)}`, form: `${a}p-was-${c}`, frage: `${a} + ? = ${c}`, wert: b, luecke: true, weg: `${a} + ${b} = ${c}`,
    fehler: [[c, `${c} ist das Ergebnis. Gesucht ist die fehlende Zahl.`], [a + c, 'Du hast beide Zahlen zusammengezählt. Gesucht ist, was fehlt.'], [b + 10, 'Das sind zu viele Zehner. Mach die Probe.'], [b - 10, 'Das sind zu wenig Zehner. Mach die Probe.']],
    hinweise: ['Wie viel fehlt von der ersten Zahl bis zum Ergebnis?', `Gehe von ${a} zuerst zum nächsten Zehner und dann weiter bis ${c}.`, `Von ${a} bis ${voll} sind es ${voll - a}.`],
    tipp: 'Mach die Probe: Setze deine Zahl beim Fragezeichen ein.' }
}

/* ---------- Gemischt ---------- */

const punktFehler = (op: string) => `Rechne zuerst den Teil vor dem ${op === '+' ? 'Plus' : 'Minus'}.`
/** «a ⋅ b + c», «p : d − c» */
function gemischt(erst: Rechnung, c: number, op: '+' | '−'): Rechnung {
  const links = erst.frage.replace(' = ?', ''), z = erst.wert, v = op === '+' ? 1 : -1, w = z + v * c
  return { gleich: erst.gleich, form: `${erst.form}-${op === '+' ? 'p' : 'm'}${c}`, frage: `${links} ${op} ${c} = ?`, wert: w,
    weg: `${links} = ${z}, dann ${z} ${op} ${c} = ${w}`,
    fehler: [[z, `Das ist erst ${links}. Rechne noch ${op} ${c}.`], [z - v * c, op === '+' ? 'Achte auf das Zeichen in der Mitte: Hier steht plus.' : 'Achte auf das Zeichen in der Mitte: Hier steht minus.'], ...(w > 20 ? [w - 10, w + 10] : []).map((x): Fehler => [x, 'Prüfe die Zehner nochmals.'])],
    hinweise: ['Welche Rechnung kommt zuerst?', `Rechne zuerst ${links}.`, `${links} = ${z}`], tipp: punktFehler(op) }
}

/* ---------- Grössere Zahlen ---------- */

const NULLEN = 'Zähle nochmals, wie viele Nullen du anhängen musst.'
/** «a ⋅ b» mit runden Zahlen: k und l ohne Nullen */
function malRund(a: number, b: number): Rechnung {
  const k = a % 10 === 0 ? a / 10 : a, l = b % 10 === 0 ? b / 10 : b, w = a * b, n = (a > k ? 1 : 0) + (b > l ? 1 : 0)
  return { gleich: malName(a, b), form: `${a}x${b}`, frage: `${a} ⋅ ${b} = ?`, wert: w, weg: `${k} ⋅ ${l} = ${k * l}, also ${a} ⋅ ${b} = ${t(w)}`,
    fehler: [[w / 10, NULLEN], [w * 10, NULLEN], [w / 100, NULLEN], [a + b, 'Du hast plus gerechnet. Hier steht mal.']],
    hinweise: ['Welche Rechnung aus dem Einmaleins steckt darin?', n === 1 ? 'Rechne zuerst ohne die Null. Hänge sie am Schluss wieder an.' : 'Rechne zuerst ohne die Nullen. Hänge am Schluss beide wieder an.', `${k} ⋅ ${l} = ${k * l}`],
    tipp: 'Rechne zuerst ohne Nullen.' }
}
/** «240 : 6» */
function geteiltRund(d: number, q: number): Rechnung {
  const p = d * q * 10
  return { gleich: `${p}g${d}`, form: `${p}g${d}`, frage: `${p} : ${d} = ?`, wert: q * 10, weg: `${d * q} : ${d} = ${q}, also ${p} : ${d} = ${q * 10}`,
    fehler: [[q, NULLEN], [q * 100, NULLEN]],
    hinweise: ['Welche Rechnung aus dem Einmaleins steckt darin?', `Teile zuerst ${d * q} durch ${d}. Hänge am Schluss die Null wieder an.`, `${d * q} : ${d} = ${q}`], tipp: 'Rechne zuerst ohne die Null.' }
}
/** «6 ⋅ 14»: Zehner und Einer getrennt */
function malZweistellig(a: number, b: number, gedreht: boolean): Rechnung {
  const z = Math.floor(b / 10) * 10, e = b - z, w = a * b, frage = gedreht ? `${b} ⋅ ${a}` : `${a} ⋅ ${b}`
  return { gleich: malName(a, b), form: gedreht ? `${b}x${a}` : `${a}x${b}`, frage: `${frage} = ?`, wert: w, weg: `${a} ⋅ ${z} = ${a * z} und ${a} ⋅ ${e} = ${a * e}, zusammen ${w}`,
    fehler: [[a * z + e, `Auch die ${e} musst du mal ${a} rechnen.`], [a * z, `Das ist erst ${a} ⋅ ${z}. Es fehlt noch ${a} ⋅ ${e}.`], [w - 10, 'Prüfe die Zehner nochmals.'], [w + 10, 'Prüfe die Zehner nochmals.']],
    hinweise: ['Kannst du die grössere Zahl zerlegen?', `Zerlege die ${b} in ${z} und ${e}. Rechne beide Teile mal ${a}.`, `${a} ⋅ ${z} = ${a * z}`], tipp: 'Rechne Zehner und Einer getrennt.' }
}
/** «84 : 6» mit einem Ergebnis über 10 */
function geteiltZweistellig(d: number, q: number): Rechnung {
  const p = d * q, rest = p - 10 * d
  return { gleich: `${p}g${d}`, form: `${p}g${d}`, frage: `${p} : ${d} = ?`, wert: q, weg: `${10 * d} : ${d} = 10 und ${rest} : ${d} = ${q - 10}, zusammen ${q}`,
    fehler: [[q - 10, `Das ist erst ${rest} : ${d}. Es fehlt noch ein Teil.`], [10, `Das ist erst ${10 * d} : ${d}. Es fehlt noch ein Teil.`]],
    hinweise: ['Kannst du die grosse Zahl zerlegen?', `Zerlege die ${p} in ${10 * d} und ${rest}. Teile beide durch ${d}.`, `${10 * d} : ${d} = 10`], tipp: `Prüfe mit einer Malrechnung: Deine Zahl mal ${d} muss ${p} geben.` }
}

/* ---------- Geschickt rechnen ---------- */

/** Rechnung mit einem Kniff: Vorgehen, erster Schritt und Weg stehen fest */
function kniff(a: number, b: number, vorgehen: string, schritt: string, weg: string, fehler: Fehler[], frage1 = 'Welche einfachere Rechnung liegt in der Nähe?'): Rechnung {
  return { gleich: malName(a, b), form: `${a}x${b}`, frage: `${a} ⋅ ${b} = ?`, wert: a * b, weg: `${weg} ${weg.startsWith('Die Hälfte') ? 'ist' : '='} ${t(a * b)}`, fehler, hinweise: [frage1, vorgehen, schritt], tipp: 'Rechne in zwei Schritten und schätze zuerst.' }
}
function quadrat(n: number): Rechnung {
  if (n % 10 === 0) return malRund(n, n)
  const z = Math.floor(n / 10) * 10, e = n - z
  return kniff(n, n, `Zerlege die zweite ${n} in ${z} und ${e}. Rechne beide Teile mal ${n}.`, `${n} ⋅ ${z} = ${n * z}`, `${n} ⋅ ${z} + ${n} ⋅ ${e} = ${n * z} + ${n * e}`,
    [[z * z + e * e, `Du hast nur ${z} ⋅ ${z} und ${e} ⋅ ${e} gerechnet. Es fehlt noch ein Teil.`], [2 * n, 'Du hast verdoppelt. Hier steht die Zahl mal sich selbst.'], [n * z, `Das ist erst ${n} ⋅ ${z}. Es fehlt noch ${n} ⋅ ${e}.`]], 'Kannst du eine der beiden Zahlen zerlegen?')
}
function nachbar(n: number, gedreht: boolean): Rechnung {
  const [a, b] = gedreht ? [n + 1, n] : [n, n + 1]
  return kniff(a, b, `Rechne zuerst ${n} ⋅ ${n}. Dann fehlt noch einmal die ${n}.`, `${n} ⋅ ${n} = ${n * n}`, `${n} ⋅ ${n} + ${n} = ${n * n} + ${n}`,
    [[n * n, `Das ist erst ${n} ⋅ ${n}. Es fehlt noch einmal die ${n}.`], [n * n + 1, `Es fehlt nicht nur 1, sondern einmal die ${n}.`], [(n + 1) * (n + 1), `Das ist ${n + 1} ⋅ ${n + 1}. Das ist zu viel.`]], 'Welche Quadratzahl liegt in der Nähe?')
}
function umZehner(m: number, d: number, gedreht: boolean): Rechnung {
  const k = m - d, g = m + d, [a, b] = gedreht ? [g, k] : [k, g]
  return kniff(a, b, `Rechne mit ${m} statt mit ${k}. Nimm dann ${d === 1 ? `einmal die ${g}` : `${d} ⋅ ${g}`} weg.`, `${m} ⋅ ${g} = ${t(m * g)}`, `${m} ⋅ ${g} − ${d} ⋅ ${g} = ${t(m * g)} − ${d * g}`,
    [[m * m, `Das ist ${m} ⋅ ${m}. Das Ergebnis ist ein wenig kleiner.`], [m * g, `Das ist erst ${m} ⋅ ${g}. Jetzt musst du noch etwas wegnehmen.`], [m * g - d, `Du musst nicht nur ${d} wegnehmen, sondern ${d} ⋅ ${g}.`]], 'Welche runde Zahl liegt genau in der Mitte?')
}
function malFuenf(n: number, gedreht: boolean): Rechnung {
  const [a, b] = gedreht ? [5, n] : [n, 5]
  return kniff(a, b, 'Mal 5 ist die Hälfte von mal 10.', `${n} ⋅ 10 = ${n * 10}`, `Die Hälfte von ${n * 10}`, [[n * 10, `Das ist ${n} ⋅ 10. Nimm davon die Hälfte.`], [n / 2, 'Du hast nur halbiert. Rechne zuerst mal 10.']])
}
function fastHundert(h: number, n: number): Rechnung {
  const d = h - 100, op = d < 0 ? '−' : '+', x = Math.abs(d)
  return kniff(h, n, `Rechne zuerst 100 ⋅ ${n}. ${d < 0 ? 'Nimm dann' : 'Zähle dann'} ${x} ⋅ ${n} ${d < 0 ? 'weg' : 'dazu'}.`, `100 ⋅ ${n} = ${100 * n}`, `100 ⋅ ${n} ${op} ${x} ⋅ ${n} = ${100 * n} ${op} ${x * n}`,
    [[100 * n, `Das ist erst 100 ⋅ ${n}. Es fehlt noch ein Schritt.`], [100 * n + d, `Prüfe den zweiten Schritt: Du brauchst ${x} ⋅ ${n}.`], [100 * n - d * n, d < 0 ? 'Musst du dazuzählen oder wegnehmen?' : 'Musst du wegnehmen oder dazuzählen?']])
}
function mal25(n: number): Rechnung {
  return kniff(n, 25, `4 ⋅ 25 = 100. Wie oft steckt die 4 in ${n}?`, `${n} : 4 = ${n / 4}`, `${n} : 4 = ${n / 4}, also ${n / 4} ⋅ 100`, [[n / 4, 'Das sind die Hunderter. Rechne noch mal 100.'], [n * 5, `Das ist ${n} ⋅ 5. Hier steht mal 25.`], [n / 4 * 10, 'Rechne am Schluss mal 100, nicht mal 10.']])
}
function mal50(n: number): Rechnung {
  return kniff(n, 50, 'Mal 50 ist die Hälfte von mal 100.', `${n} ⋅ 100 = ${t(n * 100)}`, `Die Hälfte von ${t(n * 100)}`, [[n * 100, `Das ist ${n} ⋅ 100. Nimm davon die Hälfte.`], [n * 5, `Das ist ${n} ⋅ 5. Hier steht mal 50.`]])
}

/* ---------- Die Aufgabentypen ---------- */

const plusPaare = paare(reihe(12, 79), reihe(12, 79)).filter(([a, b]) => a + b < 100 && a % 10 > 0 && b % 10 > 0 && (a * 7 + b * 2) % 11 === 0)
const minusPaare = paare(reihe(31, 99), reihe(12, 88)).filter(([a, b]) => a - b > 10 && a % 10 > 0 && b % 10 > 0 && (a * 5 + b * 3) % 11 === 0)
const e = (n: number) => n % 10
const zehner = (von: number, bis: number) => reihe(von, bis, 10).filter((x) => x % 100 !== 0)
const klein = paare([3, 4], reihe(2, 10)), leichtReihen = paare([2, 5, 10], reihe(2, 10))
const e69 = paare([6, 9], reihe(2, 10)), e78 = paare([7, 8], reihe(2, 10))
const einfach = ([a, b]: [number, number]) => [2, 3, 5, 10].includes(a) || [2, 3, 5, 10].includes(b)
const malBeide = (l: [number, number][]) => beide(l).map(([a, b]) => mal(a, b))
const mitRest = (basis: Rechnung[], cs: number[], n: number): Rechnung[] =>
  auswahl(basis.flatMap((r, i) => [gemischt(r, cs[i % cs.length], '+'), gemischt(r, cs[(i * 3 + 1) % cs.length], '−')]).filter((r) => r.wert > 1), n)
const mittlereMal = paare(reihe(3, 9), reihe(4, 9)).map(([a, b]) => mal(a, b))
const mittlereTeil = paare(reihe(3, 9), reihe(3, 9)).map(([d, q]) => geteilt(d, q))

export const KOPF_TYPEN: Typ[] = [
  { vorlage: 'kopf1-plus', stufe: 1, name: 'Plus bis 100', lernziel: 'Plus bis 100 im Kopf rechnen', grade: () => ({
    1: auswahl(plusPaare.filter(([a, b]) => e(a) + e(b) < 10), 40).map(([a, b]) => plusMinus(a, b, '+', 10)),
    2: auswahl(plusPaare.filter(([a, b]) => e(a) + e(b) > 10), 40).map(([a, b]) => plusMinus(a, b, '+', 10)),
    3: auswahl(plusPaare.filter(([a, b]) => e(a) + e(b) > 10), 41).map(([a, b]) => plusLuecke(a, b)) }) },
  { vorlage: 'kopf1-minus', stufe: 1, name: 'Minus bis 100', lernziel: 'Minus bis 100 im Kopf rechnen', grade: () => ({
    1: auswahl(minusPaare.filter(([a, b]) => e(a) >= e(b)), 40).map(([a, b]) => plusMinus(a, b, '−', 10)),
    2: auswahl(minusPaare.filter(([a, b]) => e(a) < e(b) && b < 30), 40).map(([a, b]) => plusMinus(a, b, '−', 10)),
    3: auswahl(minusPaare.filter(([a, b]) => e(a) < e(b) && b > 30), 40).map(([a, b]) => plusMinus(a, b, '−', 10)) }) },
  { vorlage: 'kopf2-zwei', stufe: 2, name: '2er-, 5er- und 10er-Reihe', lernziel: 'Die 2er-, 5er- und 10er-Reihe auswendig können', grade: () => ({
    1: malBeide(leichtReihen.filter(([, b]) => b <= 5 || b === 10)), 2: malBeide(leichtReihen.filter(([, b]) => b > 5 && b < 10)),
    3: malLuecken(leichtReihen.filter(([, b]) => b > 3)) }) },
  { vorlage: 'kopf2-drei', stufe: 2, name: '3er- und 4er-Reihe', lernziel: 'Die 3er- und 4er-Reihe auswendig können', grade: () => ({
    1: malBeide(klein.filter(([, b]) => b <= 5)), 2: malBeide(klein.filter(([, b]) => b > 5)), 3: malLuecken(klein.filter(([, b]) => b > 2)) }) },
  { vorlage: 'kopf3-sechs', stufe: 3, name: '6er- und 9er-Reihe', lernziel: 'Die 6er- und 9er-Reihe auswendig können', grade: () => ({
    1: malBeide([...e69.filter(einfach), [6, 6]]), 2: malBeide(e69.filter((p) => !einfach(p) && !(p[0] === 6 && p[1] === 6))), 3: malLuecken(e69.filter(([, b]) => b > 2 && b < 10)) }) },
  { vorlage: 'kopf3-sieben', stufe: 3, name: '7er- und 8er-Reihe', lernziel: 'Die 7er- und 8er-Reihe auswendig können', grade: () => ({
    1: malBeide(e78.filter(einfach)), 2: malBeide(e78.filter((p) => !einfach(p))), 3: malLuecken(e78.filter(([, b]) => b > 2 && b < 10)) }) },
  { vorlage: 'kopf4-klein', stufe: 4, name: 'Teilen durch 2, 3, 4, 5 und 10', lernziel: 'Durch 2, 3, 4, 5 und 10 teilen', grade: () => ({
    1: leichtReihen.map(([d, q]) => geteilt(d, q)), 2: klein.map(([d, q]) => geteilt(d, q)), 3: teilLuecken([...klein, ...leichtReihen].filter(([d, q]) => q > 2 && q < 10 && d < 10)) }) },
  { vorlage: 'kopf4-gross', stufe: 4, name: 'Teilen durch 6, 7, 8 und 9', lernziel: 'Durch 6, 7, 8 und 9 teilen', grade: () => ({
    1: [...e69, ...e78].filter(([, q]) => [2, 3, 5, 10].includes(q)).map(([d, q]) => geteilt(d, q)), 2: [...e69, ...e78].filter(([, q]) => ![2, 3, 5, 10].includes(q)).map(([d, q]) => geteilt(d, q)),
    3: teilLuecken([...e69, ...e78].filter(([, q]) => q > 2 && q < 10)) }) },
  { vorlage: 'kopf5-mal', stufe: 5, name: 'Mal, dann plus oder minus', lernziel: 'Malrechnungen mit Plus und Minus verbinden', grade: () => ({
    1: mittlereMal, 2: mitRest(mittlereMal, [8, 5, 7, 6, 9, 4], 60), 3: mitRest(mittlereMal.filter((r) => r.wert > 30), [17, 28, 15, 26, 19, 24], 60) }) },
  { vorlage: 'kopf5-geteilt', stufe: 5, name: 'Teilen, dann plus oder minus', lernziel: 'Teilen mit Plus und Minus verbinden', grade: () => ({
    1: mittlereTeil, 2: mitRest(mittlereTeil, [5, 3, 8, 2, 7, 4], 60),
    3: auswahl(mittlereTeil.filter((r) => r.wert > 4).flatMap((r, i) => [19, 47, 28, 36, 54].filter((_, k) => (k + i) % 2 === 0).map((c) => gemischt(r, c, '+'))).filter((r) => r.wert % 10 < 6), 50) }) },
  { vorlage: 'kopf6-plusminus', stufe: 6, name: 'Plus und Minus mit grossen Zahlen', lernziel: 'Plus und Minus bis 1000 im Kopf rechnen', grade: () => {
    const p = paare(zehner(120, 780), zehner(120, 780)).filter(([a, b]) => (a + 3 * b) / 10 % 7 === 0)
    const plus = p.filter(([a, b]) => a + b < 1000 && (a % 100) + (b % 100) > 100), minus = p.filter(([a, b]) => a - b > 100 && a % 100 < b % 100)
    return {
      1: auswahl(plus, 40).map(([a, b]) => plusMinus(a, b, '+', 100)), 2: auswahl(minus, 40).map(([a, b]) => plusMinus(a, b, '−', 100)),
      3: [...auswahl(plus.filter(([a, b]) => a + b < 990), 25).map(([a, b], i) => plusMinus(a + 3 + (i % 6), b, '+', 100)), ...auswahl(minus, 25).map(([a, b], i) => plusMinus(a + 2 + (i % 7), b, '−', 100))] } } },
  { vorlage: 'kopf6-malteilen', stufe: 6, name: 'Mal und Teilen mit grossen Zahlen', lernziel: 'Mal und Teilen mit grösseren Zahlen', grade: () => ({
    1: paare(reihe(3, 9), reihe(20, 90, 10)).filter(([a, b]) => (a + b / 10) % 2 === 0).map(([a, b]) => malRund(a, b)),
    2: [...paare(reihe(20, 90, 10), reihe(30, 90, 10)).filter(([a, b]) => a <= b).map(([a, b]) => malRund(a, b)), ...paare(reihe(3, 9), reihe(3, 9)).filter(([d, q]) => (d + q) % 2 === 1).map(([d, q]) => geteiltRund(d, q))],
    3: [...paare(reihe(3, 9), reihe(12, 19)).filter(([a, b]) => (a + b) % 2 === 0).map(([a, b], i) => malZweistellig(a, b, i % 3 === 2)), ...paare(reihe(3, 9), reihe(12, 18)).filter(([d, q]) => (d + q) % 2 === 1).map(([d, q]) => geteiltZweistellig(d, q))] }) },
  { vorlage: 'kopf7-quadrat', stufe: 7, name: 'Quadratzahlen und ihre Nachbarn', lernziel: 'Quadratzahlen kennen und nutzen', grade: () => ({
    1: [...reihe(11, 20), 25, 30, 40, 50, 60].map(quadrat), 2: reihe(11, 19).flatMap((n) => [nachbar(n, false), nachbar(n, true)]),
    3: paare(reihe(20, 60, 10), [1, 2, 3]).flatMap(([m, d]) => [umZehner(m, d, false), umZehner(m, d, true)]) }) },
  { vorlage: 'kopf7-kniffe', stufe: 7, name: 'Geschickt rechnen', lernziel: 'Beim Malrechnen einen Kniff nutzen', grade: () => ({
    1: reihe(14, 48, 2).filter((n) => n % 10 > 0).map((n, i) => malFuenf(n, i % 3 === 1)), 2: paare([98, 99, 101, 102], reihe(3, 9)).map(([h, n]) => fastHundert(h, n)),
    3: [...reihe(12, 48, 4).filter((n) => n % 10 > 0).map(mal25), ...reihe(14, 48, 2).filter((n) => n % 10 > 0).map(mal50)] }) },
]

export const KOPF_NAMEN: Record<string, string> = Object.fromEntries(KOPF_TYPEN.map((x) => [x.vorlage, x.name]))

function aufgabe(typ: Typ, schwierigkeit: Schwierigkeit, r: Rechnung): Aufgabe {
  const weg = `${r.weg}.`
  /* Von mehreren Rückmeldungen zur gleichen Zahl gilt die erste, die Lösung selbst ist nie ein Fehler */
  const werte = new Set<number>([r.wert])
  const fehler = (r.fehler ?? []).filter(([w]) => w >= 0 && Number.isInteger(w) && !werte.has(w) && werte.add(w)).map(([wert, text]) => ({ wert, text }))
  return {
    id: `${typ.vorlage}-${r.gleich}_${r.form}`, vorlage: typ.vorlage, themaId: KOPF_THEMA, stufe: typ.stufe, schwierigkeit,
    frage: r.frage, bild: null, antworten: [{ text: t(r.wert), feedback: weg }], richtig: 0, mischen: false, hinweise: r.hinweise,
    zahl: {
      wert: r.wert, etikett: r.luecke ? 'Fehlende Zahl:' : 'Ergebnis:', stellen: Math.max(3, String(r.wert).length + 1), weg, fehler,
      gesamt: -1, nenner: -1, restZahl: -1, rueck: { gesamt: r.tipp, nenner: r.tipp, rest: r.tipp, sonst: r.tipp },
    },
    erklaerung: { schritte: [{ titel: 'So rechnest du', text: weg, bild: null }], merke: r.hinweise[1], merkeBild: null, kontrolle: weg },
  }
}

export function kopfrechnen(vorlage: string): Aufgabe[] {
  const typ = KOPF_TYPEN.find((x) => x.vorlage === vorlage)
  if (!typ) return []
  const grade = typ.grade()
  return ([1, 2, 3] as const).flatMap((s) => grade[s].map((r) => aufgabe(typ, s, r)))
}
export const KOPF_VORLAGEN = KOPF_TYPEN.map((x) => x.vorlage)
