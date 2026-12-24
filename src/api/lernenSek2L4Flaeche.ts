/* 2. Sek, Lektion 4 «Flächen und Volumen». Schritt 2: Zusammengesetzte Flächen.
   Eine Figur zerschneiden und die Teile zusammenzählen, oder vom ganzen Rechteck ein Stück abziehen. Alle Zahlen hängen vom Kind ab. */
import { hash, zufall } from './plaettchen'
import type { KontrollAufgabe } from './lernenL1'
import type { AufgabeTeil } from './types'
import { fallen, kombis, verschieden, type Niveau, type Zufall } from './lernenSek2Basis'
import { anbau, eckeWeg, kerbe, teil, umfangTerm, zweiEcken, type Ecke, type FigurAufgabe, type FigurBild, type FigurStation } from './lernenSek2L4'

export const MERKSATZ_FLAECHE = 'Zerlege die Figur in Rechtecke und zähle die Flächen zusammen. Fehlt ein Stück, ziehst du es ab.'
export const MERKSATZ_FLAECHE_LEICHT = 'Zerlege die Figur in Rechtecke und zähle die Flächen zusammen.'
export const ZIEL_FLAECHE = 'tv-5-4-flaeche'

/* ---------- Figuren ---------- */
type Mehr = NonNullable<Parameters<typeof anbau>[4]>
/** Drei Rechtecke nebeneinander, von links nach rechts immer weniger breit: h > q1 > q2 */
export function treppe(L: string, h: number, p1: number, q1: number, p2: number, q2: number, mehr: Mehr = {}): FigurBild {
  const b = anbau(L, h, p1, q1)
  return { ...b, ecken: [[0, 0, 0], [1, 0, 0], [1, 0, h - q1], [1, p1, h - q1], [1, p1, h - q2], [1, p1 + p2, h - q2], [1, p1 + p2, h], [0, 0, h]],
    drittes: [[1, p1, h - q2], [1, p1 + p2, h - q2], [1, p1 + p2, h], [1, p1, h]], innen2: [[1, p1, h - q2], [1, p1, h]], schrift: { 0: true, 2: true, 3: true, 4: true, 5: true, 7: true }, ...mehr }
}
/** Noch nicht zerschnitten: eine Farbe, keine Linie im Innern */
const amStueck = (b: FigurBild): FigurBild => ({ ...b, beet: undefined, drittes: undefined, innen: undefined, innen2: undefined, namen: undefined })
const namenAnbau = (h: number, p: number, q: number): FigurBild['namen'] => [[0.5, 0, h / 2, 'A'], [1, p / 2, h - q / 2, 'B']]
const loch = (p: number, q: number): Ecke[] => [[1, -p, 0], [1, 0, 0], [1, 0, q], [1, -p, q]]
/** Rechteck ohne Ecke, senkrecht zerschnitten: Teil A ist der grosse, Teil B der kleine */
const eckeZerlegt = (L: string, h: number, p: number, q: number) => eckeWeg(L, h, p, q, { schrift: { 0: true, 1: true, 2: true, 3: true, 4: true, 5: true }, beet: [[1, -p, q], [1, 0, q], [1, 0, h], [1, -p, h]], innen: [[1, -p, q], [1, -p, h]], namen: [[0.5, -p / 2, h / 2, 'A'], [1, -p / 2, (q + h) / 2, 'B']] })
/** Die fehlende Ecke ist gestrichelt gezeichnet */
const mitLoch = (L: string, h: number, p: number, q: number, mehr: Mehr = {}) => eckeWeg(L, h, p, q, { schrift: { 1: true, 2: true, 4: true, 5: true }, fehlt: loch(p, q), ...mehr })
/** Dieselbe Figur wie anbau, aber waagrecht zerschnitten */
const quer = (L: string, h: number, p: number, q: number): FigurBild => ({ ...anbau(L, h, p, q), schrift: { 0: true, 1: true, 2: true, 3: true, 4: true, 5: true }, beet: [[0, 0, h - q], [1, p, h - q], [1, p, h], [0, 0, h]], innen: [[0, 0, h - q], [1, 0, h - q]], namen: [[0.5, 0, (h - q) / 2, 'A'], [0.5, p / 2, h - q / 2, 'B']] })

/* ---------- Figur bauen ---------- */
export const BAU_MAX = 6
export interface Bau { h: number; p: number; q: number; weg: boolean }
export const bauTerm = (b: Bau, L: string) => teil(b.h, (b.weg ? -1 : 1) * b.p * b.q, L)
export const bauFigur = (b: Bau, L: string): FigurBild => b.weg ? mitLoch(L, b.h, b.p, b.q, { feld: 8 + BAU_MAX, feldHoch: BAU_MAX }) : anbau(L, b.h, b.p, b.q, { feld: 8 + BAU_MAX, feldHoch: BAU_MAX })
/** So breit darf Rechteck 2 höchstens sein */
export const bauBreite = (b: Bau) => (b.weg ? b.h - 1 : b.h)
/** Verstellt etwas und hält alles in der Figur */
export function bauStellen(b: Bau, neu: Partial<Bau>): Bau {
  const x = { ...b, ...neu }, h = Math.min(BAU_MAX, Math.max(2, x.h))
  return { h, weg: x.weg, p: Math.min(BAU_MAX, Math.max(1, x.p)), q: Math.min(bauBreite({ ...x, h }), Math.max(1, x.q)) }
}
const gleich = (a: Bau, b: Bau) => a.h === b.h && a.weg === b.weg && ((a.p === b.p && a.q === b.q) || (a.p === b.q && a.q === b.p))
export const schonGebaut = (b: Bau, schon: Bau[]) => schon.some((x) => gleich(x, b))
/** Eine passende Figur, die noch nicht da war */
export function bauLoesung(h: number, c: number, schon: Bau[]): Bau {
  const weg = c < 0
  return kombis([[1, BAU_MAX], [1, weg ? h - 1 : h]], (p, q) => p * q === Math.abs(c)).map(([p, q]): Bau => ({ h, p, q, weg })).find((b) => !schonGebaut(b, schon))!
}
export function bauTipp(b: Bau, h: number, c: number, L: string): string | null {
  if (bauTerm(b, L) === teil(h, c, L)) return null
  return `Deine Figur hat die Fläche ${bauTerm(b, L)}. ${b.h !== h ? `Vor ${L} braucht es eine andere Zahl.` : b.weg !== c < 0 ? 'Kommt Rechteck 2 dazu, oder fehlt es?' : `Die Zahl ohne ${L} stimmt noch nicht.`}`
}

/* ---------- Aufgaben ---------- */
const TIPP = 'Rechne jeden Teil einzeln: Länge ⋅ Breite.'
const GANZ = 'Wie gross ist die ganze Fläche? Schreibe einen Term.'
type Fallen = [string, string][]
interface Stueck { p: number; q: number }
/** Typische falsche Flächen: a vor dem Buchstaben, dazu Stücke, die dazukommen oder fehlen */
function flaecheFallen(b: FigurBild | undefined, L: string, a: number, l: Stueck[], weg: boolean): Fallen {
  const v = weg ? -1 : 1, summe = l.reduce((s, x) => s + x.p * x.q, 0), t = (z: number) => teil(a, v * z, L), r = t(summe), seite = l.reduce((s, x) => s + (x.p === x.q ? x.p : x.p + x.q), 0), quadrat = l.every((x) => x.p === x.q)
  const alle: Fallen = [
    [t(seite), quadrat ? (l.length > 1 ? 'Du hast nur die Seiten der Quadrate gerechnet. Wie gross sind ihre Flächen?' : `${l[0].p} ist die Seite. Wie gross ist die Fläche des Quadrats?`) : 'Du hast Seiten zusammengezählt. Bei der Fläche rechnest du Länge ⋅ Breite.'],
    [teil(a, -v * summe, L), weg ? 'Hier fehlt etwas. Wird die Fläche grösser oder kleiner?' : 'Hier kommt etwas dazu. Wird die Fläche grösser oder kleiner?'],
    [teil(a, 0, L), weg ? 'So gross ist das ganze Rechteck. Es fehlt aber etwas.' : 'Das ist erst ein Teil der Figur.'],
    ...(l.length > 1 ? l.map((x): [string, string] => [t(x.p * x.q), 'Ein Teil fehlt noch in deiner Rechnung.']) : []),
    [teil(a + v * summe, 0, L), `Zahlen mit ${L} und Zahlen ohne ${L} kann man nicht zusammenfassen.`],
    ...(b ? [[umfangTerm(b.ecken, L), 'Du hast den Umfang berechnet. Gesucht ist die Fläche.'] as [string, string]] : []),
  ]
  return alle.filter(([x], i) => x !== r && !/^−|^0/.test(x) && x !== L && alle.findIndex((y) => y[0] === x) === i)
}
type TMehr = { rede?: string; text?: string; bild?: FigurAufgabe['bild']; geloest?: FigurBild; hinweise?: string[]; danach?: string }
/** Die ganze Fläche als Term */
function ganze(b: FigurBild, a: number, l: Stueck[], weg: boolean, mehr: TMehr = {}): FigurAufgabe {
  const L = b.L, r = teil(a, (weg ? -1 : 1) * l.reduce((s, x) => s + x.p * x.q, 0), L), z = weg ? '−' : '+'
  const erst = `${a}${L}${l.map((x) => `${z}${x.p * x.q}`).join('')}`
  return { art: 'term', bild: b, geloest: { ...mitFlaeche(b, [`${a}${L}`, ...l.map((x) => String(x.p * x.q))]), term: `Fläche: ${r}` }, text: GANZ, richtig: r, fallen: flaecheFallen(b, L, a, l, weg), tipp: TIPP,
    hinweise: weg ? ['Wie gross wäre das Rechteck ohne die fehlenden Teile?', 'Rechne das ganze Rechteck und die fehlenden Teile einzeln. Ziehe dann ab.'] : ['Aus welchen Rechtecken besteht die Figur?', 'Rechne jeden Teil einzeln und zähle dann zusammen.'],
    danach: l.length > 1 ? `${erst} = ${r}` : weg ? `${a}${L} ohne ${l[0].p * l[0].q}: ${r}` : `${a}${L} und ${l[0].p * l[0].q}: ${r}`, ...mehr }
}
const hebe = (b: FigurBild, i: number): FigurBild => ({ ...b, namen: b.namen?.map((x, k) => (k === i ? x : [x[0], x[1], x[2], ''])) })
const mitFlaeche = (b: FigurBild, t: (string | undefined)[]): FigurBild => ({ ...b, namen: b.namen?.map((x, k) => [x[0], x[1], x[2], t[k] ?? x[3]]) })
const buchstaben = (r: Zufall) => r.mischen(['a', 'x', 'n'])

/* ═══════ Station 1: Schneiden (gleiches Zimmer wie die Theorie) ═══════ */
/** Linien zum Schneiden: senkrecht neben dem grossen Teil, waagrecht, und eine, die nichts nützt */
const schnittAnbau = (h: number, q: number): [Ecke, Ecke][] => [[[1, 0, h - q], [1, 0, h]], [[0, 0, h - q], [1, 0, h - q]], [[0.5, 0, 0], [0.5, 0, h]]]
function schneiden(r: Zufall, niveau: Niveau): FigurStation {
  const [h, s] = r.wahl(niveau === 'leicht' ? [[3, 2], [4, 2], [4, 3], [5, 2], [5, 3]] : [[4, 2], [4, 3], [5, 2], [5, 3], [6, 2], [6, 3], [6, 4]])
  const [M] = buchstaben(r), a = anbau('n', h, s, s, { namen: namenAnbau(h, s, s) })
  const aufgaben: FigurAufgabe[] = [
    { art: 'schnitt', bild: { ...amStueck(a), linien: schnittAnbau(h, s) }, geloest: a, anzahl: 1, gut: [[0], [1]], text: 'Zerschneide die Figur in zwei Rechtecke. Tippe eine Linie an oder fahre ihr nach.', tipp: 'Schau dir beide Teile an. Hat jeder Teil genau vier Ecken?', hinweise: ['Ein Rechteck hat genau vier Ecken.', 'Beginne den Schnitt dort, wo die Figur nach innen geht.'], danach: 'Jetzt sind es zwei Rechtecke. Wir rechnen mit diesem Schnitt weiter.' },
    { art: 'term', bild: hebe(a, 0), geloest: mitFlaeche(a, [`${h}n`]), text: 'Teil A ist das Zimmer. Wie gross ist seine Fläche?', richtig: `${h}n`, fallen: [[`n+${h}`, 'Du hast die Seiten zusammengezählt. Bei der Fläche rechnest du Länge ⋅ Breite.'], [`2n+${2 * h}`, 'Du hast den Umfang berechnet. Gesucht ist die Fläche.'], [teil(h, s * s, 'n'), 'Rechne zuerst nur Teil A, ohne die Nische.']], tipp: 'Bei der Fläche rechnest du Länge ⋅ Breite.', hinweise: ['Wie lang und wie breit ist Teil A?', 'Rechne Länge ⋅ Breite. Schreibe die Zahl vor den Buchstaben.'], danach: `n lang und ${h} breit: ${h}n` },
    { art: 'zahl', vor: 'Die Nische ist ', nach: ' Quadratmeter gross.', bild: hebe(a, 1), geloest: mitFlaeche(a, [`${h}n`, String(s * s)]), text: 'Teil B ist die Nische, ein Quadrat. Wie gross ist ihre Fläche?', richtig: s * s, fallen: fallen(s * s, [[s, 'Das ist die Länge der Seite. Wie gross ist die Fläche?'], [2 * s, 'Du hast zwei Seiten zusammengezählt. Bei der Fläche rechnest du Länge ⋅ Breite.'], [4 * s, 'Du hast den Umfang berechnet. Gesucht ist die Fläche.'], [h * s, `Die Nische ist nicht ${h} Meter breit.`]]), tipp: 'Bei der Fläche rechnest du Länge ⋅ Breite.', hinweise: ['Wie lang sind die Seiten der Nische?', 'Rechne Seite ⋅ Seite.'], danach: `${s} ⋅ ${s} = ${s * s}` },
    ganze(a, h, [{ p: s, q: s }], false, { bild: mitFlaeche(a, [`${h}n`, String(s * s)]), geloest: { ...mitFlaeche(a, [`${h}n`, String(s * s)]), term: `Fläche: ${teil(h, s * s, 'n')}` }, text: 'Wie gross sind Zimmer und Nische zusammen? Schreibe einen Term.', hinweise: ['Welche zwei Flächen gehören dazu?', `Zähle beide Flächen zusammen. Zahlen mit n und Zahlen ohne n bleiben getrennt.`] }),
  ]
  if (niveau === 'leicht') {
    const [g, p, q] = r.wahl(kombis([[4, 6], [3, 5], [2, 4]], (x, y, z) => x > z && y !== z && x !== h)), b = anbau(M, g, p, q, { namen: namenAnbau(g, p, q) })
    aufgaben.push(ganze(b, g, [{ p, q }], false, { rede: 'Das ist eine neue Figur. Sie ist schon zerschnitten.' }))
  } else {
    const [g, p1, q1, p2, q2] = r.wahl(kombis([[4, 6], [2, 4], [2, 5], [2, 3], [1, 3]], (x, a1, b1, _, b2) => x > b1 && b1 > b2 && a1 !== b1 && x !== h)), b = treppe(M, g, p1, q1, p2, q2, { innenSchrift: niveau === 'mittel' || undefined, namen: [[0.5, 0, g / 2, 'A'], [1, p1 / 2, g - q1 / 2, 'B'], [1, p1 + p2 / 2, g - q2 / 2, 'C']] })
    aufgaben.push(
      { art: 'schnitt', rede: 'Das ist eine neue Figur. Hier brauchst du zwei Schnitte.', bild: { ...amStueck(b), innenSchrift: undefined, linien: [...schnittAnbau(g, q1), [[1, p1, g - q2], [1, p1, g]]] }, geloest: b, anzahl: 2, gut: [[0, 3], [1, 3]], text: 'Zerschneide die Figur mit zwei Linien in drei Rechtecke.', tipp: 'Schau dir alle Teile an. Hat jeder Teil genau vier Ecken?', hinweise: ['Ein Rechteck hat genau vier Ecken.', 'Beginne jeden Schnitt dort, wo die Figur nach innen geht.'], danach: 'Jetzt sind es drei Rechtecke. Wir rechnen mit diesen Schnitten weiter.' },
      ganze(b, g, [{ p: p1, q: q1 }, { p: p2, q: q2 }], false, niveau === 'schwer' ? { hinweise: ['Wie breit ist Teil B? Schau auf die Seite daneben.', 'Rechne jeden Teil einzeln und zähle dann zusammen.'] } : {}),
    )
    if (niveau === 'schwer') aufgaben.push({ art: 'satz', bild: b, text: 'Warum darfst du die Figur zerschneiden und die Teile einzeln rechnen? Erkläre es in einem Satz.', tipp: '', hinweise: [], danach: '', muster: 'Beim Schneiden geht nichts verloren, darum sind alle Teile zusammen gleich gross wie die ganze Figur.' })
  }
  return { theorie: { h, s, leicht: niveau === 'leicht' }, rede: `Das ist das Zimmer mit der Nische aus der Theorie. Das Zimmer ist n Meter lang und ${h} Meter breit.`, bildText: 'Eine Figur aus mehreren Rechtecken', aufgaben, lob: 'Merke dir: Zerschneide die Figur in Rechtecke und zähle ihre Flächen zusammen.' }
}

/* ═══════ Station 2: Zwei Wege ═══════ */
function zweiWege(r: Zufall, niveau: Niveau): FigurStation {
  const [L] = buchstaben(r), klammerTipp = (a: number, z: number) => `Die ${a} gilt für die ganze Länge, auch für die ${z}.`
  const alsKlammer = (b: FigurBild, i: number, name: string, a: number, lang: string, z: number, mehr: Fallen, rede?: string): FigurAufgabe => {
    const v = z < 0 ? -1 : 1, r2 = teil(a, a * z, L)
    return { art: 'term', rede, bild: hebe(b, i), geloest: mitFlaeche(b, b.namen!.map((_, k) => (k === i ? r2 : undefined))), text: `Teil ${name} ist ${lang} lang und ${a} breit. Schreibe seine Fläche ohne Klammer.`, richtig: r2, fallen: ([[teil(a, z, L), klammerTipp(a, Math.abs(z))], [teil(a, -v * Math.abs(a * z), L), 'Vergleiche das Zeichen in der Länge mit deinem Zeichen.'], [teil(1, z + a, L), 'Du hast die Seiten zusammengezählt. Bei der Fläche rechnest du Länge ⋅ Breite.'], ...mehr] as Fallen).filter(([x]) => x !== r2), tipp: 'Bei der Fläche rechnest du Länge ⋅ Breite. Die Länge ist hier eine Klammer.', hinweise: [`Schreibe die Länge ${lang} in eine Klammer.`, 'Die Zahl vor der Klammer gilt für beide Teile in der Klammer.'], danach: `${a}(${lang}) = ${r2}` }
  }
  if (niveau === 'leicht') {
    const [h, p, q] = r.wahl(kombis([[4, 7], [2, 5], [2, 4]], (x, y, z) => x - z >= 2 && x - z !== z && y !== z)), eins = anbau(L, h, p, q, { namen: namenAnbau(h, p, q) }), zwei = quer(L, h, p, q), t = teil(h, p * q, L), k = h - q
    return { rede: 'Du rechnest dieselbe Figur auf zwei Wegen. Beim ersten Weg ist sie senkrecht zerschnitten.', bildText: 'Eine Figur, die auf zwei Arten zerschnitten ist', aufgaben: [
      { art: 'term', bild: hebe(eins, 0), geloest: mitFlaeche(eins, [`${h}${L}`]), text: 'Wie gross ist Teil A?', richtig: `${h}${L}`, fallen: [[teil(1, h, L), 'Du hast die Seiten zusammengezählt. Bei der Fläche rechnest du Länge ⋅ Breite.'], [teil(2, 2 * h, L), 'Du hast den Umfang berechnet. Gesucht ist die Fläche.']], tipp: 'Bei der Fläche rechnest du Länge ⋅ Breite.', hinweise: ['Wie lang und wie breit ist Teil A?', 'Rechne Länge ⋅ Breite. Schreibe die Zahl vor den Buchstaben.'], danach: `${L} lang und ${h} breit: ${h}${L}` },
      ganze(eins, h, [{ p, q }], false, { bild: mitFlaeche(eins, [`${h}${L}`]), text: 'Wie gross ist die ganze Fläche? Rechne Teil B dazu.' }),
      { art: 'term', rede: 'Das ist der zweite Weg. Dieselbe Figur ist jetzt waagrecht zerschnitten.', bild: hebe(zwei, 0), geloest: mitFlaeche(zwei, [`${k}${L}`]), text: 'Wie gross ist jetzt Teil A?', richtig: `${k}${L}`, fallen: [[`${h}${L}`, 'So breit ist die ganze Figur. Teil A ist weniger breit.'], [`${q}${L}`, 'So breit ist Teil B.'], [teil(1, k, L), 'Du hast die Seiten zusammengezählt. Bei der Fläche rechnest du Länge ⋅ Breite.']], tipp: 'Schau genau, wie breit Teil A jetzt ist.', hinweise: ['Wie breit ist Teil A jetzt?', 'Rechne Länge ⋅ Breite. Schreibe die Zahl vor den Buchstaben.'], danach: `${L} lang und ${k} breit: ${k}${L}` },
      alsKlammer(mitFlaeche(zwei, [`${k}${L}`]), 1, 'B', q, `${L}+${p}`, p, [[`${q}${L}`, 'Teil B ist länger als Teil A.']]),
      { art: 'term', bild: mitFlaeche(zwei, [`${k}${L}`, teil(q, p * q, L)]), geloest: { ...mitFlaeche(zwei, [`${k}${L}`, teil(q, p * q, L)]), term: `Fläche: ${t}` }, text: 'Zähle beide Teile zusammen und fasse zusammen.', richtig: t, fallen: ([[teil(q, p * q, L), 'Das ist erst Teil B.'], [teil(h + p * q, 0, L), `Zahlen mit ${L} und Zahlen ohne ${L} kann man nicht zusammenfassen.`], [`${h}${L}`, `Es fehlt noch die Zahl ohne ${L}.`]] as Fallen).filter(([x]) => x !== t), tipp: `Zähle zuerst alles mit ${L} zusammen.`, hinweise: [`Welche Zahlen stehen vor ${L}?`, `Zähle die Zahlen vor ${L} zusammen. Die Zahl ohne ${L} bleibt.`], danach: `${k}${L}+${teil(q, p * q, L)} = ${t}. Beide Wege geben gleich viel.` },
    ], lob: 'Merke dir: Du darfst schneiden, wie du willst. Die Fläche bleibt gleich.' }
  }
  const [h, p, q] = r.wahl(niveau === 'mittel' ? kombis([[4, 8], [2, 5]], (x, y) => x > y && x !== 2 * y).map(([x, y]) => [x, y, y]) : kombis([[4, 7], [2, 5], [2, 5]], (x, y, z) => x > z && y !== z && x !== 2 * z))
  const eins = eckeZerlegt(L, h, p, q), zwei = mitLoch(L, h, p, q), t = teil(h, -p * q, L), A = teil(h, -h * p, L), B = p * (h - q)
  const aufgaben: FigurAufgabe[] = [
    alsKlammer(eins, 0, 'A', h, `${L}−${p}`, -p, [[`${h}${L}`, `So gross wäre Teil A, wenn er ${L} lang wäre.`]]),
    { art: 'zahl', vor: 'Teil B hat die Fläche ', nach: '.', bild: hebe(mitFlaeche(eins, [A]), 1), geloest: mitFlaeche(eins, [A, String(B)]), text: 'Wie gross ist Teil B?', richtig: B, fallen: fallen(B, [[p * q, 'So gross ist das fehlende Stück.'], [p * h, `Teil B ist nicht ${h} breit.`], [p + h - q, 'Du hast die Seiten zusammengezählt. Bei der Fläche rechnest du Länge ⋅ Breite.']]), tipp: 'Schau genau, wie lang und wie breit Teil B ist.', hinweise: ['Welche zwei Seiten gehören zu Teil B?', 'Rechne Länge ⋅ Breite.'], danach: `${p} ⋅ ${h - q} = ${B}` },
    { art: 'term', bild: mitFlaeche(eins, [A, String(B)]), geloest: { ...mitFlaeche(eins, [A, String(B)]), term: `Fläche: ${t}` }, text: 'Zähle beide Teile zusammen und fasse zusammen.', richtig: t, fallen: ([[teil(h, -h * p - B, L), 'Teil B kommt dazu. Wird die Zahl nach dem − grösser oder kleiner?'], [teil(h, h * p + B, L), 'Achte auf das Zeichen vor der Zahl bei Teil A.'], [A, 'Das ist erst Teil A.']] as Fallen).filter(([x]) => x !== t), tipp: `Fasse nur die Zahlen ohne ${L} zusammen. Achte auf die Zeichen.`, hinweise: [`Was bleibt gleich, die Zahl mit ${L} oder die Zahl ohne ${L}?`, `Bei Teil A werden ${h * p} abgezogen. Teil B gibt einen Teil davon zurück.`], danach: `${A}+${B} = ${t}` },
    { art: 'term', rede: 'Das ist der zweite Weg. Du rechnest zuerst mit dem ganzen Rechteck, als wäre die Ecke noch da.', bild: zwei, geloest: { ...zwei, term: `Ganzes Rechteck: ${h}${L}` }, text: 'Wie gross ist das ganze Rechteck mit der Ecke?', richtig: `${h}${L}`, fallen: [[t, 'Rechne zuerst so, als wäre die Ecke noch da.'], [`${h - q}${L}`, 'Wie breit ist das ganze Rechteck?'], [teil(1, h, L), 'Du hast die Seiten zusammengezählt. Bei der Fläche rechnest du Länge ⋅ Breite.']], tipp: 'Rechne Länge ⋅ Breite vom ganzen Rechteck.', hinweise: ['Wie lang und wie breit ist das ganze Rechteck?', 'Schreibe die Zahl vor den Buchstaben.'], danach: `${L} lang und ${h} breit: ${h}${L}` },
    ganze(zwei, h, [{ p, q }], true, { bild: { ...zwei, term: `Ganzes Rechteck: ${h}${L}` }, text: 'Ziehe jetzt das fehlende Stück ab. Wie gross ist die Fläche?', hinweise: ['Wie lang und wie breit ist das fehlende Stück?', 'Rechne die Fläche vom fehlenden Stück aus und ziehe sie ab.'], danach: `${h}${L} ohne ${p * q}: ${t}. Beide Wege geben gleich viel.` }),
  ]
  return { rede: 'Du rechnest dieselbe Figur auf zwei Wegen. Beim ersten Weg ist sie zerschnitten.', bildText: 'Ein Rechteck, bei dem eine Ecke fehlt', aufgaben, lob: 'Merke dir: Beide Wege sind richtig. Fehlt nur ein Stück, geht Abziehen oft schneller.' }
}

/* ═══════ Station 3: Bild und Term ═══════ */
function bildUndTerm(r: Zufall, niveau: Niveau): FigurStation {
  const [L, M] = buchstaben(r), plusT = (h: number, z: number) => teil(h, z, L)
  let figuren: FigurBild[], terme: string[], falle: string, wert: { i: number; h: number; z: number; stuecke: Stueck[] }, ende: FigurAufgabe[] = []
  if (niveau === 'leicht') {
    const [h, s, p, q, g] = r.wahl(kombis([[3, 5], [2, 4], [3, 5], [2, 3], [3, 5]], (x, y, a, b, z) => x > y && x > b && a !== b && a * b !== y * y && z !== x && z > y && a * b !== y))
    figuren = [anbau(L, h, s, s), anbau(L, h, p, q), anbau(L, g, s, s)]; terme = [plusT(h, s * s), plusT(h, p * q), plusT(g, s * s)]; falle = plusT(h, s); wert = { i: 1, h, z: p * q, stuecke: [{ p, q }] }
  } else if (niveau === 'mittel') {
    const [h, s, p, q] = r.wahl(kombis([[3, 6], [2, 4], [2, 5], [2, 4]], (x, y, a, b) => x > y && x > b && a !== b && a * b !== y * y && a * b !== y))
    figuren = [anbau(L, h, s, s), eckeWeg(L, h, s, s), eckeWeg(L, h, p, q)]; terme = [plusT(h, s * s), plusT(h, -s * s), plusT(h, -p * q)]; falle = plusT(h, -s); wert = { i: 2, h, z: -p * q, stuecke: [{ p, q }] }
    const [g, a, b] = r.wahl(kombis([[4, 7], [2, 4], [2, 4]], (x, y, z) => x > z && y !== z && x !== h)), f = anbau(M, g, a, b, { namen: namenAnbau(g, a, b) })
    ende = [ganze(f, g, [{ p: a, q: b }], false, { rede: 'Zu dieser Figur schreibst du den Term selbst.' })]
  } else {
    const [h, p, q, s, t, c, d] = r.wahl(kombis([[5, 6], [2, 5], [2, 4], [2, 3], [2, 3], [2, 4], [2, 4]], (x, a, b, y, z, e, f) => x > b && x > f + 1 && a !== b && y !== z && e !== f && verschieden(a * b, y * y + z * z, e * f, y + z)))
    figuren = [eckeWeg(L, h, p, q), zweiEcken(L, h, s, t), kerbe(L, h, c, d)]; terme = [plusT(h, -p * q), plusT(h, -s * s - t * t), plusT(h, -c * d)]; falle = plusT(h, -s - t); wert = { i: 1, h, z: -s * s - t * t, stuecke: [{ p: s, q: s }, { p: t, q: t }] }
    const [g, a, b] = r.wahl(kombis([[5, 9], [2, 4], [2, 4]], (x, y, z) => x > y + z && y !== z && x !== h)), f = zweiEcken(M, g, a, b)
    ende = [
      ganze(f, g, [{ p: a, q: a }, { p: b, q: b }], true, { rede: 'Diese Figur ist nur beschrieben. Zeichne sie auf ein Blatt, wenn es dir hilft.', bild: { art: 'angaben', zeilen: [`Rechteck: ${M} lang und ${g} breit`, `In zwei Ecken fehlt je ein Quadrat, eines mit der Seite ${a} und eines mit der Seite ${b}.`] } }),
      { art: 'satz', rede: `Das ist noch einmal Figur 2. Die Karte ${falle} ist übrig geblieben.`, bild: figuren[1], text: `Warum passt die Karte ${falle} nicht zu Figur 2? Erkläre es in einem Satz.`, tipp: '', hinweise: [], danach: '', muster: `Auf der Karte sind nur die Seiten ${s} und ${t} abgezogen, es braucht aber die Flächen ${s * s} und ${t * t}.` },
    ]
  }
  /* In den kleinen Bildern ist die offene Länge kürzer gezeichnet, damit die Zahlen gross bleiben */
  const klein = figuren.map((b) => (b.beet ? { ...b, n: 5 } : b))
  const karten = r.mischen([...terme, falle]), n = r.wahl([5, 6, 7, 8, 9, 10].filter((x) => x !== wert.h)), f = figuren[wert.i], v = wert.h * n + wert.z, z = Math.abs(wert.z), weg = wert.z < 0
  return { rede: 'Hier siehst du drei Figuren. Zu jeder Figur passt ein Term.', bildText: 'Drei Figuren mit je einem Platz für den Term', aufgaben: [
    { art: 'paare', bild: { art: 'paare', figuren: klein }, karten, richtig: terme.map((x) => karten.indexOf(x)), text: 'Zieh zu jeder Figur den passenden Term. Eine Karte bleibt übrig.', tipp: 'Rechne die Teile dieser Figur einzeln.', hinweise: ['Schau zuerst, welche Zahl vor dem Buchstaben stehen muss.', weg ? 'Kommt ein Stück dazu, oder fehlt eines? Rechne seine Fläche aus.' : 'Rechne die Fläche vom zweiten Teil aus: Länge ⋅ Breite.'], danach: `Übrig bleibt die Karte ${falle}.` },
    { art: 'zahl', rede: `Das ist noch einmal Figur ${wert.i + 1}. Jetzt kennst du die Länge ${L}.`, vor: 'Die Fläche ist ', nach: '.', bild: { ...f, term: terme[wert.i], wert: `${L} = ${n}` }, geloest: { ...f, term: `Fläche: ${v}`, wert: `${L} = ${n}` }, text: `Wie gross ist die Fläche für ${L} = ${n}?`, richtig: v, fallen: fallen(v, [[wert.h * n, 'Das ist erst der erste Teil vom Term.'], [wert.h * n - wert.z, 'Achte auf das Zeichen im Term.'], [wert.h + n + wert.z, `Bei ${wert.h}${L} rechnest du ⋅, nicht +.`]]), tipp: `Setze ${n} für ${L} ein. Was bedeutet ${wert.h}${L}?`, hinweise: [`Setze die Zahl für ${L} in den Term ein.`, weg ? 'Rechne zuerst ⋅, dann −.' : 'Rechne zuerst ⋅, dann +.'], danach: `${wert.h} ⋅ ${n} ${weg ? '−' : '+'} ${z} = ${v}` },
    ...ende,
  ], lob: weg ? 'Merke dir: Was dazukommt, zählst du dazu. Was fehlt, ziehst du ab.' : 'Merke dir: Bei jedem Teil rechnest du Länge ⋅ Breite.' }
}

/* ═══════ Station 4: Figur bauen ═══════ */
function bauen(r: Zufall, niveau: Niveau): FigurStation {
  const [L, M] = buchstaben(r), min = { leicht: 2, mittel: 3, schwer: 3 }[niveau]
  /** Zu jeder dieser Zahlen gibt es mindestens zwei verschiedene Rechtecke, die in die Figur passen */
  const plus = r.wahl(kombis([[min, 6], [4, 12]], (h, c) => [4, 6, 12].includes(c) && (c !== 12 || h >= 3))), weg = r.wahl(kombis([[4, 6], [4, 12]], (h, c) => [4, 6, 12].includes(c) && h !== plus[0] && c !== plus[1]))
  const bau = (B: string, h: number, c: number, mehr: { rede?: string; andere?: boolean } = {}): FigurAufgabe => ({ art: 'bauen', L: B, h, c, wahl: niveau !== 'leicht', andere: mehr.andere, rede: mehr.rede, bild: bauFigur({ h: 2, p: 1, q: 1, weg: false }, B),
    text: mehr.andere ? `Baue noch eine andere Figur mit der Fläche ${teil(h, c, B)}.` : `Baue eine Figur mit der Fläche ${teil(h, c, B)}.`, tipp: '', danach: '',
    hinweise: [`Rechteck 1 ist ${B} lang. Welcher Teil vom Term gehört dazu?`, mehr.andere ? 'Rechteck 1 bleibt gleich. Suche für Rechteck 2 andere Seiten mit derselben Fläche.' : 'Welche zwei Zahlen ergeben mit ⋅ die Zahl ohne Buchstaben?'] })
  const aufgaben: FigurAufgabe[] = [bau(L, plus[0], plus[1]), bau(L, plus[0], plus[1], { andere: true })]
  if (niveau === 'leicht') { const [h, c] = r.wahl(kombis([[2, 6], [2, 15]], (x, y) => x !== plus[0] && y !== plus[1] && [2, 3, 5, 8, 10, 12, 9].includes(y) && kombis([[1, 6], [1, x]], (p, q) => p * q === y).length > 0)); aufgaben.push(bau(M, h, c, { rede: 'Jetzt kommt ein neuer Term.' })) }
  else aufgaben.push(bau(M, weg[0], -weg[1], { rede: 'Jetzt kommt ein neuer Term. Achte auf das Zeichen.' }))
  if (niveau === 'schwer') aufgaben.push(bau(M, weg[0], -weg[1], { andere: true }), { art: 'satz', bild: bauFigur(bauLoesung(plus[0], plus[1], []), L), text: `Warum gibt es mehrere Figuren mit der Fläche ${teil(plus[0], plus[1], L)}? Erkläre es in einem Satz.`, tipp: '', hinweise: [], danach: '', muster: `Die Fläche ${plus[1]} von Rechteck 2 entsteht aus verschiedenen Seiten, zum Beispiel ${{ 4: '1 ⋅ 4 oder 2 ⋅ 2', 6: '1 ⋅ 6 oder 2 ⋅ 3', 12: '2 ⋅ 6 oder 3 ⋅ 4' }[plus[1]]}.` })
  return { rede: `Jetzt baust du selbst eine Figur aus zwei Rechtecken. Rechteck 1 ist immer ${L} lang.`, bildText: 'Eine Figur aus zwei Rechtecken, die man verändern kann', aufgaben, lob: 'Merke dir: Zu einem Term gibt es oft mehrere Figuren.' }
}

export const STATIONEN_FLAECHE: { id: string; titel: string; bau: (r: Zufall, n: Niveau) => FigurStation }[] = [
  { id: 'fl1', titel: 'Schneiden', bau: schneiden },
  { id: 'fl2', titel: 'Zwei Wege', bau: zweiWege },
  { id: 'fl3', titel: 'Bild und Term', bau: bildUndTerm },
  { id: 'fl4', titel: 'Figur bauen', bau: bauen },
]

/* ═══════ Lernkontrolle: leicht eine Aufgabe, mittel und schwer zwei ═══════ */
export function kontrolleFlaeche(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  const r = zufall(hash(`${wurzel}|mischenS2L4F|${samen}`)), nr = hash(`${wurzel}#kontrolleS2L4F#${samen}`) + platz, nimm = (l: number[][]) => r.mischen(l)[nr % l.length]
  const L = ['x', 'n', 'a'][nr % 3], M = ['n', 'a', 'x'][nr % 3]
  const HIN = ['Aus welchen Teilen besteht die Figur?', 'Rechne jeden Teil einzeln: Länge ⋅ Breite.']
  const term = (frage: string, b: FigurBild, h: number, l: Stueck[], weg: boolean, dritter: string): AufgabeTeil => ({ frage: `${frage} Wie heisst der Term für die Fläche?`, art: 'term', etikett: 'Term:', richtig: teil(h, (weg ? -1 : 1) * l.reduce((s, x) => s + x.p * x.q, 0), b.L), hinweise: [...HIN, dritter], fehler: flaecheFallen(b, b.L, h, l, weg).map(([antwort, text]) => ({ antwort, text })) })
  const wert = (frage: string, B: string, h: number, z: number, n: number): AufgabeTeil => { const v = h * n + z; return { frage: `${frage} Wie gross ist die Fläche für ${B} = ${n}?`, art: 'zahl', etikett: 'Fläche:', richtig: String(v), hinweise: ['Wie heisst der Term für die Fläche?', `Setze die Zahl für ${B} ein. Rechne zuerst ⋅.`, `Beginne mit ${h} ⋅ ${n}.`], fehler: Object.entries(fallen(v, [[h * n, 'Das ist erst der erste Teil der Rechnung.'], [h * n - z, z < 0 ? 'Das Stück fehlt. Wird die Fläche grösser oder kleiner?' : 'Der zweite Teil kommt dazu.'], [h + n + z, `Bei ${h}${B} rechnest du ⋅, nicht +.`]])).map(([antwort, text]) => ({ antwort, text })) } }
  if (niveau === 'leicht') {
    const [h, s, a, c, n] = nimm(kombis([[3, 7], [2, 4], [2, 6], [3, 9], [5, 9]], (x, y, u, v, w) => x > y && verschieden(u, v, w) && u !== x))
    return [{ id: 'k2', station: 'fl1', lernziel: ZIEL_FLAECHE, titel: 'Fläche', teile: [term(`Ein Zimmer ist ${L} lang und ${h} breit. Direkt daneben ist eine Nische, ein Quadrat mit der Seite ${s}. Du rechnest beide zusammen.`, anbau(L, h, s, s), h, [{ p: s, q: s }], false, `Beginne mit der Nische: ${s} ⋅ ${s}.`), wert(`Die Fläche von einem Zimmer ist ${a}${M}+${c}.`, M, a, c, n)] }]
  }
  if (niveau === 'mittel') {
    const [h, s, g, p, q] = nimm(kombis([[4, 9], [2, 3], [3, 8], [3, 5], [2, 4]], (x, y, u, v, w) => x > y && u > w && v !== w && u !== x)), [a, t, n] = nimm(kombis([[2, 6], [2, 5], [5, 9]], (x, y, z) => verschieden(x, y, z)))
    const [b, u, v, m] = nimm(kombis([[4, 8], [2, 3], [2, 4], [5, 9]], (x, y, z, w) => x > z && y !== z && x !== w))
    return [
      { id: 'k3', station: 'fl2', lernziel: ZIEL_FLAECHE, titel: 'Fläche als Term', teile: [term(`Ein Rechteck ist ${L} lang und ${h} breit. In einer Ecke fehlt ein Quadrat mit der Seite ${s}.`, eckeWeg(L, h, s, s), h, [{ p: s, q: s }], true, `Beginne mit dem fehlenden Quadrat: ${s} ⋅ ${s}.`), term(`Eine Figur besteht aus zwei Rechtecken. Das erste ist ${M} lang und ${g} breit, das zweite ist ${p} lang und ${q} breit.`, anbau(M, g, p, q), g, [{ p, q }], false, `Beginne mit dem zweiten Rechteck: ${p} ⋅ ${q}.`)] },
      { id: 'k4', station: 'fl3', lernziel: ZIEL_FLAECHE, titel: 'Fläche ausrechnen', teile: [wert(`Eine Figur besteht aus einem Rechteck, das ${L} lang und ${a} breit ist, und einem Quadrat mit der Seite ${t}.`, L, a, t * t, n), wert(`Ein Rechteck ist ${M} lang und ${b} breit. In einer Ecke fehlt ein kleines Rechteck, ${u} lang und ${v} breit.`, M, b, -u * v, m)] },
    ]
  }
  const [h, s, t, g, p, q] = nimm(kombis([[6, 9], [2, 4], [2, 4], [4, 9], [2, 5], [2, 5]], (x, y, z, u, v, w) => x > y + z && y !== z && u > w + 1 && v !== w && u !== x)), [a, b, c, n] = nimm(kombis([[5, 9], [2, 3], [2, 4], [6, 12]], (x, y, z, w) => x > y + z && y !== z && x !== w))
  const [k, d, m] = nimm(kombis([[3, 7], [2, 4], [5, 12]], (x, y, z) => x > y && verschieden(x, y, z))), F = k * m + d * d
  return [
    { id: 'k3', station: 'fl3', lernziel: ZIEL_FLAECHE, titel: 'Fläche als Term', teile: [term(`Ein Rechteck ist ${L} lang und ${h} breit. In zwei Ecken fehlt je ein Quadrat, eines mit der Seite ${s} und eines mit der Seite ${t}.`, zweiEcken(L, h, s, t), h, [{ p: s, q: s }, { p: t, q: t }], true, `Beginne mit dem ersten Quadrat: ${s} ⋅ ${s}.`), term(`Ein Rechteck ist ${M} lang und ${g} breit. Mitten in einer langen Seite fehlt ein kleines Rechteck, ${p} lang und ${q} tief.`, kerbe(M, g, p, q), g, [{ p, q }], true, `Beginne mit dem fehlenden Stück: ${p} ⋅ ${q}.`)] },
    { id: 'k4', station: 'fl4', lernziel: ZIEL_FLAECHE, titel: 'Fläche ausrechnen', teile: [
      wert(`Ein Rechteck ist ${L} lang und ${a} breit. In zwei Ecken fehlt je ein Quadrat, eines mit der Seite ${b} und eines mit der Seite ${c}.`, L, a, -b * b - c * c, n),
      { frage: `Eine Figur besteht aus einem Rechteck, das ${M} lang und ${k} breit ist, und einem Quadrat mit der Seite ${d}. Die ganze Fläche ist ${F}. Wie lang ist ${M}?`, art: 'zahl', etikett: `${M} =`, richtig: String(m), hinweise: ['Wie gross ist das Quadrat?', 'Zieh das Quadrat von der ganzen Fläche ab. Teile den Rest durch die Breite vom Rechteck.', `Beginne mit dem Quadrat: ${d} ⋅ ${d}.`], fehler: Object.entries(fallen(m, [[k * m, `So gross ist das Rechteck. Wie lang ist es, wenn es ${k} breit ist?`], [F - d, `${d} ist nur die Seite vom Quadrat.`], [F, 'Das ist die ganze Fläche.']])).map(([antwort, text]) => ({ antwort, text })) },
    ] },
  ]
}
