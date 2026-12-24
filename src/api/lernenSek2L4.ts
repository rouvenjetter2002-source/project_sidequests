/* 2. Sek, Lektion 4 «Flächen und Volumen». Schritt 1: Umfang.
   Alle Figuren haben nur rechte Winkel. Eine Seite heisst n (oder a, x), ihre Länge ist noch offen. Alle Zahlen hängen vom Kind ab. */
import { hash, zufall } from './plaettchen'
import { klassenKind, PLATZ_MAX, type KontrollAufgabe, type Schritt, type Seeds, type StandSchritt, type Station } from './lernenL1'
import type { AufgabeTeil } from './types'
import { fallen, kombis, verschieden, type Niveau, type Zufall } from './lernenSek2Basis'
import { kontrolleFlaeche, MERKSATZ_FLAECHE, MERKSATZ_FLAECHE_LEICHT, STATIONEN_FLAECHE, ZIEL_FLAECHE } from './lernenSek2L4Flaeche'
import { kontrolleRaum, MERKSATZ_RAUM, STATIONEN_RAUM, ZIEL_RAUM, type KoerperBild, type QuaderMass } from './lernenSek2L4Raum'
import { kontrolleSchraeg, MERKSATZ_SCHRAEG, STATIONEN_SCHRAEG, ZIEL_SCHRAEG, type MehrereBild, type SchraegBild } from './lernenSek2L4Schraeg'
import { leseZweiBuchstaben } from './termEingabe'

/* ---------- Figuren ---------- */
/** Ecke einer Figur: [Zahl vor dem Buchstaben, Zahl ohne Buchstaben, Höhe]. Der Ort nach rechts ist a ⋅ n + z */
export type Ecke = [number, number, number]
/** Länge einer Seite: a ⋅ n + z */
export interface Mass { a: number; z: number }
export interface FigurBild {
  art: 'figur'
  /** So heisst die offene Länge */
  L: string
  /** So lang ist sie gezeichnet (nur ein Beispiel) */
  n: number
  /** Rand im Uhrzeigersinn. Die Seite i geht von Ecke i zu Ecke i+1 */
  ecken: Ecke[]
  /** Linie im Innern, dort berühren sich zwei Teile */
  innen?: [Ecke, Ecke]
  /** Zweiter Teil in einer anderen Farbe (Beet) */
  beet?: Ecke[]
  /** Diese Seiten sind angeschrieben, «?» = gesucht */
  schrift?: Record<number, '?' | true>
  /** Diese Seiten leuchten (die Linie im Innern hat die Nummer nach der letzten Seite) */
  hell?: number[]
  /** Ein Stück, das weggeschnitten wird. ganz: die Figur vorher */
  stueck?: Ecke[]
  ganz?: Ecke[]
  /** Dritter Teil und seine Linie im Innern */
  drittes?: Ecke[]
  innen2?: [Ecke, Ecke]
  /** Die Linien im Innern sind angeschrieben */
  innenSchrift?: boolean
  /** Text in einem Teil: Ort und Text (Name oder Fläche) */
  namen?: [number, number, number, string][]
  /** Fehlendes Stück, gestrichelt gezeichnet */
  fehlt?: Ecke[]
  /** Linien, an denen man schneiden kann */
  linien?: [Ecke, Ecke][]
  term?: string
  wert?: string
  /** So breit ist die Zeichenfläche mindestens (in Metern) */
  feld?: number
  feldHoch?: number
}
/** Mehrere kleine Figuren, zu jeder gehört eine Karte */
export interface PaareBild { art: 'paare'; figuren: FigurBild[] }
/** Nur Angaben, ohne Zeichnung */
export interface AngabenBild { art: 'angaben'; zeilen: string[] }
export type FigurBilder = FigurBild | AngabenBild | PaareBild | KoerperBild | SchraegBild | MehrereBild

/** So lang ist die offene Seite gezeichnet */
export const LANG = 8
export const teil = (a: number, z: number, L: string): string => {
  const mit = a === 0 ? '' : a === 1 ? L : `${a}${L}`
  return !mit ? String(z) : z === 0 ? mit : `${mit}${z > 0 ? '+' : '−'}${Math.abs(z)}`
}
export function seiten(e: Ecke[]): Mass[] {
  return e.map((p, i) => {
    const q = e[(i + 1) % e.length], a = q[0] - p[0], z = q[1] - p[1]
    if (p[2] !== q[2]) return { a: 0, z: Math.abs(q[2] - p[2]) }
    /* Der Buchstabe steht nie mit einem Minus davor */
    return a < 0 || (a === 0 && z < 0) ? { a: -a, z: -z } : { a, z }
  })
}
export const umfangVon = (e: Ecke[]): Mass => seiten(e).reduce((s, m) => ({ a: s.a + m.a, z: s.z + m.z }), { a: 0, z: 0 })
export const umfangTerm = (e: Ecke[], L: string) => { const u = umfangVon(e); return teil(u.a, u.z, L) }
/** Alle Seiten in dieser Reihenfolge als Summe */
export const gangTerm = (b: FigurBild, weg: number[]): string => weg.map((i) => { const m = i < b.ecken.length ? seiten(b.ecken)[i] : { a: 0, z: Math.abs(b.innen![1][2] - b.innen![0][2]) }; return teil(m.a, m.z, b.L) }).join('+')

type Mehr = Partial<Omit<FigurBild, 'art' | 'L' | 'ecken'>>
const figur = (L: string, ecken: Ecke[], mehr: Mehr): FigurBild => ({ art: 'figur', L, n: LANG, ecken, ...mehr })
const recht = (h: number): Ecke[] => [[0, 0, 0], [1, 0, 0], [1, 0, h], [0, 0, h]]
/** Rechteck: n lang, h breit */
export const rechteck = (L: string, h: number, mehr: Mehr = {}) => figur(L, recht(h), { schrift: { 2: true, 3: true }, ...mehr })
/** Rechteck, direkt daneben ein zweites: p lang, q breit (q höchstens h) */
export function anbau(L: string, h: number, p: number, q: number, mehr: Mehr = {}): FigurBild {
  const beet: Ecke[] = [[1, 0, h - q], [1, p, h - q], [1, p, h], [1, 0, h]], innen: [Ecke, Ecke] = [[1, 0, h - q], [1, 0, h]]
  if (q === h) return figur(L, [[0, 0, 0], [1, 0, 0], [1, p, 0], [1, p, h], [1, 0, h], [0, 0, h]], { beet, innen, schrift: { 2: true, 3: true, 4: true, 5: true }, ...mehr })
  return figur(L, [[0, 0, 0], [1, 0, 0], [1, 0, h - q], [1, p, h - q], [1, p, h], [0, 0, h]], { beet, innen, schrift: { 0: true, 2: true, 3: true, 5: true }, ...mehr })
}
/** Rechteck, in einer Ecke fehlt ein Stück: p lang, q breit */
export const eckeWeg = (L: string, h: number, p: number, q: number, mehr: Mehr = {}) => figur(L, [[0, 0, 0], [1, -p, 0], [1, -p, q], [1, 0, q], [1, 0, h], [0, 0, h]], { schrift: { 1: true, 2: true, 4: true, 5: true }, ...mehr })
/** In zwei Ecken fehlt je ein Quadrat (Seite p und Seite q) */
export const zweiEcken = (L: string, h: number, p: number, q: number, mehr: Mehr = {}) => figur(L, [[0, p, 0], [1, -q, 0], [1, -q, q], [1, 0, q], [1, 0, h], [0, 0, h], [0, 0, p], [0, p, p]], { schrift: { 1: true, 2: true, 3: true, 4: true, 6: true, 7: true }, ...mehr })
/** Mitten in einer langen Seite fehlt ein Stück: p lang, q tief */
export const kerbe = (L: string, h: number, p: number, q: number, mehr: Mehr = {}) => figur(L, [[0, 0, 0], [0, 2, 0], [0, 2, q], [0, 2 + p, q], [0, 2 + p, 0], [1, 0, 0], [1, 0, h], [0, 0, h]], { schrift: { 1: true, 2: true, 6: true, 7: true }, ...mehr })
const eckStueck = (h: number, q: number): Pick<FigurBild, 'stueck' | 'ganz'> => ({ ganz: recht(h), stueck: [[1, -q, 0], [1, 0, 0], [1, 0, q], [1, -q, q]] })
const kerbStueck = (h: number, p: number, q: number): Pick<FigurBild, 'stueck' | 'ganz'> => ({ ganz: recht(h), stueck: [[0, 2, 0], [0, 2 + p, 0], [0, 2 + p, q], [0, 2, q]] })

/* ---------- Aufgaben ---------- */
interface Grund extends StandSchritt { rede?: string; bild: FigurBilder; geloest?: FigurBilder }
export type FigurAufgabe = Grund & (
  /** Den Rand abfahren: alle Seiten antippen oder überstreichen */
  | { art: 'gehen' }
  /** fallen: typische falsche Terme mit ihrem Tipp */
  | { art: 'term'; richtig: string; fallen: [string, string][] }
  | { art: 'zahl'; vor: string; nach: string; richtig: number; fallen: Record<number, string> }
  /** Ein Stück wegnehmen, anschauen und dann wählen */
  | { art: 'klappen'; antworten: string[]; richtig: number; tipps: string[] }
  /** Die Figur in die Länge ziehen, bis der Zaun stimmt */
  | { art: 'ziehen'; richtig: number; zaun: number }
  /** Schneiden: gut sind diese Linien zusammen */
  | { art: 'schnitt'; anzahl: number; gut: number[][] }
  /** Zu jeder Figur die richtige Karte ziehen */
  | { art: 'paare'; karten: string[]; richtig: number[] }
  /** Eine Figur mit der Fläche h ⋅ L + c bauen (c < 0: ein Stück fehlt). andere: nicht noch einmal dieselbe */
  | { art: 'bauen'; L: string; h: number; c: number; wahl: boolean; andere?: boolean }
  /** So viele Scheiben in die Kiste legen, jede hat «je» Würfel */
  | { art: 'fuellen'; anzahl: number; je: number }
  | { art: 'wahl'; antworten: string[]; richtig: number; tipps: string[] }
  /** Breite und Höhe einer Kiste mit dem Rauminhalt c ⋅ L wählen. fest: Dieser Quader steht schon da. andere: nicht noch einmal dieselbe */
  | { art: 'kiste'; L: string; c: number; fest?: QuaderMass; andere?: boolean }
  /** Das schräge Stück frei an den richtigen Ort ziehen */
  | { art: 'schieben' }
  /** Eine Linie der Figur antippen */
  | { art: 'hoehe'; richtig: number; tipps: string[] }
  /** Zwei von vier Figuren antippen */
  | { art: 'zwei'; richtig: number[] }
  | { art: 'satz'; muster: string }
)
export interface FigurStation { rede: string; bildText: string; aufgaben: FigurAufgabe[]; lob: string; /** Zahlen für die Theorie */ theorie?: { h: number; s: number; leicht: boolean }; raum?: QuaderMass; schraeg?: { h: number } }
export const ZIEH_MAX = 12
/** So lang ist der Zaun, wenn die offene Seite n Meter lang ist */
export const zaunBei = (b: FigurBild, n: number) => { const u = umfangVon(b.ecken); return u.a * n + u.z }

/** Rückmeldung zu einem Term. null: richtig. kurz: Der Wert stimmt schon (kein Fehler) */
export function figurTipp(eingabe: string, richtig: string, l: [string, string][], tipp: string): { text: string; kurz?: boolean } | null {
  const L = richtig.match(/[a-z]/)?.[0], lies = (t: string) => leseZweiBuchstaben(L ? t.toLowerCase().replaceAll(L, 'a') : t), t = eingabe.replace(/\s/g, ''), e = lies(t), r = lies(richtig)!
  const fremd = t.toLowerCase().match(/[a-z]/g)?.find((x) => x !== L)
  if (fremd) return { text: L ? `Die offene Länge heisst hier ${L}, nicht ${fremd}.` : 'Diese Seite hat eine feste Länge. Es braucht keinen Buchstaben.' }
  if (!e) return { text: L ? `Schreibe einen Term mit ${L}.` : 'Schreibe eine Zahl.' }
  const gleich = (x: { a: number; c: number }, y: { a: number; c: number }) => x.a === y.a && x.c === y.c
  if (gleich(e, r)) {
    const teile = t.match(/[^+\-−]+/g) ?? []
    return !/[()]/.test(t) && teile.filter((x) => /[a-z]/i.test(x)).length <= 1 && teile.length <= 2 ? null : { text: 'Das stimmt. Schreibe es noch kürzer.', kurz: true }
  }
  return { text: l.find(([x]) => { const w = lies(x); return w && gleich(w, e) })?.[1] ?? (tipp === RUND && e.a !== r.a ? `Zähle die langen Seiten noch einmal. Wie oft kommt ${L} vor?` : tipp) }
}
const RUND = 'Geh der Figur einmal ganz rundherum nach. Jede Seite am Rand zählt genau einmal.'
const FLAECHE = 'Du hast die Fläche berechnet. Gesucht ist der Weg rundherum.'
const INNEN = 'Diese Seite liegt im Innern. Gehört sie zum Rand?'
export const MERKSATZ_UMFANG = 'Der Umfang ist der Weg einmal rundherum. Seiten im Innern zählen nicht.'
/** Typische falsche Umfänge zu einer Figur mit der Breite h */
function umfangFallen(e: Ecke[], L: string, h: number, mehr: { innen?: number; flaeche?: Mass; fehlt?: number } = {}): [string, string][] {
  const u = umfangVon(e), t = (a: number, z: number) => teil(a, z, L)
  const l: [string, string][] = [
    ...(mehr.innen ? [[t(2, u.z + mehr.innen), INNEN], [t(2, u.z + 2 * mehr.innen), INNEN]] as [string, string][] : []),
    ...(mehr.fehlt ? [[t(2, u.z - mehr.fehlt), 'Auch die neuen Seiten gehören zum Rand. Hast du sie gezählt?']] as [string, string][] : []),
    [t(1, u.z / 2), 'Das ist erst der halbe Weg. Geh einmal ganz rundherum.'],
    ...(mehr.flaeche ? [[t(mehr.flaeche.a, mehr.flaeche.z), FLAECHE]] as [string, string][] : []),
    [t(2, u.z - h), 'Eine Seite fehlt noch. Geh einmal ganz rundherum.'],
  ]
  const r = t(u.a, u.z)
  return l.filter(([x], i) => x !== r && !/^−|\./.test(x) && l.findIndex((y) => y[0] === x) === i)
}
const ALLE = (b: FigurBild) => Object.fromEntries(b.ecken.map((_, i) => [i, true as const]))
const ganzAngeschrieben = (b: FigurBild, term?: string): FigurBild => ({ ...b, schrift: ALLE(b), hell: b.ecken.map((_, i) => i), term })
type TermMehr = { rede?: string; text?: string; innen?: number; flaeche?: Mass; fehlt?: number; hinweise?: string[]; bild?: FigurBilder }
const umfang = (b: FigurBild, mehr: TermMehr = {}): FigurAufgabe => {
  const r = umfangTerm(b.ecken, b.L), h = Math.max(...b.ecken.map((e) => e[2])), { innen, flaeche, fehlt, bild, ...x } = mehr, m = seiten(b.ecken)
  return { art: 'term', bild: bild ?? b, geloest: ganzAngeschrieben(b, `Umfang: ${r}`), text: 'Schreibe den Umfang als Term, so kurz wie möglich.', richtig: r, fallen: umfangFallen(b.ecken, b.L, h, { innen, flaeche, fehlt }), tipp: RUND, hinweise: ['Welche Seiten gehören zum Rand?', `Wie oft kommt ${b.L} am Rand vor? Zähle danach alle Zahlen zusammen.`], danach: `${m.map((s) => teil(s.a, s.z, b.L)).join('+')} = ${r}`, ...x }
}
const gehen = (b: FigurBild, mehr: { rede?: string } = {}): FigurAufgabe => ({ art: 'gehen', bild: b, geloest: ganzAngeschrieben(b, gangTerm(b, b.ecken.map((_, i) => i))), text: 'Fahre dem Rand nach oder tippe jede Seite an, die zum Umfang gehört.', tipp: 'Es fehlt noch eine Seite. Geh einmal ganz rundherum.', hinweise: ['Beginne in einer Ecke und geh rundherum, bis du wieder dort bist.', ...(b.innen ? ['Eine Linie im Bild liegt im Innern. Die gehört nicht zum Rand.'] : ['Wie viele Seiten hat die Figur? Zähle, wie viele du schon gewählt hast.'])], danach: `Alle Seiten: ${gangTerm(b, b.ecken.map((_, i) => i))}`, ...mehr })

const buchstabe = (r: Zufall) => r.wahl(['a', 'x', 'n'])
/* ═══════ Station 1: Einmal rundherum (gleicher Garten wie die Theorie) ═══════ */
export const GARTEN = 'n'
function rundherum(r: Zufall, niveau: Niveau): FigurStation {
  const h = r.int(niveau === 'leicht' ? 2 : 3, 5), a = rechteck(GARTEN, h), L = buchstabe(r)
  const beet = 'Jetzt liegt ein Beet direkt neben dem Garten. Der Zaun kommt um beides zusammen.'
  const aufgaben: FigurAufgabe[] = [gehen(a), umfang(a, { flaeche: { a: h, z: 0 } })]
  if (niveau === 'leicht') {
    const b = anbau(GARTEN, h, h, h), h2 = r.wahl([2, 3, 4, 5, 6, 7].filter((x) => x !== h)), p2 = r.wahl([2, 3, 4, 5].filter((x) => x !== h2 && x !== h))
    aufgaben.push(gehen(b, { rede: beet }), umfang(b, { innen: h, flaeche: { a: h, z: h * h } }), umfang(anbau(L, h2, p2, h2), { rede: `Das ist ein anderer Garten mit einem Beet. Seine offene Länge heisst ${L}.`, innen: h2, flaeche: { a: h2, z: h2 * p2 } }))
  } else {
    const q = r.int(2, h - 1), p = r.wahl([2, 3, 4, 5].filter((x) => x !== q)), b = anbau(GARTEN, h, p, q, { schrift: { 0: true, 1: true, 2: true, 3: true, 5: true } })
    const [h2, p2, q2] = r.wahl(kombis([[4, 7], [2, 4], [2, 4]], (x, y, z) => x > z + 1 && x !== h && verschieden(x, y, z)))
    const c = eckeWeg(L, h2, p2, q2, { schrift: { 0: true, 1: true, 2: true, 3: true, 4: true, 5: true } })
    aufgaben.push(gehen(b, { rede: beet }), umfang(b, { innen: q, flaeche: { a: h, z: p * q } }), umfang(c, { rede: `Das ist ein anderer Garten. In einer Ecke fehlt ein Stück. Die offene Länge heisst ${L}.`, flaeche: { a: h2, z: -p2 * q2 } }))
    if (niveau === 'schwer') aufgaben.push({ art: 'satz', rede: 'Hier siehst du noch einmal den Garten mit dem Beet.', bild: { ...b, hell: [b.ecken.length] }, text: 'Warum gehört die Linie zwischen Garten und Beet nicht zum Umfang? Erkläre es in einem Satz.', tipp: '', hinweise: [], danach: '', muster: 'Diese Linie liegt im Innern, und der Umfang ist nur der Weg aussen herum.' })
  }
  return { rede: `Das ist der Garten aus der Theorie. Er ist n Meter lang und ${h} Meter breit.`, bildText: 'Ein Garten mit angeschriebenen Seiten', aufgaben, lob: `Merke dir: ${MERKSATZ_UMFANG}` }
}

/* ═══════ Station 2: Fehlende Seite ═══════ */
const ohneTerm = (b: FigurBild, i: number): FigurBild => ({ ...b, schrift: { ...b.schrift, [i]: true }, hell: [i] })
const frageSeite = (b: FigurBild, i: number): FigurBild => ({ ...b, schrift: { ...b.schrift, [i]: '?' }, hell: [i] })
function seiteTerm(b: FigurBild, i: number, fallenL: [string, string][], hinweis: string, danach: string, rede?: string): FigurAufgabe {
  const m = seiten(b.ecken)[i], r = teil(m.a, m.z, b.L)
  return { art: 'term', rede, bild: frageSeite(b, i), geloest: ohneTerm(b, i), text: 'Eine Seite ist mit ? angeschrieben. Wie lang ist sie?', richtig: r, fallen: fallenL, tipp: 'Vergleiche mit der Seite gegenüber.', hinweise: ['Welche Seiten liegen gegenüber?', hinweis], danach }
}
function seiteZahl(b: FigurBild, i: number, fallenL: [number, string][], hinweis: string, danach: string): FigurAufgabe {
  const m = seiten(b.ecken)[i]
  return { art: 'zahl', vor: 'Die Seite ist ', nach: ' Meter lang.', bild: frageSeite(b, i), geloest: ohneTerm(b, i), text: 'Jetzt steht das ? an einer anderen Seite. Wie lang ist sie?', richtig: m.z, fallen: fallen(m.z, fallenL), tipp: 'Vergleiche mit der Seite gegenüber.', hinweise: ['Welche Seiten liegen gegenüber?', hinweis], danach }
}
function fehlend(r: Zufall, niveau: Niveau): FigurStation {
  const L = buchstabe(r), M = r.wahl(['a', 'x', 'n'].filter((x) => x !== L)), aufgaben: FigurAufgabe[] = []
  const lang = (b: FigurBild, p: number, rede?: string) => seiteTerm(b, 4, [[b.L, `Das ist erst die Länge vom ersten Teil. Es kommen noch ${p} Meter dazu.`], [teil(1, -p, b.L), 'Die gesuchte Seite geht über beide Teile. Wird sie länger oder kürzer?'], [String(p), 'Das ist erst die Länge vom zweiten Teil.']], 'Die gesuchte Seite ist so lang wie beide Teile zusammen.', `${b.L} und ${p} zusammen: ${b.L}+${p}`, rede)
  const kurz = (b: FigurBild, h: number, p: number, q: number, rede?: string) => seiteTerm(b, 0, [[b.L, `So lang ist die Seite gegenüber. In der Ecke fehlen aber ${p} Meter.`], [teil(1, p, b.L), 'Es fehlt ein Stück. Wird die Seite länger oder kürzer?'], [teil(1, -q, b.L), 'Schau, wie lang das fehlende Stück ist, nicht wie breit.'], [teil(1, -h, b.L), 'Schau nur auf das fehlende Stück in der Ecke.']], 'Nimm die ganze Länge und ziehe das fehlende Stück ab.', `${b.L} ohne ${p}: ${b.L}−${p}`, rede)
  const stufe = (b: FigurBild, i: number, h: number, q: number, ab: string) => seiteZahl({ ...b, schrift: { ...ALLE(b), 1: true } }, i, [[h + q, 'Die gesuchte Seite ist nur ein Teil der ganzen Breite. Ist sie länger oder kürzer?'], [h, 'So breit ist die ganze Figur.'], [q, ab]], `Die ganze Breite ist ${h} Meter. Ein Teil davon ist schon angeschrieben.`, `${h} − ${q} = ${h - q}`)
  const [h, p, q] = r.wahl(kombis([[4, 7], [2, 5], [2, 5]], (x, y, z) => x > z && verschieden(x, y, z) && x !== 2 * z))
  if (niveau === 'leicht') {
    const b = anbau(L, h, p, q), voll = { ...b, schrift: ALLE(b) }
    const [h2, p2, q2] = r.wahl(kombis([[4, 7], [2, 5], [2, 5]], (x, y, z) => x > z && verschieden(x, y, z) && x !== h && y !== p)), c = anbau(M, h2, p2, q2, { schrift: { 0: true, 1: true, 2: true, 3: true, 5: true } })
    aufgaben.push(lang(b, p), stufe(b, 1, h, q, 'So breit ist der zweite Teil.'), umfang(voll, { innen: q, flaeche: { a: h, z: p * q } }), lang(c, p2, 'Das ist eine neue Figur.'), umfang({ ...c, schrift: ALLE(c) }, { innen: q2, flaeche: { a: h2, z: p2 * q2 } }))
  } else if (niveau === 'mittel') {
    const b = eckeWeg(L, h, p, q), [h2, p2, q2] = r.wahl(kombis([[4, 7], [2, 5], [2, 5]], (x, y, z) => x > z && verschieden(x, y, z) && x !== h && y !== p)), c = anbau(M, h2, p2, q2, { schrift: { 0: true, 2: true, 3: true, 5: true } })
    aufgaben.push(kurz(b, h, p, q), stufe(b, 3, h, q, 'So breit ist das fehlende Stück.'), umfang({ ...b, schrift: ALLE(b) }, { flaeche: { a: h, z: -p * q } }), lang(c, p2, 'Bei dieser Figur kommt ein Teil dazu.'), umfang(c, { innen: q2, flaeche: { a: h2, z: p2 * q2 }, text: 'Eine kurze Seite ist nicht angeschrieben. Schreibe den Umfang als Term.' }))
  } else {
    const [g, s, t] = r.wahl(kombis([[5, 7], [2, 3], [2, 4]], (x, y, z) => x > y + z - 1 && y !== z && x !== 2 * z && x !== 2 * y)), b = zweiEcken(L, g, s, t)
    const neu = { ...b, schrift: { 1: true, 2: true, 4: true, 5: true, 6: true, 7: true } as FigurBild['schrift'] }
    const c = anbau(M, h, p, q)
    aufgaben.push(
      seiteTerm(neu, 0, [[teil(1, -s, L), 'Es fehlt in zwei Ecken ein Stück, nicht nur in einer.'], [teil(1, -t, L), 'Es fehlt in zwei Ecken ein Stück, nicht nur in einer.'], [teil(1, s + t, L), 'Es fehlen Stücke. Wird die Seite länger oder kürzer?'], [L, 'So lang ist die Seite gegenüber. In den Ecken fehlt aber etwas.']], 'Nimm die ganze Länge und ziehe beide fehlenden Stücke ab.', `${L} ohne ${s} und ohne ${t}: ${teil(1, -s - t, L)}`),
      { ...umfang({ ...neu, schrift: ALLE(b) }), text: 'Schreibe jetzt den Umfang als Term, so kurz wie möglich.' },
      umfang(c, { rede: 'Diese Figur ist nur beschrieben. Zeichne sie auf ein Blatt, wenn es dir hilft.', bild: { art: 'angaben', zeilen: [`Rechteck 1: ${M} lang und ${h} breit`, `Rechteck 2: ${p} lang und ${q} breit`, 'Rechteck 2 liegt mit seiner ganzen Breite direkt an der kurzen Seite von Rechteck 1.'] }, innen: q, flaeche: { a: h, z: p * q } }),
      { art: 'satz', rede: 'Hier siehst du die Figur dazu.', bild: frageSeite(c, 4), text: 'Wie findest du die Länge der Seite mit dem ? heraus? Erkläre es in einem Satz.', tipp: '', hinweise: [], danach: '', muster: `Die Seite geht über beide Rechtecke, darum zähle ich ${M} und ${p} zusammen.` },
    )
  }
  return { rede: niveau === 'leicht' ? 'Diese Figur besteht aus zwei Rechtecken. Nicht jede Seite ist angeschrieben.' : niveau === 'mittel' ? 'Das war ein Rechteck. In einer Ecke fehlt ein Stück, und nicht jede Seite ist angeschrieben.' : 'Das war ein Rechteck. In zwei Ecken fehlt je ein Quadrat, und nicht jede Seite ist angeschrieben.', bildText: 'Eine Figur mit rechten Winkeln und angeschriebenen Seiten', aufgaben, lob: 'Merke dir: Fehlt eine Länge, vergleichst du mit der Seite gegenüber.' }
}

/* ═══════ Station 3: Ecke weg ═══════ */
const GLEICH = 'Er bleibt gleich.', kuerzer = (z: number) => `Er wird um ${z} Meter kürzer.`, laenger = (z: number) => `Er wird um ${z} Meter länger.`
function klappen(r: Zufall, b: FigurBild, l: [string, string][], danach: string, text: string, hinweise: string[]): FigurAufgabe {
  const g = r.mischen(l), richtig = g.findIndex((x) => !x[1])
  return { art: 'klappen', bild: b, text, antworten: g.map((x) => x[0]), richtig, tipps: g.map((x) => x[1]), tipp: 'Nimm das Stück weg und lege es wieder zurück. Vergleiche den Rand.', hinweise, danach }
}
function ecke(r: Zufall, niveau: Niveau): FigurStation {
  const L = buchstabe(r), M = r.wahl(['a', 'x', 'n'].filter((x) => x !== L))
  const [h, q] = r.wahl(kombis([[4, 7], [2, 4]], (x, y) => x > y && x !== 2 * y)), alle = { schrift: { 1: true, 2: true, 4: true, 5: true } as FigurBild['schrift'] }
  const b = eckeWeg(L, h, q, q, { ...alle, ...eckStueck(h, q) })
  const aufgaben: FigurAufgabe[] = [
    klappen(r, b, [[GLEICH, ''], [kuerzer(2 * q), 'Zwei Stücke vom Rand fallen weg. Kommt dafür etwas Neues dazu?'], [laenger(2 * q), 'Zwei neue Seiten kommen dazu. Fällt dafür etwas weg?'], [kuerzer(q), 'Vergleiche genau: Was fällt am Rand weg, und was kommt neu dazu?']], `Zwei Seiten fallen weg, zwei gleich lange kommen dazu. Der Umfang bleibt gleich.`, 'Tippe auf das Quadrat in der Ecke, dann kommt es weg. Was passiert mit dem Umfang?', ['Welche Seiten vom Quadrat lagen am Rand?', 'Welche Seiten vom Quadrat kommen neu an den Rand? Vergleiche ihre Längen.']),
    umfang(eckeWeg(L, h, q, q, { schrift: { ...alle.schrift } }), { flaeche: { a: h, z: -q * q }, fehlt: 2 * q }),
  ]
  const [h2, p2] = r.wahl(kombis([[4, 7], [2, 4]], (x, y) => x > y && x !== h && y !== q))
  if (niveau === 'leicht') aufgaben.push(umfang(eckeWeg(M, h2, p2, p2, { schrift: { ...alle.schrift } }), { rede: 'Das ist eine neue Figur. Auch hier fehlt in einer Ecke ein Quadrat.', flaeche: { a: h2, z: -p2 * p2 }, fehlt: 2 * p2 }))
  else {
    const [g, s, t] = r.wahl(kombis([[5, 7], [2, 3], [2, 4]], (x, y, z) => x > y + z - 1 && y !== z && x !== h))
    aufgaben.push(umfang(zweiEcken(M, g, s, t), { rede: 'Bei dieser Figur fehlt in zwei Ecken ein Quadrat.', flaeche: { a: g, z: -s * s - t * t }, fehlt: 2 * s + 2 * t, hinweise: ['Was passiert mit dem Umfang, wenn eine Ecke fehlt?', 'Vergleiche mit dem ganzen Rechteck.'] }))
    if (niveau === 'mittel') aufgaben.push(umfang(eckeWeg(M, h2, p2, p2), { rede: 'Diese Figur ist nur beschrieben.', bild: { art: 'angaben', zeilen: [`Rechteck: ${M} lang und ${h2} breit`, `In einer Ecke fehlt ein Quadrat mit der Seite ${p2}.`] }, flaeche: { a: h2, z: -p2 * p2 }, fehlt: 2 * p2, hinweise: ['Was passiert mit dem Umfang, wenn eine Ecke fehlt?', 'Rechne mit dem ganzen Rechteck.'] }))
    else {
      const [k, p, d] = r.wahl(kombis([[4, 7], [2, 4], [2, 5]], (x, y, z) => x > z && y !== z && x !== g)), c = kerbe(L, k, p, d, kerbStueck(k, p, d))
      aufgaben.push(
        { ...klappen(r, c, [[laenger(2 * d), ''], [GLEICH, 'Das Stück hat drei neue Seiten. Fällt gleich viel weg?'], [laenger(2 * d + p), 'Am Rand fällt auch ein Stück weg. Wie lang ist es?'], [kuerzer(p), 'Es fällt ein Stück weg. Welche Seiten kommen dafür neu dazu?']], `${p} Meter fallen weg, ${d} + ${p} + ${d} Meter kommen dazu. Der Umfang wird um ${2 * d} Meter länger.`, 'Tippe auf das Stück am Rand, dann kommt es weg. Was passiert mit dem Umfang?', ['Wie viele Seiten vom Stück lagen vorher am Rand?', 'Welche Seiten kommen neu an den Rand? Vergleiche ihre Längen.']), rede: 'Jetzt liegt das Stück nicht in einer Ecke, sondern mitten in einer langen Seite.' },
        umfang(kerbe(L, k, p, d), { flaeche: { a: k, z: -p * d }, fehlt: 2 * d }),
        { art: 'satz', bild: kerbe(L, k, p, d), text: 'Warum wird der Umfang hier länger, wenn ein Stück fehlt, und bei einer Ecke nicht? Erkläre es.', tipp: '', hinweise: [], danach: '', muster: 'In der Ecke ersetzen zwei neue Seiten zwei gleich lange alte. Hier kommen noch die zwei Seiten in die Tiefe dazu.' },
      )
    }
  }
  return { rede: `Dieses Rechteck ist ${L} Meter lang und ${h} Meter breit. In einer Ecke liegt ein Quadrat mit der Seite ${q}.`, bildText: 'Ein Rechteck, von dem man ein Stück wegnehmen kann', aufgaben, lob: 'Merke dir: Fehlt eine Ecke, bleibt der Umfang gleich.' }
}

/* ═══════ Station 4: Wie lang ist der Garten? ═══════ */
function laenge(r: Zufall, niveau: Niveau): FigurStation {
  const [h, n1, n2] = r.wahl(kombis([[2, 6], [4, 11], [5, 12]], (x, y, z) => verschieden(x, y, z) && y !== 6)), a = rechteck('n', h, { feld: ZIEH_MAX }), t = umfangTerm(a.ecken, 'n'), z = (b: FigurBild, n: number) => zaunBei(b, n)
  const bei = (b: FigurBild, n: number): FigurBild => ({ ...b, n: Math.min(n, ZIEH_MAX), wert: `${b.L} = ${n}`, term: `Zaun: ${z(b, n)} Meter` })
  const zurueck = (b: FigurBild, n: number, mehr: { rede?: string; bild?: FigurBilder }): FigurAufgabe => {
    const u = umfangVon(b.ecken), U = z(b, n), T = umfangTerm(b.ecken, b.L)
    return { art: 'zahl', vor: `${b.L} = `, nach: ' Meter', bild: { ...b, term: `Umfang: ${T}`, wert: `Zaun: ${U} Meter` }, geloest: { ...b, term: `Umfang: ${T}`, wert: `${b.L} = ${n}` }, text: `Der Zaun rundherum ist ${U} Meter lang. Wie lang ist ${b.L}?`, richtig: n, fallen: fallen(n, [[U - u.z, `So lang sind beide langen Seiten zusammen. Gesucht ist nur ${b.L}.`], [U / 2, 'Das ist der halbe Zaun. Darin steckt nicht nur eine lange Seite.'], [U - u.z / 2, `Zieh zuerst alle Seiten ohne ${b.L} ab.`]]), tipp: `Setze deine Zahl für ${b.L} ein. Kommt der ganze Zaun heraus?`, hinweise: [`Wie viele Meter Zaun brauchen die Seiten ohne ${b.L}?`, `Zieh diese Meter vom ganzen Zaun ab. Der Rest gehört zu zwei Seiten.`], danach: `(${U} − ${u.z}) ÷ 2 = ${n}`, ...mehr }
  }
  const aufgaben: FigurAufgabe[] = [
    { art: 'ziehen', richtig: n1, zaun: z(a, n1), bild: a, geloest: bei(a, n1), text: `Es sind ${z(a, n1)} Meter Zaun da. Zieh den Garten so lang, dass der Zaun genau reicht.`, tipp: '', hinweise: [`Die zwei kurzen Seiten sind immer ${h} Meter lang. Nur die langen Seiten ändern sich.`, 'Wird n um 1 grösser, braucht es 2 Meter mehr Zaun.'], danach: `Bei n = ${n1} braucht es ${z(a, n1)} Meter Zaun.` },
    { art: 'zahl', vor: 'Der Zaun ist ', nach: ' Meter lang.', bild: { ...a, term: `Umfang: ${t}`, wert: `n = ${n2}` }, geloest: bei(a, n2), text: `Jetzt ist n = ${n2}. Wie lang ist der Zaun?`, richtig: z(a, n2), fallen: fallen(z(a, n2), [[n2 + h, 'Das ist erst der halbe Zaun.'], [n2 * h, FLAECHE], [2 * n2 + h, `Die kurze Seite kommt zweimal vor.`], [n2 + 2 * h, 'Die lange Seite kommt zweimal vor.']]), tipp: `Setze ${n2} für n ein. Was bedeutet 2n?`, hinweise: ['Setze die Zahl für n in den Term ein.', 'Rechne zuerst ⋅, dann +.'], danach: `2 ⋅ ${n2} + ${2 * h} = ${z(a, n2)}` },
  ]
  const L = r.wahl(['a', 'x']), M = L === 'a' ? 'x' : 'a'
  const [g, p, n3] = r.wahl(kombis([[3, 7], [2, 5], [4, 12]], (x, y, w) => verschieden(x, y, w) && x !== h && w !== n1 && w !== n2)), v = r.wahl(ohneZahl([3, 4, 5, 6, 7, 8, 9], [g, h])), n4 = r.wahl(ohneZahl([10, 11, 12, 13, 14, 15], [n3]))
  if (niveau === 'leicht') aufgaben.push(zurueck(rechteck(L, g), n3, { rede: `Das ist ein anderer Garten. Seine Länge heisst ${L}.` }))
  else if (niveau === 'mittel') {
    const b = anbau(L, g, p, g)
    aufgaben.push(umfang(b, { rede: `Das ist ein anderer Garten mit einem Beet daneben. Seine Länge heisst ${L}.`, innen: g, flaeche: { a: g, z: g * p } }), zurueck(b, n3, {}), zurueck(rechteck(M, v), n4, { rede: 'Dieser Garten ist nur beschrieben.', bild: { art: 'angaben', zeilen: [`Garten: ${M} lang und ${v} breit`, `Zaun rundherum: ${2 * n4 + 2 * v} Meter`] } }))
  } else {
    const q = r.wahl([2, 3].filter((x) => x < g)), b = eckeWeg(L, g, p, q)
    const c = anbau(M, v, p, v)
    aufgaben.push(umfang(b, { rede: `Bei diesem Garten fehlt in einer Ecke ein Stück. Seine Länge heisst ${L}.`, flaeche: { a: g, z: -p * q } }), zurueck(b, n3 + 5, {}), zurueck(c, n4, { rede: 'Dieser Garten ist nur beschrieben.', bild: { art: 'angaben', zeilen: [`Garten: ${M} lang und ${v} breit`, `Beet direkt daneben: ${p} lang und ${v} breit`, `Zaun um beides zusammen: ${z(c, n4)} Meter`] } }))
  }
  return { rede: `Dieser Garten ist ${h} Meter breit. Wie lang er ist, bestimmst du.`, bildText: 'Ein Garten, dessen Länge man verändern kann', aufgaben, lob: 'Merke dir: Zieh zuerst die festen Seiten ab, dann teile durch 2.' }
}
const ohneZahl = (l: number[], weg: number[]) => l.filter((x) => !weg.includes(x))

/* ═══════ Schritte der Lektion ═══════ */
interface Plan { id: string; titel: string; bau: (r: Zufall, n: Niveau) => FigurStation }
const STATIONEN_1: Plan[] = [
  { id: 'um1', titel: 'Einmal rundherum', bau: rundherum },
  { id: 'um2', titel: 'Fehlende Seite', bau: fehlend },
  { id: 'um3', titel: 'Ecke weg', bau: ecke },
  { id: 'um4', titel: 'Wie lang ist der Garten?', bau: laenge },
]
export const ZIEL_UMFANG = 'tv-5-4-umfang'
const saetze = (t: string) => t.split('. ').map((x, i, l) => (i < l.length - 1 ? `${x}.` : x))
export function flaechenNiveau(niveau: Niveau, kind: string, seeds: Seeds = {}): Schritt[] {
  const stationen = (plan: Plan[], lernziel: string): Station[] => plan.map((s) => ({ id: s.id, titel: s.titel, lernziel, figur: s.bau(zufall(hash(`${kind}|s2l4-${s.id}-${niveau}|${seeds[s.id] ?? 1}`)), niveau) }))
  return [
    { id: 'schritt-1', lernziel: ZIEL_UMFANG, titel: 'Umfang', stationen: stationen(STATIONEN_1, ZIEL_UMFANG), zusammenfassung: [MERKSATZ_UMFANG, 'Fehlt bei einem Rechteck eine Ecke, bleibt der Umfang gleich.'] },
    { id: 'schritt-2', lernziel: ZIEL_FLAECHE, titel: 'Zusammengesetzte Flächen', stationen: stationen(STATIONEN_FLAECHE, ZIEL_FLAECHE), zusammenfassung: niveau === 'leicht' ? [MERKSATZ_FLAECHE_LEICHT, 'Zahlen mit und ohne Buchstaben bleiben getrennt.'] : saetze(MERKSATZ_FLAECHE) },
    { id: 'schritt-3', lernziel: ZIEL_RAUM, titel: 'Rauminhalt', stationen: stationen(STATIONEN_RAUM, ZIEL_RAUM), zusammenfassung: saetze(MERKSATZ_RAUM) },
    ...(niveau === 'leicht' ? [] : [{ id: 'schritt-4', lernziel: ZIEL_SCHRAEG, titel: 'Dreieck, Parallelogramm, Trapez', stationen: stationen(STATIONEN_SCHRAEG, ZIEL_SCHRAEG), zusammenfassung: saetze(MERKSATZ_SCHRAEG) }]),
  ]
}

/* ═══════ Lernkontrolle: leicht eine Aufgabe pro Schritt, mittel und schwer zwei ═══════ */
export function kontrolleFlaechen(niveau: Niveau, kind: string, samen = 1, platz?: number, klasse?: string): KontrollAufgabe[] {
  const wurzel = platz !== undefined && klasse ? `klasse-${klasse}` : kind
  return [...kontrolleUmfang(niveau, wurzel, samen, platz ?? 0), ...kontrolleFlaeche(niveau, wurzel, samen, platz ?? 0), ...kontrolleRaum(niveau, wurzel, samen, platz ?? 0), ...kontrolleSchraeg(niveau, wurzel, samen, platz ?? 0)]
}
function kontrolleUmfang(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  const r = zufall(hash(`${wurzel}|mischenS2L4|${samen}`)), nr = hash(`${wurzel}#kontrolleS2L4#${samen}`) + platz, nimm = (l: number[][]) => r.mischen(l)[nr % l.length]
  const L = ['n', 'a', 'x'][nr % 3], M = ['a', 'x', 'n'][nr % 3]
  const term = (frage: string, b: FigurBild, h: number, mehr: { innen?: number; flaeche?: Mass; fehlt?: number }, dritter: string): AufgabeTeil => ({
    frage: `${frage} Wie heisst der Term für den Umfang?`, art: 'term', richtig: umfangTerm(b.ecken, b.L), etikett: 'Term:',
    hinweise: ['Wie viele Seiten hat die Figur am Rand?', 'Der Umfang ist der Weg einmal rundherum. Zähle alle Seiten am Rand zusammen.', dritter],
    fehler: umfangFallen(b.ecken, b.L, h, mehr).map(([antwort, text]) => ({ antwort, text })),
  })
  /* Mittel braucht n nicht: Dort sind die ersten zwei Zahlen allein schon für jeden Platz anders */
  const [h, p, n = 0] = nimm(niveau === 'mittel' ? kombis([[3, 9], [2, 7]], (x, y) => x !== y) : kombis([[3, 9], [2, 6], [5, 12]], (x, y, z) => verschieden(x, y, z)))
  const eins = term(`Ein Rechteck ist ${L} lang und ${h} breit.`, rechteck(L, h), h, { flaeche: { a: h, z: 0 } }, `Beginne mit den zwei kurzen Seiten: ${h} + ${h}.`)
  const rueck = (frage: string, b: FigurBild, w: number, dritter: string): AufgabeTeil => { const u = umfangVon(b.ecken), U = zaunBei(b, w); return { frage: `${frage} Der Umfang ist ${U}. Wie lang ist ${b.L}?`, art: 'zahl', richtig: String(w), etikett: `${b.L} =`, hinweise: [`Wie lang sind alle Seiten ohne ${b.L} zusammen?`, 'Zieh die festen Seiten vom Umfang ab. Der Rest gehört zu zwei langen Seiten.', dritter], fehler: Object.entries(fallen(w, [[U - u.z, `So lang sind beide langen Seiten zusammen. Gesucht ist nur ${b.L}.`], [U / 2, 'Das ist der halbe Umfang. Darin steckt nicht nur eine lange Seite.'], [U - u.z / 2, `Zieh zuerst alle Seiten ohne ${b.L} ab.`]])).map(([antwort, text]) => ({ antwort, text })) } }
  if (niveau === 'leicht') return [{ id: 'k1', station: 'um1', lernziel: ZIEL_UMFANG, titel: 'Umfang', teile: [eins, { frage: `Der Umfang von einem Garten ist 2${M}+${2 * p}. Wie gross ist der Umfang für ${M} = ${n}?`, art: 'zahl', richtig: String(2 * n + 2 * p), etikett: 'Umfang:', hinweise: [`Was bedeutet 2${M}?`, `Setze die Zahl für ${M} ein. Rechne zuerst ⋅, dann +.`, `Beginne mit 2 ⋅ ${n}.`], fehler: Object.entries(fallen(2 * n + 2 * p, [[n + 2 * p, `Bei 2${M} rechnest du 2 ⋅ ${n}.`], [2 + n + 2 * p, `Bei 2${M} rechnest du ⋅, nicht +.`], [2 * n, 'Das ist erst der erste Teil vom Term.']])).map(([antwort, text]) => ({ antwort, text })) }] }]
  const [h2, q2, h3, w3] = nimm(kombis([[5, 9], [2, 4], [3, 8], [6, 14]], (x, y, z, w) => verschieden(x, y, z, w)))
  if (niveau === 'mittel') return [
    { id: 'k1', station: 'um1', lernziel: ZIEL_UMFANG, titel: 'Umfang als Term', teile: [eins, term(`Ein Rechteck ist ${M} lang und ${p} breit. Direkt daneben liegt ein Quadrat mit der Seite ${p}. Die beiden berühren sich an einer ganzen Seite, und du betrachtest sie als eine einzige Figur.`, anbau(M, p, p, p), p, { innen: p, flaeche: { a: p, z: p * p } }, `Die ganze Figur ist ein Rechteck. Ihre lange Seite ist ${M}+${p}.`)] },
    { id: 'k2', station: 'um4', lernziel: ZIEL_UMFANG, titel: 'Ecke weg und zurück rechnen', teile: [term(`Ein Rechteck ist ${L} lang und ${h2} breit. In einer Ecke wird ein Quadrat mit der Seite ${q2} weggeschnitten.`, eckeWeg(L, h2, q2, q2), h2, { flaeche: { a: h2, z: -q2 * q2 }, fehlt: 2 * q2 }, `Zwei Stücke mit der Länge ${q2} fallen weg. Zwei neue kommen dazu.`), rueck(`Ein Rechteck ist ${M} lang und ${h3} breit.`, rechteck(M, h3), w3, `Die zwei kurzen Seiten sind zusammen ${h3} + ${h3}.`)] },
  ]
  const [h4, q4, g, s, t] = nimm(kombis([[4, 8], [2, 5], [6, 9], [2, 3], [2, 5]], (x, y, u, v, w) => verschieden(x, y) && x !== u && verschieden(u, v, w) && u > v + w - 1)), [h5, s5, t5, w5] = nimm(kombis([[3, 6], [2, 3], [2, 5], [8, 15]], (x, y, z, w) => verschieden(x, y, z, w)))
  return [
    { id: 'k1', station: 'um3', lernziel: ZIEL_UMFANG, titel: 'Umfang als Term', teile: [
      term(`Ein Rechteck ist ${L} lang und ${h4} breit. Ein zweites Rechteck ist ${q4} lang und ${h4 - 1} breit. Es liegt mit seiner ganzen Breite an der kurzen Seite vom ersten, und du betrachtest beide als eine einzige Figur.`, anbau(L, h4, q4, h4 - 1), h4, { innen: h4 - 1, flaeche: { a: h4, z: q4 * (h4 - 1) } }, `Die längste Seite der Figur ist ${L}+${q4}.`),
      term(`Ein Rechteck ist ${M} lang und ${g} breit. In zwei Ecken wird je ein Quadrat weggeschnitten, eines mit der Seite ${s} und eines mit der Seite ${t}.`, zweiEcken(M, g, s, t), g, { flaeche: { a: g, z: -s * s - t * t }, fehlt: 2 * s + 2 * t }, `Bei der ersten Ecke fallen ${s} + ${s} weg. Was kommt neu dazu?`),
    ] },
    { id: 'k2', station: 'um4', lernziel: ZIEL_UMFANG, titel: 'Kerbe und zurück rechnen', teile: [
      term(`Ein Rechteck ist ${M} lang und ${h5 + 3} breit. Mitten in einer langen Seite wird ein kleines Rechteck weggeschnitten. Es ist ${s5} lang und ${h5 - 1} tief.`, kerbe(M, h5 + 3, s5, h5 - 1), h5 + 3, { flaeche: { a: h5 + 3, z: -s5 * (h5 - 1) }, fehlt: 2 * (h5 - 1) }, `Am Rand fallen ${s5} weg. Neu dazu kommen ${h5 - 1} + ${s5} + ${h5 - 1}.`),
      rueck(`Ein Rechteck ist ${L} lang und ${h5} breit. Direkt an seiner kurzen Seite liegt ein zweites Rechteck, ${t5} lang und ${h5} breit. Du betrachtest beide als eine einzige Figur.`, anbau(L, h5, t5, h5), w5, `Die zwei kurzen Seiten am Rand sind zusammen ${h5} + ${h5}.`),
    ] },
  ]
}

/* Jeder Platz in der Klasse bekommt pro Station eine eigene Aufgabe (wie in den anderen Lektionen) */
const CACHE = new Map<string, Record<string, number[]>>()
export function seedsFuerPlatzFlaechen(niveau: Niveau, klasse: string, platz: number): Seeds {
  const ck = `${niveau}|${klasse}`
  let liste = CACHE.get(ck)
  if (!liste) {
    liste = {}
    const start = hash(`platzS2L4|${klasse}|${niveau}`) % 100000, kind = klassenKind(klasse)
    const gesehen: Record<string, Set<string>> = {}
    const ids = flaechenNiveau(niveau, kind).flatMap((s) => s.stationen.map((st) => st.id))
    for (let i = 0; i < 900 && ids.some((id) => (liste![id]?.length ?? 0) < PLATZ_MAX); i++) {
      const samen = start + i + 1
      for (const s of flaechenNiveau(niveau, kind, Object.fromEntries(ids.map((id) => [id, samen])))) for (const st of s.stationen) {
        const g = (gesehen[st.id] ??= new Set()), l = (liste[st.id] ??= []), schluessel = JSON.stringify(st)
        if (l.length >= PLATZ_MAX || g.has(schluessel)) continue
        g.add(schluessel); l.push(samen)
      }
    }
    CACHE.set(ck, liste)
  }
  return Object.fromEntries(Object.entries(liste).map(([id, l]) => [id, l[platz % l.length]]))
}
