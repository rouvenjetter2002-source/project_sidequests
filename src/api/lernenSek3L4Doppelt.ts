/* 3. Sek, Lektion 4 «Flächen und Körper». Schritt 4 (mittel und schwer): Alles doppelt so lang.
   Wird jede Seite k-mal so lang, wächst die Fläche mit k² und der Rauminhalt mit k³. */
import type { KontrollAufgabe } from './lernenL1'
import { alsFehler } from './lernenSek3L3'
import { fallen, NAMEN, type Niveau, type Zufall } from './lernenSek2Basis'
import { mische } from './lernenSek3L2'
import { kreisForm } from './lernenSek3L4Kreis'
import { planZeilen, rechteckForm, satzL4, term, termTeil, type PlanBild, type PlanForm, type PlanL4, type PlanText, type RaumAufgabe, type RaumStation } from './lernenSek3L4'
import { hash, zufall } from './plaettchen'

export const ZIEL_DOPPELT = 'tv-7-5-doppelt'
export const MERKSATZ_DOPPELT = 'Sind alle Seiten doppelt so lang, ist die Fläche viermal so gross und der Rauminhalt achtmal so gross: (2a)² = 4a² und (2a)³ = 8a³.'
/** L: Buchstabe für die Seite */
export interface DoppeltDaten { L: string }

/* ---------- Bilder ---------- */
const lang = (k: number, L: string) => (k === 1 ? L : `${k}${L}`)
/** Quadrat aus k ⋅ k kleinen Quadraten. Das erste ist anders gefärbt */
export function rasterFlaeche(k: number, L: string, titel?: string, max = 4): PlanBild {
  const e = { 2: 66, 3: 54 }[max] ?? 42, x = 60, y = 34, formen: PlanForm[] = []
  for (let i = 0; i < k * k; i++) formen.push({ d: rechteckForm(x + (i % k) * e, y + Math.floor(i / k) * e, e, e), f: i ? 'a' : 'b' })
  return { art: 'plan', w: 2 * x + max * e, h: y + max * e + 10, formen, texte: [{ x: x + (k * e) / 2, y: 16, t: lang(k, L), mass: true }, { x: x - 24, y: y + (k * e) / 2, t: lang(k, L), mass: true }], ...(titel ? { titel } : {}) }
}
/** Würfel aus k ⋅ k ⋅ k kleinen Würfeln */
export function rasterWuerfel(k: number, L: string, titel?: string, max = 3): PlanBild {
  const [e, dx, dy] = max === 2 ? [56, 27, 20] : [42, 20, 15], x = 44, b = 8 + max * (e + dy), formen: PlanForm[] = [], y = b - k * e
  for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) {
    formen.push({ d: rechteckForm(x + j * e, y + i * e, e, e), f: 'a' }, { d: `M${x + j * e + i * dx} ${y - i * dy}l${dx} ${-dy}h${e}l${-dx} ${dy}Z`, f: 'a-hell' }, { d: `M${x + k * e + j * dx} ${y + i * e - j * dy}l${dx} ${-dy}v${e}l${-dx} ${dy}Z`, f: 'a-dunkel' })
  }
  return { art: 'plan', w: 2 * x + max * (e + dx), h: b + 26, formen, texte: [{ x: x - 22, y: y + (k * e) / 2, t: lang(k, L), mass: true }, { x: x + (k * e) / 2, y: b + 14, t: lang(k, L), mass: true }], ...(titel ? { titel } : {}) }
}
/** Rechteck a mal b, daneben dasselbe mit k-facher Länge (und Breite) */
export function zweiRechtecke(l: string, b: string, k: number, beide = true, titel?: string): PlanBild {
  const e = k === 2 ? 74 : 54, f = k === 2 ? 48 : 36, x2 = 160, B = 176, h2 = beide ? k * f : f
  return { art: 'plan', w: 360, h: 206, formen: [{ d: rechteckForm(44, B - f, e, f), f: 'b' }, { d: rechteckForm(x2, B - h2, k * e, h2), f: 'a' }], ...(titel ? { titel } : {}),
    texte: [{ x: 44 + e / 2, y: B + 16, t: l, mass: true }, { x: 26, y: B - f / 2, t: b, mass: true }, { x: x2 + (k * e) / 2, y: B + 16, t: `${k}${l}`, mass: true }, { x: x2 - 20, y: B - h2 / 2, t: beide ? `${k}${b}` : b, mass: true }] }
}
export const zweiKreise = (k: number, titel?: string): PlanBild => {
  const R = 84, q = R / k, y = 100
  const m = (x: number, s: number, t: string): [PlanForm, PlanText] => [{ d: `M${x} ${y}h${s}`, f: 'masslinie' }, { x: x + s / 2, y: y - 13, t }], a = m(70, q, 'r'), b = m(230, R, `${k}r`)
  return { art: 'plan', w: 340, h: 200, formen: [{ d: kreisForm(70, y, q), f: 'b' }, { d: kreisForm(230, y, R), f: 'a' }, a[0], b[0]], texte: [{ ...a[1], x: 70, y: y + q + 16, mass: true }, b[1]], ...(titel ? { titel } : {}) }
}
const HILFE_F = ['Wie heisst jede Seite, wenn sie länger ist?', 'Rechne die neue Seite ⋅ die neue Seite. Zahlen und Buchstaben einzeln.']
const HILFE_R = ['Wie viele Seiten rechnest du beim Rauminhalt?', 'Rechne die neue Seite dreimal: Zahlen und Buchstaben einzeln.']
const quadratTerm = (k: number, L: string) => term('A', `${k * k}${L}²`, [[`${k}${L}²`, `Auch die ${k} kommt zweimal vor: ${k}${L} ⋅ ${k}${L}.`], [`${k * k}${L}`, `${L} ⋅ ${L} ist ${L}².`], [`${2 * k}${L}`, 'Rechne ⋅, nicht +.'], [`${L}²`, 'So gross ist das kleine Quadrat.'], [`${2 * k}${L}²`, `${k} ⋅ ${k} ist nicht 2 ⋅ ${k}.`], [`${k ** 3}${L}³`, 'Das wäre der Rauminhalt von einem Würfel.']], { bild: rasterFlaeche(k, L, undefined, k), geloest: rasterFlaeche(k, L, `A = ${k * k}${L}²`, k), text: `Die Seite ist jetzt ${k}${L} lang. Schreibe die Fläche A ohne Klammer.`, tipp: `Rechne ${k}${L} ⋅ ${k}${L}.`, hinweise: HILFE_F, danach: `${k}${L} ⋅ ${k}${L} = ${k * k}${L}²` })
const wuerfelTerm = (k: number, L: string) => term('V', `${k ** 3}${L}³`, [[`${k}${L}³`, `Auch die ${k} kommt dreimal vor.`], [`${k * k}${L}³`, `Die ${k} kommt dreimal vor, nicht zweimal.`], [`${k * k}${L}²`, 'Das ist eine Seitenfläche vom Würfel.'], [`${3 * k}${L}³`, `Rechne ${k} ⋅ ${k} ⋅ ${k}, nicht 3 ⋅ ${k}.`], [`${k ** 3}${L}`, `${L} ⋅ ${L} ⋅ ${L} ist ${L}³.`], [`${L}³`, 'So gross ist der kleine Würfel.']], { bild: rasterWuerfel(k, L, undefined, k), geloest: rasterWuerfel(k, L, `V = ${k ** 3}${L}³`, k), text: `Die Kante ist jetzt ${k}${L} lang. Schreibe den Rauminhalt V ohne Klammer.`, tipp: `Rechne ${k}${L} ⋅ ${k}${L} ⋅ ${k}${L}.`, hinweise: HILFE_R, danach: `${k} ⋅ ${k} ⋅ ${k} = ${k ** 3}, also V = ${k ** 3}${L}³.` })
const FACH: Record<number, string> = { 2: 'doppelt', 3: 'dreimal', 4: 'viermal', 5: 'fünfmal' }
const wachsen = (k: number, alt: number, was: 'flaeche' | 'raum', ding: string, einheit: string, rede?: string): RaumAufgabe => {
  const f = was === 'flaeche' ? k * k : k ** 3, W = alt * f
  return { art: 'zahl', bild: planZeilen(`Vorher: ${alt} ${einheit}`, `Alle Seiten ${FACH[k]} so lang`), geloest: planZeilen(`Vorher: ${alt} ${einheit}`, `Nachher: ${f} ⋅ ${alt} = ${W} ${einheit}`), text: `${ding} Jetzt sind alle Seiten ${FACH[k]} so lang. Wie gross ist ${was === 'flaeche' ? 'die Fläche' : 'der Rauminhalt'}?`, vor: '', nach: ` ${einheit}`, richtig: W, fallen: fallen(W, [[alt * k, `Es wird mehr als ${FACH[k]} so gross. ${was === 'flaeche' ? 'Länge und Breite wachsen beide.' : 'Länge, Breite und Höhe wachsen.'}`], ...(was === 'raum' ? [[alt * k * k, 'Das gilt für die Fläche. Beim Rauminhalt wächst auch die Höhe.'] as [number, string]] : [[alt * k ** 3, 'Das gilt für den Rauminhalt.'] as [number, string]]), [alt * (was === 'raum' ? 3 : 2) * k, `Rechne ${was === 'raum' ? `${k} ⋅ ${k} ⋅ ${k}` : `${k} ⋅ ${k}`}.`]]), tipp: `Überlege zuerst: Wie viele alte Stücke haben in der neuen Grösse Platz?`, hinweise: ['Denke an die kleinen Stücke im Bild der ersten Aufgabe.', `Rechne zuerst ${was === 'flaeche' ? `${k} ⋅ ${k}` : `${k} ⋅ ${k} ⋅ ${k}`}.`], danach: `${f} ⋅ ${alt} = ${W}`, ...(rede ? { rede } : {}) }
}

/* ═══════ Station 1: Quadrate wachsen ═══════ */
function quadrate(r: Zufall, niveau: Niveau): RaumStation {
  const L = r.wahl(['a', 'x', 'n', 'b']), k = r.wahl([3, 4]), alt = r.wahl([5, 6, 7, 8, 9, 10, 11, 12]), kz = r.wahl([2, 3, 4])
  const regler: RaumAufgabe = { art: 'regler', name: 'Seite', von: 1, bild: rasterFlaeche(1, L), bilder: [1, 2, 3, 4].map((i) => rasterFlaeche(i, L, `Seite ${lang(i, L)}`)), tabelle: { kopf: 'Seite', zeile: 'kleine Quadrate', bei: [2, 3, 4], werte: [4, 9, 16], tipp: 'Zähle eine Reihe. Wie viele Reihen sind es?' }, text: 'Verlängere die Seite. Wie viele kleine Quadrate haben im grossen Platz?', tipp: '', hinweise: ['Stelle den Regler ein und zähle eine Reihe.', 'Es sind immer gleich viele Reihen wie Quadrate in einer Reihe.'], danach: `${2} ⋅ 2 = 4, 3 ⋅ 3 = 9, 4 ⋅ 4 = 16` }
  const rueck: RaumAufgabe = { art: 'zahl', bild: planZeilen(`Fläche vorher: ${L}²`, `Fläche nachher: ${(k + 2) ** 2}${L}²`), text: 'Wievielmal so lang ist die Seite vom neuen Quadrat?', rede: 'Jetzt rückwärts.', vor: '', nach: '-mal so lang', richtig: k + 2, fallen: fallen(k + 2, [[(k + 2) ** 2, 'So viele Male ist die Fläche grösser. Wie lang ist die Seite?']]), tipp: 'Welche Zahl musst du ⋅ sich selbst rechnen?', hinweise: ['Denke an die Reihen im Bild der ersten Aufgabe.', 'Suche eine Zahl, die ⋅ sich selbst die Zahl im Term ergibt.'], danach: `${k + 2} ⋅ ${k + 2} = ${(k + 2) ** 2}` }
  return { doppelt: { L }, rede: 'Ein Quadrat wird grösser.', bildText: 'Ein Quadrat aus gleichen kleinen Quadraten', lob: 'Merke dir: Bei der Fläche kommt die Zahl zweimal vor.', aufgaben: niveau === 'schwer' ? [regler, quadratTerm(k, L), wachsen(kz, alt, 'flaeche', `Ein Bild ist ${alt} cm² gross.`, 'cm²', 'Jetzt mit Zahlen.'), rueck] : [regler, quadratTerm(2, L), quadratTerm(k, L), wachsen(kz, alt, 'flaeche', `Ein Bild ist ${alt} cm² gross.`, 'cm²', 'Jetzt mit Zahlen.')] }
}
/* ═══════ Station 2: Würfel wachsen ═══════ */
function wuerfel(r: Zufall, niveau: Niveau): RaumStation {
  const L = r.wahl(['a', 'x', 'n', 'b']), alt = r.wahl([2, 3, 4, 5, 6, 7, 10]), kz = r.wahl([2, 3])
  const regler: RaumAufgabe = { art: 'regler', name: 'Kante', von: 1, bild: rasterWuerfel(1, L), bilder: [1, 2, 3].map((i) => rasterWuerfel(i, L, `Kante ${lang(i, L)}`)), tabelle: { kopf: 'Kante', zeile: 'kleine Würfel', bei: [1, 2, 3], werte: [1, 8, 27], tipp: 'Zähle zuerst eine Schicht. Wie viele Schichten sind es?' }, text: 'Verlängere die Kante. Aus wie vielen kleinen Würfeln besteht der grosse?', tipp: '', hinweise: ['Wie viele kleine Würfel hat eine Schicht?', 'Rechne eine Schicht ⋅ die Anzahl Schichten.'], danach: '2 ⋅ 2 ⋅ 2 = 8 und 3 ⋅ 3 ⋅ 3 = 27' }
  const satz = satzL4(rasterWuerfel(2, L, `V = 8${L}³`), `Warum ist der Rauminhalt achtmal so gross, wenn die Kante doppelt so lang ist? Erkläre es in einem Satz.`, 'Länge, Breite und Höhe sind alle doppelt so lang, und 2 ⋅ 2 ⋅ 2 ergibt 8.')
  const z = wachsen(kz, alt, 'raum', `In eine Schachtel passen ${alt} Liter.`, 'Liter', 'Jetzt mit Zahlen.')
  return { rede: 'Jetzt wächst ein Würfel.', bildText: 'Ein Würfel aus gleichen kleinen Würfeln', lob: 'Merke dir: Beim Rauminhalt kommt die Zahl dreimal vor.', aufgaben: niveau === 'schwer' ? [regler, wuerfelTerm(3, L), z, satz] : [regler, wuerfelTerm(2, L), wuerfelTerm(3, L), z] }
}
/* ═══════ Station 3: Andere Figuren ═══════ */
function andere(r: Zufall, niveau: Niveau): RaumStation {
  const [l, b] = r.wahl([['a', 'b'], ['x', 'y'], ['m', 'n'], ['c', 'd']]), k = r.wahl([2, 3]), k2 = r.wahl([2, 3, 4]), kv = r.wahl([2, 3])
  const recht = term('A', `${k * k}${l}${b}`, [[`${k}${l}${b}`, `Beide Seiten sind länger. Die ${k} kommt zweimal vor.`], [`${l}${b}`, 'So gross ist das kleine Rechteck.'], [`${2 * k}${l}${b}`, `Rechne ${k} ⋅ ${k}.`], [`${k}${l}+${k}${b}`, 'Rechne Länge ⋅ Breite, nicht +.']], { bild: zweiRechtecke(l, b, k), geloest: zweiRechtecke(l, b, k, true, `A = ${k * k}${l}${b}`), text: `Beide Seiten vom Rechteck sind ${FACH[k]} so lang. Schreibe die neue Fläche A ohne Klammer.`, tipp: `Rechne ${k}${l} ⋅ ${k}${b}.`, hinweise: HILFE_F, danach: `${k}${l} ⋅ ${k}${b} = ${k * k}${l}${b}` })
  const kreis = term('A', `${k2 * k2}πr²`, [[`${k2}πr²`, `Der Radius ist ${k2}r. Rechne ${k2}r ⋅ ${k2}r.`], ['πr²', 'So gross ist der kleine Kreis.'], [`${k2 * k2}r²`, 'Beim Kreis fehlt noch π.'], [`${k2 * k2}πr`, 'r kommt zweimal vor.'], [`${2 * k2}πr`, 'Das ist der Umfang.']], { rede: 'Jetzt wächst ein Kreis.', bild: zweiKreise(k2), geloest: zweiKreise(k2, `A = ${k2 * k2}πr²`), text: `Der Radius ist jetzt ${k2}r. Schreibe die Fläche A vom grossen Kreis ohne Klammer.`, tipp: `Setze ${k2}r in die Formel vom Kreis ein.`, hinweise: ['Wie rechnest du die Fläche von einem Kreis?', `Rechne zuerst ${k2}r ⋅ ${k2}r.`], danach: `${k2}r ⋅ ${k2}r = ${k2 * k2}r², also A = ${k2 * k2}πr².` })
  const nurEine: RaumAufgabe = { art: 'wahl', rede: 'Vorsicht: Jetzt wächst nur eine Seite.', bild: zweiRechtecke(l, b, 2, false), text: 'Nur die Länge ist doppelt so gross. Die Breite bleibt gleich. Wie wächst die Fläche?', tipp: '', hinweise: ['Wie viele kleine Rechtecke haben im grossen Platz?', `Rechne 2${l} ⋅ ${b}.`], danach: `2${l} ⋅ ${b} = 2${l}${b}. Die Fläche ist doppelt so gross.`, ...mische(r, [{ text: 'Sie ist doppelt so gross.', tipp: '' }, { text: 'Sie ist viermal so gross.', tipp: 'Das gilt, wenn beide Seiten doppelt so lang sind.' }, { text: 'Sie ist achtmal so gross.', tipp: 'Das gilt beim Rauminhalt, wenn alle drei Seiten wachsen.' }, { text: 'Sie bleibt gleich.', tipp: 'Vergleiche die beiden Rechtecke im Bild.' }]) }
  const zyl = term('V', `${kv ** 3}πr²h`, [[`${kv}πr²h`, 'Radius und Höhe sind beide länger.'], [`${kv * kv}πr²h`, 'Auch die Höhe ist länger.'], ['πr²h', 'So gross ist der alte Zylinder.'], [`${kv ** 3}πrh`, 'r kommt zweimal vor.'], [`${3 * kv}πr²h`, `Rechne ${kv} ⋅ ${kv} ⋅ ${kv}.`]], { rede: 'Jetzt wächst ein Zylinder.', bild: planZeilen(`Radius: ${kv}r`, `Höhe: ${kv}h`), geloest: planZeilen(`V = π ⋅ ${kv}r ⋅ ${kv}r ⋅ ${kv}h`, `V = ${kv ** 3}πr²h`), text: `Beim Zylinder sind Radius und Höhe ${FACH[kv]} so lang. Schreibe den neuen Rauminhalt V ohne Klammer.`, tipp: `Rechne ${kv}r ⋅ ${kv}r für den Kreis. Danach kommt die Höhe ${kv}h.`, hinweise: ['Wie rechnest du den Rauminhalt von einem Zylinder?', `Rechne zuerst ${kv}r ⋅ ${kv}r. Rechne das dann ⋅ ${kv}h.`], danach: `${kv} ⋅ ${kv} ⋅ ${kv} = ${kv ** 3}, also V = ${kv ** 3}πr²h.` })
  return { rede: 'Gilt das auch bei anderen Figuren?', bildText: 'Eine Figur und dieselbe Figur grösser', lob: 'Merke dir: Es kommt darauf an, wie viele Seiten wachsen.', aufgaben: niveau === 'schwer' ? [recht, kreis, zyl, satzL4(zweiRechtecke(l, b, 2, false), 'Nur die Länge ist doppelt so gross. Die Breite bleibt gleich. Ist die Fläche jetzt viermal so gross? Erkläre es in einem Satz.', `Nein, sie ist nur doppelt so gross, weil nur eine der beiden Seiten wächst: 2${l} ⋅ ${b} = 2${l}${b}.`, 'Vorsicht: Jetzt wächst nur eine Seite.')] : [recht, kreis, nurEine] }
}
/* ═══════ Station 4: Stimmt das? ═══════ */
function stimmtDoppelt(r: Zufall, niveau: Niveau): RaumStation {
  const [wer, w2] = r.mischen(NAMEN), R = r.wahl([5, 6, 7, 8, 9, 10]), k = r.wahl([2, 3]), a = r.wahl(k === 2 ? [2, 3, 4] : [2, 3])
  const pizza: RaumAufgabe = { art: 'werte', bild: zweiKreise(2), geloest: zweiKreise(2, `${R * R}π und ${4 * R * R}π`), text: `Die kleine Pizza hat den Radius r = ${R} cm, die grosse ${2 * R} cm. Rechne beide Flächen aus. Schreibe nur die Zahl vor π.`, tipp: '', hinweise: ['Wie rechnest du die Fläche von einem Kreis?', 'Rechne bei jeder Pizza Radius ⋅ Radius.'], danach: `${R * R}π und ${4 * R * R}π: Die grosse Pizza ist viermal so gross.`,
    karten: [{ text: 'Kleine Pizza', richtig: R * R, fallen: fallen(R * R, [[2 * R, `Rechne ${R} ⋅ ${R}, nicht 2 ⋅ ${R}.`]]) }, { text: 'Grosse Pizza', richtig: 4 * R * R, fallen: fallen(4 * R * R, [[2 * R * R, `Nicht einfach verdoppeln. Rechne ${2 * R} ⋅ ${2 * R}.`], [4 * R, `Rechne ${2 * R} ⋅ ${2 * R}, nicht 2 ⋅ ${2 * R}.`]]) }] }
  const wieviele: RaumAufgabe = { art: 'zahl', bild: zweiKreise(2, `${R * R}π und ${4 * R * R}π`), text: 'Wie viele kleine Pizzas sind zusammen gleich gross wie die grosse?', vor: '', nach: ' Pizzas', richtig: 4, fallen: { 2: 'So hat es sich wohl angefühlt. Vergleiche die beiden Flächen genau.', 8: 'Das wäre beim Rauminhalt so.' }, tipp: 'Teile die grosse Fläche durch die kleine.', hinweise: ['Vergleiche die beiden Zahlen vor π.', 'Wie oft hat die kleine Fläche in der grossen Platz?'], danach: `${4 * R * R} : ${R * R} = 4` }
  const klammer: RaumAufgabe = { art: 'wahl', rede: `${w2} rechnet mit einem Würfel.`, bild: planZeilen(`${w2}: (${k}a)³ = ${k}a³`), text: `Was hat ${w2} falsch gemacht?`, tipp: '', hinweise: ['Schreibe die Klammer dreimal nebeneinander.', `Wie oft kommt die ${k} dann vor?`], danach: `(${k}a)³ = ${k}a ⋅ ${k}a ⋅ ${k}a = ${k ** 3}a³`, ...mische(r, [{ text: `Die ${k} gehört auch zur Hochzahl.`, tipp: '' }, { text: 'Statt a³ müsste a stehen.', tipp: 'a kommt dreimal vor. a³ stimmt.' }, { text: `Statt ${k} müsste ${k + 3} stehen.`, tipp: 'Die Hochzahl zählt man nicht dazu.' }, { text: 'Nichts, es stimmt.', tipp: `Setze zur Probe a = 1 ein.` }]) }
  const probe: RaumAufgabe = { art: 'werte', bild: planZeilen(`Kante vorher: ${a} cm`, `Kante nachher: ${k * a} cm`), text: 'Rechne den Rauminhalt von beiden Würfeln aus.', tipp: '', hinweise: ['Beim Würfel rechnest du Kante ⋅ Kante ⋅ Kante.', 'Rechne jeden Würfel einzeln.'], danach: `${(k * a) ** 3} : ${a ** 3} = ${k ** 3}`, karten: [{ text: 'Vorher', richtig: a ** 3, fallen: fallen(a ** 3, [[a * a, 'Das ist nur eine Seitenfläche.'], [3 * a, `Rechne ${a} ⋅ ${a} ⋅ ${a}.`]]) }, { text: 'Nachher', richtig: (k * a) ** 3, fallen: fallen((k * a) ** 3, [[k * a ** 3, `Rechne ${k * a} ⋅ ${k * a} ⋅ ${k * a}.`], [(k * a) ** 2, 'Das ist nur eine Seitenfläche.'], [3 * k * a, `Rechne ${k * a} ⋅ ${k * a} ⋅ ${k * a}.`]]) }] }
  const satz = satzL4(zweiKreise(2), `Die grosse Pizza kostet dreimal so viel wie die kleine. Lohnt sich das? Schreibe einen Satz mit Grund.`, 'Ja, denn die grosse Pizza ist viermal so gross und kostet nur dreimal so viel.')
  return { rede: `${wer} sagt: «Eine Pizza mit doppeltem Radius ist doppelt so gross.»`, bildText: 'Zwei runde Pizzas, eine mit doppeltem Radius', lob: 'Merke dir: Rechne nach, statt zu schätzen.', aufgaben: niveau === 'schwer' ? [pizza, klammer, probe, satz] : [pizza, wieviele, klammer] }
}
export const STATIONEN_DOPPELT: PlanL4[] = [
  { id: 'gd1', titel: 'Quadrate wachsen', bau: quadrate },
  { id: 'gd2', titel: 'Würfel wachsen', bau: wuerfel },
  { id: 'gd3', titel: 'Andere Figuren', bau: andere },
  { id: 'gd4', titel: 'Stimmt das?', bau: stimmtDoppelt },
]

/* ═══════ Lernkontrolle ═══════ */
export function kontrolleDoppelt(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  const r = zufall(hash(`${wurzel}|mischenS3L4D|${samen}`)), nr = hash(`${wurzel}#kontrolleS3L4D#${samen}`) + platz, nimm = <T>(l: T[]) => { const m = r.mischen(l); return m[nr % m.length] }
  const L = nimm(['a', 'x', 'n', 'b', 'c']), k = nimm([3, 4, 5, 6, 7, 8, 9]), k3 = niveau === 'mittel' ? nimm([2, 3, 5]) : nimm([3, 4, 5]), alt = nimm([3, 4, 5, 6, 7, 8, 9, 10, 12]), alt3 = nimm([2, 3, 4, 5, 6, 7, 8, 9]), kz = niveau === 'mittel' ? 2 : 3
  const F = kz * kz * alt, V = kz ** 3 * alt3
  return [
    { id: 'k7', station: 'gd1', lernziel: ZIEL_DOPPELT, titel: 'Längere Seiten', teile: [
      termTeil(`Ein Quadrat hat die Seite ${k}${L}. Schreibe seine Fläche A ohne Klammer.`, quadratTerm(k, L), 'Rechne zuerst nur die Zahlen.'),
      termTeil(`Ein Würfel hat die Kante ${k3}${L}. Schreibe seinen Rauminhalt V ohne Klammer.`, wuerfelTerm(k3, L), 'Rechne zuerst nur die Zahlen.'),
    ] },
    { id: 'k8', station: 'gd3', lernziel: ZIEL_DOPPELT, titel: 'Wie viel grösser?', teile: [
      { frage: `Ein Garten ist ${alt} m² gross. Ein zweiter Garten hat dieselbe Form, aber alle Seiten sind ${FACH[kz]} so lang. Wie viele m² gross ist er?`, art: 'zahl', etikett: 'Fläche:', richtig: String(F), hinweise: ['Es wachsen Länge und Breite.', 'Überlege, wie viele alte Gärten im neuen Platz haben.', `Rechne zuerst ${kz} ⋅ ${kz}.`], fehler: alsFehler(fallen(F, [[kz * alt, 'Nicht nur eine Seite wächst, sondern beide.'], [kz ** 3 * alt, 'Das gilt für den Rauminhalt.']])) },
      { frage: `In eine Kiste passen ${alt3} Liter. Eine zweite Kiste hat dieselbe Form, aber alle Kanten sind ${FACH[kz]} so lang. Wie viele Liter passen hinein?`, art: 'zahl', etikett: 'Liter:', richtig: String(V), hinweise: ['Es wachsen Länge, Breite und Höhe.', 'Überlege, wie viele alte Kisten in der neuen Platz haben.', `Rechne zuerst ${kz} ⋅ ${kz} ⋅ ${kz}.`], fehler: alsFehler(fallen(V, [[kz * alt3, 'Nicht nur eine Kante wächst, sondern alle.'], [kz * kz * alt3, 'Das gilt für die Fläche. Hier wächst auch die Höhe.']])) },
    ] },
  ]
}
