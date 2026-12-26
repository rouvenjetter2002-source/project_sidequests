/* 3. Sek, Lektion 4 «Flächen und Körper». Schritt 1: Flächen mit n² (Garten n lang und n+3 breit, mit einem Teich).
   Schritt 2 «Kreis und Halbkreis» steht in lernenSek3L4Kreis.ts, Schritt 3 «Prisma und Zylinder» in lernenSek3L4Raum.ts, Schritt 4 «Alles doppelt so lang» in lernenSek3L4Doppelt.ts.
   Jede Fläche ist ein Bild aus Teilen: Jeder Teil hat seinen Term, und die Teile werden zusammengezählt oder abgezogen. Alle Zahlen und Buchstaben hängen vom Kind ab. */
import { formelStimmt } from './formelUmstellen'
import { klassenKind, PLATZ_MAX, type KontrollAufgabe, type Schritt, type Seeds, type StandSchritt, type Station } from './lernenL1'
import { fallen, NAMEN, type Niveau, type Zufall } from './lernenSek2Basis'
import { mische } from './lernenSek3L2'
import { alsFehler, formelTeil } from './lernenSek3L3'
import { kontrolleDoppelt, STATIONEN_DOPPELT, ZIEL_DOPPELT, type DoppeltDaten } from './lernenSek3L4Doppelt'
import { kontrolleKreis, STATIONEN_KREIS, ZIEL_KREIS, type KreisDaten } from './lernenSek3L4Kreis'
import { kontrolleRaumL4, STATIONEN_RAUM_L4, ZIEL_RAUM_L4, type TurmDaten } from './lernenSek3L4Raum'
import type { PaarDaten } from './lernenSek3L5'
import type { RandDaten } from './lernenSek3L5Quadrat'
import type { SummenDaten } from './lernenSek3L5Summe'
import type { ZiffernDaten } from './lernenSek3L5Ziffern'
import { hash, zufall } from './plaettchen'

/* ---------- Bilder: Formen und Texte auf einer Fläche ---------- */
/** a, b, c: Farben. loch: ausgeschnitten. linie: Trennlinie. masslinie: gestrichelt. Die Zusätze -hell und -dunkel zeichnen Deckel und Seite eines Körpers */
export type PlanFarbe = 'a' | 'b' | 'c' | 'a-hell' | 'a-dunkel' | 'b-hell' | 'b-dunkel' | 'loch' | 'linie' | 'masslinie' | 'rest'
export interface PlanForm { d: string; f: PlanFarbe }
export interface PlanText { x: number; y: number; t: string; /** Länge einer Seite (goldig), sonst ein Name im Teil */ mass?: boolean }
export interface PlanBild { art: 'plan'; w: number; h: number; formen: PlanForm[]; texte: PlanText[]; titel?: string; /** Rechnung unter dem Bild */ unten?: string }
export interface RaumZeilen { art: 'planzeilen'; zeilen: string[]; klein?: string }
export type RaumBilder = PlanBild | RaumZeilen
export const rechteckForm = (x: number, y: number, w: number, h: number): string => `M${x} ${y}h${w}v${h}h${-w}Z`
export const planZeilen = (...z: string[]): RaumZeilen => ({ art: 'planzeilen', zeilen: z })

/* ---------- Aufgaben ---------- */
export interface FalleL4 { term: string; text: string }
interface Grund extends StandSchritt { rede?: string; bild: RaumBilder; geloest?: RaumBilder }
export type RaumAufgabe = Grund & (
  /** Karten mit Termen auf die Teile im Bild legen. orte: Mitte der Plätze, richtig: Karte zu jedem Platz, tipps: Tipp zu jedem Platz */
  | { art: 'legen'; orte: [number, number][]; karten: string[]; richtig: string[]; tipps: string[] }
  /** Etwas einstellen und zuschauen. bilder[0] gehört zu «von». ziel: gesuchte Einstellung, tabelle: Werte zu diesen Einstellungen eintragen */
  | { art: 'regler'; name: string; von: number; bilder: PlanBild[]; ziel?: number; zuKlein?: string; zuGross?: string; tabelle?: { kopf: string; zeile: string; bei: number[]; werte: number[]; tipp: string } }
  | { art: 'zahl'; vor: string; nach: string; richtig: number; fallen: Record<number, string> }
  | { art: 'wahl'; antworten: { text: string; tipp: string }[]; richtig: number }
  | { art: 'formel'; vor: string; richtig: string; falsch: FalleL4[]; hoch?: boolean; pi?: boolean }
  | { art: 'werte'; karten: { text: string; richtig: number; fallen: Record<number, string> }[] }
  /** Eigener Satz, danach mit einem Muster vergleichen (keine Note) */
  | { art: 'satz'; muster: string }
)
export interface RaumStation {
  rede: string; bildText: string; aufgaben: RaumAufgabe[]; lob: string
  garten?: GartenDaten; kreis?: KreisDaten; turm?: TurmDaten; doppelt?: DoppeltDaten
  /** Lektion «Begründen mit Termen» */
  paar?: PaarDaten; summe?: SummenDaten; ziffern?: ZiffernDaten; rand?: RandDaten
}
interface TermMehr { bild: RaumBilder; geloest?: RaumBilder; text: string; tipp: string; hinweise: string[]; danach: string; rede?: string }
/** Term zum Eintippen. Falsche Terme, die gleichwertig sind, fallen weg */
export const term = (ziel: string, richtig: string, falsch: [string, string][], rest: TermMehr): RaumAufgabe & { art: 'formel' } => ({
  art: 'formel', vor: `${ziel} =`, richtig, falsch: falsch.filter(([t], i) => !formelStimmt(t, richtig) && falsch.findIndex(([x]) => formelStimmt(t, x) && formelStimmt(x, t)) === i).map(([t, text]) => ({ term: t, text })),
  ...(/[²³]/.test(richtig) ? { hoch: true } : {}), ...(richtig.includes('π') ? { pi: true } : {}), ...rest })
export const termTipp = (a: { richtig: string; falsch: FalleL4[]; tipp: string }, eingabe: string): string | null => (formelStimmt(eingabe, a.richtig) ? null : a.falsch.find((f) => formelStimmt(eingabe, f.term))?.text ?? a.tipp)
export const satzL4 = (bild: RaumBilder, text: string, muster: string, rede = 'Zum Schluss erklärst du es selbst.'): RaumAufgabe => ({ art: 'satz', bild, text, muster, tipp: '', hinweise: ['Beginne deinen Satz mit einem Grund oder mit einem Beispiel.', 'Benutze Wörter wie «weil», «zuerst» oder «doppelt so».'], danach: '', rede })
export function reglerTipp(a: RaumAufgabe & { art: 'regler' }, wert: number, werte: string[]): string | null {
  if (a.ziel !== undefined && wert !== a.ziel) return wert < a.ziel ? a.zuKlein! : a.zuGross!
  const t = a.tabelle, k = t ? t.werte.findIndex((x, i) => Number(werte[i]) !== x) : -1
  return k < 0 ? null : `Bei ${t!.bei[k]} stimmt die Zahl noch nicht. ${t!.tipp}`
}
export function legenTipp(a: RaumAufgabe & { art: 'legen' }, l: string[]): string | null {
  const k = a.richtig.findIndex((x, i) => l[i] !== x)
  return k < 0 ? null : `«${l[k]}» passt dort nicht. ${a.tipps[k]}`
}
export { alsFehler, formelTeil }

/* ---------- Garten: Quadrat n ⋅ n, daneben ein Rechteck, dazu ein Quadrat oder ein Loch ---------- */
/** L: Buchstabe, s: So viel ist die eine Seite länger, t: Seite vom Teich */
export interface GartenDaten { L: string; s: number; t: number }
const EIN = 20, N = 150, X0 = 44, Y0 = 34
/** teile: Texte in den Teilen (Quadrat, Rechteck, Loch, kleines Quadrat) */
export interface FigurMehr { loch?: number; dazu?: number; teile?: [string?, string?, string?, string?]; linie?: boolean; titel?: string; unten?: string; einzeln?: boolean }
/** Quadrat n ⋅ n und daneben ein Rechteck s ⋅ n. dazu: noch ein kleines Quadrat daneben. einzeln: nur das Quadrat */
export function figurN(L: string, s: number, { loch, dazu, teile = [], linie = true, titel, unten, einzeln }: FigurMehr = {}): PlanBild {
  const b = einzeln ? 0 : s * EIN, d = (dazu ?? 0) * EIN, l = (loch ?? 0) * EIN, lx = X0 + 34, ly = Y0 + 72, breit = X0 + N + b + d
  const formen: PlanForm[] = [{ d: rechteckForm(X0, Y0, linie ? N : N + b, N), f: 'a' }], texte: PlanText[] = [{ x: X0 + N / 2, y: Y0 - 17, t: L, mass: true }, { x: X0 - 19, y: Y0 + N / 2, t: L, mass: true }]
  if (b) {
    // Am Stück: nur ein kleiner Strich zwischen den beiden Massen
    formen.push(linie ? { d: rechteckForm(X0 + N, Y0, b, N), f: 'b' } : { d: `M${X0 + N} ${Y0 - 26}v18`, f: 'masslinie' })
    texte.push({ x: X0 + N + b / 2, y: Y0 - 17, t: String(s), mass: true })
  }
  if (d) { formen.push({ d: rechteckForm(X0 + N + b, Y0 + N - d, d, d), f: 'c' }); texte.push({ x: X0 + N + b + d / 2, y: Y0 + N - d - 15, t: String(dazu), mass: true }) }
  if (l) { formen.push({ d: rechteckForm(lx, ly, l, l), f: 'loch' }); texte.push({ x: lx + l / 2, y: ly - 14, t: String(loch) }) }
  const [q, r, w, k] = teile
  if (q) texte.push({ x: X0 + N / 2, y: Y0 + 28, t: q })
  if (r) texte.push({ x: X0 + N + b / 2, y: Y0 + N / 2, t: r })
  if (w) texte.push({ x: lx + l / 2, y: ly + l / 2, t: w })
  if (k) texte.push({ x: X0 + N + b + d / 2, y: Y0 + N - d / 2, t: k })
  return { art: 'plan', w: breit + 34, h: Y0 + N + 14, formen, texte, ...(titel ? { titel } : {}), ...(unten ? { unten } : {}) }
}
/** a²+bn+c als Text */
export const flaecheN = (L: string, b: number, c: number) => `${L}²+${b}${L}${c ? `${c > 0 ? '+' : '−'}${Math.abs(c)}` : ''}`
const ZERLEGE = 'Rechne jeden Teil einzeln: Länge ⋅ Breite.'
const HILFE_FIGUR = ['Aus welchen Teilen besteht die Figur?', 'Rechne jeden Teil einzeln, Länge ⋅ Breite. Schreibe dann alles in einen Term.']
const HILFE_LOCH = ['Wie gross wäre die Fläche ohne das Loch?', 'Rechne zuerst die ganze Figur. Ziehe dann das Loch ab.']
const BUCHSTABEN = ['n', 'a', 'x']
const masse = (r: Zufall, niveau: Niveau): GartenDaten => { const s = r.wahl({ leicht: [2, 3, 4], mittel: [2, 3, 4, 5], schwer: [3, 4, 5, 6] }[niveau]); return { L: r.wahl(BUCHSTABEN), s, t: r.wahl([2, 3].filter((x) => x !== s)) } }
/** Typische falsche Terme zu n²+bn+c */
export const falschN = (L: string, b: number, c: number, seite = 0): [string, string][] => [
  [`2${L}+${b}${L}${c ? `${c > 0 ? '+' : '−'}${Math.abs(c)}` : ''}`, `${L} ⋅ ${L} ist nicht 2${L}. Wie schreibst du ${L} ⋅ ${L} mit einer Hochzahl?`],
  [flaecheN(L, b, -c), c < 0 ? 'Fehlt das Stück, oder kommt es dazu?' : 'Kommt das Stück dazu, oder fehlt es?'],
  ...(c ? [[flaecheN(L, b, 0), c < 0 ? 'Das ist die Fläche ohne Loch.' : 'Ein Teil fehlt noch.'] as [string, string]] : []),
  ...(seite ? [[flaecheN(L, b, Math.sign(c) * seite), `${seite} ist nur die Seite. Wie gross ist die Fläche des Quadrats?`] as [string, string], [flaecheN(L, b, Math.sign(c) * 2 * seite), `Die Fläche des Quadrats ist ${seite} ⋅ ${seite}, nicht 2 ⋅ ${seite}.`] as [string, string]] : []),
  [`${L}²+${b}${c ? `${c > 0 ? '+' : '−'}${Math.abs(c)}` : ''}`, `Das Rechteck ist ${b} breit und ${L} lang. Wie gross ist seine Fläche?`],
  [`${L}²`, 'Das ist erst das Quadrat.'],
]

/* ═══════ Station 1: Teile beschriften (gleicher Garten wie die Theorie) ═══════ */
function beschriften(r: Zufall, niveau: Niveau): RaumStation {
  const { L, s, t } = masse(r, niveau), G: GartenDaten = { L, s: r.wahl([2, 3, 4].filter((x) => x !== s)), t }, ganz = flaecheN(L, s, 0), bild = figurN(L, s), voll = figurN(L, s, { teile: [`${L}²`, `${s}${L}`] }), n = r.wahl(niveau === 'leicht' ? [5, 6, 10] : [6, 7, 8, 9, 10])
  const legen: RaumAufgabe = { art: 'legen', bild, geloest: voll, text: 'Lege auf jeden Teil den Term für seine Fläche. Zwei Karten bleiben übrig.', tipp: '', orte: [[X0 + N / 2, Y0 + N / 2], [X0 + N + s * EIN / 2, Y0 + N / 2]], richtig: [`${L}²`, `${s}${L}`], karten: r.mischen([`${L}²`, `${s}${L}`, `${s === 2 ? 4 : 2}${L}`, `${L}+${s}`]),
    tipps: [`Dieser Teil ist ${L} lang und ${L} breit. Rechne ${L} ⋅ ${L}.`, `Dieser Teil ist ${L} lang und ${s} breit. Rechne Länge ⋅ Breite.`], hinweise: ['Lies zuerst ab, wie lang und wie breit jeder Teil ist.', 'Eine Fläche ist immer Länge ⋅ Breite.'], danach: `${L} ⋅ ${L} = ${L}² und ${s} ⋅ ${L} = ${s}${L}.` }
  const zusammen = term('A', ganz, [...falschN(L, s, 0), [`${s + 1}${L}²`, `${L}² und ${s}${L} sind verschiedene Dinge. Man kann sie nicht zusammenfassen.`], [`${s}${L}³`, 'Die Teile werden zusammengezählt.']], { bild: voll, geloest: { ...voll, titel: `A = ${ganz}` }, text: 'Wie gross ist die ganze Fläche A? Schreibe einen Term.', tipp: 'Zähle die beiden Teile zusammen.', hinweise: ['Welche zwei Teile siehst du im Bild?', 'Schreibe zuerst den Teil mit der Hochzahl.'], danach: `Beide Teile zusammen: A = ${ganz}.` })
  const zahl = (rede?: string): RaumAufgabe => ({ art: 'zahl', bild: { ...voll, titel: `A = ${ganz}` }, geloest: { ...voll, titel: `A = ${n} ⋅ ${n} + ${s} ⋅ ${n} = ${n * n + s * n}` }, text: `Setze ${L} = ${n} ein. Wie gross ist A?`, vor: 'A = ', nach: '', richtig: n * n + s * n, fallen: fallen(n * n + s * n, [[2 * n + s * n, `${n}² bedeutet ${n} ⋅ ${n}, nicht 2 ⋅ ${n}.`], [n * n + s, `Auch ${s}${L} gehört dazu: ${s} ⋅ ${n}.`], [n * n, `Das ist erst ${L}². Was fehlt noch?`]]), tipp: 'Rechne beide Teile einzeln aus und zähle sie zusammen.', hinweise: [`Was bedeutet ${L}²?`, `Rechne zuerst ${n} ⋅ ${n}.`], danach: `${n * n} + ${s * n} = ${n * n + s * n}`, ...(rede ? { rede } : {}) })
  const klammer: RaumAufgabe = { art: 'wahl', bild: figurN(L, s, { linie: false }), geloest: { ...voll, titel: `A = ${ganz}` }, rede: 'Dieselbe Figur, jetzt am Stück.', text: 'Welcher Term beschreibt die Fläche auch?', tipp: '', hinweise: ['Wie lang ist die ganze Seite?', 'Rechne die ganze Länge ⋅ die ganze Breite.'], danach: `Die ganze Seite ist ${L}+${s} lang: ${L}(${L}+${s}) = ${ganz}.`,
    ...mische(r, [{ text: `${L}(${L}+${s})`, tipp: '' }, { text: `${L}+${L}+${s}`, tipp: 'Hier werden Seiten zusammengezählt. Das ergibt keine Fläche.' }, { text: `${L}²(${L}+${s})`, tipp: `Wie breit ist die Figur: ${L} oder ${L}²?` }, { text: `${s}${L}²`, tipp: 'So würden die Teile mit ⋅ verbunden. Sie werden aber zusammengezählt.' }]) }
  return { garten: G, rede: 'Diese Figur besteht aus einem Quadrat und einem Rechteck.', bildText: 'Ein Quadrat und daneben ein Rechteck', lob: `Merke dir: ${L} ⋅ ${L} ist ${L}².`,
    aufgaben: niveau === 'leicht' ? [legen, zusammen, zahl('Jetzt mit einer Zahl.')] : niveau === 'mittel' ? [legen, zusammen, klammer, zahl('Jetzt mit einer Zahl.')]
      : [legen, zusammen, klammer, satzL4({ ...voll, titel: `A = ${ganz}` }, `Warum kannst du ${L}² und ${s}${L} nicht zu ${s + 1}${L}² zusammenfassen? Erkläre es in einem Satz.`, `Man kann sie nicht zusammenfassen, weil ${L}² ein Quadrat mit der Seite ${L} ist und ${s}${L} ein Rechteck mit einer anderen Breite.`)] }
}

/* ═══════ Station 2: Ein Loch in der Fläche ═══════ */
const lochAufgabe = (L: string, s: number, t: number, text: string, rede?: string) => {
  const A = flaecheN(L, s, -t * t), b = figurN(L, s, { loch: t })
  return term('A', A, falschN(L, s, -t * t, t), { bild: b, geloest: { ...figurN(L, s, { loch: t, teile: [`${L}²`, `${s}${L}`, `${t * t}`] }), titel: `A = ${A}` }, text, tipp: 'Rechne zuerst die ganze Figur. Ziehe dann die Fläche des Lochs ab.', hinweise: HILFE_LOCH, danach: `Ganze Figur: ${flaecheN(L, s, 0)}. Loch: ${t} ⋅ ${t} = ${t * t}. A = ${A}.`, ...(rede ? { rede } : {}) })
}
function loch(r: Zufall, niveau: Niveau): RaumStation {
  const { L, s, t } = masse(r, niveau), L2 = r.wahl(BUCHSTABEN.filter((x) => x !== L)), s2 = r.wahl([3, 4, 5].filter((x) => x !== s)), t2 = t === 2 ? 3 : 2, n = r.wahl([5, 6, 7, 8]), W = n * n + s * n - t * t
  const flaeche: RaumAufgabe = { art: 'zahl', bild: figurN(L, s, { loch: t }), geloest: figurN(L, s, { loch: t, teile: [undefined, undefined, `${t * t}`] }), text: `Der Teich ist ein Quadrat mit der Seite ${t}. Wie gross ist seine Fläche?`, vor: '', nach: ' Quadratmeter', richtig: t * t, fallen: fallen(t * t, [[2 * t, `Rechne ${t} ⋅ ${t}, nicht 2 ⋅ ${t}.`], [t, `${t} ist die Seite, nicht die Fläche.`], [4 * t, 'Das ist der Umfang vom Teich.']]), tipp: 'Bei einem Quadrat rechnest du Seite ⋅ Seite.', hinweise: ['Wie lang und wie breit ist der Teich?', 'Rechne Seite ⋅ Seite.'], danach: `${t} ⋅ ${t} = ${t * t}` }
  const rasen = lochAufgabe(L, s, t, 'Wie gross ist die Rasenfläche A rund um den Teich? Schreibe einen Term.')
  const zahl: RaumAufgabe = { art: 'zahl', bild: { ...figurN(L, s, { loch: t }), titel: `A = ${flaecheN(L, s, -t * t)}` }, geloest: { ...figurN(L, s, { loch: t }), titel: `A = ${n * n} + ${s * n} − ${t * t} = ${W}` }, text: `Setze ${L} = ${n} ein. Wie viele Quadratmeter Rasen sind es?`, vor: 'A = ', nach: '', richtig: W, fallen: fallen(W, [[n * n + s * n, `Du musst noch den Teich abziehen.`], [2 * n + s * n - t * t, `${n}² bedeutet ${n} ⋅ ${n}.`], [n * n + s * n + t * t, 'Der Teich gehört nicht zum Rasen. Ziehe ihn ab.']]), tipp: 'Setze die Zahl bei jedem Buchstaben ein.', hinweise: ['An welchen Stellen steht der Buchstabe?', `Rechne zuerst ${n} ⋅ ${n}.`], danach: `${n * n} + ${s * n} − ${t * t} = ${W}` }
  const zwei = lochAufgabe(L2, s2, t2, 'Ein anderer Garten, wieder mit einem Teich. Wie gross ist die Rasenfläche A?', 'Jetzt ein zweiter Garten.')
  const passt: RaumAufgabe = { art: 'wahl', bild: figurN(L, s, { loch: t }), geloest: rasen.geloest, text: 'Welcher Term beschreibt die Rasenfläche rund um den Teich?', tipp: '', hinweise: HILFE_LOCH, danach: rasen.danach,
    ...mische(r, [{ text: flaecheN(L, s, -t * t), tipp: '' }, { text: flaecheN(L, s, t * t), tipp: 'Der Teich gehört nicht zum Rasen. Kommt er dazu, oder fehlt er?' }, { text: flaecheN(L, s, -t), tipp: `${t} ist nur die Seite vom Teich. Wie gross ist seine Fläche?` }, { text: `2${L}+${s}${L}−${t * t}`, tipp: `${L} ⋅ ${L} ist nicht 2${L}.` }]) }
  return { rede: 'Ein Garten mit einem Teich. Alle Masse sind in Metern.', bildText: 'Ein Garten aus zwei Teilen, darin ein Teich', lob: 'Merke dir: Zuerst die ganze Figur, dann das Loch abziehen.',
    aufgaben: niveau === 'leicht' ? [flaeche, passt, { ...zwei, tipp: zwei.tipp }] : niveau === 'mittel' ? [flaeche, rasen, zahl, zwei]
      : [rasen, zahl, zwei, satzL4(figurN(L, s, { loch: t }), 'Der Teich liegt an einem anderen Ort im Garten. Ändert sich die Rasenfläche? Erkläre es in einem Satz.', 'Nein, sie bleibt gleich, weil der Teich gleich gross bleibt und du an jedem Ort dieselbe Fläche abziehst.')] }
}

/* ═══════ Station 3: Drei Teile ═══════ */
function dreiTeile(r: Zufall, niveau: Niveau): RaumStation {
  const { L, s } = masse(r, niveau), u = r.wahl([2, 3, 4].filter((x) => x !== s)), v = r.wahl([2, 3].filter((x) => x !== u)), L2 = r.wahl(BUCHSTABEN.filter((x) => x !== L)), s2 = r.wahl([2, 3, 4].filter((x) => x !== s && x !== v)), A = flaecheN(L, s, u * u), b = figurN(L, s, { dazu: u }), voll = figurN(L, s, { dazu: u, teile: [`${L}²`, `${s}${L}`, undefined, String(u * u)] })
  const legen: RaumAufgabe = { art: 'legen', bild: b, geloest: voll, text: 'Lege auf jeden Teil seine Fläche. Eine Karte bleibt übrig.', tipp: '', orte: [[X0 + N / 2, Y0 + N / 2], [X0 + N + s * EIN / 2, Y0 + 46], [X0 + N + s * EIN + u * EIN / 2, Y0 + N - u * EIN / 2]], richtig: [`${L}²`, `${s}${L}`, String(u * u)], karten: r.mischen([`${L}²`, `${s}${L}`, String(u * u), `${s === 2 ? 4 : 2}${L}`]),
    tipps: [`Dieser Teil ist ${L} lang und ${L} breit.`, `Dieser Teil ist ${L} lang und ${s} breit.`, `Dieses Quadrat hat die Seite ${u}. Rechne ${u} ⋅ ${u}.`], hinweise: ['Lies zuerst ab, wie lang und wie breit jeder Teil ist.', 'Nur ein Teil hat gar keinen Buchstaben.'], danach: `Die Teile sind ${L}², ${s}${L} und ${u * u}.` }
  const ganz = term('A', A, falschN(L, s, u * u, u), { bild: b, geloest: { ...voll, titel: `A = ${A}` }, text: 'Wie gross ist die ganze Fläche A? Schreibe einen Term.', tipp: ZERLEGE, hinweise: HILFE_FIGUR, danach: `${L}² + ${s}${L} + ${u * u}: A = ${A}.` })
  const ohne = flaecheN(L2, s2 + v, 0), text = term('A', ohne, [[`${L2}²+${s2 * v}${L2}`, `Beide Rechtecke sind ${L2} lang. Zähle ${s2}${L2} und ${v}${L2} zusammen.`], [`${L2}²+${s2}${L2}`, 'Ein Rechteck fehlt noch.'], [`${L2}²+${v}${L2}`, 'Ein Rechteck fehlt noch.'], ...falschN(L2, s2 + v, 0)], { bild: planZeilen(`${L2}², ${s2}${L2}, ${v}${L2}`), geloest: planZeilen(`${L2}² + ${s2}${L2} + ${v}${L2}`, `A = ${ohne}`), rede: 'Jetzt ohne Zeichnung.', text: `Eine Figur besteht aus einem Quadrat mit der Seite ${L2} und zwei Rechtecken. Beide sind ${L2} lang. Eines ist ${s2} breit, das andere ${v}. Wie gross ist die ganze Fläche A?`, tipp: 'Welche Teile haben denselben Buchstaben und keine Hochzahl? Diese kannst du zusammenfassen.', hinweise: ['Wie gross ist jedes der drei Stücke?', `Fasse nur die beiden Rechtecke zusammen.`], danach: `${s2}${L2} + ${v}${L2} = ${s2 + v}${L2}, also A = ${ohne}.` })
  const beides = term('A', flaecheN(L, s, u * u - v * v), [[flaecheN(L, s, u * u + v * v), 'Das Loch kommt nicht dazu. Es fehlt.'], ...falschN(L, s, u * u - v * v)], { bild: figurN(L, s, { dazu: u, loch: v }), geloest: { ...figurN(L, s, { dazu: u, loch: v, teile: [`${L}²`, `${s}${L}`, String(v * v), String(u * u)] }), titel: `A = ${flaecheN(L, s, u * u - v * v)}` }, rede: 'Jetzt kommt ein Stück dazu, und eines fehlt.', text: 'Wie gross ist die farbige Fläche A? Schreibe einen Term.', tipp: 'Zähle zuerst alle farbigen Teile zusammen. Ziehe dann das Loch ab.', hinweise: ['Welcher Teil kommt dazu, welcher fehlt?', `Zuerst kommt ${u} ⋅ ${u} dazu, dann ziehst du ${v} ⋅ ${v} ab.`], danach: `${u * u} − ${v * v} = ${u * u - v * v}, also A = ${flaecheN(L, s, u * u - v * v)}.` })
  const geht = u > v ? beides : ganz
  return { rede: 'Jetzt hat die Figur noch einen Teil mehr.', bildText: 'Ein Quadrat, ein Rechteck und ein kleines Quadrat nebeneinander', lob: 'Merke dir: Jeden Teil einzeln rechnen, dann alles in einen Term schreiben.',
    aufgaben: niveau === 'leicht' ? [legen, ganz, { ...lochAufgabe(L2, s2, 2, 'Hier fehlt ein Stück. Wie gross ist die Fläche A?', 'Zum Schluss noch einmal mit einem Loch.') }] : niveau === 'mittel' ? [legen, ganz, text] : [ganz, text, ...(geht === ganz ? [] : [beides]), satzL4({ ...voll, titel: `A = ${A}` }, `Was bedeutet in diesem Term der Teil ${s}${L}? Erkläre es in einem Satz.`, `${s}${L} ist die Fläche des Rechtecks, denn es ist ${L} lang und ${s} breit.`)] }
}

/* ═══════ Station 4: Stimmt das? ═══════ */
function stimmtN(r: Zufall, niveau: Niveau): RaumStation {
  const { L, s, t } = masse(r, niveau), [wer, w2] = r.mischen(NAMEN), n = r.wahl([5, 6, 7, 8]), art = r.wahl(['zwei', 'seite', 'plus'] as const), falsch = art === 'zwei' ? `2${L}+${s}${L}−${t * t}` : art === 'seite' ? flaecheN(L, s, -t) : flaecheN(L, s, t * t), b = figurN(L, s, { loch: t })
  const wert = n * n + s * n - t * t, fw = art === 'zwei' ? 2 * n + s * n - t * t : art === 'seite' ? n * n + s * n - t : n * n + s * n + t * t
  const grund = { zwei: `${L} ⋅ ${L} ist ${L}², nicht 2${L}.`, seite: `Vom Teich wurde nur die Seite ${t} abgezogen, nicht die Fläche.`, plus: 'Der Teich wurde dazugezählt statt abgezogen.' }
  const probe: RaumAufgabe = { art: 'werte', bild: { ...b, titel: `${wer}: A = ${falsch}` }, geloest: { ...b, titel: `${wer}: A = ${falsch}` }, text: `Mach die Probe mit ${L} = ${n}. Rechne zuerst die Fläche aus dem Bild aus, dann den Term von ${wer}.`, tipp: '', hinweise: [`Schreibe im Bild für ${L} überall ${n}.`, `Das Quadrat ist ${n} ⋅ ${n}, das Rechteck ${s} ⋅ ${n}.`], danach: `${wert} und ${fw}: Das ist nicht gleich viel.`,
    karten: [{ text: 'Bild', richtig: wert, fallen: fallen(wert, [[n * n + s * n, 'Der Teich ist noch nicht abgezogen.'], [n * n + s * n + t * t, 'Der Teich fehlt im Garten. Ziehe ihn ab.']]) }, { text: `Term von ${wer}`, richtig: fw, fallen: fallen(fw, [[wert, 'Setze genau in diesen Term ein, auch wenn er falsch ist.']]) }] }
  const warum: RaumAufgabe = { art: 'wahl', bild: { ...b, titel: `${wer}: A = ${falsch}` }, text: `Was hat ${wer} falsch gemacht?`, tipp: '', hinweise: ['Vergleiche jeden Teil vom Term mit dem Bild.', 'Welche Zahl oder welcher Buchstabe passt zu keinem Teil?'], danach: grund[art],
    ...mische(r, [{ text: grund[art], tipp: '' }, ...(['zwei', 'seite', 'plus'] as const).filter((x) => x !== art).map((x) => ({ text: grund[x], tipp: { zwei: 'Schau auf den ersten Teil vom Term. Steht dort eine Hochzahl?', seite: 'Schau auf die letzte Zahl im Term. Ist es die Seite oder die Fläche?', plus: 'Schau auf das Zeichen vor der letzten Zahl.' }[x] })), { text: 'Das Rechteck wurde vergessen.', tipp: `Schau noch einmal: ${s}${L} steht im Term.` }]) }
  const besser: RaumAufgabe = { ...lochAufgabe(L, s, t, `Verbessere den Term von ${wer}.`), bild: { ...b, titel: `${wer}: A = ${falsch}` } }
  const L2 = r.wahl(BUCHSTABEN.filter((x) => x !== L)), s2 = r.wahl([2, 3, 4, 5].filter((x) => x !== s))
  const flaecheOderRand: RaumAufgabe = { art: 'wahl', rede: `${w2} hat eine andere Figur.`, bild: figurN(L2, s2), text: `${w2} hat 4${L2}+${2 * s2} geschrieben. Was hat ${w2} berechnet?`, tipp: '', hinweise: ['Im Term steht keine Hochzahl. Was fällt dir auf?', 'Zähle alle Seiten rund um die Figur zusammen.'], danach: `Rund um die Figur sind es 4${L2}+${2 * s2}. Die Fläche wäre ${flaecheN(L2, s2, 0)}.`,
    ...mische(r, [{ text: 'den Umfang der Figur', tipp: '' }, { text: 'die Fläche der ganzen Figur', tipp: `Bei der Fläche käme ${L2}² vor.` }, { text: 'nur die Fläche des Quadrats', tipp: `Diese Fläche ist ${L2}².` }, { text: 'nur die Fläche des Rechtecks', tipp: `Diese Fläche ist ${s2}${L2}.` }]) }
  return { rede: `${wer} hat für die Rasenfläche einen Term geschrieben.`, bildText: 'Ein Garten mit Teich und ein Term dazu', lob: 'Merke dir: Mit einer Zahl kannst du jeden Term prüfen.',
    aufgaben: niveau === 'leicht' ? [probe, warum, besser] : niveau === 'mittel' ? [probe, warum, besser, flaecheOderRand]
      : [probe, warum, besser, satzL4(figurN(L2, s2), `${w2} hat für diese Figur 4${L2}+${2 * s2} geschrieben und meint die Fläche. Woran siehst du sofort, dass das nicht die Fläche ist? Schreibe einen Satz.`, `In der Fläche müsste ${L2}² vorkommen, weil das Quadrat ${L2} lang und ${L2} breit ist.`)] }
}

/* ---------- Niveau ---------- */
export interface PlanL4 { id: string; titel: string; bau: (r: Zufall, n: Niveau) => RaumStation }
const STATIONEN_N: PlanL4[] = [
  { id: 'gn1', titel: 'Teile beschriften', bau: beschriften },
  { id: 'gn2', titel: 'Garten mit Teich', bau: loch },
  { id: 'gn3', titel: 'Drei Teile', bau: dreiTeile },
  { id: 'gn4', titel: 'Stimmt das?', bau: stimmtN },
]
export const ZIEL_QUADRAT = 'tv-6-4-quadrat'
export const MERKSATZ_QUADRAT = 'Zerlege die Figur und rechne jeden Teil einzeln: Länge ⋅ Breite. n ⋅ n ist n². Ein Loch ziehst du ab.'
export function raumNiveau(niveau: Niveau, kind: string, seeds: Seeds = {}): Schritt[] {
  const stationen = (plan: PlanL4[], lernziel: string): Station[] => plan.map((s) => ({ id: s.id, titel: s.titel, lernziel, raum: s.bau(zufall(hash(`${kind}|s3l4-${s.id}-${niveau}|${seeds[s.id] ?? 1}`)), niveau) }))
  return [
    { id: 'schritt-1', lernziel: ZIEL_QUADRAT, titel: 'Flächen mit n²', stationen: stationen(STATIONEN_N, ZIEL_QUADRAT), zusammenfassung: ['Rechne jeden Teil einzeln: Länge ⋅ Breite. n ⋅ n ist n².', 'Kommt ein Teil dazu, schreibst du +. Fehlt ein Stück, schreibst du −.'] },
    { id: 'schritt-2', lernziel: ZIEL_KREIS, titel: 'Kreis und Halbkreis', stationen: stationen(STATIONEN_KREIS, ZIEL_KREIS), zusammenfassung: ['Ein Kreis mit dem Radius r hat die Fläche πr².', 'π bleibt im Term stehen. Ein Halbkreis ist πr²:2.'] },
    { id: 'schritt-3', lernziel: ZIEL_RAUM_L4, titel: 'Prisma und Zylinder', stationen: stationen(STATIONEN_RAUM_L4, ZIEL_RAUM_L4), zusammenfassung: ['Rauminhalt = Grundfläche ⋅ Höhe.', 'Beim Zylinder ist die Grundfläche ein Kreis: V = πr²h.'] },
    ...(niveau === 'leicht' ? [] : [{ id: 'schritt-4', lernziel: ZIEL_DOPPELT, titel: 'Alles doppelt so lang', stationen: stationen(STATIONEN_DOPPELT, ZIEL_DOPPELT), zusammenfassung: ['Sind alle Seiten doppelt so lang, ist die Fläche viermal so gross.', 'Der Rauminhalt ist dann achtmal so gross: (2a)³ = 8a³.'] }]),
  ]
}

/* ═══════ Lernkontrolle: leicht eine Aufgabe pro Schritt, mittel und schwer zwei ═══════ */
/** Term eintippen in der Lernkontrolle. Hochzahl und π sind in der Frage erklärt */
export const termTeil = (frage: string, a: RaumAufgabe & { art: 'formel' }, dritter: string) => ({ ...formelTeil(`${frage}${a.hoch ? ' Eine Hochzahl tippst du mit ^.' : ''}${a.pi ? ' Für π tippst du pi.' : ''}`, a.vor.slice(0, -2), a.richtig, a.falsch.map((f): [string, string] => [f.term, f.text]), a.tipp, [...a.hinweise, dritter]), fertig: true })
export function kontrolleRaum4(niveau: Niveau, kind: string, samen = 1, platz?: number, klasse?: string): KontrollAufgabe[] {
  const wurzel = platz !== undefined && klasse ? `klasse-${klasse}` : kind, p = platz ?? 0
  return [...kontrolleN(niveau, wurzel, samen, p), ...kontrolleKreis(niveau, wurzel, samen, p), ...kontrolleRaumL4(niveau, wurzel, samen, p), ...(niveau === 'leicht' ? [] : kontrolleDoppelt(niveau, wurzel, samen, p))]
}
function kontrolleN(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  const r = zufall(hash(`${wurzel}|mischenS3L4|${samen}`)), nr = hash(`${wurzel}#kontrolleS3L4#${samen}`) + platz, nimm = <T>(l: T[]) => { const m = r.mischen(l); return m[nr % m.length] }
  const L = nimm(BUCHSTABEN), s = nimm([2, 3, 4, 5, 6, 7]), t = nimm([2, 3, 4].filter((x) => x !== s)), u = nimm([3, 5]), s2 = nimm([2, 4, 6, 8]), n = nimm([10, 7, 8, 9]), W = n * n + s * n
  const eins = term('A', flaecheN(L, s, 0), falschN(L, s, 0), { bild: planZeilen(''), text: '', tipp: ZERLEGE, hinweise: HILFE_FIGUR, danach: '' }), zwei = term('A', flaecheN(L, s2, -t * t), falschN(L, s2, -t * t, t), { bild: planZeilen(''), text: '', tipp: 'Rechne zuerst das ganze Rechteck. Ziehe dann das Loch ab.', hinweise: HILFE_LOCH, danach: '' }), drei = term('A', flaecheN(L, s2, u * u), falschN(L, s2, u * u, u), { bild: planZeilen(''), text: '', tipp: ZERLEGE, hinweise: HILFE_FIGUR, danach: '' })
  const erste: KontrollAufgabe = { id: 'k1', station: 'gn1', lernziel: ZIEL_QUADRAT, titel: 'Fläche mit n²', teile: [
    termTeil(`Neben einem Quadrat mit der Seite ${L} liegt ein Rechteck. Es ist ${L} lang und ${s} breit. Schreibe die ganze Fläche A als Term.`, eins, 'Beginne mit dem Quadrat.'),
    { frage: `Wie gross ist diese Fläche für ${L} = ${n}?`, art: 'zahl', etikett: 'A:', richtig: String(W), hinweise: ['Setze die Zahl bei jedem Buchstaben ein.', 'Rechne beide Teile einzeln aus und zähle sie zusammen.', `Beginne mit ${n} ⋅ ${n}.`], fehler: alsFehler(fallen(W, [[2 * n + s * n, `${n}² bedeutet ${n} ⋅ ${n}.`], [n * n + s, `Das Rechteck ist ${s} breit und ${n} lang.`], [n * n, 'Das ist erst das Quadrat.']])) },
  ] }
  if (niveau === 'leicht') return [erste]
  return [erste, { id: 'k2', station: 'gn2', lernziel: ZIEL_QUADRAT, titel: 'Loch und Zusatz', teile: [
    termTeil(`Ein Rechteck hat die Seiten ${L} und ${L}+${s2}. Darin fehlt ein Quadrat mit der Seite ${t}. Schreibe die Fläche A, die übrig bleibt, als Term ohne Klammer.`, zwei, `Rechne zuerst ${L}(${L}+${s2}).`),
    termTeil(`Neben einem anderen Rechteck mit den Seiten ${L} und ${L}+${s2} liegt noch ein Quadrat mit der Seite ${u}. Schreibe die ganze Fläche A als Term ohne Klammer.`, drei, `Rechne zuerst ${L}(${L}+${s2}).`),
  ] }]
}

/* Jeder Platz in der Klasse bekommt pro Station eine eigene Aufgabe (wie in den anderen Lektionen) */
const CACHE = new Map<string, Record<string, number[]>>()
export function seedsFuerPlatzRaum(niveau: Niveau, klasse: string, platz: number): Seeds {
  const ck = `${niveau}|${klasse}`
  let liste = CACHE.get(ck)
  if (!liste) {
    liste = {}
    const anfang = hash(`platzS3L4|${klasse}|${niveau}`) % 100000, kind = klassenKind(klasse), gesehen: Record<string, Set<string>> = {}
    const ids = raumNiveau(niveau, kind).flatMap((s) => s.stationen.map((st) => st.id))
    for (let i = 0; i < 900 && ids.some((id) => (liste![id]?.length ?? 0) < PLATZ_MAX); i++) {
      const samen = anfang + i + 1
      for (const s of raumNiveau(niveau, kind, Object.fromEntries(ids.map((id) => [id, samen])))) for (const st of s.stationen) {
        const g = (gesehen[st.id] ??= new Set()), l = (liste[st.id] ??= []), schluessel = JSON.stringify(st)
        if (l.length >= PLATZ_MAX || g.has(schluessel)) continue
        g.add(schluessel); l.push(samen)
      }
    }
    CACHE.set(ck, liste)
  }
  return Object.fromEntries(Object.entries(liste).map(([id, l]) => [id, l[platz % l.length]]))
}
