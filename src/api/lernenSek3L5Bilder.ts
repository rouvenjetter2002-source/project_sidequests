/* 3. Sek, Lektion 5 «Begründen mit Termen»: Bilder aus Plättchen und Feldern. Gezeichnet werden sie wie in «Flächen und Körper» (RaumFeld.vue).
   Paare zeigen, warum eine Zahl gerade ist. Felder zeigen Zehner und Einer. Ein Quadrat mit Rand zeigt den Unterschied von zwei Quadratzahlen. */
import { rechteckForm, type PlanBild, type PlanFarbe, type PlanForm, type PlanText } from './lernenSek3L4'

export interface Rahmen { titel?: string; unten?: string }
const rahmen = (r: Rahmen) => ({ ...(r.titel ? { titel: r.titel } : {}), ...(r.unten ? { unten: r.unten } : {}) })
/** Name über oder neben einem Teil (goldig) */
const mass = (x: number, y: number, t: string): PlanText => ({ x, y, t, mass: true })
const name = (x: number, y: number, t: string): PlanText => ({ x, y, t })
const E = 40
const punkt = (x: number, y: number, f: PlanFarbe): PlanForm => ({ d: `M${x - 16} ${y}a16 16 0 1 1 32 0a16 16 0 1 1 -32 0Z`, f })
/** Kleiner Punkt: So geht es weiter */
const klein = (x: number, y: number): PlanForm => ({ d: `M${x - 1.5} ${y}a1.5 1.5 0 1 1 3 0a1.5 1.5 0 1 1 -3 0Z`, f: 'masslinie' })

/* ---------- Paare ---------- */
/** Zahl aus k Paaren, dazu 0 oder 1 einzelnes Plättchen. platz: So viele Spalten hat das Bild Platz (damit es beim Einstellen nicht springt) */
export function paarBild(k: number, rest: 0 | 1, mehr: Rahmen & { platz?: number; text?: string } = {}): PlanBild {
  const formen: PlanForm[] = [], breite = (mehr.platz ?? k + rest) * E, x0 = 34
  for (let i = 0; i < k; i++) formen.push(punkt(x0 + i * E, 54, 'a'), punkt(x0 + i * E, 54 + E, 'a'))
  if (rest) formen.push(punkt(x0 + k * E, 54 + E, 'b'))
  return { art: 'plan', w: Math.max(breite + 36, 200), h: 122, formen, texte: k && mehr.text !== '' ? [mass(x0 + ((k - 1) * E) / 2, 20, mehr.text ?? (k === 1 ? '1 Paar' : `${k} Paare`))] : [], ...rahmen(mehr) }
}
/** n Paare: Die Punkte in der Mitte zeigen, dass es beliebig viele sind. dazu: einzelne Plättchen am Schluss */
function streifen(x0: number, y0: number, L: string, f: PlanFarbe, einzeln: number, vorne = false): { formen: PlanForm[]; texte: PlanText[]; ende: number } {
  const start = vorne && einzeln ? x0 + E : x0, spalten = [0, 1, 3.3], formen: PlanForm[] = []
  for (const s of spalten) formen.push(punkt(start + s * E, y0, f), punkt(start + s * E, y0 + E, f))
  for (const s of [1.85, 2.15, 2.45]) formen.push(klein(start + s * E, y0 + E / 2))
  const e = vorne ? x0 : start + 4.3 * E
  for (let i = 0; i < einzeln; i++) formen.push(punkt(e + Math.floor(i / 2) * E, i % 2 || einzeln === 1 ? y0 + E : y0, 'b'))
  return { formen, texte: [mass(start + 1.65 * E, y0 - 34, `${L} Paare`)], ende: (vorne ? start + 3.3 * E : einzeln ? e + Math.floor((einzeln - 1) / 2) * E : start + 3.3 * E) + 20 }
}
export function vielePaare(L: string, einzeln = 0, mehr: Rahmen = {}): PlanBild {
  const s = streifen(34, 54, L, 'a', einzeln)
  return { art: 'plan', w: s.ende + 14, h: 122, formen: s.formen, texte: s.texte, ...rahmen(mehr) }
}
/** Zwei Zahlen aus Paaren nebeneinander. e1, e2: einzelne Plättchen. zusammen: Die einzelnen Plättchen liegen beieinander */
export function zweiZahlen(p: number, q: number, e1: 0 | 1, e2: 0 | 1, zusammen: boolean, mehr: Rahmen & { namen?: [string, string] } = {}): PlanBild {
  const formen: PlanForm[] = [], reihe = (x: number, k: number, f: PlanFarbe) => { for (let i = 0; i < k; i++) formen.push(punkt(x + i * E, 54, f), punkt(x + i * E, 54 + E, f)) }
  const x1 = 34, r1 = x1 + p * E, luecke = zusammen ? 0 : 40
  reihe(x1, p, 'a'); if (e1) formen.push(punkt(r1, 54 + E, 'b'))
  const x2 = r1 + (e1 && !(zusammen && e2) ? E : 0) + luecke, y2 = zusammen && e1 ? 54 : 54 + E
  if (e2) formen.push(punkt(x2, y2, 'b'))
  const x3 = x2 + (e2 ? E : 0)
  reihe(x3, q, 'c')
  const [n1, n2] = mehr.namen ?? [String(2 * p + e1), String(2 * q + e2)]
  return { art: 'plan', w: x3 + q * E + 2, h: 122, formen, texte: [mass(x1 + ((p - 1) * E) / 2, 20, n1), mass(x3 + ((q - 1) * E) / 2, 20, n2)], ...rahmen(mehr) }
}
/** Zwei allgemeine Zahlen: n Paare und m Paare, mit einzelnen Plättchen dazwischen */
export function zweiTerme(L: string, M: string, e1: 0 | 1, e2: 0 | 1, zusammen: boolean, mehr: Rahmen = {}): PlanBild {
  const a = streifen(34, 54, L, 'a', e1), x = a.ende + (zusammen ? (e1 && e2 ? -20 : 20) : 46), b = streifen(x, 54, M, 'c', e2, true)
  const formen = [...a.formen, ...b.formen]
  /* Die beiden einzelnen Plättchen werden ein Paar */
  if (zusammen && e1 && e2) { const i = formen.map((f) => f.f).lastIndexOf('b'); formen[i] = punkt(x, 54, 'b') }
  return { art: 'plan', w: b.ende + 20, h: 122, formen, texte: [...a.texte, ...b.texte], ...rahmen(mehr) }
}
/** Reihen mit k Plättchen: k ⋅ Anzahl Reihen und ein Rest. L: allgemein (n Reihen) */
export function reihenBild(k: number, rest: number, reihen: number | string, mehr: Rahmen = {}): PlanBild {
  const formen: PlanForm[] = [], allgemein = typeof reihen === 'string', ys = allgemein ? [0, 1, 2.7] : Array.from({ length: reihen }, (_, i) => i), x0 = 116, y0 = 24
  for (const y of ys) for (let i = 0; i < k; i++) formen.push(punkt(x0 + i * E, y0 + y * E, 'a'))
  if (allgemein) for (const y of [1.6, 1.85, 2.1]) formen.push(klein(x0 + ((k - 1) * E) / 2, y0 + y * E))
  const r = y0 + (ys[ys.length - 1] + 1) * E
  for (let i = 0; i < rest; i++) formen.push(punkt(x0 + i * E, r, 'b'))
  return { art: 'plan', w: x0 + k * E + 90, h: (rest ? r : r - E) + 24, formen, texte: [mass(50, y0 + (ys[ys.length - 1] * E) / 2, reihen === 1 ? '1 Reihe' : `${reihen} Reihen`)], ...rahmen(mehr) }
}
/** Zahlen nebeneinander in Feldern. Ein leerer Text ist ein Platz für eine Karte */
export function feldBild(namen: string[], mehr: Rahmen & { bogen?: string[] } = {}): PlanBild {
  const b = 78, l = 16, formen: PlanForm[] = [], texte: PlanText[] = [], y = mehr.bogen ? 46 : 14
  namen.forEach((t, i) => {
    const x = 14 + i * (b + l)
    formen.push({ d: rechteckForm(x, y, b, 56), f: 'a' })
    if (t) texte.push(name(x + b / 2, y + 28, t))
    if (mehr.bogen?.[i] && i < namen.length - 1) { formen.push({ d: `M${x + b / 2} ${y - 4}q${(b + l) / 2} -24 ${b + l} 0`, f: 'masslinie' }); texte.push(mass(x + b + l / 2, y - 30, mehr.bogen[i])) }
  })
  return { art: 'plan', w: 12 + namen.length * (b + l), h: y + 70, formen, texte, ...rahmen(mehr) }
}
/** Mitte des Feldes Nummer i (ohne Bogen) */
export const feldOrt = (i: number, bogen = false): [number, number] => [14 + i * 94 + 39, (bogen ? 46 : 14) + 28]

/* ---------- Zehner und Einer ---------- */
/** Zahl aus Zehnerstangen und Einern */
export function stangenBild(a: number, b: number, mehr: Rahmen & { namen?: [string, string] } = {}): PlanBild {
  const formen: PlanForm[] = [], h = 11, x0 = 24, y0 = 34
  for (let i = 0; i < a; i++) for (let j = 0; j < 10; j++) formen.push({ d: rechteckForm(x0 + i * 20, y0 + j * h, 14, h), f: 'a' })
  const x1 = x0 + a * 20 + 34
  for (let i = 0; i < b; i++) formen.push({ d: rechteckForm(x1 + Math.floor(i / 5) * 20, y0 + (9 - (i % 5) * 1.4) * h, 14, h), f: 'b' })
  const [n1, n2] = mehr.namen ?? [`${a} Zehner`, `${b} Einer`]
  return { art: 'plan', w: Math.max(x1 + 80, x0 + a * 10 + 160), h: y0 + 10 * h + 12, formen, texte: [mass(x0 + (a * 20 - 6) / 2 + 6, 16, n1), mass(x1 + 34, 16, n2)], ...rahmen(mehr) }
}
export type Feld = [text: string, gross: boolean, f: PlanFarbe]
/** Zahlen als Zeilen aus Feldern: gross für Zehner, klein für Einer. Dieselbe Ziffer hat immer dieselbe Farbe */
export function zeilenBild(zeilen: { name?: string; felder: Feld[] }[], mehr: Rahmen = {}): PlanBild {
  const formen: PlanForm[] = [], texte: PlanText[] = [], mitName = zeilen.some((z) => z.name), x0 = mitName ? 118 : 14
  zeilen.forEach((z, i) => {
    const y = 12 + i * 66
    let x = x0
    if (z.name) texte.push(mass(54, y + 27, z.name))
    for (const [t, gross, f] of z.felder) { const b = gross ? 150 : 78; formen.push({ d: rechteckForm(x, y, b, 54), f }); if (t) texte.push(name(x + b / 2, y + 27, t)); x += b + 6 }
  })
  const breit = Math.max(...zeilen.map((z) => z.felder.reduce((s, [, g]) => s + (g ? 156 : 84), 0)))
  return { art: 'plan', w: x0 + breit + 8, h: 12 + zeilen.length * 66, formen, texte, ...rahmen(mehr) }
}

/* ---------- Quadrat mit Rand ---------- */
/** Quadrat aus k ⋅ k Feldern, dazu ein Rand der Breite d. max: grösstes Bild dieser Reihe */
export function randRaster(k: number, d: number, max: number, mehr: Rahmen = {}): PlanBild {
  const e = Math.min(40, Math.floor(200 / max)), x0 = 62, y0 = 34, g = k + d, formen: PlanForm[] = []
  for (let i = 0; i < g * g; i++) { const x = i % g, y = Math.floor(i / g); formen.push({ d: rechteckForm(x0 + x * e, y0 + y * e, e, e), f: x < k && y < k ? 'a' : 'b' }) }
  return { art: 'plan', w: 2 * x0 + max * e, h: y0 + max * e + 10, formen, texte: [mass(x0 + (g * e) / 2, 16, String(g)), mass(x0 - 24, y0 + (g * e) / 2, String(g))], ...rahmen(mehr) }
}
const Q = 140, D = 54, QX = 56, QY = 36
/** Quadrat L ⋅ L mit einem Rand der Breite d. teile: Texte in Quadrat, zwei Streifen und Ecke */
export function randBild(L: string, d: number, teile: [string?, string?, string?, string?] = [], mehr: Rahmen & { nur?: boolean } = {}): PlanBild {
  const s = String(d), orte = RAND_ORTE
  return { art: 'plan', w: QX + Q + D + 56, h: QY + Q + D + 10,
    formen: [{ d: rechteckForm(QX, QY, Q, Q), f: 'a' }, { d: rechteckForm(QX + Q, QY, D, Q), f: 'b' }, { d: rechteckForm(QX, QY + Q, Q, D), f: 'b' }, { d: rechteckForm(QX + Q, QY + Q, D, D), f: 'c' }],
    texte: [mass(QX + Q / 2, 18, L), mass(QX + Q + D / 2, 18, s), mass(QX - 22, QY + Q / 2, L), mass(QX - 22, QY + Q + D / 2, s), ...teile.flatMap((t, i) => (t ? [name(orte[i][0], orte[i][1], t)] : []))], ...rahmen(mehr) }
}
export const RAND_ORTE: [number, number][] = [[QX + Q / 2, QY + Q / 2], [QX + Q + D / 2, QY + Q / 2], [QX + Q / 2, QY + Q + D / 2], [QX + Q + D / 2, QY + Q + D / 2]]
