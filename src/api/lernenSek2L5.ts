/* 2. Sek, Lektion 5 «Klammern und binomische Formeln». Schritt 1: Faktoren herausziehen. Schritt 2 (Klammer mal Klammer) steht in lernenSek2L5Klammer.ts, Schritt 3 (Klammer im Quadrat) in lernenSek2L5Quadrat.ts, Schritt 4 (Formeln geschickt nutzen) in lernenSek2L5Formeln.ts.
   Ein Term AL+B gehört zu zwei gleich breiten Rechtecken mit den Flächen AL und B. Ihre Breite ist die Zahl vor der Klammer, ihre Längen stehen in der Klammer.
   Bei AL−B fehlt am Ende vom ganzen Rechteck ein Stück. Alle Zahlen hängen vom Kind ab. */
import { hash, zufall } from './plaettchen'
import { klassenKind, PLATZ_MAX, type KontrollAufgabe, type Schritt, type Seeds, type StandSchritt, type Station } from './lernenL1'
import type { AufgabeTeil } from './types'
import { fallen, kombis, NAMEN, type Niveau, type Zufall } from './lernenSek2Basis'
import { figurTipp, teil } from './lernenSek2L4'
import { ggt } from './faktor'
import { kontrolleKlammern, STATIONEN_KLAMMERN, ZIEL_KLAMMERN, type FelderPlan } from './lernenSek2L5Klammer'
import { kontrolleFormelnNutzen, STATIONEN_FORMELN, ZIEL_FORMELN } from './lernenSek2L5Formeln'
import { kontrolleQuadrat, STATIONEN_QUADRAT, ZIEL_QUADRAT } from './lernenSek2L5Quadrat'
import { lesePoly, leseProdukt } from './termEingabe'

/* ---------- Bilder ---------- */
/** Zwei gleich breite Rechtecke. B < 0: Das zweite fehlt am Ende vom ersten */
export interface FaktorBild {
  art: 'faktor'
  L: string
  /** Flächen: A ⋅ L und B */
  A: number
  B: number
  /** Angeschriebene Breite, «?» = gesucht */
  breite?: number | '?'
  /** So breit ist es gezeichnet, wenn die Breite nicht angeschrieben ist */
  hoehe?: number
  /** Längen der zwei Rechtecke, «✗» = geht nicht auf */
  lang?: [string | undefined, string | undefined]
  /** Länge von der ganzen Fläche */
  ganz?: string
  /** Die Flächen sind noch nicht bekannt */
  leer?: boolean
  term?: string
  wert?: string
}
/** Nur ein Term, ohne Zeichnung */
export interface NurTermBild { art: 'nurTerm'; zeilen: string[]; wert?: string }
/** Drei Felder, in die man Karten legt */
export interface FaecherBild { art: 'faecher'; zeilen: string[] }
export type KlammerBilder = FaktorBild | NurTermBild | FaecherBild
export const FAECHER = ['Fertig', 'Geht noch weiter', 'Falsch']
export const BREITE_MAX = 12

/** g(aL+b). b kann negativ sein */
export interface Paar { g: number; a: number; b: number }
export const summe = (p: Paar, L: string) => teil(p.g * p.a, p.g * p.b, L)
export const produkt = (p: Paar, L: string) => `${p.g}(${teil(p.a, p.b, L)})`
export const faktorBild = (p: Paar, L: string, mehr: Partial<Omit<FaktorBild, 'art' | 'L' | 'A' | 'B'>> = {}): FaktorBild => ({ art: 'faktor', L, A: p.g * p.a, B: p.g * p.b, ...mehr })
/** Fertig angeschrieben */
export const faktorFertig = (p: Paar, L: string): FaktorBild => faktorBild(p, L, { breite: p.g, lang: [teil(p.a, 0, L), String(Math.abs(p.b))], ganz: teil(p.a, p.b, L), term: `${summe(p, L)} = ${produkt(p, L)}` })
/** So sieht das Bild aus, wenn das Kind diese Breite einstellt */
export function bildBeiBreite(b: FaktorBild, w: number): FaktorBild {
  const B = Math.abs(b.B), a = b.A % w === 0, z = B % w === 0
  return { ...b, breite: w, lang: [a ? teil(b.A / w, 0, b.L) : '✗', z ? String(B / w) : '✗'], wert: a && z ? 'Beide Längen gehen auf.' : a ? `${B} geht nicht auf.` : z ? `${b.A}${b.L} geht nicht auf.` : 'Keine Länge geht auf.' }
}

/* ---------- Aufgaben ---------- */
type Fallen = [string, string][]
export interface Karte { text: string; /** Nummer in FAECHER */ fach: number; tipp: string }
interface Grund extends StandSchritt { rede?: string; bild: KlammerBilder; geloest?: KlammerBilder }
export type KlammerAufgabe = Grund & (
  /** Die grösste Breite einstellen, bei der beide Längen aufgehen */
  | { art: 'breite'; g: number }
  /** Als g(aL+b) schreiben */
  | { art: 'faktor'; paar: Paar; L: string }
  | { art: 'term'; richtig: string; fallen: Fallen }
  | { art: 'zahl'; vor: string; nach: string; richtig: number; fallen: Record<number, string> }
  /** Karten in die drei Felder legen */
  | { art: 'ordnen'; karten: Karte[] }
  /** Einen eigenen Term erfinden, aus dem man genau die Zahl g herausziehen kann */
  | { art: 'eigen'; g: number; L: string; minus?: boolean; andere?: boolean }
  | { art: 'satz'; muster: string }
)
export interface KlammerStation { rede: string; bildText: string; aufgaben: KlammerAufgabe[]; lob: string; /** Zahlen für die Theorie */ faktor?: Paar }

export const NOCH_WEITER = 'Das stimmt, aber es geht noch weiter. Welche Zahl steckt noch in beiden Teilen der Klammer?'
const BEIDE = 'Multipliziere zur Kontrolle aus. Hast du beide Teile geteilt?'
export interface Rueckmeldung { text: string; /** Kein Fehler, nur noch nicht fertig */ kurz?: boolean }
/** Rückmeldung zu einem herausgezogenen Faktor. null: richtig */
export function faktorTipp(eingabe: string, p: Paar, L: string): Rueckmeldung | null {
  const fremd = eingabe.toLowerCase().match(/[a-z]/g)?.find((x) => x !== L), A = p.g * p.a, B = p.g * p.b
  if (fremd) return { text: `Der Buchstabe heisst hier ${L}, nicht ${fremd}.` }
  const e = leseProdukt(eingabe)
  if (!e) {
    const s = lesePoly(eingabe)
    if (s && s.a === p.a && s.b === p.b) return { text: 'Das steht in der Klammer. Welche Zahl gehört davor?', kurz: true }
    return { text: 'Schreibe zuerst eine Zahl und dann eine Klammer mit zwei Teilen.', kurz: true }
  }
  const { k, innen: { a, b } } = e, zuLang = (eingabe.match(/\((.*)\)/)?.[1].match(/[^+\-−\s]+/g)?.length ?? 0) > 2
  if (k * a === A && k * b === B) return k !== p.g ? { text: k === 1 ? 'Mit 1 vor der Klammer ändert sich nichts. Welche grössere Zahl steckt in beiden Teilen?' : NOCH_WEITER, kurz: true } : zuLang ? { text: 'Das stimmt. Schreibe die Klammer noch kürzer.', kurz: true } : null
  if (k === 0) return { text: 'Mit 0 vor der Klammer kommt 0 heraus.' }
  if (k * a === A && k * b === -B) return { text: 'Achte auf das Zeichen in der Klammer.' }
  if (A % k || B % k) return { text: `Steckt die ${k} wirklich in beiden Teilen?` }
  if ((k * a === A && b === B) || (k * b === B && a === A)) return { text: BEIDE }
  return { text: `Multipliziere zur Kontrolle aus. Kommt wieder ${teil(A, B, L)} heraus?` }
}
/** Rückmeldung zu einem erfundenen Term. null: passt */
export function eigenTipp(eingabe: string, g: number, L: string, minus = false, vorher: string[] = []): Rueckmeldung | null {
  const fremd = eingabe.toLowerCase().match(/[a-z]/g)?.find((x) => x !== L)
  if (fremd) return { text: `Der Buchstabe heisst hier ${L}, nicht ${fremd}.` }
  if (/[()]/.test(eingabe)) return { text: 'Schreibe den Term noch ohne Klammer.', kurz: true }
  const e = lesePoly(eingabe)
  if (!e || e.q || e.k || e.a <= 0 || !e.b) return { text: `Dein Term braucht zwei Teile: einen mit ${L} und eine Zahl.`, kurz: true }
  if (minus && e.b > 0) return { text: 'Diesmal soll zwischen den Teilen ein − stehen.', kurz: true }
  if (!minus && e.b < 0) return { text: 'Diesmal soll zwischen den Teilen ein + stehen.', kurz: true }
  const B = Math.abs(e.b), t = ggt(e.a, B)
  if (e.a % g && B % g) return { text: `Die ${g} steckt in keinem der beiden Teile.` }
  if (e.a % g) return { text: `Die ${g} steckt nicht in ${teil(e.a, 0, L)}.` }
  if (B % g) return { text: `Die ${g} steckt nicht in ${B}.` }
  if (t !== g) return { text: `Hier kannst du sogar eine grössere Zahl als ${g} herausziehen. Ändere einen Teil.` }
  return vorher.includes(teil(e.a, e.b, L)) ? { text: 'Diesen Term hattest du schon. Erfinde einen anderen.', kurz: true } : null
}
/** Der eingetippte Term, ordentlich geschrieben */
export const ordentlich = (eingabe: string, L: string) => { const e = lesePoly(eingabe); return e ? teil(e.a, e.b, L) : eingabe }
export const paarAus = (term: string): Paar => { const e = lesePoly(term)!, g = ggt(e.a, Math.abs(e.b)); return { g, a: e.a / g, b: e.b / g } }
export const eigenLoesung = (g: number, L: string, minus = false, vorher: string[] = []) => [[2, 3], [3, 2], [4, 3], [5, 2]].map(([a, b]) => summe({ g, a, b: minus ? -b : b }, L)).find((t) => !vorher.includes(t))!
/** Rückmeldung zur eingestellten Breite. null: richtig */
export function breiteTipp(w: number, b: FaktorBild, g: number): string | null {
  if (w === g) return null
  const B = Math.abs(b.B)
  return b.A % w === 0 && B % w === 0 ? 'Beide Längen gehen auf. Geht es auch mit einer grösseren Breite?' : 'Bei dieser Breite geht nicht jede Länge auf. Unter beiden Rechtecken muss eine Länge stehen.'
}

const buchstaben = (r: Zufall) => r.mischen(['a', 'x', 'n'])
const teilerfremd = (l: number[][]): Paar[] => l.filter(([, a, b]) => ggt(a, b) === 1).map(([g, a, b]) => ({ g, a, b }))
const VORRAT: Record<Niveau, Paar[]> = {
  leicht: teilerfremd(kombis([[2, 6], [1, 5], [2, 7]], (g, a, b) => g * a <= 30 && g * b <= 36 && a !== b)),
  mittel: teilerfremd(kombis([[3, 9], [1, 6], [2, 8]], (g, a, b) => g * a <= 54 && g * b <= 56 && a !== b)),
  schwer: teilerfremd(kombis([[6, 12], [2, 9], [2, 9]], (g, a, b) => g * a <= 108 && g * b <= 108 && a !== b)),
}
/** In der Zahl vor der Klammer steckt noch eine kleinere: Man kann also zu früh aufhören */
const zusammengesetzt = (g: number) => [4, 6, 8, 9, 10, 12].includes(g)
/** Paare mit lauter verschiedenen Zahlen vor der Klammer */
function waehle(r: Zufall, niveau: Niveau, passt: ((p: Paar) => boolean)[], meide: number[] = []): Paar[] {
  const weg = [...meide]
  return passt.map((f) => { const p = r.wahl(VORRAT[niveau].filter((x) => f(x) && !weg.includes(x.g))); weg.push(p.g); return p })
}
const immer = () => true
const minus = (p: Paar): Paar => ({ ...p, b: -p.b })
const HINWEISE = ['Welche Zahlen stecken in beiden Teilen?', 'Nimm die grösste davon. Teile dann beide Teile durch diese Zahl.']
const nurTerm = (...zeilen: string[]): NurTermBild => ({ art: 'nurTerm', zeilen })
const probe = (p: Paar, L: string) => `${produkt(p, L)}, denn ${p.g * p.a}${L} ÷ ${p.g} = ${teil(p.a, 0, L)} und ${p.g * Math.abs(p.b)} ÷ ${p.g} = ${Math.abs(p.b)}`
type Mehr = { rede?: string; text?: string; hinweise?: string[] }
/** Die grösste Zahl herausziehen. ohne: kein Bild dazu */
const ziehen = (p: Paar, L: string, mehr: Mehr & { ohne?: boolean; bild?: KlammerBilder } = {}): KlammerAufgabe => {
  const { ohne, ...m } = mehr
  return { art: 'faktor', paar: p, L, bild: ohne ? nurTerm(summe(p, L)) : faktorBild(p, L, { breite: '?', hoehe: 5, term: summe(p, L) }), geloest: ohne ? nurTerm(`${summe(p, L)} = ${produkt(p, L)}`) : faktorFertig(p, L), text: `Ziehe aus ${summe(p, L)} die grösste mögliche Zahl heraus. Schreibe den ganzen Term mit Klammer.`, tipp: HINWEISE[0], hinweise: HINWEISE, danach: probe(p, L), ...m }
}
const breite = (p: Paar, L: string, mehr: Mehr = {}): KlammerAufgabe => ({ art: 'breite', g: p.g, bild: faktorBild(p, L), geloest: faktorBild(p, L, { breite: p.g, lang: [teil(p.a, 0, L), String(Math.abs(p.b))], wert: 'Beide Längen gehen auf.' }), text: 'Stelle die grösste Breite ein, bei der beide Längen aufgehen.', tipp: '', hinweise: ['Verändere die Breite und schau, wann unter beiden Rechtecken eine Länge steht.', 'Geht es auf, probierst du noch grössere Breiten.'], danach: `Die ${p.g} ist die grösste Zahl, die in ${p.g * p.a}${L} und in ${p.g * Math.abs(p.b)} steckt.`, ...mehr })
/** Typische falsche Längen: nur ein Teil geteilt oder beides zusammengezählt */
const laengenFallen = (p: Paar, L: string): Fallen => {
  const A = p.g * p.a, B = p.g * p.b, l: Fallen = [[teil(p.a, B, L), `Hast du auch ${Math.abs(B)} durch ${p.g} geteilt?`], [teil(A, p.b, L), `Hast du auch ${A}${L} durch ${p.g} geteilt?`], [teil(A, B, L), 'Das ist die Fläche. Gesucht ist die Länge.'], [teil(p.a, -p.b, L), 'Achte auf das Zeichen zwischen den Teilen.'], ...(p.b > 0 ? [[teil(p.a + p.b, 0, L), `${p.b} hat kein ${L}. Die beiden Teile bleiben getrennt.`]] as Fallen : [])]
  return l
}
const laenge = (p: Paar, L: string, text: string, bild: KlammerBilder, mehr: Mehr = {}): KlammerAufgabe => ({ art: 'term', bild, geloest: bild.art === 'faktor' ? { ...faktorFertig(p, L), term: undefined } : nurTerm(`Länge: ${teil(p.a, p.b, L)}`), text, richtig: teil(p.a, p.b, L), fallen: laengenFallen(p, L), tipp: 'Teile jeden Teil der Fläche durch die Breite.', hinweise: ['Fläche ÷ Breite ergibt die Länge.', 'Teile zuerst den Teil mit dem Buchstaben und dann die Zahl.'], danach: `${p.g * p.a}${L} ÷ ${p.g} = ${teil(p.a, 0, L)} und ${p.g * Math.abs(p.b)} ÷ ${p.g} = ${Math.abs(p.b)}, also ${teil(p.a, p.b, L)}`, ...mehr })
const satz = (bild: KlammerBilder, text: string, muster: string, rede?: string): KlammerAufgabe => ({ art: 'satz', rede, bild, text, tipp: '', hinweise: [], danach: '', muster })

/* ═══════ Station 1: Gemeinsame Breite (gleiche Rechtecke wie die Theorie) ═══════ */
function gemeinsam(r: Zufall, niveau: Niveau): KlammerStation {
  const [L] = buchstaben(r).filter((x) => x !== 'n'), p = r.wahl(VORRAT[niveau === 'leicht' ? 'leicht' : 'mittel'].filter((x) => x.g <= (niveau === 'leicht' ? 5 : 6) && x.g !== x.b && x.g !== x.a && x.a > 1 && x.a < 5)), [q0] = waehle(r, niveau, [(x) => zusammengesetzt(x.g) && x.a > 1], [p.g]), q = niveau === 'schwer' ? minus(q0) : q0
  const zwei = niveau === 'schwer' ? `Hier fehlt am Ende vom Rechteck ein Stück. Das ganze Rechteck hat die Fläche ${q.g * q.a}${L}, das fehlende Stück hat die Fläche ${-q.g * q.b}.` : 'Das sind zwei neue Rechtecke. Auch sie sind gleich breit.'
  const aufgaben: KlammerAufgabe[] = [
    breite(p, 'n'),
    laenge(p, 'n', 'Wie lang sind beide Rechtecke zusammen? Schreibe einen Term.', faktorBild(p, 'n', { breite: p.g }), { hinweise: ['Wie lang ist jedes Rechteck einzeln?', 'Teile jede Fläche durch die Breite. Zähle die Längen dann zusammen.'] }),
    breite(q, L, { rede: zwei, ...(niveau === 'schwer' ? { text: 'Stelle die grösste Breite ein, bei der beide Längen aufgehen. Das fehlende Stück zählt auch.' } : {}) }),
    niveau === 'leicht' ? laenge(q, L, 'Wie lang sind beide Rechtecke zusammen? Schreibe einen Term.', faktorBild(q, L, { breite: q.g }))
      : ziehen(q, L, { bild: faktorBild(q, L, { breite: q.g, lang: [teil(q.a, 0, L), String(Math.abs(q.b))] }), text: 'Schreibe die Fläche als Breite vor einer Klammer. In der Klammer steht die Länge.', hinweise: ['Welche Zahl ist die Breite? Sie steht vor der Klammer.', 'In die Klammer kommen beide Längen, mit dem Zeichen dazwischen.'] }),
  ]
  if (niveau === 'schwer') aufgaben.push(satz(faktorFertig(p, 'n'), `Warum muss die Zahl vor der Klammer in beiden Teilen stecken? Erkläre es in einem Satz.`, 'Beide Rechtecke haben die gleiche Breite, darum muss man beide Flächen durch diese Zahl teilen können.', 'Hier siehst du noch einmal die ersten Rechtecke.'))
  return { faktor: p, rede: `Das sind die Rechtecke aus der Theorie. Ihre Flächen sind ${p.g * p.a}n und ${p.g * p.b}.`, bildText: 'Zwei gleich breite Rechtecke nebeneinander', aufgaben, lob: 'Merke dir: Die gemeinsame Breite steht vor der Klammer.' }
}

/* ═══════ Station 2: Vor die Klammer ═══════ */
function vorKlammer(r: Zufall, niveau: Niveau): KlammerStation {
  const [L, M, N] = buchstaben(r)
  if (niveau === 'leicht') {
    const [p, q, s] = waehle(r, niveau, [(x) => !zusammengesetzt(x.g), (x) => zusammengesetzt(x.g), immer])
    return { rede: 'Die Zahl vor der Klammer ist die Breite. In der Klammer steht die ganze Länge.', bildText: 'Zwei gleich breite Rechtecke', aufgaben: [ziehen(p, L), ziehen(q, M, { rede: 'Das sind zwei neue Rechtecke.' }), laenge(s, N, `Ein Rechteck hat die Fläche ${summe(s, N)} und ist ${s.g} breit. Wie lang ist es?`, faktorBild(s, N, { breite: s.g }), { rede: 'Hier kennst du die Breite schon.' })], lob: 'Merke dir: Teile beide Teile durch die Zahl vor der Klammer.' }
  }
  const [p, q, s, t] = waehle(r, niveau, [niveau === 'schwer' ? (x) => zusammengesetzt(x.g) : immer, niveau === 'schwer' ? immer : (x) => zusammengesetzt(x.g) && x.a > 1, (x) => zusammengesetzt(x.g) && x.a > 1, immer])
  const aufgaben: KlammerAufgabe[] = niveau === 'mittel' ? [
    ziehen(p, L),
    ziehen(minus(q), M, { rede: `Hier fehlt am Ende vom Rechteck ein Stück mit der Fläche ${q.g * q.b}.` }),
    ziehen(s, N, { ohne: true, rede: 'Jetzt kommt ein Term ohne Bild.' }),
  ] : [
    ziehen(p, L, { ohne: true }), ziehen(minus(q), M, { ohne: true }), ziehen(minus(s), N, { ohne: true }),
  ]
  const u = niveau === 'schwer' ? minus(t) : t
  aufgaben.push(laenge(u, L, `Ein Rechteck hat die Fläche ${summe(u, L)} und ist ${u.g} breit. Wie lang ist es?`, nurTerm(`Fläche: ${summe(u, L)}`, `Breite: ${u.g}`)))
  if (niveau === 'schwer') aufgaben.push(satz(nurTerm(`${summe(p, L)} = ${produkt(p, L)}`), 'Wie kontrollierst du, ob dein Term mit der Klammer stimmt? Erkläre es in einem Satz.', 'Ich multipliziere die Klammer wieder aus und schaue, ob der erste Term herauskommt.', 'Das war dein erster Term.'))
  return { rede: niveau === 'schwer' ? 'Jetzt gibt es keine Bilder mehr. Stell dir die zwei Rechtecke selbst vor.' : 'Die Zahl vor der Klammer ist die Breite. In der Klammer steht die ganze Länge.', bildText: niveau === 'schwer' ? 'Ein Term' : 'Zwei gleich breite Rechtecke', aufgaben, lob: 'Merke dir: Teile beide Teile durch die Zahl vor der Klammer. Multipliziere zur Kontrolle aus.' }
}

/* ═══════ Station 3: Fertig oder nicht? ═══════ */
const teilerVon = (g: number) => Array.from({ length: g }, (_, i) => i + 1).filter((d) => d > 1 && d < g && g % d === 0)
function karten(r: Zufall, p: Paar, L: string, mitZweitem: boolean): Karte[] {
  const [d, e] = r.mischen(teilerVon(p.g)), klein = (x: number): Karte => ({ text: produkt({ g: x, a: (p.g / x) * p.a, b: (p.g / x) * p.b }, L), fach: 1, tipp: 'Multipliziere aus. Stimmt es? Dann schau, ob in beiden Teilen der Klammer noch eine Zahl steckt.' })
  const falsch = 'Multipliziere aus. Kommt wieder der ganze Term heraus?'
  return r.mischen<Karte>([
    { text: produkt(p, L), fach: 0, tipp: 'Multipliziere aus. Steckt in beiden Teilen der Klammer noch eine Zahl?' },
    klein(d), ...(mitZweitem && e ? [klein(e)] : []),
    { text: produkt({ ...p, b: p.g * p.b }, L), fach: 2, tipp: falsch },
    { text: produkt(r.wahl([{ ...p, a: p.g * p.a }, { g: d, a: p.a, b: (p.g / d) * p.b }]), L), fach: 2, tipp: falsch },
  ])
}
function fertig(r: Zufall, niveau: Niveau): KlammerStation {
  const [L, M, N] = buchstaben(r), [p, q0, s0] = r.mischen(VORRAT[niveau].filter((x) => zusammengesetzt(x.g) && x.a > 1)).filter((x, i, l) => niveau === 'leicht' || l.findIndex((y) => y.g === x.g) === i), q = niveau === 'leicht' ? q0 : minus(q0), s = niveau === 'schwer' ? minus(s0) : s0
  const ordnen = (x: Paar, B: string, mehr: Mehr = {}): KlammerAufgabe => ({ art: 'ordnen', karten: karten(r, x, B, niveau === 'schwer'), bild: { art: 'faecher', zeilen: [summe(x, B)] }, text: `Was wurde aus ${summe(x, B)} gemacht? Zieh jede Karte in ihr Feld oder tippe Karte und Feld an.`, tipp: '', hinweise: ['Multipliziere jede Klammer aus. Kommt der Term nicht heraus, ist die Karte falsch.', 'Stimmt eine Karte, schaust du in die Klammer. Steckt dort noch eine Zahl in beiden Teilen?'], danach: `Fertig ist nur ${produkt(x, B)}.`, ...mehr })
  const d = r.wahl(teilerVon(s.g)), offen = produkt({ g: d, a: (s.g / d) * s.a, b: (s.g / d) * s.b }, N), [NAME] = r.mischen(NAMEN)
  const aufgaben: KlammerAufgabe[] = [
    ordnen(p, L), ordnen(q, M, { rede: niveau === 'leicht' ? 'Jetzt kommt ein neuer Term.' : 'Bei diesem Term steht ein − zwischen den Teilen.' }),
    ziehen(s, N, { rede: `${NAME} hat aus ${summe(s, N)} den Term ${offen} gemacht. Das stimmt, aber es geht noch weiter.`, bild: nurTerm(`${summe(s, N)} = ${offen}`), text: 'Mach den Term fertig. Schreibe die grösste mögliche Zahl vor die Klammer.', hinweise: ['Welche Zahl steckt noch in beiden Teilen der Klammer?', 'Zieh auch diese Zahl heraus. Beide Zahlen zusammen kommen mit ⋅ vor die Klammer.'] }),
  ]
  if (niveau === 'schwer') aufgaben.push(satz(nurTerm(`${summe(s, N)} = ${offen}`), `Woran erkennst du, dass ${offen} noch nicht fertig ist? Erkläre es in einem Satz.`, `In beiden Teilen der Klammer steckt noch die ${s.g / d}, darum kann man noch weiter herausziehen.`, `Hier siehst du noch einmal den Term von ${NAME}.`))
  return { rede: 'Einige Kinder haben aus diesem Term eine Zahl herausgezogen. Nicht alle sind fertig, und nicht alle haben richtig gerechnet.', bildText: 'Drei Felder für die Karten', aufgaben, lob: 'Merke dir: Fertig bist du, wenn in der Klammer keine Zahl mehr in beiden Teilen steckt.' }
}

/* ═══════ Station 4: Eigene Terme ═══════ */
function eigene(r: Zufall, niveau: Niveau): KlammerStation {
  const [L, M] = buchstaben(r), [g, h] = r.mischen({ leicht: [2, 3, 4, 5, 6], mittel: [4, 5, 6, 7, 8, 9], schwer: [6, 7, 8, 9, 12] }[niveau]), [p] = waehle(r, niveau, [(x) => x.a > 1], [g, h]), [NAME] = r.mischen(NAMEN), z = niveau === 'leicht' ? p : minus(p), A = z.g * z.a, B = z.g * Math.abs(z.b)
  const eigen = (zahl: number, B: string, text: string, mehr: Mehr & { minus?: boolean; andere?: boolean } = {}): KlammerAufgabe => ({ art: 'eigen', g: zahl, L: B, bild: { art: 'faktor', L: B, A: 0, B: mehr.minus ? -1 : 1, leer: true, breite: zahl }, text, tipp: '', hinweise: ['Was könnte in der Klammer stehen? Wähle zwei Längen.', `Multipliziere beide Längen mit ${zahl}. In der Klammer darf keine Zahl mehr in beiden Teilen stecken.`], danach: '', ...mehr })
  const aufgaben: KlammerAufgabe[] = [
    eigen(g, L, `Erfinde einen Term mit ${L}, aus dem du höchstens die ${g} herausziehen kannst. Schreibe ihn ohne Klammer.`),
    eigen(g, L, `Erfinde noch einen anderen Term mit ${L}, aus dem du höchstens die ${g} herausziehen kannst.`, { andere: true }),
    eigen(h, M, `Erfinde einen Term mit ${M}${niveau === 'leicht' ? '' : ' und einem −'}, aus dem du höchstens die ${h} herausziehen kannst.`, { rede: `Jetzt ist die Breite ${h}, und der Buchstabe heisst ${M}.${niveau === 'leicht' ? '' : ' Am Ende vom Rechteck fehlt ein Stück.'}`, ...(niveau === 'leicht' ? {} : { minus: true }) }),
    { art: 'zahl', rede: `${NAME} hat auch einen Term erfunden.`, vor: 'Es ist die ', nach: '.', bild: nurTerm(summe(z, L)), geloest: nurTerm(`${summe(z, L)} = ${produkt(z, L)}`), text: 'Welche Zahl kannst du hier höchstens herausziehen?', richtig: z.g, fallen: fallen(z.g, [[1, 'Die 1 steckt in jeder Zahl. Gesucht ist die grösste.'], ...teilerVon(z.g).map((d): [number, string] => [d, `Die ${d} steckt in beiden Teilen. Gibt es noch eine grössere Zahl?`]), [z.a, `Teile beide Teile durch ${z.a}. Geht es auf?`], [Math.abs(z.b), `Teile beide Teile durch ${Math.abs(z.b)}. Geht es auf?`], [A, `So viele ${L} sind es. Steckt diese Zahl auch im anderen Teil?`], [B, `Steckt diese Zahl auch in ${A}${L}?`]]), tipp: 'Die Zahl muss in beiden Teilen stecken.', hinweise: HINWEISE.slice(0, 1).concat(`Prüfe die Zahlen, die in ${Math.min(A, B)} stecken, von gross nach klein.`), danach: probe(z, L) },
  ]
  if (niveau === 'schwer') aufgaben.push(satz(nurTerm(`Zahl vor der Klammer: ${g}`), `Wie erfindest du einen Term, aus dem man höchstens die ${g} herausziehen kann? Erkläre deinen Trick.`, `Ich wähle für die Klammer zwei Teile, in denen keine gemeinsame Zahl steckt, und multipliziere beide mit ${g}.`, 'Denk noch einmal an deine ersten zwei Terme.'))
  return { rede: `Jetzt erfindest du die Rechtecke selbst. Beide sind ${g} breit.`, bildText: 'Zwei Rechtecke, deren Flächen du selbst wählst', aufgaben, lob: 'Merke dir: Zu jeder Zahl vor der Klammer gibt es viele Terme.' }
}

/* ═══════ Schritte der Lektion ═══════ */
interface Plan { id: string; titel: string; bau: (r: Zufall, n: Niveau) => KlammerStation }
const STATIONEN_1: Plan[] = [
  { id: 'kf1', titel: 'Gemeinsame Breite', bau: gemeinsam },
  { id: 'kf2', titel: 'Vor die Klammer', bau: vorKlammer },
  { id: 'kf3', titel: 'Fertig oder nicht?', bau: fertig },
  { id: 'kf4', titel: 'Eigene Terme', bau: eigene },
]
export const ZIEL_FAKTOR = 'tv-6-3'
export const MERKSATZ_FAKTOR = 'Suche die grösste Zahl, die in beiden Teilen steckt, und schreibe sie vor die Klammer. Zur Kontrolle multiplizierst du aus.'
export function formelnNiveau(niveau: Niveau, kind: string, seeds: Seeds = {}): Schritt[] {
  const r = (id: string) => zufall(hash(`${kind}|s2l5-${id}-${niveau}|${seeds[id] ?? 1}`))
  const stationen = (plan: Plan[], lernziel: string): Station[] => plan.map((s) => ({ id: s.id, titel: s.titel, lernziel, klammer: s.bau(r(s.id), niveau) }))
  const mitFeldern = (plan: FelderPlan[], lernziel: string): Station[] => plan.map((s) => ({ id: s.id, titel: s.titel, lernziel, felder: s.bau(r(s.id), niveau) }))
  return [
    { id: 'schritt-1', lernziel: ZIEL_FAKTOR, titel: 'Faktoren herausziehen', stationen: stationen(STATIONEN_1, ZIEL_FAKTOR), zusammenfassung: ['Suche die grösste Zahl, die in beiden Teilen steckt, und schreibe sie vor die Klammer.', 'Zur Kontrolle multiplizierst du aus.'] },
    { id: 'schritt-2', lernziel: ZIEL_KLAMMERN, titel: 'Klammer mal Klammer', stationen: mitFeldern(STATIONEN_KLAMMERN, ZIEL_KLAMMERN), zusammenfassung: ['Jeder Teil der ersten Klammer trifft jeden Teil der zweiten. Das gibt vier Felder.', 'Die beiden Felder mit dem Buchstaben fasst du zusammen.'] },
    { id: 'schritt-3', lernziel: ZIEL_QUADRAT, titel: 'Klammer im Quadrat', stationen: mitFeldern(STATIONEN_QUADRAT, ZIEL_QUADRAT), zusammenfassung: ['Ein Quadrat mit einer Summe als Seite besteht aus zwei Quadraten und zwei gleichen Stücken.', 'Vergiss die beiden Stücke in der Mitte nicht.'] },
    ...(niveau === 'leicht' ? [] : [{ id: 'schritt-4', lernziel: ZIEL_FORMELN, titel: 'Formeln geschickt nutzen', stationen: mitFeldern(STATIONEN_FORMELN, ZIEL_FORMELN), zusammenfassung: ['Suche zuerst eine runde Zahl und dann die Formel, die dazu passt.', 'Sind zwei Zahlen gleich weit von der runden Zahl entfernt, rechnest du grosses Quadrat − kleines Quadrat.'] }]),
  ]
}

/* ═══════ Lernkontrolle: leicht eine Aufgabe pro Schritt, mittel und schwer zwei ═══════ */
export function kontrolleFormeln(niveau: Niveau, kind: string, samen = 1, platz?: number, klasse?: string): KontrollAufgabe[] {
  const wurzel = platz !== undefined && klasse ? `klasse-${klasse}` : kind
  return [...kontrolleFaktor(niveau, wurzel, samen, platz ?? 0), ...kontrolleKlammern(niveau, zufall(hash(`${wurzel}|kontrolleKlammern|${samen}`)), hash(`${wurzel}#klammern#${samen}`) + (platz ?? 0)), ...kontrolleQuadrat(niveau, hash(`${wurzel}#quadrat#${samen}`) + (platz ?? 0)), ...kontrolleFormelnNutzen(niveau, hash(`${wurzel}#formeln#${samen}`) + (platz ?? 0))]
}
function kontrolleFaktor(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  const r = zufall(hash(`${wurzel}|mischenS2L5|${samen}`)), nr = hash(`${wurzel}#kontrolleS2L5#${samen}`) + platz, nimm = (f: (p: Paar) => boolean) => { const l = r.mischen(VORRAT[niveau].filter(f)); return l[nr % l.length] }
  const L = ['n', 'a', 'x'][nr % 3], M = ['a', 'x', 'n'][nr % 3]
  /** Falsche Antworten, wie sie auch in den Stationen vorkommen */
  const fehlerVon = (p: Paar, B: string) => [
    ...teilerVon(p.g).map((d): [string, string] => [produkt({ g: d, a: (p.g / d) * p.a, b: (p.g / d) * p.b }, B), NOCH_WEITER]),
    [produkt({ ...p, b: p.g * p.b }, B), BEIDE], [produkt({ ...p, a: p.g * p.a }, B), BEIDE], [produkt({ ...p, b: -p.b }, B), 'Achte auf das Zeichen in der Klammer.'], [teil(p.a, p.b, B), 'Das steht in der Klammer. Welche Zahl gehört davor?'],
  ].map(([antwort, text]) => ({ antwort, text }))
  const dritter = (p: Paar, B: string) => `Welche Zahlen stecken in ${p.g * Math.abs(p.b)}? Prüfe bei jeder, ob sie auch in ${p.g * p.a}${B} steckt.`
  const heraus = (p: Paar, B: string): AufgabeTeil => ({ frage: `Ziehe aus ${summe(p, B)} die grösste mögliche Zahl heraus. Wie heisst der Term mit Klammer?`, art: 'term', etikett: 'Term:', richtig: produkt(p, B), hinweise: [HINWEISE[0], HINWEISE[1], dritter(p, B)], fehler: fehlerVon(p, B) })
  const lang = (p: Paar, B: string): AufgabeTeil => ({ frage: `Ein Rechteck hat die Fläche ${summe(p, B)} und ist ${p.g} breit. Wie heisst der Term für die Länge?`, art: 'term', etikett: 'Länge:', richtig: teil(p.a, p.b, B), hinweise: ['Fläche ÷ Breite ergibt die Länge.', 'Teile jeden Teil der Fläche durch die Breite.', `Beginne mit ${p.g * p.a}${B} ÷ ${p.g}.`], fehler: laengenFallen(p, B).map(([antwort, text]) => ({ antwort, text })) })
  if (niveau === 'leicht') return [{ id: 'k1', station: 'kf2', lernziel: ZIEL_FAKTOR, titel: 'Faktoren herausziehen', teile: [heraus(nimm(immer), L), lang(nimm(immer), M)] }]
  const p = nimm(immer), q = nimm((x) => x.a > 1), s = nimm(immer), t = nimm((x) => zusammengesetzt(x.g) && x.a > 1), v = niveau === 'schwer' ? minus(t) : t, d = teilerVon(t.g)[nr % teilerVon(t.g).length], offen = produkt({ g: d, a: (t.g / d) * v.a, b: (t.g / d) * v.b }, M), NAME = NAMEN[nr % NAMEN.length]
  return [
    { id: 'k1', station: 'kf2', lernziel: ZIEL_FAKTOR, titel: 'Vor die Klammer', teile: [heraus(p, L), heraus(minus(q), M)] },
    { id: 'k2', station: 'kf3', lernziel: ZIEL_FAKTOR, titel: 'Länge und fertiger Term', teile: [
      lang(niveau === 'schwer' ? minus(s) : s, L),
      { ...heraus(v, M), frage: `${NAME} schreibt ${summe(v, M)} = ${offen}. Das stimmt, aber es geht noch weiter. Wie heisst der fertige Term?`, hinweise: ['Welche Zahl steckt noch in beiden Teilen der Klammer?', 'Zieh auch diese Zahl heraus. Beide Zahlen zusammen kommen mit ⋅ vor die Klammer.', `In ${d}(…) hat ${NAME} erst die ${d} herausgezogen. Teile beide Teile der Klammer weiter.`] },
    ] },
  ]
}

/** Stimmt eine eingetippte Länge? Gleiche Regeln wie bei den Figuren */
export const laengeTipp = figurTipp

/* Jeder Platz in der Klasse bekommt pro Station eine eigene Aufgabe (wie in den anderen Lektionen) */
const CACHE = new Map<string, Record<string, number[]>>()
export function seedsFuerPlatzFormeln(niveau: Niveau, klasse: string, platz: number): Seeds {
  const ck = `${niveau}|${klasse}`
  let liste = CACHE.get(ck)
  if (!liste) {
    liste = {}
    const start = hash(`platzS2L5|${klasse}|${niveau}`) % 100000, kind = klassenKind(klasse)
    const gesehen: Record<string, Set<string>> = {}
    const ids = formelnNiveau(niveau, kind).flatMap((s) => s.stationen.map((st) => st.id))
    for (let i = 0; i < 900 && ids.some((id) => (liste![id]?.length ?? 0) < PLATZ_MAX); i++) {
      const samen = start + i + 1
      for (const s of formelnNiveau(niveau, kind, Object.fromEntries(ids.map((id) => [id, samen])))) for (const st of s.stationen) {
        const g = (gesehen[st.id] ??= new Set()), l = (liste[st.id] ??= []), schluessel = JSON.stringify(st)
        if (l.length >= PLATZ_MAX || g.has(schluessel)) continue
        g.add(schluessel); l.push(samen)
      }
    }
    CACHE.set(ck, liste)
  }
  return Object.fromEntries(Object.entries(liste).map(([id, l]) => [id, l[platz % l.length]]))
}
