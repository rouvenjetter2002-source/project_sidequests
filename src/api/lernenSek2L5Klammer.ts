/* 2. Sek, Lektion 5 «Klammern und binomische Formeln», Schritt 2: Klammer mal Klammer.
   Ein Rechteck L+p lang und L+q breit besteht aus vier Feldern: L², pL, qL und p⋅q. Mit einem Minus (p oder q kleiner als 0) werden Felder abgezogen. Alle Zahlen hängen vom Kind ab. */
import { flaechenTerm, malText, seite, stueck, vierTeile, type FelderBild } from './felder'
import type { KontrollAufgabe, StandSchritt } from './lernenL1'
import { fallen, NAMEN, type Niveau, type Zufall } from './lernenSek2Basis'
import type { NurTermBild, Rueckmeldung } from './lernenSek2L5'
import type { FormelBilder, Kopf } from './lernenSek2L5Formeln'
import type { Quadrat } from './lernenSek2L5Quadrat'
import { lesePoly, normiereTerm } from './termEingabe'
import type { AufgabeTeil } from './types'

/** Zwei Klammern L+p und L+q */
export interface Zwei { L: string; p: number; q: number }
/** Zwei Klammern, deren Teile man verbindet. fertig: Alle vier Produkte stehen da */
export interface BogenBild extends Zwei { art: 'bogen'; fertig?: boolean }
/** Drei Rechtecke, denen man Karten gibt. ohneZeichnung: nur die Seiten. titel: Formeln statt Rechtecke */
export interface RechteckeBild { art: 'rechtecke'; L: string; liste: [number, number][]; ohneZeichnung?: boolean; titel?: string[] }
/** Zeilen oder Terme zum Antippen. falsch und richtig: So ist die Zeile nach der Antwort markiert */
export interface WahlBild { art: 'wahl'; zeilen: string[]; nummern?: boolean; falsch?: number; richtig?: number }
export type FelderBilder = FelderBild | NurTermBild | BogenBild | RechteckeBild | WahlBild | FormelBilder

interface Grund extends StandSchritt { rede?: string; bild: FelderBilder; geloest?: FelderBilder }
export interface FeldKarte { text: string; /** Feld oder Rechteck, −1: bleibt übrig */ ziel: number; tipp: string }
export type FelderAufgabe = Grund & (
  /** Karten in die vier Felder legen. fest: In diesen Feldern liegt schon etwas */
  | ({ art: 'legen'; karten: FeldKarte[]; fest?: number[] } & Zwei)
  /** Einen kurzen Term eintippen */
  | { art: 'term'; richtig: string; fallen: [string, string][]; hochzahl?: boolean }
  /** Eine Zeile im Bild antippen. tipps: einer pro Zeile */
  | { art: 'wahl'; richtig: number; tipps: string[] }
  /** n einstellen und in einer Tabelle den Unterschied von (n+b)² und n²+b² eintragen */
  | { art: 'wachsen'; q: Quadrat; werte: number[] }
  /** Den Streifen am Ende abschneiden und an die lange Seite legen */
  | { art: 'umlegen'; L: string; b: number }
  /** Zwei Streifen antippen und sagen, wie viel wieder dazukommt */
  | { art: 'weg'; L: string; b: number; richtig: number; fallen: Record<number, string> }
  /** Mit einer runden Zahl rechnen: alle Felder der Rechnung ausfüllen */
  | ({ art: 'kopf' } & Kopf)
  /** Teile der Klammern verbinden und jedes Produkt eintippen */
  | ({ art: 'verbinden' } & Zwei)
  /** Karten zu Rechtecken legen */
  | { art: 'zuordnen'; karten: FeldKarte[] }
  /** Beide Seiten einstellen, bis die Fläche stimmt */
  | ({ art: 'seiten'; minus?: boolean } & Zwei)
  /** Die Fläche ohne Klammern schreiben */
  | ({ art: 'flaeche' } & Zwei)
  /** Die Fläche als zwei Klammern schreiben */
  | ({ art: 'klammern' } & Zwei)
  | { art: 'zahl'; vor: string; nach: string; richtig: number; fallen: Record<number, string>; tipp: string }
  | { art: 'satz'; muster: string }
)
export interface FelderStation { rede: string; bildText: string; aufgaben: FelderAufgabe[]; lob: string; /** Zahlen für die Theorie */ garten?: Zwei }

/* ---------- Bilder ---------- */
export const felder = (z: Zwei, mehr: Partial<FelderBild> = {}): FelderBild => ({ art: 'felder', ...z, ...mehr })
export const volleFelder = (z: Zwei, mehr: Partial<FelderBild> = {}): FelderBild => felder(z, { felder: vierTeile(z.L, z.p, z.q), ...mehr })
const text = (z: Zwei) => malText(z.L, z.p, z.q)
export const term = (z: Zwei) => flaechenTerm(z.L, z.p, z.q)
export const zeilen = (...l: string[]): NurTermBild => ({ art: 'nurTerm', zeilen: l })
/** So sieht das Bild aus, wenn das Kind diese Seiten einstellt */
export const bildBeiSeiten = (b: FelderBild, p: number, q: number): FelderBild => volleFelder({ L: b.L, p, q }, { term: b.term, wert: `Jetzt: ${flaechenTerm(b.L, p, q)}` })

/* ---------- Rückmeldungen ---------- */
export const fremderBuchstabe = (eingabe: string, L: string) => { const f = eingabe.toLowerCase().match(/[a-z]/g)?.find((x) => x !== L); return f ? { text: `Der Buchstabe heisst hier ${L}, nicht ${f}.` } : null }
const ZWEI_FELDER = 'Das sind erst zwei Felder. Wie viele Felder hat das Rechteck?', KEIN_PRODUKT = (z: Zwei) => (z.p > 0 && z.q > 0 ? `Das kleinste Feld ist ${z.p} lang und ${z.q} breit. Wie gross ist seine Fläche?` : 'Die letzte Zahl entsteht, wenn du die beiden Zahlen multiplizierst.')
/** Typische falsche Terme mit ihrem Tipp */
export function flaechenFehler(z: Zwei): [string, string][] {
  const { L, p, q } = z, s = p + q, m = p * q, t = (a: number, b: number) => flaechenAus(L, a, b)
  return ([
    [t(0, m), ZWEI_FELDER], [t(s, s), KEIN_PRODUKT(z)], [t(m, s), 'Die beiden Zahlen sind vertauscht.'], [t(p, m), `Ein Feld mit ${L} fehlt noch.`], [t(q, m), `Ein Feld mit ${L} fehlt noch.`],
    ...(m < 0 ? [[t(s, -m), 'Achte auf das Zeichen vor der letzten Zahl.'], [t(Math.abs(p) + Math.abs(q), m), `Ein Feld mit ${L} wird abgezogen.`], [t(-s, m), `Achte auf das Zeichen vor dem Teil mit ${L}.`]] as [string, string][] : []),
  ] as [string, string][]).filter(([x], i, l) => x !== term(z) && l.findIndex(([y]) => y === x) === i)
}
const flaechenAus = (L: string, a: number, b: number) => `${L}²${a ? (a < 0 ? stueck(a, L) : `+${stueck(a, L)}`) : ''}${b ? (b < 0 ? stueck(b) : `+${b}`) : ''}`
/** Rückmeldung zur Fläche ohne Klammern. null: richtig und kurz */
export function flaechenTipp(eingabe: string, z: Zwei): Rueckmeldung | null {
  const { L } = z, fremd = fremderBuchstabe(eingabe, L), t = normiereTerm(eingabe)
  if (fremd) return fremd
  if (/[()]/.test(t)) return { text: 'Schreibe den Term ohne Klammern.', kurz: true }
  const e = lesePoly(eingabe)
  if (!e) return { text: `Schreibe einen Term mit ${L}², ${L} und einer Zahl.`, kurz: true }
  const r = lesePoly(term(z))!
  if (!e.k && e.q === r.q && e.a === r.a && e.b === r.b) return (t.match(/[^+−]+/g)?.length ?? 0) > (term(z).match(/[^+−]+/g)?.length ?? 0) ? { text: `Das stimmt. Fasse die Teile mit ${L} noch zusammen.`, kurz: true } : null
  if (e.q !== 1 || e.k) return { text: `Das grosse Feld ist ${L} lang und ${L} breit. Wie schreibst du seine Fläche?` }
  const typisch = flaechenFehler(z).find(([x]) => { const y = lesePoly(x)!; return y.a === e.a && y.b === e.b })
  if (typisch) return { text: typisch[1] }
  if (e.b === r.b) return { text: `Schau die Felder mit ${L} noch einmal an. Wie viele ${L} sind es zusammen?` }
  return { text: e.a === r.a ? KEIN_PRODUKT(z) : 'Berechne die vier Felder einzeln. Fasse sie dann zusammen.' }
}
/** Zwei Klammern lesen: (n+2)(n+5) → [2, 5]. null: etwas anderes */
export function leseKlammern(eingabe: string): { p: number; q: number; rein: boolean } | null {
  const m = /^\(([^()]+)\)\(([^()]+)\)$/.exec(normiereTerm(eingabe).replace(/^\(([^()]+)\)²$/, '($1)($1)')), l = m?.slice(1).map(lesePoly)
  if (!l || !l[0] || !l[1]) return null
  return { p: l[0].b, q: l[1].b, rein: l.every((x) => x!.a === 1 && !x!.q && !x!.k && x!.b !== 0) }
}
/** Passen die beiden Zahlen zur Fläche? null: ja */
export function zahlenTipp(p: number, q: number, z: Zwei): string | null {
  const s = z.p + z.q, m = z.p * z.q
  if (p + q === s && p * q === m) return null
  if (p + q === -s && p * q === m) return 'Das Feld ohne Buchstaben stimmt. Achte jetzt auf die Zeichen in den Klammern.'
  if (p * q === m) return s ? `Das Feld ohne Buchstaben stimmt. Zusammen brauchst du aber ${stueck(s, z.L)}.` : `Das Feld ohne Buchstaben stimmt. Die Teile mit ${z.L} müssen sich aber aufheben.`
  if (!s) return `Suche eine Zahl, die mit sich selbst multipliziert ${-m} ergibt. Sie steht in beiden Klammern, einmal mit + und einmal mit −.`
  if (p + q === s) return `Die Felder mit ${z.L} stimmen. Das Feld ohne Buchstaben muss aber ${stueck(m)} sein.`
  return `Suche zwei Zahlen, die multipliziert ${stueck(m)} ergeben. Welche davon ergeben zusammen ${stueck(s)}?`
}
export function klammernTipp(eingabe: string, z: Zwei): Rueckmeldung | null {
  const fremd = fremderBuchstabe(eingabe, z.L), e = leseKlammern(eingabe)
  if (fremd) return fremd
  if (!e) return { text: 'Schreibe zwei Klammern hintereinander. In jeder stehen zwei Teile.', kurz: true }
  if (!e.rein) return { text: `In jeder Klammer steht zuerst ${z.L} und dann eine Zahl.`, kurz: true }
  const t = zahlenTipp(e.p, e.q, z)
  return t ? { text: t } : null
}
/** Verbindungen: Teil der ersten Klammer (0 oder 1) und Teil der zweiten. Schlüssel «01» */
export const teileVon = (z: Zwei): [string[], string[]] => [[z.L, stueck(z.p)], [z.L, stueck(z.q)]]
/** «n ⋅ n», «3 ⋅ 2», «Teil n und Teil 3»: Zahl und Buchstabe werden nie mit ⋅ geschrieben */
export const produktVon = (z: Zwei, i: number, j: number) => vierTeile(z.L, z.p, z.q)[i + 2 * j]
/** Rückmeldung zu einem Produkt. null: richtig */
export function produktTipp(eingabe: string, z: Zwei, i: number, j: number): string | null {
  const fremd = fremderBuchstabe(eingabe, z.L), e = lesePoly(eingabe), r = lesePoly(produktVon(z, i, j))!, [a, b] = [teileVon(z)[0][i], teileVon(z)[1][j]]
  if (fremd) return fremd.text
  if (e && !e.k && e.q === r.q && e.a === r.a && e.b === r.b) return null
  const wo = `Bei ${a} und ${b} stimmt es noch nicht.`
  if (e && Math.abs(e.q) === r.q && Math.abs(e.a) === Math.abs(r.a) && Math.abs(e.b) === Math.abs(r.b)) return `${wo} Achte auf das Zeichen.`
  return `${wo} ${i + j === 0 ? `${a} multipliziert mit sich selbst schreibst du mit einer Hochzahl.` : i + j === 2 ? 'Multipliziere die beiden Zahlen.' : 'Schreibe zuerst die Zahl und dann den Buchstaben.'}`
}

/* ---------- Zahlen ---------- */
const paare = (von: number, bis: number): [number, number][] => { const l: [number, number][] = []; for (let p = von; p <= bis; p++) for (let q = von; q <= bis; q++) if (p !== q && p + q !== p * q) l.push([p, q]); return l }
const VORRAT: Record<Niveau, [number, number][]> = { leicht: paare(2, 6), mittel: paare(2, 9), schwer: paare(2, 9) }
/** Verschiedene Rechtecke, keines hat dieselbe Fläche wie ein anderes */
function waehle(r: Zufall, niveau: Niveau, L: string[], vorzeichen: (0 | 1 | 2)[]): Zwei[] {
  const da: string[] = []
  return vorzeichen.map((v, i) => {
    const [p, q] = r.wahl(VORRAT[niveau].filter(([a, b]) => !da.includes([a, b].sort().join())))
    da.push([p, q].sort().join())
    return { L: L[i], p: v === 2 ? -p : p, q: v === 1 ? -q : q }
  })
}
export const buchstaben = (r: Zufall) => r.mischen(['a', 'x', 'n'])

/* ---------- Bausteine für Aufgaben ---------- */
type Mehr = { rede?: string; text?: string; hinweise?: string[] }
const gross = (z: Zwei) => `${seite(z.L, z.p)} lang und ${seite(z.L, z.q)} breit`
const SUMME = ['Fasse die beiden Teile mit dem Buchstaben zusammen.', 'Schreibe zuerst das Quadrat, dann den Teil mit dem Buchstaben, dann die Zahl.']
const danachVon = (z: Zwei) => `${text(z)} = ${term(z)}`
const flaeche = (z: Zwei, bild: FelderBilder, mehr: Mehr = {}): FelderAufgabe => ({ art: 'flaeche', ...z, bild, geloest: bild.art === 'nurTerm' ? zeilen(danachVon(z)) : bild, text: 'Schreibe die ganze Fläche als Term, so kurz wie möglich.', tipp: '', hinweise: SUMME, danach: danachVon(z), ...mehr })
const FELD_TIPP = (z: Zwei, i: number) => { const l = i % 2 ? stueck(z.p) : z.L, b = i > 1 ? stueck(z.q) : z.L; return l.startsWith('−') || b.startsWith('−') ? `Zum Feld gehören ${l} und ${b}. Welche Karte passt?` : `Das Feld ist ${l} lang und ${b} breit. Welche Karte passt?` }
const legen = (r: Zufall, z: Zwei, falsche: string[], mehr: Mehr = {}): FelderAufgabe => {
  const v = vierTeile(z.L, z.p, z.q), extra = falsche.filter((x, i) => !v.includes(x) && falsche.indexOf(x) === i)
  return { art: 'legen', ...z, karten: r.mischen([...v.map((t, i): FeldKarte => ({ text: t, ziel: i, tipp: FELD_TIPP(z, i) })), ...extra.map((t): FeldKarte => ({ text: t, ziel: -1, tipp: '' }))]), bild: felder(z), geloest: volleFelder(z), text: `Zieh ${extra.length ? 'die passenden Karten' : 'jede Karte'} in ${extra.length ? 'die vier Felder' : 'ihr Feld'} oder tippe Karte und Feld an.${extra.length ? ` ${extra.length === 1 ? 'Eine Karte bleibt' : 'Zwei Karten bleiben'} übrig.` : ''}`, tipp: '', hinweise: ['Schau am Rand nach, wie lang und wie breit jedes Feld ist.', 'Eine Fläche ist Länge ⋅ Breite. Zähle die Seiten nicht zusammen.'], danach: `Die Felder sind ${v.slice(0, 3).join(', ')} und ${v[3]}.`, ...mehr }
}
export const satz = (bild: FelderBilder, frage: string, muster: string, rede?: string): FelderAufgabe => ({ art: 'satz', rede, bild, text: frage, tipp: '', hinweise: [], danach: '', muster })
const ABZIEHEN = 'Jetzt steht in einer Klammer ein −. Die gestrichelten Felder gehören zu diesem Teil und werden abgezogen.'

/* ═══════ Station 1: Vier Felder (derselbe Garten wie in der Theorie) ═══════ */
function vierFelder(r: Zufall, niveau: Niveau): FelderStation {
  const [L] = buchstaben(r).filter((x) => x !== 'n'), [z, y] = waehle(r, niveau === 'leicht' ? 'leicht' : niveau, ['n', L], [0, niveau === 'schwer' ? 1 : 0])
  const falsch = (x: Zwei) => (niveau === 'leicht' ? [] : x.q < 0 ? [stueck(-x.q, x.L), String(-x.p * x.q)] : [String(x.p + x.q)])
  const aufgaben: FelderAufgabe[] = [
    legen(r, z, falsch(z)), flaeche(z, volleFelder(z)),
    legen(r, y, falsch(y), { rede: y.q < 0 ? ABZIEHEN : `Das ist ein neues Rechteck. Es ist ${gross(y)}.` }),
    flaeche(y, volleFelder(y), y.q < 0 ? { text: `Schreibe ${text(y)} ohne Klammern, so kurz wie möglich.` } : {}),
  ]
  if (niveau === 'schwer') aufgaben.push(satz(volleFelder(z, { term: danachVon(z) }), `Warum ist ${text(z)} nicht einfach ${z.L}²+${z.p * z.q}? Erkläre es in einem Satz.`, `Das Rechteck hat vier Felder, und bei ${z.L}²+${z.p * z.q} fehlen die beiden Felder mit ${z.L}.`, 'Hier siehst du noch einmal den Garten.'))
  return { garten: z, rede: `Das ist der Garten aus der Theorie. Er ist ${gross(z)}.`, bildText: 'Ein Rechteck aus vier Feldern', aufgaben, lob: 'Merke dir: Zwei Klammern geben vier Felder.' }
}

/* ═══════ Station 2: Jeder mit jedem ═══════ */
function jederMitJedem(r: Zufall, niveau: Niveau): FelderStation {
  const [L, M, N] = buchstaben(r), [z, y, x] = waehle(r, niveau, [L, M, N], [0, niveau === 'schwer' ? 1 : 0, niveau === 'schwer' ? 2 : 0])
  const bogen = (k: Zwei, mehr: Mehr = {}): FelderAufgabe => ({ art: 'verbinden', ...k, bild: { art: 'bogen', ...k }, geloest: { art: 'bogen', ...k, fertig: true }, text: 'Verbinde einen Teil der ersten Klammer mit einem Teil der zweiten. Schreibe das Produkt daneben. Finde alle Verbindungen.', tipp: '', hinweise: ['Beginne mit dem ersten Teil der ersten Klammer. Mit welchen Teilen kannst du ihn verbinden?', 'Jeder Teil der ersten Klammer trifft jeden Teil der zweiten. Es gibt vier Verbindungen.'], danach: `Die vier Produkte sind ${vierTeile(k.L, k.p, k.q).slice(0, 3).join(', ')} und ${stueck(k.p * k.q)}.`, ...mehr })
  const ohne = (k: Zwei) => `Schreibe ${text(k)} ohne Klammern, so kurz wie möglich.`
  const aufgaben: FelderAufgabe[] = [
    bogen(z), flaeche(z, { art: 'bogen', ...z, fertig: true }, { text: ohne(z) }),
    bogen(y, { rede: y.q < 0 ? 'In der zweiten Klammer steht ein −. Es gehört zur Zahl dahinter.' : 'Jetzt kommen zwei neue Klammern.' }), flaeche(y, { art: 'bogen', ...y, fertig: true }, { text: ohne(y) }),
  ]
  if (niveau !== 'leicht') aufgaben.push(flaeche(x, zeilen(text(x)), { rede: 'Jetzt machst du alles in einem Schritt.', text: ohne(x), hinweise: ['Schreibe dir die vier Produkte zuerst auf ein Blatt.', SUMME[0]] }))
  if (niveau === 'schwer') aufgaben.push(satz(zeilen(danachVon(x)), 'Woran erkennst du, ob vor der letzten Zahl ein − steht? Erkläre es in einem Satz.', 'Steht nur in einer der beiden Klammern ein −, dann steht auch vor der letzten Zahl ein −.', 'Das war deine letzte Aufgabe.'))
  return { rede: 'Jetzt gibt es kein Rechteck mehr. Trotzdem trifft jeder Teil der ersten Klammer jeden Teil der zweiten.', bildText: 'Zwei Klammern, deren Teile du verbindest', aufgaben, lob: 'Merke dir: Aus zwei Klammern mit je zwei Teilen entstehen vier Produkte.' }
}

/* ═══════ Station 3: Welches Rechteck passt? ═══════ */
/** Drei Rechtecke mit gleich vielen L, aber verschiedenen Zahlen am Schluss */
function gleicheSumme(r: Zufall, summen: number[]): [number, number][] {
  const s = r.wahl(summen), l: [number, number][] = []
  for (let p = 2; p < s - p; p++) l.push([p, s - p])
  return r.mischen(l).slice(0, 3).map(([p, q]) => (r.wahl([0, 1]) ? [p, q] : [q, p]))
}
/** Rechtecke, die man leicht verwechselt: gleiche oder ähnliche Zahlen */
const AEHNLICH: [number, number][][] = [[[2, 12], [3, 8], [4, 6]], [[3, 12], [4, 9], [2, 18]], [[2, 6], [3, 4], [2, 8]], [[2, 10], [4, 5], [3, 6]], [[3, 10], [5, 6], [4, 7]], [[4, 10], [5, 8], [3, 11]]]
function welchesRechteck(r: Zufall, niveau: Niveau): FelderStation {
  const [L, M, N] = buchstaben(r), [v] = waehle(r, niveau, [N], [niveau === 'schwer' ? 1 : 0]), n = r.wahl(niveau === 'leicht' ? [2, 3, 4, 5, 10] : [6, 7, 8, 9, 10, 11].filter((x) => x > 1 - v.q))
  const zuordnen = (B: string, liste: [number, number][], uebrig: [number, number], mehr: Mehr & { ohneZeichnung?: boolean } = {}): FelderAufgabe => {
    const { ohneZeichnung, ...m } = mehr, k = liste.map(([p, q], i): FeldKarte => ({ text: flaechenTerm(B, p, q), ziel: i, tipp: `Rechne für das Rechteck ${seite(B, p)} lang, ${seite(B, q)} breit noch einmal: zuerst das Feld ohne Buchstaben, dann die Felder mit ${B}.` }))
    return { art: 'zuordnen', karten: r.mischen([...k, { text: flaechenAus(B, ...uebrig), ziel: -1, tipp: '' }]), bild: { art: 'rechtecke', L: B, liste, ...(ohneZeichnung ? { ohneZeichnung } : {}) }, text: 'Zieh zu jedem Rechteck die passende Fläche oder tippe Karte und Rechteck an. Eine Karte bleibt übrig.', tipp: '', hinweise: ['Vergleiche zuerst die Zahlen am Schluss. Aus welchen Seiten entstehen sie?', `Prüfe dann, wie viele ${B} es zusammen sind.`], danach: `Übrig bleibt ${flaechenAus(B, ...uebrig)}.`, ...m }
  }
  const eins = niveau === 'leicht' ? [...gleicheSumme(r, [7, 8, 9]), r.wahl(paare(2, 4).filter(([p, q]) => p + q < 7))].slice(-3) : gleicheSumme(r, [9, 10, 11, 12, 13])
  const [e] = eins, s = e[0] + e[1]
  const [a, b] = r.wahl(paare(2, 8).filter(([p, q]) => p > q))
  const zwei = r.mischen<[number, number]>(niveau === 'schwer' ? [[a, -b], [-a, b], [a, b]] : r.wahl(AEHNLICH))
  const aufgaben: FelderAufgabe[] = [zuordnen(L, eins, [s, s])]
  if (niveau === 'leicht') { const l = gleicheSumme(r, [9, 10, 11]), [f] = l; aufgaben.push(zuordnen(M, l, [f[0] * f[1], f[0] + f[1]], { rede: 'Das sind drei neue Rechtecke. Schau die Zahlen genau an.' })) } else {
    const [f] = zwei, rest: [number, number] = niveau === 'schwer' ? [a - b, a * b] : [f[0] * f[1], f[0] + f[1]]
    aufgaben.push(zuordnen(M, zwei, rest, { rede: niveau === 'schwer' ? 'Jetzt kommen auch Klammern mit −. Achte auf die Zeichen.' : 'Das sind drei neue Rechtecke. Schau die Zahlen genau an.', ohneZeichnung: niveau === 'schwer' }))
  }
  const l = n + v.p, w = n + v.q
  aufgaben.push({ art: 'zahl', rede: `Jetzt kennst du auch ${v.L}.`, bild: niveau === 'leicht' ? felder(v) : zeilen(text(v), `${v.L} = ${n}`), geloest: zeilen(text(v), `${v.L} = ${n}: ${l} ⋅ ${w} = ${l * w}`), text: `Ein Rechteck ist ${gross(v)}. Wie gross ist seine Fläche für ${v.L} = ${n}?`, vor: 'Fläche: ', nach: '', richtig: l * w, fallen: wertFallen(v, n), tipp: 'Wie lang und wie breit ist das Rechteck mit dieser Zahl? Rechne dann Länge ⋅ Breite.', hinweise: ['Setze zuerst die Zahl ein. Wie lang und wie breit ist das Rechteck dann?', 'Rechne danach Länge ⋅ Breite.'], danach: `${l} ⋅ ${w} = ${l * w}` })
  if (niveau === 'schwer') aufgaben.push(satz(zeilen(flaechenAus(L, s, s)), `Diese Karte blieb am Anfang übrig. Woran siehst du, dass sie nicht zum Rechteck ${seite(L, e[0])} lang, ${seite(L, e[1])} breit gehört? Erkläre es in einem Satz.`, `Die letzte Zahl müsste ${e[0]} ⋅ ${e[1]} sein, also ${e[0] * e[1]}, denn eine Fläche ist Länge ⋅ Breite.`, 'Hier siehst du noch einmal eine Karte.'))
  return { rede: 'Hier siehst du drei Rechtecke mit ihren Seiten. Zu jedem gehört eine Fläche.', bildText: 'Drei Rechtecke mit angeschriebenen Seiten', aufgaben, lob: 'Merke dir: Die letzte Zahl entsteht durch Multiplizieren, die Zahl vor dem Buchstaben durch Zusammenzählen.' }
}
const wertFallen = (z: Zwei, n: number) => fallen((n + z.p) * (n + z.q), [[n * n + z.p * z.q, ZWEI_FELDER], [n + z.p + n + z.q, 'Das ist Länge und Breite zusammengezählt. Gesucht ist die Fläche.'], [2 * (n + z.p + n + z.q), 'Das ist der Umfang. Gesucht ist die Fläche.'], [n * n + z.p + z.q, 'Setze die Zahl in jede Klammer ein. Rechne jede Klammer für sich aus.'], [n + z.p, 'Das ist erst die Länge.'], [n + z.q, 'Das ist erst die Breite.']])

/* ═══════ Station 4: Rechteck gesucht ═══════ */
function gesucht(r: Zufall, niveau: Niveau): FelderStation {
  const [L, M, N] = buchstaben(r), [z, y, x, u] = waehle(r, niveau, [L, M, N, L], niveau === 'schwer' ? [0, 1, 2, 1] : [0, 0, 0, 0]), [NAME] = r.mischen(NAMEN)
  const stellen = (k: Zwei, mehr: Mehr = {}): FelderAufgabe => ({ art: 'seiten', ...k, ...(k.p * k.q < 0 ? { minus: true } : {}), bild: felder({ L: k.L, p: 1, q: 1 }, { term: `Gesucht: ${term(k)}` }), geloest: volleFelder(k, { term: danachVon(k) }), text: `Stelle beide Seiten ein, bis die Fläche ${term(k)} ist.`, tipp: '', hinweise: ['Schau zuerst auf das Feld ohne Buchstaben. Welche zwei Zahlen passen dazu?', `Es gibt mehrere Möglichkeiten. Nimm die, bei der auch die Felder mit ${k.L} stimmen.`], danach: danachVon(k), ...mehr })
  const klammern = (k: Zwei, mehr: Mehr = {}): FelderAufgabe => ({ art: 'klammern', ...k, bild: zeilen(term(k)), geloest: zeilen(`${term(k)} = ${text(k)}`), text: `Schreibe ${term(k)} als zwei Klammern.`, tipp: '', hinweise: [`Welche zwei Zahlen ergeben multipliziert ${stueck(k.p * k.q)}?`, `Prüfe bei jedem Paar, ob es zusammengezählt ${stueck(k.p + k.q)} ergibt.`], danach: `${term(k)} = ${text(k)}`, ...mehr })
  const luecke = (k: Zwei): FelderAufgabe => ({ art: 'zahl', rede: `${NAME} hat die Seiten auch gesucht, ist aber noch nicht fertig.`, bild: felder(k, { felder: [`${k.L}²`, '', '', String(k.p * k.q)], ohneZahl: 'q', term: `Fläche: ${term(k)}` }), geloest: volleFelder(k, { term: danachVon(k) }), text: `Das Rechteck ist ${seite(k.L, k.p)} lang. Welche Zahl fehlt in der Breite?`, vor: `Breite: ${k.L} + `, nach: '', richtig: k.q, fallen: fallen(k.q, [[k.p + k.q, `So viele ${k.L} sind es zusammen.`], [k.p * k.q, 'So gross ist das Feld ohne Buchstaben. Gesucht ist seine Breite.'], [k.p, 'Das ist die Zahl in der Länge.']]), tipp: `Das Feld ohne Buchstaben ist ${k.p * k.q} gross und ${k.p} lang. Wie breit ist es?`, hinweise: [`Wie gross ist das Feld ohne Buchstaben, und wie lang ist es?`, 'Teile seine Fläche durch seine Länge.'], danach: `${k.p * k.q} ÷ ${k.p} = ${k.q}` })
  const aufgaben: FelderAufgabe[] = [stellen(z), stellen(y, { rede: y.q < 0 ? 'Diesmal steht in einer Klammer ein −.' : 'Jetzt ist eine andere Fläche gesucht.' }),
    ...(niveau === 'leicht' ? [luecke(x)] : [klammern(x, { rede: 'Jetzt suchst du die Seiten ohne Bild.' }), klammern(u)])]
  if (niveau === 'schwer') aufgaben.push(satz(zeilen(`${term(z)} = ${text(z)}`), 'Wie findest du die beiden Zahlen in den Klammern? Erkläre dein Vorgehen.', `Ich suche zwei Zahlen, die multipliziert ${z.p * z.q} ergeben, und nehme das Paar, das zusammengezählt ${z.p + z.q} ergibt.`, 'Das war deine erste Fläche.'))
  return { rede: `Jetzt geht es umgekehrt. Du kennst die Fläche ${term(z)} und suchst die Seiten vom Rechteck.`, bildText: 'Ein Rechteck, dessen Seiten du einstellst', aufgaben, lob: 'Merke dir: Suche zwei Zahlen, die multipliziert die letzte Zahl ergeben und zusammengezählt die Zahl vor dem Buchstaben.' }
}

export interface FelderPlan { id: string; titel: string; bau: (r: Zufall, n: Niveau) => FelderStation }
export const STATIONEN_KLAMMERN: FelderPlan[] = [
  { id: 'kk1', titel: 'Vier Felder', bau: vierFelder },
  { id: 'kk2', titel: 'Jeder mit jedem', bau: jederMitJedem },
  { id: 'kk3', titel: 'Welches Rechteck passt?', bau: welchesRechteck },
  { id: 'kk4', titel: 'Rechteck gesucht', bau: gesucht },
]
export const ZIEL_KLAMMERN = 'tv-6-2-klammern'
export const MERKSATZ_KLAMMERN = 'Jeder Teil der ersten Klammer trifft jeden Teil der zweiten. Das gibt vier Felder, und die beiden Felder mit n zählst du zusammen.'

/* ═══════ Lernkontrolle ═══════ */
export function kontrolleKlammern(niveau: Niveau, r: Zufall, nr: number): KontrollAufgabe[] {
  const alle = r.mischen(VORRAT[niveau]), nimm = (k: number) => alle[(nr + k * 7) % alle.length], L = ['x', 'a', 'n'][nr % 3], M = ['n', 'x', 'a'][nr % 3]
  const zwei = (k: number, B: string, v: 0 | 1 | 2 = 0): Zwei => { const [p, q] = nimm(k); return { L: B, p: v === 2 ? -p : p, q: v === 1 ? -q : q } }
  const aus = (z: Zwei): AufgabeTeil => ({ frage: `Multipliziere aus: ${text(z)}. Eine Hochzahl tippst du mit ^, zum Beispiel x^2 für x².`, art: 'term', kurz: true, etikett: 'Term:', richtig: term(z), hinweise: ['Stell dir ein Rechteck mit diesen Seiten vor. Aus wie vielen Feldern besteht es?', 'Jeder Teil der ersten Klammer trifft jeden Teil der zweiten.', `Zwei Produkte haben ein ${z.L}: ${stueck(z.p, z.L)} und ${stueck(z.q, z.L)}. Fasse sie zusammen.`], fehler: flaechenFehler(z).map(([antwort, t]) => ({ antwort, text: t })) })
  const wert = (z: Zwei, n: number): AufgabeTeil => ({ frage: `Ein Rechteck ist ${gross(z)}. Wie gross ist seine Fläche für ${z.L} = ${n}?`, art: 'zahl', etikett: 'Fläche:', richtig: String((n + z.p) * (n + z.q)), hinweise: ['Setze zuerst die Zahl ein.', 'Wie lang und wie breit ist das Rechteck dann? Rechne Länge ⋅ Breite.', `Das Rechteck ist ${n + z.p} lang. Berechne jetzt die Breite.`], fehler: Object.entries(wertFallen(z, n)).map(([antwort, t]) => ({ antwort, text: t })) })
  const luecke = (z: Zwei): AufgabeTeil => ({ frage: `Ein Rechteck hat die Fläche ${term(z)}. Es ist ${seite(z.L, z.p)} lang und ${z.L}+__ breit. Welche Zahl fehlt?`, art: 'zahl', etikett: 'Zahl:', richtig: String(z.q), hinweise: ['Schau auf das Feld ohne Buchstaben. Aus welchen zwei Zahlen entsteht es?', 'Teile die letzte Zahl der Fläche durch die Zahl in der Länge.', `Das Feld ohne Buchstaben ist ${z.p * z.q} gross und ${z.p} lang.`], fehler: Object.entries(fallen(z.q, [[z.p + z.q, `So viele ${z.L} sind es zusammen.`], [z.p * z.q, 'So gross ist das Feld ohne Buchstaben. Gesucht ist seine Breite.'], [z.p, 'Das ist die Zahl in der Länge.'], [z.p * z.q - z.p, 'Die letzte Zahl entsteht durch Multiplizieren. Womit musst du sie teilen?']])).map(([antwort, t]) => ({ antwort, text: t })) })
  const n = [3, 4, 5, 10][nr % 4]
  if (niveau === 'leicht') return [{ id: 'k2', station: 'kk1', lernziel: ZIEL_KLAMMERN, titel: 'Klammer mal Klammer', teile: [aus(zwei(0, L)), wert(zwei(1, M), n)] }]
  const minus = niveau === 'schwer'
  return [
    { id: 'k3', station: 'kk2', lernziel: ZIEL_KLAMMERN, titel: 'Klammern ausmultiplizieren', teile: [aus(zwei(0, L)), aus(zwei(1, M, minus ? 1 : 0))] },
    { id: 'k4', station: 'kk4', lernziel: ZIEL_KLAMMERN, titel: 'Fläche und Seiten', teile: [wert(zwei(2, M, minus ? 1 : 0), minus ? 10 : n), luecke(zwei(3, L))] },
  ]
}
