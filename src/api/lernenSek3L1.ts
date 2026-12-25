/* 3. Sek, Lektion 1 «Potenzen in Termen». Schritt 1: Hochzahlen verstehen.
   Eine Potenz ist eine Kette: a³ = a ⋅ a ⋅ a. Einstieg: Eine Nachricht, die jedes Kind an gleich viele neue Kinder weiterschickt. Alle Zahlen hängen vom Kind ab. */
import { hash, zufall } from './plaettchen'
import { klassenKind, PLATZ_MAX, type KontrollAufgabe, type Schritt, type Seeds, type StandSchritt, type Station } from './lernenL1'
import type { AufgabeTeil } from './types'
import { fallen, NAMEN, ohne, type Niveau, type Zufall } from './lernenSek2Basis'
import { kontrolleMal, STATIONEN_MAL, ZIEL_MAL, type PaarKarte } from './lernenSek3L1Mal'
import { kontrolleHoch, STATIONEN_HOCH, ZIEL_HOCH, type Pack, type Stellen } from './lernenSek3L1Hoch'
import { kontrolleTeilen, STATIONEN_TEILEN, ZIEL_TEILEN, type BruchBild, type LueckenZeile, type Teilung, type WegTeil } from './lernenSek3L1Teilen'
import { normiereTerm } from './termEingabe'
import { hoch } from './termRechner'

/* ---------- Bilder ---------- */
/** Eine Nachricht verbreitet sich: pro Runde eine Zeile mit Punkten, ein Punkt ist ein Kind */
export interface NachrichtBild {
  art: 'nachricht'
  wer: string
  /** So viele neue Kinder pro Kind */
  b: number
  /** So viele Runden sind schon zu sehen, für so viele hat es Platz */
  runden: number
  platz: number
  /** Runde → Zahl der Kinder oder «?» */
  zahlen?: Record<number, number | '?'>
  hell?: number
  term?: string
}
/** Eine Kette aus Karten. zeichen fehlt: noch nicht gewählt */
export interface KettenBild { art: 'kette'; teile: string[]; zeichen?: Zeichen; /** Steht unter der Klammer */ kurz?: string; titel?: string }
/** Nur Text, zum Beispiel über den Karten */
export interface TitelBild { art: 'titel'; zeilen: string[] }
/** Eine Kette mit e gleichen Buchstaben, davor vielleicht eine Zahl */
export interface KettenTeil { e: number; k?: number }
/** Mehrere Ketten, jede in ihrer Farbe. zusammen: Sie hängen aneinander, ein ⋅ steht dazwischen */
export interface KettenPaarBild { art: 'ketten'; b: string; teile: KettenTeil[]; zusammen: boolean; /** Steht unter der Klammer: das Ergebnis oder eine Frage */ kurz?: string; titel?: string; /** Gleiche Päckchen: Jede Kette liegt in einem eigenen Kasten */ pack?: boolean; /** So viele Päckchen (oder Karten) haben Platz: Das Bild springt nicht, wenn etwas dazukommt */ raum?: number }
export type Zeichen = '⋅' | '+'
export type PotenzBilder = NachrichtBild | KettenBild | KettenPaarBild | TitelBild | BruchBild

export const pot = (b: string | number, e: number) => `${b}${hoch(e)}`
export const kette = (b: string | number, e: number, z: Zeichen = '⋅') => Array.from({ length: e }, () => b).join(z === '⋅' ? ' ⋅ ' : '+')

/* ---------- Aufgaben ---------- */
/** Eine Potenz, mit oder ohne Zahl davor: k ⋅ b hoch e */
export interface Potenz { k: number; b: string; e: number }
export const potText = (p: Potenz) => `${p.k === 1 ? '' : p.k}${pot(p.b, p.e)}`
export interface FachKarte { text: string; fach: 0 | 1; tipp: string }
export interface WertKarte { text: string; richtig: number; fallen: Record<number, string> }
/** Eine Zeile der Tabelle «Mit Zahlen prüfen», pro eingesetzte Zahl ein Wert */
export interface ProbeZeile { text: string; werte: number[]; gegeben: boolean[]; fallen: Record<number, string>[]; sonst?: string[] }
interface Grund extends StandSchritt { rede?: string; bild: PotenzBilder; geloest?: PotenzBilder }
export type PotenzAufgabe = Grund & (
  /** Die Runde einstellen, in der so viele Kinder die Nachricht bekommen */
  | { art: 'runde'; ziel: number; max: number }
  /** Als Potenz eintippen */
  | { art: 'potenz'; p: Potenz; /** Ergebnis von mehreren Potenzen mit ⋅ dazwischen */ teile?: KettenTeil[]; /** Ergebnis von gleichen Päckchen: (a²)³ */ pack?: Pack; /** Ergebnis von a⁵ : a² */ teilung?: Teilung }
  /** Paare aus Zähler und Nenner wegnehmen, dann das Ergebnis eintippen */
  | { art: 'kuerzen'; b: string; teilung: Teilung }
  /** Tabelle: jeden Term mit eingesetzten Zahlen ausrechnen */
  | { art: 'probe'; b: string; spalten: number[]; zeilen: ProbeZeile[] }
  /** Reihe von Schritten, fehlende Hochzahlen eintippen */
  | { art: 'weg'; b: string; teile: WegTeil[] }
  /** In jede Rechnung die fehlende Karte legen */
  | { art: 'luecken'; b: string; zeilen: LueckenZeile[]; karten: KettenTeil[] }
  /** Gleiche Päckchen hinlegen, dann das Ergebnis als Potenz eintippen */
  | { art: 'packen'; b: string; pack: Pack; vorrat: KettenTeil[] }
  /** Die fehlende Hochzahl einstellen */
  | { art: 'stellen'; stellen: Stellen }
  /** Drei eigene Terme mit demselben Ergebnis finden */
  | { art: 'wege'; b: string; ziel: number; formen: (0 | 1 | 2)[] }
  /** Ketten aneinanderhängen, dann das Ergebnis als Potenz eintippen */
  | { art: 'haengen'; b: string; teile: KettenTeil[] }
  /** Zu jeder Rechnung die Hochzahl vom Ergebnis */
  | { art: 'tabelle'; b: string; zeilen: { rechnung: string; kette: string; e: number; tipp: Record<number, string> }[] }
  /** Eine Antwort aus mehreren. nummern: Es sind Zeilen einer Rechnung */
  | { art: 'wahl'; antworten: { text: string; tipp: string }[]; richtig: number; nummern?: boolean }
  /** Immer zwei Karten antippen, die gleich viel wert sind. Eine bleibt übrig */
  | { art: 'paare'; b: string; karten: PaarKarte[] }
  | { art: 'zahl'; vor: string; nach: string; richtig: number; fallen: Record<number, string> }
  /** Karten zu einer Kette legen, das Zeichen wählen */
  | { art: 'bauen'; vorrat: string[]; p: Potenz; ziel: string }
  /** Karten auf zwei Felder verteilen */
  | { art: 'felder'; faecher: [string, string]; karten: FachKarte[] }
  /** Zu jeder Karte die Zahl ausrechnen */
  | { art: 'werte'; karten: WertKarte[] }
  /** Karten der Grösse nach antippen, die kleinste zuerst */
  | { art: 'reihe'; karten: { text: string; wert: number }[] }
  | { art: 'satz'; muster: string }
)
export interface PotenzStation { rede: string; bildText: string; aufgaben: PotenzAufgabe[]; lob: string; /** Für die Theorie */ nachricht?: { wer: string; b: number }; ketten?: { b: string; p: number; q: number; einzel: number }; pack?: { b: string; p: number; n: number }; teilen?: { b: string; p: number; q: number } }

export interface Rueckmeldung { text: string; /** Kein Fehler, nur noch nicht fertig */ kurz?: boolean }
/** Hochzahlen auch über 6 lesen: «3a^12» */
export function lesePotenz(eingabe: string): Potenz | null {
  const t = normiereTerm(eingabe).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (x) => `^${[...x].map((z) => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(z)).join('')}`)
  const z = /^(\d+)\^(\d+)$/.exec(t)
  if (z) return { k: 1, b: z[1], e: Number(z[2]) }
  const m = /^(\d*)([a-z])(?:\^(\d+))?$/.exec(t)
  return m ? { k: m[1] === '' ? 1 : Number(m[1]), b: m[2], e: m[3] ? Number(m[3]) : 1 } : null
}
const gleich = (p: Potenz, q: Potenz) => p.k === q.k && p.b === q.b && p.e === q.e
/** Rückmeldung zu einer eingetippten Potenz. null: richtig */
export function potenzTipp(eingabe: string, p: Potenz): Rueckmeldung | null {
  const e = lesePotenz(eingabe), roh = normiereTerm(eingabe), zahl = /^\d+$/.test(p.b)
  if (e && gleich(e, p)) return null
  const fremd = zahl ? undefined : roh.match(/[a-z]/g)?.find((x) => x !== p.b)
  if (fremd) return { text: `Der Buchstabe heisst hier ${p.b}, nicht ${fremd}.` }
  if (!e) {
    if (/^\d+$/.test(roh)) return zahl && Number(roh) === Number(p.b) ** p.e ? { text: 'Das ist das Ergebnis. Schreibe es als Potenz, also mit einer Hochzahl.', kurz: true } : { text: 'Hier fehlt noch die Hochzahl.', kurz: true }
    return { text: 'Schreibe die Kette ganz kurz, mit einer Hochzahl.', kurz: true }
  }
  if (!zahl && e.e === 1 && e.k === p.e && p.e > 1) return { text: `${e.k}${p.b} bedeutet ${kette(p.b, e.k, '+')}. Hier steht aber ein ⋅ dazwischen.` }
  if (zahl && e.b === String(p.e) && String(e.e) === p.b) return { text: 'Du hast die beiden Zahlen vertauscht. Was steht in der Kette, und wie oft steht es dort?' }
  if (e.b !== p.b) return { text: zahl ? 'Welche Zahl steht in der Kette? Sie steht gross da.' : `In der Kette steht der Buchstabe ${p.b}.` }
  if (e.e !== p.e) return { text: `Zähle noch einmal, wie oft ${p.b} in der Kette steht.` }
  return { text: p.k === 1 ? `Vor dem ${p.b} steht keine Zahl.` : 'Die Hochzahl stimmt. Schau dir die Zahl davor noch einmal an.' }
}
/** Zahl und Anzahl Buchstaben in einer Kette, zum Beispiel 2a ⋅ a: k = 2, e = 2 */
export function kettenWert(teile: string[], b: string): { k: number; e: number } {
  let k = 1, e = 0
  for (const t of teile) { const z = t.match(/^\d+/)?.[0]; if (z) k *= Number(z); if (t.includes(b)) e++ }
  return { k, e }
}
/** Rückmeldung zu einer gelegten Kette. ziel: So steht der Term in der Aufgabe */
export function bauenTipp(teile: string[], z: Zeichen, p: Potenz, ziel: string): string | null {
  const w = kettenWert(teile, p.b), klammer = ziel.startsWith('(')
  if (z === '+') return teile.length > 1 && teile.every((t) => t === p.b) ? `${kette(p.b, teile.length, '+')} ist ${teile.length}${p.b}. Welches Zeichen gehört zu einer Potenz?` : 'Welches Zeichen gehört zu einer Potenz?'
  if (w.k === p.k && w.e === p.e) return null
  if (klammer) return 'Die ganze Klammer steht in der Kette so oft, wie die Hochzahl sagt. Auch die Zahl in der Klammer gehört dazu.'
  if (p.k === 1 && w.k > 1) return 'Die Hochzahl ist keine Karte. Sie sagt nur, wie oft der Buchstabe in der Kette steht.'
  if (w.e !== p.e) return w.e < p.e ? `Es sind noch zu wenige ${p.b} in der Kette.` : `Es sind zu viele ${p.b} in der Kette.`
  return `Die ${p.k} steht vor dem ${p.b}. Die Hochzahl gehört nur zum ${p.b}.`
}
/** So legt man die Kette richtig */
export const kettenLoesung = (p: Potenz, ziel: string): string[] => {
  const innen = ziel.match(/^\((.+)\)/)?.[1]
  return innen ? Array.from({ length: p.e }, () => innen) : [...(p.k === 1 ? [] : [String(p.k)]), ...Array.from({ length: p.e }, () => p.b)]
}
export const reiheTipp = (gewaehlt: number[], karten: { wert: number }[]): string | null => {
  const i = gewaehlt.findIndex((k, j) => j > 0 && karten[k].wert < karten[gewaehlt[j - 1]].wert)
  return i < 0 ? null : `Vergleiche die ${i}. und die ${i + 1}. Karte noch einmal.`
}

const VON: Record<Niveau, number> = { leicht: 0, mittel: 1, schwer: 2 }
/** So viele Runden haben im Bild Platz */
export const RUNDEN: Record<number, number> = { 2: 5, 3: 4, 4: 4, 5: 3 }
const OFT = 'Die Hochzahl sagt, wie oft die Zahl in der Kette steht.'
/** Typische falsche Ergebnisse zu b hoch e */
const zahlFallen = (b: number, e: number): [number, string][] => [[b * e, `${b} ⋅ ${e} ist etwas anderes. ${OFT}`], [e ** b, `Die grosse Zahl ist ${b}, die Hochzahl ist ${e}. Was steht in der Kette?`], [b ** (e - 1), `In der Kette fehlt noch eine ${b}.`], [b ** (e + 1), `In der Kette steht eine ${b} zu viel.`], [b + e, `Schreibe zuerst die Kette auf. ${OFT}`]]
const buchstaben = (r: Zufall) => r.mischen(['a', 'x', 'n'])
const titel = (...zeilen: string[]): TitelBild => ({ art: 'titel', zeilen })
type Mehr = { rede?: string; danach?: string; text?: string; hinweise?: string[]; geloest?: PotenzBilder }
const satz = (bild: PotenzBilder, text: string, muster: string, rede?: string): PotenzAufgabe => ({ art: 'satz', rede, bild, text, tipp: '', hinweise: [], danach: '', muster })
export const nachricht = (wer: string, b: number, runden: number, mehr: Partial<NachrichtBild> = {}): NachrichtBild => ({ art: 'nachricht', wer, b, runden, platz: Math.max(runden, 4), ...mehr })
const alleZahlen = (b: number, bis: number) => Object.fromEntries(Array.from({ length: bis }, (_, i) => [i + 1, b ** (i + 1)]))
const kurzSchreiben = (p: Potenz, teile: string[], mehr: Mehr = {}): PotenzAufgabe => ({
  art: 'potenz', p, bild: { art: 'kette', teile, zeichen: '⋅' }, geloest: { art: 'kette', teile, zeichen: '⋅', kurz: potText(p) },
  text: 'Schreibe die Kette kurz, mit einer Hochzahl.', tipp: '', hinweise: ['Was steht in der Kette? Das schreibst du gross.', `Zähle, wie oft ${p.b} in der Kette steht. Das ist die Hochzahl.`], danach: `${teile.join(' ⋅ ')} = ${potText(p)}`, ...mehr,
})
const bauen = (p: Potenz, ziel: string, vorrat: string[], mehr: Mehr = {}): PotenzAufgabe => {
  const l = kettenLoesung(p, ziel)
  return { art: 'bauen', p, ziel, vorrat: [...new Set(vorrat)], bild: { art: 'kette', teile: [], titel: ziel }, geloest: { art: 'kette', teile: l, zeichen: '⋅', kurz: ziel }, text: `Lege die Kette für ${ziel}. Zieh Karten ins Feld oder tippe sie an, und wähle das Zeichen.`, tipp: '', hinweise: ['Was sagt dir die Hochzahl?', ziel.startsWith('(') ? 'Die Hochzahl gehört zur ganzen Klammer.' : p.k === 1 ? 'Du darfst dieselbe Karte mehrmals nehmen.' : `Die Hochzahl gehört nur zum ${p.b}. Die ${p.k} brauchst du auch.`], danach: `${ziel} = ${l.join(' ⋅ ')}`, ...mehr }
}
const zahl = (bild: PotenzBilder, text: string, richtig: number, f: [number, string][], danach: string, mehr: Mehr & { vor?: string; nach?: string; tipp?: string } = {}): PotenzAufgabe => ({ art: 'zahl', vor: 'Ergebnis: ', nach: '', bild, text, richtig, fallen: fallen(richtig, f), tipp: 'Schreibe zuerst die Kette auf und rechne dann.', hinweise: ['Wie sieht die Kette aus?', 'Rechne Schritt für Schritt: zuerst die ersten zwei Zahlen, dann die nächste dazu.'], danach, ...mehr })

/* ═══════ Station 1: Runde für Runde (gleiche Nachricht wie die Theorie) ═══════ */
function rundeFuerRunde(r: Zufall, niveau: Niveau): PotenzStation {
  const [wer, zweit] = r.mischen(NAMEN), b = r.wahl([2, 3]), max = RUNDEN[b], [z, y] = r.mischen(ohne([2, 3, 4, 5], b === 2 ? [2] : [2, 5])), c = r.wahl(ohne([2, 3, 4, 5], [b])), [L] = buchstaben(r), e = r.wahl(niveau === 'schwer' ? [4, 5, 6] : [4, 5])
  const aufgaben: PotenzAufgabe[] = [
    { art: 'runde', ziel: z, max, bild: nachricht(wer, b, 1, { platz: max }), geloest: nachricht(wer, b, z, { platz: max, hell: z, zahlen: alleZahlen(b, z) }), text: `In welcher Runde bekommen ${b ** z} Kinder die Nachricht? Stelle die Runde ein.`, tipp: '', hinweise: [`In jeder Runde schickt jedes Kind die Nachricht an ${b} neue Kinder.`, `Rechne von Runde zu Runde ⋅ ${b}.`], danach: `Runde ${z}: ${kette(b, z)} = ${b ** z}` },
    { art: 'potenz', p: { k: 1, b: String(b), e: y }, bild: nachricht(wer, b, y, { platz: max, hell: y }), geloest: nachricht(wer, b, y, { platz: max, hell: y, term: `${kette(b, y)} = ${pot(b, y)}` }), text: `Schreibe die Zahl der Kinder in Runde ${y} als Potenz.`, tipp: '', hinweise: ['Welche Zahl kommt in jeder Runde neu in die Kette?', 'Die Nummer der Runde sagt, wie lang die Kette ist.'], danach: `${kette(b, y)} = ${pot(b, y)}` },
    zahl(nachricht(zweit, c, 2, { platz: 3, zahlen: { 3: '?' } }), 'Wie viele Kinder bekommen die Nachricht in der 3. Runde?', c ** 3, [[c * 3, `In der 3. Runde schickt jedes Kind aus der 2. Runde die Nachricht an ${c} Kinder.`], [c ** 2, 'So viele Kinder sind es in der 2. Runde.'], [c + c ** 2 + c ** 3, 'Das sind alle Runden zusammen. Gesucht ist nur die 3. Runde.'], [c ** 4, 'So viele Kinder sind es erst in der 4. Runde.'], [c ** 2 + c, `Jedes Kind aus der 2. Runde schickt die Nachricht an ${c} Kinder, nicht nur eines.`]], `${kette(c, 3)} = ${c ** 3}`, { rede: `Jetzt verschickt ${zweit} eine Nachricht. Diesmal schickt sie jedes Kind an ${c} neue Kinder.`, vor: '', nach: ' Kinder', geloest: nachricht(zweit, c, 3, { platz: 3, hell: 3, zahlen: { 3: c ** 3 } }), tipp: `Wie viele Kinder sind es in der 2. Runde? Jedes schickt die Nachricht an ${c} neue.`, hinweise: ['Wie viele Kinder sind es in der 2. Runde?', `Jedes Kind aus der 2. Runde schickt die Nachricht an ${c} neue Kinder.`] }),
  ]
  if (niveau !== 'leicht') aufgaben.push(kurzSchreiben({ k: 1, b: L, e }, [L, L], { rede: `Jetzt schickt jedes Kind die Nachricht an ${L} neue Kinder. Der Buchstabe steht für irgendeine Zahl.`, text: `In der 2. Runde sind es ${L} ⋅ ${L} Kinder. Schreibe die Zahl der Kinder in der ${e}. Runde als Potenz.`, hinweise: ['Wie sieht die Kette in der 3. Runde aus?', 'In jeder Runde kommt ein Buchstabe dazu.'], geloest: { art: 'kette', teile: Array.from({ length: e }, () => L), zeichen: '⋅', kurz: pot(L, e) }, danach: `${kette(L, e)} = ${pot(L, e)}` }))
  if (niveau === 'schwer') aufgaben.push(satz(nachricht(wer, b, Math.min(4, max), { platz: max, zahlen: alleZahlen(b, 3) }), `Warum sind es in der 4. Runde nicht 4 ⋅ ${b} = ${4 * b} Kinder? Erkläre es in einem Satz.`, `In jeder Runde schickt jedes Kind die Nachricht an ${b} neue, darum rechnet man in jeder Runde ⋅ ${b} und nicht + ${b}.`, `Hier siehst du noch einmal die Nachricht von ${wer}.`))
  return { nachricht: { wer, b }, rede: `Das ist die Nachricht von ${wer} aus der Theorie. Jedes Kind schickt sie an ${b} neue Kinder.`, bildText: 'Eine Zeile mit Punkten für jede Runde. Jeder Punkt ist ein Kind.', aufgaben, lob: 'Merke dir: Die Hochzahl sagt, wie oft die Zahl in der Kette steht.' }
}

/* ═══════ Station 2: Kette bauen ═══════ */
function ketteBauen(r: Zufall, niveau: Niveau): PotenzStation {
  const [L, M, N] = buchstaben(r), [e1, e2, e3] = r.mischen([[2, 3, 4], [3, 4, 5], [3, 4, 5, 6]][VON[niveau]]), [k, k2] = r.mischen([2, 3, 4, 5]), b = r.wahl([2, 3, 4, 5, 6, 7, 8, 9]), eins = (B: string, e: number): Potenz => ({ k: 1, b: B, e }), viele = (B: string, e: number) => Array.from({ length: e }, () => B)
  const erste = bauen(eins(L, e1), pot(L, e1), [L, String(e1)])
  const aufgaben: PotenzAufgabe[] = niveau === 'leicht' ? [
    erste,
    kurzSchreiben(eins(M, e2), viele(M, e2), { rede: 'Jetzt gehst du den Weg zurück: von der Kette zur Potenz.' }),
    kurzSchreiben(eins(String(b), e3), viele(String(b), e3)),
    zahl(titel(pot(N, 10)), `Wie oft steht ${N} in der Kette von ${pot(N, 10)}?`, 10, [[1, 'So kurz ist die Kette nicht. Schau dir die Hochzahl an.']], `In der Kette steht ${N} 10-mal.`, { rede: 'Diese Kette ist zu lang zum Legen.', vor: '', nach: '-mal', tipp: 'Die Hochzahl verrät es dir.', hinweise: ['Schau dir die kleine Zahl an.', 'Die Hochzahl zählt die Buchstaben in der Kette.'] }),
  ] : niveau === 'mittel' ? [
    erste,
    kurzSchreiben(eins(M, e2), viele(M, e2)),
    bauen({ k, b: N, e: 3 }, `${k}${pot(N, 3)}`, [N, String(k), '3'], { rede: `Hier steht noch eine Zahl vor der Potenz: ${k}${pot(N, 3)}.` }),
    kurzSchreiben({ k: k2, b: L, e: e3 }, [String(k2), ...viele(L, e3)], { rede: 'Jetzt gehst du wieder zurück: von der Kette zur Potenz.', hinweise: ['Die Zahl steht nur einmal in der Kette.', `Schreibe zuerst die Zahl. Zähle dann, wie oft ${L} vorkommt.`] }),
  ] : [
    bauen({ k, b: L, e: e1 }, `${k}${pot(L, e1)}`, [L, String(k), String(e1)]),
    bauen({ k: k ** 2, b: L, e: 2 }, `(${k}${L})²`, [`${k}${L}`, L, String(k)], { rede: `Jetzt steht die Hochzahl nach einer Klammer: (${k}${L})².` }),
    kurzSchreiben({ k: k2 ** 2, b: M, e: 2 }, [`${k2}${M}`, `${k2}${M}`], { text: 'Schreibe die Kette so kurz wie möglich, mit einer Hochzahl und einer einzigen Zahl davor.', hinweise: [`In jeder Karte steckt eine Zahl und ein ${M}.`, `Rechne zuerst nur mit den Zahlen. Zähle dann, wie oft ${M} vorkommt.`] }),
    kurzSchreiben({ k: k2, b: N, e: e3 }, [String(k2), ...viele(N, e3)], { hinweise: ['Die Zahl steht nur einmal in der Kette.', `Schreibe zuerst die Zahl. Zähle dann, wie oft ${N} vorkommt.`] }),
    satz(titel(`${k}${pot(L, 2)}`, `(${k}${L})²`), `Was ist der Unterschied zwischen ${k}${pot(L, 2)} und (${k}${L})²? Erkläre es in einem Satz.`, `Bei ${k}${pot(L, 2)} gehört die Hochzahl nur zum ${L}, bei (${k}${L})² steht auch die ${k} zweimal in der Kette.`, 'Diese zwei Terme sehen fast gleich aus.'),
  ]
  return { rede: 'Jede Potenz ist eine Kette. Hier legst du sie mit Karten.', bildText: 'Ein Feld für eine Kette aus Karten', aufgaben, lob: 'Merke dir: Die Hochzahl zählt, wie oft der Buchstabe in der Kette steht.' }
}

/* ═══════ Station 3: a³ oder 3a? ═══════ */
function karten(r: Zufall, L: string, e: number, wieViele: number): FachKarte[] {
  const T0 = `Hier wird ⋅ gerechnet. Schreibe es als Kette.`, T1 = 'Hier wird zusammengezählt. Schreibe es als Summe.'
  const hochFach: string[] = [`Kinder in Runde ${e}, wenn jedes die Nachricht an ${L} neue schickt`, ...(e === 2 ? [`Fläche von einem Quadrat mit der Seite ${L}`] : e === 3 ? [`Rauminhalt von einem Würfel mit der Kante ${L}`] : [])]
  const malFach: string[] = [`Preis für ${e} Hefte zu je ${L} Franken`, `Länge von ${e} Stäben, jeder ist ${L} Meter lang`, ...(e === 3 ? [`Umfang von einem Dreieck mit drei gleichen Seiten ${L}`] : e === 4 ? [`Umfang von einem Quadrat mit der Seite ${L}`] : [])]
  const nimm = (l: string[], n: number, fach: 0 | 1, tipp: string) => r.mischen(l).slice(0, n).map((text): FachKarte => ({ text, fach, tipp }))
  return r.mischen([{ text: kette(L, e), fach: 0, tipp: T0 }, { text: kette(L, e, '+'), fach: 1, tipp: T1 }, ...nimm(hochFach, wieViele > 4 ? 2 : 1, 0, T0), ...nimm(malFach, wieViele > 4 ? 2 : 1, 1, T1)] as FachKarte[])
}
function potenzOderMal(r: Zufall, niveau: Niveau): PotenzStation {
  const L = 'a', [M, N] = r.mischen(['x', 'n']), e2 = r.wahl([2, 4]), w = r.wahl([[2, 4], [2, 4, 5], [4, 5, 6]][VON[niveau]]), v = r.wahl(ohne([2, 3, 4, 5], [w, e2])), S = `${kette(w, 3, '+')}`.replaceAll('+', ' + ')
  const felder = (B: string, e: number, n: number, mehr: Mehr = {}): PotenzAufgabe => ({ art: 'felder', faecher: [pot(B, e), `${e}${B}`], karten: karten(r, B, e, n), bild: titel(), text: `Was gehört zu ${pot(B, e)}, was zu ${e}${B}? Zieh jede Karte in ihr Feld oder tippe Karte und Feld an.`, tipp: '', hinweise: ['Welches Zeichen steht zwischen den Buchstaben: ⋅ oder +?', `${e}${B} ist eine Summe: ${kette(B, e, '+')}. Eine Potenz ist eine Kette mit ⋅.`], danach: `${pot(B, e)} = ${kette(B, e)} und ${e}${B} = ${kette(B, e, '+')}`, ...mehr })
  const aufgaben: PotenzAufgabe[] = [
    felder(L, 3, niveau === 'leicht' ? 4 : 6),
    zahl(titel(pot(L, 3)), `Setze ${L} = ${w} ein. Wie viel ist ${pot(L, 3)}?`, w ** 3, [[3 * w, `Das ist 3${L}. Bei ${pot(L, 3)} steht ⋅ zwischen den Zahlen.`], ...zahlFallen(w, 3)], `${kette(w, 3)} = ${w ** 3}`, { rede: `Jetzt prüfst du mit einer Zahl, dass ${pot(L, 3)} und 3${L} nicht gleich viel sind.` }),
    zahl(titel(`3${L}`), `Setze ${L} = ${w} ein. Wie viel ist 3${L}?`, 3 * w, [[w ** 3, `Das ist ${pot(L, 3)}. 3${L} ist eine Summe.`], [3 + w, `3${L} bedeutet ${kette(L, 3, '+')}.`], [30 + w, `Zwischen der 3 und dem ${L} steht ein ⋅, das man nicht schreibt.`]], `${S} = ${3 * w}`, { tipp: `3${L} bedeutet ${kette(L, 3, '+')}. Setze die Zahl ein.`, hinweise: [`Schreibe 3${L} als Summe.`, `Setze für jedes ${L} die Zahl ein und zähle zusammen.`] }),
  ]
  if (niveau !== 'leicht') aufgaben.push(felder(M, e2, 4, { rede: `Jetzt geht es um ${pot(M, e2)} und ${e2}${M}.` }))
  if (niveau === 'schwer') aufgaben.push(
    zahl(titel(pot(N, 2), `${v}${N}`), `Bei einer Zahl grösser als 0 sind ${pot(N, 2)} und ${v}${N} gleich gross. Welche Zahl ist es?`, v, [[1, `Setze 1 ein: ${pot(N, 2)} ist dann 1, aber ${v}${N} ist ${v}.`], [v * v, 'Das ist das Ergebnis der beiden Terme. Gesucht ist die Zahl, die du einsetzt.']], `Für ${N} = ${v} gibt beides ${v * v}.`, { rede: 'Fast immer geben eine Potenz und eine Summe verschiedene Zahlen. Aber nicht ganz immer.', vor: `${N} = `, tipp: 'Probiere mehrere Zahlen aus. Rechne beide Terme aus und vergleiche.', hinweise: ['Setze 1, 2, 3 und so weiter in beide Terme ein.', `Rechne bei jeder Zahl zuerst ${pot(N, 2)} und dann ${v}${N} aus.`] }),
    satz(titel(pot(L, 3), `3${L}`), `Was ist der Unterschied zwischen ${pot(L, 3)} und 3${L}? Erkläre es in einem Satz.`, `Bei ${pot(L, 3)} steht ⋅ zwischen den drei ${L}, bei 3${L} steht + dazwischen.`, 'Denk noch einmal an die ersten Karten.'),
  )
  return { rede: 'Eine Kette mit ⋅ ist eine Potenz. Eine Kette mit + ist etwas anderes.', bildText: 'Zwei Felder für die Karten', aufgaben, lob: 'Merke dir: Bei einer Potenz steht ⋅ zwischen den Buchstaben, nicht +.' }
}

/* ═══════ Station 4: Der Grösse nach ═══════ */
const zahlKarte = (b: number, e: number): WertKarte => ({ text: pot(b, e), richtig: b ** e, fallen: fallen(b ** e, zahlFallen(b, e)) })
/** Terme mit einem Buchstaben, w wird eingesetzt */
function termKarten(L: string, w: number, k: number): WertKarte[] {
  const q = w * w
  return [
    { text: pot(L, 2), richtig: q, fallen: fallen(q, zahlFallen(w, 2)) },
    { text: pot(L, 3), richtig: w ** 3, fallen: fallen(w ** 3, zahlFallen(w, 3)) },
    { text: `${k}${pot(L, 2)}`, richtig: k * q, fallen: fallen(k * q, [[(k * w) ** 2, `Die Hochzahl gehört nur zum ${L}. Rechne zuerst ${pot(L, 2)} aus.`], [q, `Vergiss die ${k} nicht.`], [k * w * 2, OFT]]) },
    { text: `(${k}${L})²`, richtig: (k * w) ** 2, fallen: fallen((k * w) ** 2, [[k * q, `Hier gehört die Hochzahl zur ganzen Klammer. Rechne zuerst die Klammer aus.`], [k * w * 2, OFT], [k * w, 'Das ist erst die Klammer. Beachte noch die Hochzahl.']]) },
    { text: `${k}${L}`, richtig: k * w, fallen: fallen(k * w, [[k + w, `Zwischen der ${k} und dem ${L} steht ein ⋅, das man nicht schreibt.`], [w ** k, 'Hier steht keine Hochzahl.']]) },
  ]
}
const ZAHLEN = (niveau: Niveau) => [2, 3, 4, 5, ...(niveau === 'leicht' ? [] : [6, 7])].flatMap((b) => [2, 3, 4, 5, 6].filter((e) => b !== e && b ** e <= [90, 130, 260][VON[niveau]] && (niveau !== 'leicht' || e <= 4)).map((e) => zahlKarte(b, e)))
/** Drei Karten mit verschiedenen Zahlen. Die Reihenfolge lässt sich nicht an der Hochzahl oder an der grossen Zahl allein ablesen */
function dreiKarten(r: Zufall, niveau: Niveau): WertKarte[] {
  const alle = ZAHLEN(niveau)
  for (;;) {
    const l = r.mischen(alle).slice(0, 3), s = [...l].sort((x, y) => x.richtig - y.richtig), e = s.map((x) => '⁰¹²³⁴⁵⁶'.indexOf(x.text.at(-1)!)), b = s.map((x) => Number(x.text.slice(0, -1))), groesste = (z: number[]) => Math.max(...z) === z[2]
    if (new Set(l.map((x) => x.richtig)).size === 3 && !groesste(e) && !(b[0] <= b[1] && b[1] <= b[2])) return l
  }
}
const alsReihe = (l: WertKarte[]) => l.map((x) => ({ text: x.text, wert: x.richtig }))
const sortiert = (l: WertKarte[]) => [...l].sort((x, y) => x.richtig - y.richtig)
function derGroesseNach(r: Zufall, niveau: Niveau): PotenzStation {
  const [L] = buchstaben(r), l = dreiKarten(r, niveau), w = r.wahl([3, 4, 5]), k = r.wahl([2, 3, 4].filter((x) => x !== w && x * x !== w)), t = termKarten(L, w, k)
  const vier = r.mischen(niveau === 'schwer' ? [t[0], t[1], t[2], t[3]] : [t[1], t[2], t[4]]), b = r.wahl([2, 3, 4, 5].filter((x) => !l.some((c) => c.text === pot(x, x === 2 ? 5 : 3)))), e = b === 2 ? 5 : 3
  const werte = (x: WertKarte[], text: string, mehr: Mehr = {}): PotenzAufgabe => ({ art: 'werte', karten: x, bild: titel(), text, tipp: '', hinweise: ['Schreibe jede Potenz zuerst als Kette.', 'Rechne in der Kette Schritt für Schritt.'], danach: `Es sind ${x.map((c) => c.richtig).join(', ').replace(/, (\d+)$/, ' und $1')}.`, ...mehr })
  const reihe = (x: WertKarte[], mehr: Mehr = {}): PotenzAufgabe => ({ art: 'reihe', karten: alsReihe(x), bild: titel(), text: 'Tippe die Karten der Grösse nach an. Beginne mit der kleinsten Zahl.', tipp: '', hinweise: ['Schau auf deine Ergebnisse, nicht auf die Hochzahl.', 'Suche zuerst die kleinste Zahl. Welche kommt danach?'], danach: `Von klein zu gross: ${sortiert(x).map((c) => c.text).join(', ')}`, ...mehr })
  const fehlt = zahl(titel(`${b} hoch ? = ${b ** e}`), `Welche Hochzahl gehört zu ${b}, damit ${b ** e} herauskommt?`, e, [[b ** e / b, `Du hast ${b ** e} ÷ ${b} gerechnet. Gesucht ist die Hochzahl.`], [e - 1, 'Die Kette ist noch zu kurz.'], [e + 1, 'Die Kette ist zu lang.']], `${pot(b, e)} = ${kette(b, e)} = ${b ** e}`, { vor: 'Hochzahl: ', tipp: `Rechne ${b} ⋅ ${b} und immer weiter ⋅ ${b}. Wie lang wird die Kette?`, hinweise: [`Beginne mit ${b} ⋅ ${b}.`, `Rechne weiter ⋅ ${b}, bis die Zahl stimmt. Zähle dann, wie oft ${b} in der Kette steht.`] })
  const einsetzen = `Jetzt kommen Terme mit ${L}. Setze überall ${L} = ${w} ein.`
  const aufgaben: PotenzAufgabe[] = niveau === 'schwer' ? [
    werte(vier, `Rechne jeden Term für ${L} = ${w} aus.`, { hinweise: [`Gehört die Hochzahl nur zum ${L} oder zu einer ganzen Klammer?`, 'Rechne zuerst die Klammer, dann die Potenz und zuletzt den Rest.'] }), reihe(vier),
    werte(l, 'Rechne jede Potenz aus.', { rede: 'Jetzt kommen Potenzen ohne Buchstaben.' }), fehlt,
    satz(titel(...sortiert(l).map((c) => `${c.text} = ${c.richtig}`)), 'Warum ist die Potenz mit der grössten Hochzahl nicht immer die grösste Zahl? Erkläre es in einem Satz.', 'Es kommt auch darauf an, welche Zahl in der Kette steht: Eine kurze Kette mit grossen Zahlen kann mehr ergeben als eine lange mit kleinen.', 'Denk an die Karten, die du verglichen hast.'),
  ] : [
    werte(l, 'Rechne jede Potenz aus.'), reihe(l),
    ...(niveau === 'mittel' ? [werte(vier, `Rechne jeden Term für ${L} = ${w} aus.`, { rede: einsetzen, hinweise: [`Die Hochzahl gehört nur zum ${L}.`, 'Rechne zuerst die Potenz aus, dann die Zahl davor.'] })] : []),
    fehlt,
  ]
  return { rede: niveau === 'schwer' ? einsetzen : 'Eine grosse Hochzahl bedeutet nicht immer eine grosse Zahl. Hier rechnest du nach.', bildText: 'Karten mit Potenzen', aufgaben, lob: 'Merke dir: Schreibe die Kette auf, bevor du rechnest.' }
}

/* ═══════ Schritte der Lektion ═══════ */
interface Plan { id: string; titel: string; /** Anderer Titel auf leicht */ leicht?: string; bau: (r: Zufall, n: Niveau) => PotenzStation }
const STATIONEN_1: Plan[] = [
  { id: 'po1', titel: 'Runde für Runde', bau: rundeFuerRunde },
  { id: 'po2', titel: 'Kette bauen', bau: ketteBauen },
  { id: 'po3', titel: 'a³ oder 3a?', bau: potenzOderMal },
  { id: 'po4', titel: 'Der Grösse nach', bau: derGroesseNach },
]
export const ZIEL_HOCHZAHL = 'tv-7-5-hochzahl'
export const MERKSATZ_HOCHZAHL = 'Die Hochzahl sagt, wie oft der Buchstabe in der Kette steht. Zwischen den Buchstaben steht immer ein ⋅.'
export function potenzenNiveau(niveau: Niveau, kind: string, seeds: Seeds = {}): Schritt[] {
  const stationen = (plan: Plan[], lernziel: string): Station[] => plan.map((s) => ({ id: s.id, titel: niveau === 'leicht' ? s.leicht ?? s.titel : s.titel, lernziel, potenz: s.bau(zufall(hash(`${kind}|s3l1-${s.id}-${niveau}|${seeds[s.id] ?? 1}`)), niveau) }))
  return [
    { id: 'schritt-1', lernziel: ZIEL_HOCHZAHL, titel: 'Hochzahlen verstehen', stationen: stationen(STATIONEN_1, ZIEL_HOCHZAHL), zusammenfassung: ['Die Hochzahl sagt, wie oft der Buchstabe in der Kette steht.', 'Zwischen den Buchstaben steht immer ein ⋅, nie ein +.'] },
    { id: 'schritt-2', lernziel: ZIEL_MAL, titel: 'Potenzen malnehmen', stationen: stationen(STATIONEN_MAL, ZIEL_MAL), zusammenfassung: ['Bei demselben Buchstaben zählst du die Hochzahlen zusammen.', 'Ein Buchstabe ohne Hochzahl zählt als einer.'] },
    { id: 'schritt-3', lernziel: ZIEL_HOCH, titel: 'Potenz einer Potenz', stationen: stationen(STATIONEN_HOCH, ZIEL_HOCH), zusammenfassung: ['Eine Klammer mit Hochzahl bedeutet gleiche Päckchen: Du rechnest die Hochzahlen mit ⋅.', 'Ohne Klammer hängen zwei Ketten zusammen: Du zählst die Hochzahlen zusammen.'] },
    ...(niveau === 'leicht' ? [] : [{ id: 'schritt-4', lernziel: ZIEL_TEILEN, titel: 'Potenzen teilen', stationen: stationen(STATIONEN_TEILEN, ZIEL_TEILEN), zusammenfassung: ['Beim Teilen ziehst du die Hochzahlen voneinander ab.', 'Jeder Buchstabe im Nenner nimmt einen gleichen im Zähler weg.'] }]),
  ]
}

/* ═══════ Lernkontrolle: leicht eine Aufgabe pro Schritt, mittel und schwer zwei ═══════ */
export const HOCHZAHL_TIPPEN = 'Eine Hochzahl tippst du mit ^, zum Beispiel x^2 für x².'
const alsFehler = (l: [string | number, string][], richtig: string) => l.map(([antwort, text]) => ({ antwort: String(antwort), text })).filter((x, i, a) => x.antwort !== richtig && a.findIndex((y) => y.antwort === x.antwort) === i)
export function kontrollePotenzen(niveau: Niveau, kind: string, samen = 1, platz?: number, klasse?: string): KontrollAufgabe[] {
  const wurzel = platz !== undefined && klasse ? `klasse-${klasse}` : kind
  return [...kontrolleHochzahl(niveau, wurzel, samen, platz ?? 0), ...kontrolleMal(niveau, wurzel, samen, platz ?? 0), ...kontrolleHoch(niveau, wurzel, samen, platz ?? 0), ...kontrolleTeilen(niveau, wurzel, samen, platz ?? 0)]
}
function kontrolleHochzahl(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  const r = zufall(hash(`${wurzel}|mischenS3L1|${samen}`)), nr = hash(`${wurzel}#kontrolleS3L1#${samen}`) + platz, L = ['a', 'x', 'n'][nr % 3], M = ['x', 'n', 'a'][nr % 3], NAME = NAMEN[nr % NAMEN.length]
  const nimm = <T>(l: T[]) => { const m = r.mischen(l); return m[nr % m.length] }
  const kurz = (k: number, e: number, B: string): AufgabeTeil => {
    const p: Potenz = { k, b: B, e }, richtig = potText(p), teile = [...(k === 1 ? [] : [String(k)]), ...Array.from({ length: e }, () => B)].join(' ⋅ ')
    return { frage: `Schreibe so kurz wie möglich: ${teile}. ${HOCHZAHL_TIPPEN}`, art: 'term', etikett: 'Term:', richtig, hinweise: ['Welches Zeichen steht zwischen den Buchstaben?', 'Zähle, wie oft der Buchstabe in der Kette steht.', k === 1 ? `Schreibe zuerst ${B} und dann die Hochzahl.` : `Schreibe zuerst die ${k}, dann ${B} und die Hochzahl.`],
      fehler: alsFehler([[`${k === 1 ? e : k * e}${B}`, `Zwischen den Buchstaben steht ⋅, nicht +.`], [potText({ ...p, e: e + 1 }), k === 1 ? `Zähle noch einmal, wie oft ${B} dasteht.` : 'Die Zahl davor zählt nicht zur Hochzahl.'], [potText({ ...p, e: e - 1 }), `Zähle noch einmal, wie oft ${B} dasteht.`], ...(k === 1 ? [] : [[pot(B, e), `Vergiss die ${k} nicht.`] as [string, string]])], richtig) }
  }
  const [b, e] = nimm([[2, 3], [2, 4], [2, 5], [3, 3], [3, 4], [4, 3], [5, 3]].filter(([x, y]) => niveau !== 'leicht' || x ** y <= 81))
  const potenzWert: AufgabeTeil = { frage: `Wie viel ist ${pot(b, e)}?`, art: 'zahl', etikett: 'Ergebnis:', richtig: String(b ** e), hinweise: ['Was sagt dir die kleine Zahl?', 'Schreibe die Potenz zuerst als Kette.', `Beginne mit ${b} ⋅ ${b}.`], fehler: alsFehler(Object.entries(fallen(b ** e, zahlFallen(b, e))), String(b ** e)) }
  if (niveau === 'leicht') return [{ id: 'k1', station: 'po2', lernziel: ZIEL_HOCHZAHL, titel: 'Hochzahlen verstehen', teile: [potenzWert, kurz(1, nimm([3, 4, 5]), L)] }]
  const c = nimm([2, 3, 4, 5]), rd = c === 2 ? nimm([4, 5]) : c === 3 ? nimm([3, 4]) : 3, w = nimm([3, 4, 5, 6]), k = nimm(ohne([2, 3, 4, 5], [w]))
  const kinder: AufgabeTeil = { frage: `${NAME} schickt eine Nachricht an ${c} Kinder. Jedes Kind schickt sie an ${c} neue Kinder weiter. Wie viele Kinder bekommen die Nachricht in der ${rd}. Runde?`, art: 'zahl', etikett: 'Kinder:', richtig: String(c ** rd), hinweise: ['Wie viele Kinder sind es in der 2. Runde?', `Rechne von Runde zu Runde ⋅ ${c}.`, `In der 2. Runde sind es ${c} ⋅ ${c} Kinder.`], fehler: alsFehler([[c * rd, 'Es kommen nicht in jeder Runde gleich viele Kinder dazu.'], [c ** (rd - 1), 'So viele Kinder sind es eine Runde vorher.'], [c ** (rd + 1), 'So viele Kinder sind es erst eine Runde später.']], String(c ** rd)) }
  const einsetzen = (klammer: boolean): AufgabeTeil => {
    const t = klammer ? `(${k}${M})²` : `${k}${pot(M, 2)}`, x = klammer ? (k * w) ** 2 : k * w * w, anders = klammer ? k * w * w : (k * w) ** 2
    return { frage: `Wie viel ist ${t} für ${M} = ${w}?`, art: 'zahl', etikett: 'Ergebnis:', richtig: String(x), hinweise: ['Wozu gehört die Hochzahl?', klammer ? 'Rechne zuerst die Klammer aus, dann die Potenz.' : 'Rechne zuerst die Potenz aus, dann die Zahl davor.', klammer ? `Beginne mit ${k} ⋅ ${w}.` : `Beginne mit ${w} ⋅ ${w}.`], fehler: alsFehler([[anders, klammer ? 'Die Hochzahl gehört hier zur ganzen Klammer.' : `Die Hochzahl gehört hier nur zum ${M}.`], [k * w * 2, OFT], [w * w, `Vergiss die ${k} nicht.`]], String(x)) }
  }
  return [
    { id: 'k1', station: 'po1', lernziel: ZIEL_HOCHZAHL, titel: 'Kette und Potenz', teile: [kinder, kurz(1, nimm([4, 5, 6]), L)] },
    { id: 'k2', station: 'po4', lernziel: ZIEL_HOCHZAHL, titel: 'Zahl vor der Potenz', teile: [kurz(nimm(ohne([2, 3, 4, 5, 6, 7], [k])), nimm([3, 4, 5]), L), einsetzen(false), ...(niveau === 'schwer' ? [einsetzen(true)] : [])] },
  ]
}

/* Jeder Platz in der Klasse bekommt pro Station eine eigene Aufgabe (wie in den anderen Lektionen) */
const CACHE = new Map<string, Record<string, number[]>>()
export function seedsFuerPlatzPotenzen(niveau: Niveau, klasse: string, platz: number): Seeds {
  const ck = `${niveau}|${klasse}`
  let liste = CACHE.get(ck)
  if (!liste) {
    liste = {}
    const start = hash(`platzS3L1|${klasse}|${niveau}`) % 100000, kind = klassenKind(klasse)
    const gesehen: Record<string, Set<string>> = {}
    const ids = potenzenNiveau(niveau, kind).flatMap((s) => s.stationen.map((st) => st.id))
    for (let i = 0; i < 900 && ids.some((id) => (liste![id]?.length ?? 0) < PLATZ_MAX); i++) {
      const samen = start + i + 1
      for (const s of potenzenNiveau(niveau, kind, Object.fromEntries(ids.map((id) => [id, samen])))) for (const st of s.stationen) {
        const g = (gesehen[st.id] ??= new Set()), l = (liste[st.id] ??= []), schluessel = JSON.stringify(st)
        if (l.length >= PLATZ_MAX || g.has(schluessel)) continue
        g.add(schluessel); l.push(samen)
      }
    }
    CACHE.set(ck, liste)
  }
  return Object.fromEntries(Object.entries(liste).map(([id, l]) => [id, l[platz % l.length]]))
}
