/* 2. Sek, Lektion 3 «Terme mit mehreren Buchstaben». Schritt 1: Reihenfolge beachten (zuerst die Klammer, dann ⋅ und ÷, zuletzt + und −).
   Bild dazu: einzelne Murmeln und Säcke, in jedem Sack gleich viele. Alle Zahlen hängen vom Kind ab. */
import { hash, zufall } from './plaettchen'
import { klassenKind, PLATZ_MAX, type KontrollAufgabe, type Schritt, type Seeds, type StandSchritt, type Station } from './lernenL1'
import type { AufgabeTeil } from './types'
import { fallen, kombis, NAMEN, verschieden, VON, type Niveau, type Zufall } from './lernenSek2Basis'
import { kontrolleZwei, MERKE_2, STATIONEN_2, ZIEL_ZWEI, type KorbBild, type SaetzeBild, type TermFrage } from './lernenSek2L3Zwei'
import { kontrolleFassen, MERKE_3, STATIONEN_3, ZIEL_FASSEN, type FasseFrage, type FelderBild, type MauerBild, type StabBild } from './lernenSek2L3Fassen'
import { kontrolleKlammer, MERKE_4, STATIONEN_4, ZIEL_KLAMMER, type DreherBild, type KlammerFrage, type PaareBild, type PackungBild } from './lernenSek2L3Klammer'
import { einsetzen, ohneMarken, rechenZeilen, rechne, type RechenZeile } from './rechenZeilen'

/** Teile eines Terms als Bild. weg: Diese Murmeln werden weggenommen. innen: so viele Murmeln liegen im Sack (Buchstabe, dazu), ohne diese Angabe ist er zu */
export type MurmelTeil = { art: 'lose'; zahl: number; weg?: boolean } | { art: 'sack'; anzahl: number; text: string; innen?: [number, number] }
export interface MurmelBild { art: 'murmeln'; teile: MurmelTeil[]; term?: string; wert?: string }
/** Eine geschriebene Rechnung. falsch: Diese Zeile (ab 0) ist als falsch markiert */
export interface ZeilenBild { art: 'zeilen'; term: string; wert: string; zeilen: string[]; falsch?: number }
/** Rechnung, in die Klammern gesetzt werden. Zahlen und Zeichen abwechselnd. klammern: Plätze der Zeichen, die in einer Klammer stehen */
export interface KlammerBild { art: 'klammern'; stuecke: string[]; ziel: number; wert?: string; klammern?: number[] }
/** Term mit nummerierten Plätzen für die Rechenschritte */
export interface AblaufBild { art: 'ablauf'; term: string; wert?: string; schritte: string[] }
export type TermBilder = MurmelBild | ZeilenBild | KlammerBild | AblaufBild | KorbBild | SaetzeBild | StabBild | FelderBild | MauerBild | PackungBild | DreherBild | PaareBild

interface Grund extends StandSchritt { /** Neues Bild: Diese Sätze stehen dann statt der Einleitung darüber */ rede?: string; bild: TermBilder; geloest?: TermBilder }
export type TermAufgabe = Grund & (
  /** Murmeln in einen Sack legen, die anderen füllen sich gleich mit */
  | { art: 'fuellen'; richtig: number; fallen: Record<number, string> }
  /** fallen: typische falsche Zahlen mit ihrem Tipp */
  | { art: 'zahl'; vor: string; nach: string; richtig: number; fallen: Record<number, string> }
  /** Eine Rechnung Zeile für Zeile: Die neuen Zahlen tippt das Kind ein */
  | { art: 'kette'; start: string; zeilen: RechenZeile[] }
  /** Rechenschritte in die richtige Reihenfolge legen (richtig: Nummer der Karte pro Platz, eine Karte bleibt übrig) */
  | { art: 'ordnen'; karten: string[]; richtig: number[]; tipps: string[] }
  /** Die erste falsche Zeile antippen */
  | { art: 'finde'; falsch: number }
  /** Klammern setzen, bis das Ergebnis stimmt */
  | { art: 'klammern'; loesung: number[] }
  | { art: 'wahl'; antworten: string[]; richtig: number; tipps: string[] }
  /** Schritt 2: Waren in den Korb legen. live: Der Term wächst mit */
  | { art: 'legen'; ziel: [number, number]; live: boolean }
  /** Schritt 2: einen Term mit a und b eintippen. FasseFrage (Schritt 3): einen langen Term kurz schreiben. KlammerFrage (Schritt 4): Klammern auflösen */
  | { art: 'term'; frage: TermFrage | FasseFrage | KlammerFrage }
  /** Schritt 2: zwei Preise einstellen, bis der Betrag stimmt. live: Der Betrag rechnet mit. anders: nicht dieselben Preise wie vorher */
  | { art: 'preise'; betrag: number; live: boolean; anders?: boolean }
  /** Schritt 3: gleiche Stäbe nebeneinander schieben */
  | { art: 'schieben' }
  /** Schritt 3: Karten in Felder legen (soll: Feld pro Karte) */
  | { art: 'sortieren'; karten: string[]; soll: number[] }
  /** Schritt 3: beide Seiten einer Behauptung ausrechnen. zaehlen (Schritt 4): zwei Sorten Stäbe zählen */
  | { art: 'seiten'; zaehlen?: boolean; seiten: [string, string]; richtig: [number, number] }
  /** Schritt 3: leere Steine einer Mauer ausfüllen */
  | { art: 'mauer' }
  /** Schritt 4: zwischen den Teilen jedes Zeichen einstellen */
  | { art: 'dreher'; richtig: string[]; tipps: string[] }
  | { art: 'satz'; muster: string }
)
export interface TermStation { rede: string; bildText: string; aufgaben: TermAufgabe[]; lob: string }
interface Plan { id: string; titel: string; bau: (r: Zufall, n: Niveau) => TermStation }

export const VORRAT = 12
const MERKSATZ = 'Zuerst die Klammer, dann ⋅ und ÷, zuletzt + und −.'
/* ---------- Rechnung mit Klammern an den gewählten Zeichen ---------- */
/** Setzt um die Zahlen neben den gewählten Zeichen Klammern. Nebeneinander liegende Zeichen geben eine einzige Klammer */
export function mitKlammern(stuecke: string[], an: number[]): string {
  return stuecke.map((s, i) => {
    if (i % 2) return ` ${s} `
    const auf = an.includes(i + 1) && !an.includes(i - 1), zu = an.includes(i - 1) && !an.includes(i + 1)
    return `${auf ? '(' : ''}${s}${zu ? ')' : ''}`
  }).join('')
}
export const klammerWert = (b: KlammerBild, an: number[]): number => { const n = b.wert?.match(/\d+/)?.[0]; return rechne(mitKlammern(b.stuecke.map((s) => (/[a-z]/.test(s) ? n! : s)), an)) }

/** Rückmeldung zur ersten falschen Zahl in der Kette */
export function kettenTipp(z: RechenZeile): string {
  if (z.stufe === 'einsetzen') return 'Schau nochmals nach: Welche Zahl gehört zu a, welche zu b?'
  if (z.stufe === 'klammer') return z.text.includes('(') ? 'In der Klammer kommt ⋅ zuerst. Rechne nur das aus.' : 'Rechne hier nur aus, was in der Klammer steht.'
  if (z.stufe === 'punkt') return 'Rechne hier nur ⋅. Das andere Zeichen kommt erst in der letzten Zeile.'
  return 'Bis hierher stimmt es. Rechne die letzte Zeile noch einmal.'
}
type KetteMehr = { rede?: string; text?: string; bild: TermBilder; geloest?: TermBilder }
const kette = (term: string, wert: number, mehr: KetteMehr): TermAufgabe => {
  const start = einsetzen(term, wert), zeilen = rechenZeilen(start)
  return { art: 'kette', start, zeilen, text: 'Rechne Zeile für Zeile.', tipp: '', hinweise: [start.includes('(') ? 'Was rechnest du zuerst aus?' : 'Was kommt zuerst, ⋅ oder +?', MERKSATZ], danach: `${start} = ${rechne(start)}`, ...mehr }
}

/* ═══════ Station 1: Säcke füllen (gleiche Murmeln wie die Theorie) ═══════ */
export const saecke = (b: number) => (b === 2 ? 'beiden Säcken' : `allen ${b} Säcken`)
/** a einzelne Murmeln und b Säcke mit je n+c Murmeln. n: so viele liegen drin */
export const murmeln = (a: number, b: number, c: number, wert?: number, offen = false): MurmelBild => ({ art: 'murmeln', term: `${a}+${b}(n+${c})`, wert: wert === undefined ? undefined : `n = ${wert}`, teile: [{ art: 'lose', zahl: a }, { art: 'sack', anzahl: b, text: `n+${c}`, innen: offen && wert !== undefined ? [wert, c] : undefined }] })
function fuellen(r: Zufall, niveau: Niveau): TermStation {
  const v = VON[niveau]
  const [a, b, c] = r.wahl(kombis([[2, 6 + v], [2, [3, 4, 4][v]], [1, 4]], (x, y, z) => verschieden(x, y, z)))
  /* In der Theorie ist n = 3 */
  const n1 = r.int(4, 7), n2 = r.wahl([4, 5, 6, 7, 8].filter((x) => x !== n1)), k = n1 + c, term = `${a}+${b}(n+${c})`
  const zu = murmeln(a, b, c, n1), offen = murmeln(a, b, c, n1, true)
  const aufgaben: TermAufgabe[] = [
    { art: 'fuellen', richtig: k, bild: zu, geloest: offen, text: 'Fülle einen Sack. Ziehe die Murmeln hinein oder tippe sie an.', fallen: { [n1]: 'Das sind erst die n Murmeln. Was steht noch in der Klammer?', [c]: 'Es fehlen noch die n Murmeln.' }, tipp: `Im Sack sollen n+${c} Murmeln sein. Schau, wie gross n ist.`, hinweise: ['Wie viele Murmeln stehen für n?', `Lege zuerst n Murmeln hinein und dann noch ${c} dazu.`], danach: `${n1} + ${c} = ${k}. In jedem Sack sind ${k} Murmeln.` },
    { art: 'zahl', bild: offen, vor: 'Es sind ', nach: ' Murmeln.', richtig: b * k, fallen: fallen(b * k, [[k, 'So viele Murmeln sind in einem einzigen Sack.'], [b * n1 + c, `Die ${c} dazu ${c === 1 ? 'liegt' : 'liegen'} in jedem Sack, nicht nur in einem.`], [a + b * k, 'Die einzelnen Murmeln zählen hier noch nicht mit.'], [b + k, 'In jedem Sack sind gleich viele. Welches Zeichen passt dazu?']]), text: `Wie viele Murmeln sind in ${saecke(b)} zusammen?`, tipp: 'Jeder Sack hat gleich viele Murmeln. Rechne noch einmal.', hinweise: ['Wie viele Murmeln sind in einem Sack, und wie viele Säcke sind es?', 'Rechne Anzahl Säcke ⋅ Murmeln in einem Sack.'], danach: `${b} ⋅ ${k} = ${b * k}. In den Säcken sind ${b * k} Murmeln.` },
  ]
  if (niveau === 'leicht') aufgaben.push({ art: 'zahl', bild: offen, vor: 'Es sind ', nach: ' Murmeln.', richtig: a + b * k, fallen: fallen(a + b * k, [[b * k, 'Es fehlen noch die einzelnen Murmeln.'], [(a + b) * k, 'Die einzelnen Murmeln sind keine Säcke. Zähle sie erst am Schluss dazu.']]), text: 'Wie viele Murmeln sind es mit den einzelnen zusammen?', tipp: 'Nimm die Murmeln aus den Säcken und die einzelnen Murmeln.', hinweise: ['Welche Murmeln fehlen noch?', 'Zähle die einzelnen Murmeln zu den Murmeln in den Säcken dazu.'], danach: `${a} + ${b * k} = ${a + b * k}. Es sind ${a + b * k} Murmeln.` })
  aufgaben.push(kette(term, n2, { rede: `Jetzt ist n = ${n2}. Die Säcke bleiben zu.`, bild: murmeln(a, b, c, n2), geloest: murmeln(a, b, c, n2, true) }))
  if (niveau === 'mittel') {
    const [p, q, d, m] = r.wahl(kombis([[2, 4], [1, 4], [2, 6], [3, 8]], (x, y, z, w) => verschieden(x, y, z) && x !== b && w !== n1 && w !== n2 && z < x * (w + y)))
    const t = `${p}(n+${q})−${d}`, bild: MurmelBild = { art: 'murmeln', term: t, wert: `n = ${m}`, teile: [{ art: 'sack', anzahl: p, text: `n+${q}` }, { art: 'lose', zahl: d, weg: true }] }
    aufgaben.push(kette(t, m, { rede: `Das sind andere Säcke. Zuerst sind alle voll, dann werden ${d} Murmeln weggenommen.`, bild }))
  }
  if (niveau === 'schwer') {
    const [p, q, d, m] = r.wahl(kombis([[2, 3], [2, 3], [1, 5], [3, 7]], (x, y, z, w) => verschieden(x, z) && y !== z && w + z <= VORRAT))
    const t = `${p}a+${q}(a+${d})`, bild = (innen: boolean): MurmelBild => ({ art: 'murmeln', term: t, wert: `a = ${m}`, teile: [{ art: 'sack', anzahl: p, text: 'a', innen: innen ? [m, 0] : undefined }, { art: 'sack', anzahl: q, text: `a+${d}`, innen: innen ? [m, d] : undefined }] })
    aufgaben.push(kette(t, m, { rede: `Hier gibt es zwei Sorten Säcke. Der Buchstabe heisst jetzt a, und a = ${m}.`, bild: bild(false), geloest: bild(true) }))
  }
  if (niveau !== 'leicht') {
    const [x, y, z] = r.wahl(kombis([[2, 7], [2, 4], [2, 5]], (u, w, s) => verschieden(u, w, s) && !(u === a && w === b)))
    const bild = { ...murmeln(x, y, z), term: undefined }
    const l = r.mischen([[`${x}+${y}(n+${z})`, ''], [`(${x}+${y})(n+${z})`, `Dann gäbe es ${x + y} Säcke und keine einzelnen Murmeln.`], [`${x}+${y}n+${z}`, `Dann kämen die ${z} Murmeln nur einmal dazu und nicht in jedem Sack.`], [`${y}+${x}(n+${z})`, 'Die Zahl vor der Klammer sagt, wie viele Säcke es sind. Zähle die Säcke.']])
    aufgaben.push({ art: 'wahl', rede: 'Hier siehst du neue Säcke und einzelne Murmeln.', bild, geloest: murmeln(x, y, z), text: 'Welcher Term passt zum Bild?', antworten: l.map((q) => q[0]), richtig: l.findIndex((q) => !q[1]), tipps: l.map((q) => q[1]), tipp: 'Zähle die Säcke und die einzelnen Murmeln.', hinweise: ['Wie viele Murmeln liegen einzeln da, und wie viele Säcke sind es?', 'Die Anzahl Säcke steht direkt vor der Klammer.'], danach: `${x} einzelne Murmeln und ${y} Säcke mit n+${z}: ${x}+${y}(n+${z}).` })
    if (niveau === 'schwer') aufgaben.push({ art: 'satz', bild: murmeln(x, y, z), text: `Warum darf man bei ${x}+${y}(n+${z}) nicht zuerst ${x} + ${y} rechnen? Erkläre es mit den Säcken.`, tipp: '', hinweise: [], danach: '', muster: `Die ${y} sagt, wie viele Säcke es sind, und die ${x} einzelnen Murmeln sind keine Säcke.` })
  }
  return { rede: `Das sind die Säcke aus der Theorie. In jedem Sack sind n+${c} Murmeln, und jetzt ist n = ${n1}.`, bildText: 'Einzelne Murmeln und Säcke mit Murmeln', aufgaben, lob: 'Merke dir: Zuerst ein Sack, dann alle Säcke, zuletzt die einzelnen Murmeln.' }
}

/* ═══════ Station 2: Schritte ordnen ═══════ */
interface Ordnung { term: string; schritte: [string, string][]; falsch: [string, string]; wert: number }
const K: [string, string] = ['Klammer ausrechnen', 'Die Klammer braucht kein anderes Ergebnis. Lege sie weiter nach vorne.']
const malKarte = (b: number): [string, string] => [`⋅ ${b} rechnen`, `Womit rechnest du ⋅ ${b}? Dieses Ergebnis fehlt hier noch.`]
const plusKarte = (a: number): [string, string] => [`${a} dazuzählen`, `Wozu zählst du ${a} dazu? Dieses Ergebnis fehlt hier noch.`]
const gehoert = (b: number) => `Die ${b} gehört zur Klammer. Sie sagt, wie oft die Klammer vorkommt.`
function ordnungen(r: Zufall, niveau: Niveau): Ordnung[] {
  const plus = (a: number, b: number, c: number, wert: number): Ordnung => ({ term: `${a}+${b}(n+${c})`, wert, schritte: [K, malKarte(b), plusKarte(a)], falsch: [`${a} + ${b} rechnen`, gehoert(b)] })
  if (niveau === 'leicht') {
    const [a, b, n] = r.wahl(kombis([[2, 9], [3, 6], [4, 9]], (x, y, z) => verschieden(x, y, z))), [d, e, f, m] = r.wahl(kombis([[2, 9], [2, 5], [1, 5], [3, 7]], (x, y, z, w) => verschieden(x, y, z, w) && y !== b))
    return [{ term: `${a}+${b}n`, wert: n, schritte: [[`${b}n ausrechnen`, `${b}n braucht kein anderes Ergebnis. Lege die Karte weiter nach vorne.`], plusKarte(a)], falsch: [`${a} + ${b} rechnen`, `Die ${b} gehört zum n. Was heisst ${b}n?`] }, plus(d, e, f, m)]
  }
  if (niveau === 'mittel') {
    const [a, b, c, n] = r.wahl(kombis([[3, 9], [2, 6], [1, 6], [3, 8]], (x, y, z, w) => verschieden(x, y, z, w))), [g, e, f, m] = r.wahl(kombis([[20, 40], [2, 5], [1, 5], [2, 7]], (x, y, z, w) => verschieden(y, z, w) && y !== b && x > y * (w + z)))
    return [plus(a, b, c, n), { term: `${g}−${e}(n+${f})`, wert: m, schritte: [K, malKarte(e), [`von ${g} abziehen`, `Was ziehst du von ${g} ab? Dieses Ergebnis fehlt hier noch.`]], falsch: [`${g} − ${e} rechnen`, gehoert(e)] }]
  }
  const [g, b, k, c, n] = r.wahl(kombis([[40, 60], [2, 4], [2, 4], [1, 5], [3, 6]], (x, y, z, w, m) => verschieden(y, z, w, m) && x > y * (z * m + w))), [e, l, f, a, m] = r.wahl(kombis([[2, 5], [2, 4], [1, 6], [3, 9], [3, 6]], (x, y, z, w, q) => verschieden(x, y, z, w, q) && y * q > z && y * q - z <= 15 && x !== b))
  const inKlammer = (z: number): [string, string] => [`${z}n ausrechnen`, `${z}n braucht kein anderes Ergebnis. Lege die Karte weiter nach vorne.`]
  return [
    { term: `${g}−${b}(${k}n+${c})`, wert: n, schritte: [inKlammer(k), plusKarte(c), malKarte(b), [`von ${g} abziehen`, `Was ziehst du von ${g} ab? Dieses Ergebnis fehlt hier noch.`]], falsch: [`${g} − ${b} rechnen`, gehoert(b)] },
    { term: `${e}(${l}n−${f})+${a}`, wert: m, schritte: [inKlammer(l), [`${f} abziehen`, `Wovon ziehst du ${f} ab? Dieses Ergebnis fehlt hier noch.`], malKarte(e), plusKarte(a)], falsch: [`${f} + ${a} rechnen`, `Die ${f} steht in der Klammer und die ${a} nicht. Sie gehören nicht zusammen.`] },
  ]
}
function ordnen(r: Zufall, niveau: Niveau): TermStation {
  const aufgaben: TermAufgabe[] = [], o = ordnungen(r, niveau)
  for (const [i, x] of o.entries()) {
    const karten = r.mischen([...x.schritte, x.falsch]), namen = x.schritte.map((s) => s[0]), leer: AblaufBild = { art: 'ablauf', term: x.term, schritte: namen.map(() => '') }, voll: AblaufBild = { ...leer, schritte: namen }
    aufgaben.push(
      { art: 'ordnen', ...(i ? { rede: 'Das ist ein neuer Term. Auch hier gehört eine Karte nicht dazu.' } : {}), bild: leer, geloest: voll, karten: karten.map((k) => k[0]), richtig: x.schritte.map((s) => karten.indexOf(s)), tipps: karten.map((k) => k[1]), text: 'Lege die Rechenschritte in die richtige Reihenfolge.', tipp: '', hinweise: ['Welchen Schritt kannst du sofort rechnen?', MERKSATZ], danach: `Reihenfolge: ${namen.join(', ')}.` },
      kette(x.term, x.wert, { text: `Rechne jetzt für n = ${x.wert}.`, bild: { ...voll, wert: `n = ${x.wert}` } }),
    )
  }
  if (niveau === 'schwer') {
    const [g, b] = o[0].term.match(/\d+/g)!
    aufgaben.push({ art: 'satz', bild: { art: 'ablauf', term: o[0].term, schritte: o[0].schritte.map((s) => s[0]) }, text: `Warum darf man bei ${o[0].term} nicht zuerst ${g} − ${b} rechnen? Erkläre es in einem Satz.`, tipp: '', hinweise: [], danach: '', muster: `Die ${b} gehört zur Klammer, darum muss ich zuerst das ganze Ergebnis von ${b} ⋅ Klammer kennen.` })
  }
  return { rede: 'Hier steht ein Term. Auf den Karten stehen Rechenschritte. Eine Karte gehört nicht dazu.', bildText: 'Ein Term und nummerierte Plätze für die Rechenschritte', aufgaben, lob: `Merke dir: ${MERKSATZ}` }
}

/* ═══════ Station 3: Wo steckt der Fehler? ═══════ */
type FehlerArt = 'zuerst' | 'nurErster' | 'ziffern' | 'reihe'
interface Fall { art: FehlerArt; term: string; n: number; zeilen: string[]; falsch: number; antworten: [string, string][] }
/** Schreibt die Rechnung nach einer falschen Zeile richtig weiter */
const weiter = (davor: string[], falsch: string): string[] => [...davor, falsch, ...rechenZeilen(falsch).map((z) => ohneMarken(z.text))].map((z, i) => (i ? `= ${z}` : z))
const VERRECHNET: [string, string] = ['Bei ⋅ gibt es einen Rechenfehler.', 'Rechne jedes ⋅ nach. Die Ergebnisse stimmen.']
const PLUS_STATT: [string, string] = ['Statt ⋅ wurde + gerechnet.', 'Schau die Rechenzeichen an. Wo ein ⋅ steht, wurde auch ⋅ gerechnet.']
function fall(art: FehlerArt, r: Zufall, niveau: Niveau): Fall {
  const v = VON[niveau]
  const zuerst = (a: number, z: string, b: number): [string, string] => [`Es wurde zuerst ${a} ${z} ${b} gerechnet.`, `Prüfe es: Dann stünde irgendwo eine ${z === '+' ? a + b : a - b}.`]
  const nurErster = (b: number): [string, string] => [`Die ${b} wurde nur mit dem ersten Teil der Klammer multipliziert.`, 'Prüfe es: Die Klammer wurde zuerst ganz ausgerechnet.']
  if (art === 'zuerst') {
    const minus = niveau !== 'leicht'
    const [a, b, c, n] = r.wahl(kombis([minus ? [20, 40] : [2, 9], [2, 5], [1, 5], [2, 7]], (x, y, z, w) => verschieden(x, y, z, w) && (!minus || x > y * (w + z)) && w + z !== x + y && w + z !== x - y))
    const term = `${a}${minus ? '−' : '+'}${b}(n+${c})`, s = einsetzen(term, n), z1 = ohneMarken(rechenZeilen(s)[0].text)
    return { art, term, n, zeilen: weiter([s, z1], `${minus ? a - b : a + b} ⋅ ${n + c}`), falsch: 2, antworten: [zuerst(a, minus ? '−' : '+', b), nurErster(b), VERRECHNET, PLUS_STATT] }
  }
  if (art === 'nurErster') {
    const [a, b, c, n] = r.wahl(kombis([[2, 9], [2, 5 + v], [2, 6], [3, 8]], (x, y, z, w) => verschieden(x, y, z, w) && ![w, z, y * w, x + y * w + z, x + y * w].includes(x + y)))
    const term = `${a}+${b}(n+${c})`, s = einsetzen(term, n)
    return { art, term, n, zeilen: weiter([s], `${a} + ${b} ⋅ ${n} + ${c}`), falsch: 1, antworten: [nurErster(b), zuerst(a, '+', b), VERRECHNET, PLUS_STATT] }
  }
  if (art === 'ziffern') {
    const [a, b, n] = r.wahl(kombis([[2, 9], [2, 6], [2, 9]], (x, y, z) => verschieden(x, y, z)))
    return { art, term: `${a}+${b}n`, n, zeilen: weiter([`${a}+${b}n`], `${a} + ${b}${n}`), falsch: 1, antworten: [[`Die ${b} und die ${n} wurden einfach nebeneinander geschrieben.`, ''], zuerst(a, '+', b), [`Statt ${b} ⋅ ${n} wurde ${b} + ${n} gerechnet.`, `Prüfe es: Dann stünde irgendwo eine ${b + n}.`], [VERRECHNET[0], 'Schau genau hin: In dieser Rechnung kommt gar kein ⋅ vor.']] }
  }
  /* − und + am Schluss nicht der Reihe nach */
  const [g, b, n, d] = r.wahl(kombis([[25, 45], [2, 5], [3, 7], [2, 8]], (x, y, z, w) => verschieden(y, z, w) && x > y * z + w && ![y * z, y * z + w].includes(x - y)))
  const s = `${g} − ${b} ⋅ ${n} + ${d}`
  return { art, term: `${g}−${b}n+${d}`, n, zeilen: weiter([s, `${g} − ${b * n} + ${d}`], `${g} − ${b * n + d}`), falsch: 2, antworten: [[`Es wurde zuerst ${b * n} + ${d} gerechnet statt der Reihe nach.`, ''], zuerst(g, '−', b), VERRECHNET, PLUS_STATT] }
}
const FAELLE: Record<Niveau, FehlerArt[]> = { leicht: ['zuerst', 'ziffern'], mittel: ['zuerst', 'nurErster'], schwer: ['nurErster', 'reihe'] }
function fehler(r: Zufall, niveau: Niveau): TermStation {
  const namen = r.mischen([...NAMEN]), satz = (f: Fall, i: number) => `${namen[i]} hat ${f.term} für n = ${f.n} ausgerechnet. Das Ergebnis stimmt nicht.`
  /* Ein Tipp sagt «Dann stünde irgendwo eine 9»: Diese Zahl darf in der Rechnung nicht vorkommen */
  const sauber = (f: Fall) => f.antworten.every(([, t], i) => { const z = i && t.match(/irgendwo eine (\d+)/); return !z || !f.zeilen.some((x) => new RegExp(`(?<!\\d)${z[1]}(?!\\d)`).test(x)) })
  const faelle = FAELLE[niveau].map((art) => { let f = fall(art, r, niveau); while (!sauber(f)) f = fall(art, r, niveau); return f })
  const aufgaben = faelle.flatMap((f, i): TermAufgabe[] => {
    const bild: ZeilenBild = { art: 'zeilen', term: f.term, wert: `n = ${f.n}`, zeilen: f.zeilen }, markiert = { ...bild, falsch: f.falsch }
    const s = einsetzen(f.term, f.n), gut = { ...bild, zeilen: [s, ...rechenZeilen(s).map((z) => `= ${ohneMarken(z.text)}`)] }, ergebnis = rechne(s), falsch = Number(f.zeilen.at(-1)!.match(/\d+$/)![0])
    const l = r.mischen(f.antworten), richtig = l.indexOf(f.antworten[0])
    return [
      { art: 'finde', ...(i ? { rede: satz(f, i) } : {}), falsch: f.falsch, bild, geloest: markiert, text: 'In welcher Zeile steckt der Fehler? Tippe sie an.', tipp: 'Diese Zeile stimmt noch. Prüfe die nächsten Zeilen.', hinweise: [f.art === 'ziffern' ? `Was heisst ${f.term.match(/\d+n/)![0]}?` : 'Was muss man zuerst rechnen?', 'Vergleiche jede Zeile mit der Zeile davor. Was wurde gerechnet?'], danach: `Der Fehler steckt in der ${['ersten', 'zweiten', 'dritten'][f.falsch]} Zeile.` },
      { art: 'wahl', bild: markiert, text: 'Was wurde falsch gemacht?', antworten: l.map((x) => x[0]), richtig, tipps: l.map((x, k) => (k === richtig ? '' : x[1])), tipp: 'Vergleiche die markierte Zeile mit dem Term.', hinweise: ['Vergleiche die markierte Zeile mit dem Term.', 'Prüfe jede Antwort an der Rechnung.'], danach: f.antworten[0][0] },
      { art: 'zahl', bild: markiert, geloest: gut, vor: 'Das richtige Ergebnis ist ', nach: '.', richtig: ergebnis, fallen: fallen(ergebnis, [[falsch, `Das ist das Ergebnis von ${namen[i]}. Es stimmt nicht.`]]), text: 'Rechne den Term richtig aus.', tipp: 'Schreibe die Rechnung Zeile für Zeile auf.', hinweise: [f.art === 'ziffern' ? 'Setze die Zahl für n ein. Welches Zeichen steht zwischen den zwei Zahlen?' : f.art === 'reihe' ? 'Rechne zuerst ⋅. Danach gehst du der Reihe nach vor.' : 'Rechne zuerst die Klammer ganz aus.', MERKSATZ], danach: `${s} = ${ergebnis}` },
    ]
  })
  return { rede: satz(faelle[0], 0), bildText: 'Eine geschriebene Rechnung mit mehreren Zeilen', aufgaben, lob: niveau === 'schwer' ? 'Merke dir: Kommen am Schluss + und − vor, rechnest du der Reihe nach.' : `Merke dir: ${MERKSATZ}` }
}

/* ═══════ Station 4: Klammer oder nicht? ═══════ */
/** Alle Klammern, mit denen das Ziel herauskommt */
export function klammerLoesungen(b: KlammerBild): number[][] {
  const zeichen = b.stuecke.map((_, i) => i).filter((i) => i % 2), l: number[][] = []
  for (let m = 0; m < 2 ** zeichen.length; m++) { const an = zeichen.filter((_, i) => m & (1 << i)); if (klammerWert(b, an) === b.ziel) l.push(an) }
  return l
}
function klammerAufgabe(stuecke: (string | number)[], loesung: number[], mehr: { rede?: string; n?: number }): TermAufgabe {
  const b: KlammerBild = { art: 'klammern', stuecke: stuecke.map(String), ziel: 0, wert: mehr.n === undefined ? undefined : `n = ${mehr.n}` }
  b.ziel = klammerWert(b, loesung)
  const fertig = mitKlammern(b.stuecke, loesung).replace('n', mehr.n === undefined ? 'n' : String(mehr.n))
  return { art: 'klammern', loesung, rede: mehr.rede, bild: b, geloest: { ...b, klammern: loesung }, text: `Das Ergebnis soll ${b.ziel} sein. Setze Klammern, wenn es nötig ist.`, tipp: '', hinweise: ['Rechne zuerst ohne Klammer. Kommt das Ziel schon heraus?', 'Eine Klammer sagt: Das hier zuerst. Probiere ein anderes Rechenzeichen aus.'], danach: `${fertig} = ${b.ziel}${loesung.length ? '' : '. Hier braucht es keine Klammer.'}` }
}
function klammern(r: Zufall, niveau: Niveau): TermStation {
  const neu = 'Das ist eine neue Rechnung. Braucht sie eine Klammer?', mitN = (n: number) => `Jetzt steht ein n in der Rechnung. Es ist n = ${n}.`
  const nimm = (l: number[][]) => r.wahl(l)
  let aufgaben: TermAufgabe[]
  if (niveau === 'leicht') {
    const [a, b, c] = nimm(kombis([[2, 5], [2, 8], [2, 8]], (x, y, z) => verschieden(x, y, z))), [d, e, f] = nimm(kombis([[3, 9], [2, 6], [3, 8]], (x, y, z) => verschieden(x, y, z) && y !== a)), [p, q, n] = nimm(kombis([[2, 5], [2, 6], [3, 8]], (x, y, z) => verschieden(x, y, z) && x !== a))
    const zwei = r.mischen([klammerAufgabe([a, '⋅', b, '+', c], [3], {}), klammerAufgabe([d, '+', e, '⋅', f], [], {})])
    aufgaben = [zwei[0], { ...zwei[1], rede: neu }, klammerAufgabe([p, '⋅', 'n', '+', q], [3], { n, rede: mitN(n) })]
  } else if (niveau === 'mittel') {
    const [a, b, c, d] = nimm(kombis([[2, 9], [2, 5], [2, 6], [2, 6]], (w, x, y, z) => verschieden(w, x, y, z))), [e, f, g] = nimm(kombis([[15, 30], [3, 9], [2, 9]], (x, y, z) => y !== z && x > y + z)), [h, i, k] = nimm(kombis([[20, 45], [2, 5], [3, 8]], (x, y, z) => verschieden(x, y, z) && x > y * z)), [p, q, n] = nimm(kombis([[2, 6], [2, 7], [3, 9]], (x, y, z) => verschieden(x, y, z) && x !== b))
    const drei = r.mischen([klammerAufgabe([a, '+', b, '⋅', c, '+', d], [5], {}), klammerAufgabe([e, '−', f, '+', g], [3], {}), klammerAufgabe([h, '−', i, '⋅', k], [], {})])
    aufgaben = [drei[0], { ...drei[1], rede: neu }, { ...drei[2], rede: neu }, klammerAufgabe([p, '⋅', 'n', '+', q], [3], { n, rede: mitN(n) })]
  } else {
    const [a, b, c, d] = nimm(kombis([[2, 6], [2, 5], [2, 6], [2, 6]], (w, x, y, z) => verschieden(w, x, y, z))), [e, f, g, h] = nimm(kombis([[20, 40], [2, 5], [5, 9], [2, 4]], (w, x, y, z) => verschieden(x, y, z) && w > x * y + z)), [i, p, q, n] = nimm(kombis([[3, 9], [2, 6], [2, 5], [6, 9]], (w, x, y, z) => verschieden(w, x, y, z) && x !== b))
    const zwei = r.mischen([klammerAufgabe([a, '+', b, '⋅', c, '+', d], [1, 5], {}), klammerAufgabe([e, '−', f, '⋅', g, '−', h], [5], {})])
    aufgaben = [{ ...zwei[0], rede: undefined }, { ...zwei[1], rede: neu }, klammerAufgabe([i, '+', p, '⋅', 'n', '−', q], [5], { n, rede: mitN(n) })]
  }
  /* Term mit und ohne Klammer vergleichen */
  const werte = (b: number, c: number, n: number): [string, number][] => [[`${b}(n+${c})`, b * (n + c)], [`${b}n+${c}`, b * n + c], [`${c}(n+${b})`, c * (n + b)], [`${c}n+${b}`, c * n + b]]
  const [b, c, n] = r.wahl(kombis([[2, 5], [2, 7], [3, 9]], (x, y, z) => verschieden(x, y, z) && verschieden(...werte(x, y, z).map((w) => w[1])))), l = werte(b, c, n), ziel = r.wahl(l.slice(0, 2)), gemischt = r.mischen(l)
  const leer = (term: string, zahl: number): ZeilenBild => ({ art: 'zeilen', term, wert: `n = ${zahl}`, zeilen: [] })
  if (niveau === 'leicht') aufgaben.push({ art: 'wahl', rede: `Hier stehen vier Terme. Wieder ist n = ${n}.`, bild: leer(`? = ${ziel[1]}`, n), geloest: leer(`${ziel[0]} = ${ziel[1]}`, n), text: `Welcher Term gibt ${ziel[1]}?`, antworten: gemischt.map((x) => x[0]), richtig: gemischt.indexOf(ziel), tipps: gemischt.map((x) => (x === ziel ? '' : `Setze n = ${n} ein: ${x[0]} gibt ${x[1]}.`)), tipp: 'Setze die Zahl in jeden Term ein.', hinweise: ['Setze die Zahl für n in jeden Term ein.', 'Mit Klammer rechnest du zuerst +, ohne Klammer zuerst ⋅.'], danach: `${einsetzen(ziel[0], n)} = ${ziel[1]}` })
  else {
    const mit = l[0], ohne = l[1], d = mit[1] - ohne[1]
    const antworten = r.mischen([['Er bleibt immer gleich.', ''], ['Er wird grösser.', 'Probiere es mit n = 1 und mit n = 10 aus.'], ['Er wird kleiner.', 'Probiere es mit n = 1 und mit n = 10 aus.'], ['Er wird bei geraden Zahlen grösser, bei ungeraden kleiner.', 'Probiere es mit n = 2 und mit n = 5 aus.']])
    const bild: ZeilenBild = { art: 'zeilen', term: `${mit[0]} und ${ohne[0]}`, wert: `n = ${n}`, zeilen: [] }
    aufgaben.push(
      { art: 'zahl', rede: 'Diese zwei Terme haben die gleichen Zahlen. Nur die Klammer ist anders.', bild, geloest: { ...bild, zeilen: [`${einsetzen(mit[0], n)} = ${mit[1]}`, `${einsetzen(ohne[0], n)} = ${ohne[1]}`] }, vor: 'Der Unterschied ist ', nach: '.', richtig: d, fallen: fallen(d, [[mit[1], `Das ist das Ergebnis von ${mit[0]}. Gesucht ist der Unterschied.`], [ohne[1], `Das ist das Ergebnis von ${ohne[0]}. Gesucht ist der Unterschied.`], [c, `Rechne beide Terme aus. Bei ${mit[0]} kommt die ${c} mehr als einmal vor.`]]), text: `Um wie viel ist ${mit[0]} grösser als ${ohne[0]}?`, tipp: 'Rechne beide Terme aus und ziehe ab.', hinweise: ['Setze die Zahl für n in beide Terme ein.', 'Ziehe das kleinere Ergebnis vom grösseren ab.'], danach: `${mit[1]} − ${ohne[1]} = ${d}. Der Unterschied ist ${d}.` },
      { art: 'wahl', bild: { ...bild, wert: 'n = ?', zeilen: [] }, text: 'n wird grösser. Was passiert mit dem Unterschied der zwei Terme?', antworten: antworten.map((x) => x[0]), richtig: antworten.findIndex((x) => !x[1]), tipps: antworten.map((x) => x[1]), tipp: 'Probiere zwei verschiedene Zahlen aus.', hinweise: ['Rechne beide Terme für n = 1 aus.', 'Rechne sie dann für n = 10 aus und vergleiche die Unterschiede.'], danach: 'Der Unterschied bleibt immer gleich.' },
    )
    if (niveau === 'schwer') aufgaben.push({ art: 'satz', bild: { ...bild, wert: 'n = ?', zeilen: [] }, text: `Warum ist ${mit[0]} immer um ${d} grösser als ${ohne[0]}? Erkläre es in einem Satz.`, tipp: '', hinweise: [], danach: '', muster: `Bei ${mit[0]} wird auch die ${c} mit ${b} multipliziert, bei ${ohne[0]} kommt sie nur einmal dazu.` })
  }
  return { rede: 'In dieser Rechnung fehlt vielleicht eine Klammer. Tippe auf ein Rechenzeichen, oder ziehe über die Zahlen, die in die Klammer gehören.', bildText: 'Eine Rechnung, in die man Klammern setzen kann', aufgaben, lob: 'Merke dir: Eine Klammer kann das Ergebnis verändern, weil sie zuerst gerechnet wird.' }
}

const STATIONEN_1: Plan[] = [
  { id: 're1', titel: 'Säcke füllen', bau: fuellen },
  { id: 're2', titel: 'Schritte ordnen', bau: ordnen },
  { id: 're3', titel: 'Wo steckt der Fehler?', bau: fehler },
  { id: 're4', titel: 'Klammer oder nicht?', bau: klammern },
]
export const ZIEL_REIHENFOLGE = 'tv-5-3'
/** Schritte der Lektion, soweit sie schon stehen */
export function buchstabenNiveau(niveau: Niveau, kind: string, seeds: Seeds = {}): Schritt[] {
  const stationen = (plan: Plan[], lernziel: string): Station[] => plan.map((s) => ({ id: s.id, titel: s.titel, lernziel, term: s.bau(zufall(hash(`${kind}|s2l3-${s.id}-${niveau}|${seeds[s.id] ?? 1}`)), niveau) }))
  return [
    { id: 'schritt-1', lernziel: ZIEL_REIHENFOLGE, titel: 'Reihenfolge beachten', stationen: stationen(STATIONEN_1, ZIEL_REIHENFOLGE), zusammenfassung: [MERKSATZ, 'Steht eine Zahl direkt vor der Klammer, gehört ein ⋅ dazwischen.'] },
    { id: 'schritt-2', lernziel: ZIEL_ZWEI, titel: 'Zwei Buchstaben', stationen: stationen(STATIONEN_2, ZIEL_ZWEI), zusammenfassung: MERKE_2 },
    { id: 'schritt-3', lernziel: ZIEL_FASSEN, titel: 'Zusammenfassen', stationen: stationen(STATIONEN_3, ZIEL_FASSEN), zusammenfassung: MERKE_3(niveau) },
    ...(niveau === 'leicht' ? [] : [{ id: 'schritt-4', lernziel: ZIEL_KLAMMER, titel: 'Klammern mit zwei Buchstaben', stationen: stationen(STATIONEN_4, ZIEL_KLAMMER), zusammenfassung: MERKE_4 }]),
  ]
}

/* ═══════ Lernkontrolle: leicht eine Aufgabe pro Schritt, mittel und schwer zwei ═══════ */
export function kontrolleBuchstaben(niveau: Niveau, kind: string, samen = 1, platz?: number, klasse?: string): KontrollAufgabe[] {
  const wurzel = platz !== undefined && klasse ? `klasse-${klasse}` : kind
  return [...kontrolleReihenfolge(niveau, wurzel, samen, platz ?? 0), ...kontrolleZwei(niveau, wurzel, samen, platz ?? 0), ...kontrolleFassen(niveau, wurzel, samen, platz ?? 0), ...kontrolleKlammer(niveau, wurzel, samen, platz ?? 0)]
}
function kontrolleReihenfolge(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  const r = zufall(hash(`${wurzel}|mischenS2L3|${samen}`)), nr = hash(`${wurzel}#kontrolleS2L3#${samen}`) + platz
  /* Jeder Platz in der Klasse hat eigene Zahlen */
  const nimm = (l: number[][]) => r.mischen(l)[nr % l.length]
  const zahl = (frage: string, term: string, n: number, falsche: [number, string][], h?: string): AufgabeTeil => {
    const s = einsetzen(term, n), erste = rechenZeilen(s)[0]
    const zuerst = erste.stufe === 'klammer' ? s.match(/\(([^)]+)\)/)![1] : s.match(/\d+ ⋅ \d+/)![0]
    return { frage, art: 'zahl', richtig: String(rechne(s)), etikett: 'Ergebnis:', hinweise: [h ?? 'Setze zuerst die Zahl für n ein.', MERKSATZ, `Rechne zuerst ${zuerst.includes('⋅') ? zuerst.match(/\d+ ⋅ \d+/)![0] : zuerst}.`], fehler: fallen2(rechne(s), falsche) }
  }
  const fallen2 = (richtig: number, l: [number, string][]) => l.filter(([z], i) => z !== richtig && z > 0 && l.findIndex((x) => x[0] === z) === i).map(([z, text]) => ({ antwort: String(z), text }))
  const PLUS = 'Du hast zuerst + gerechnet. Was kommt vor dem +?', MINUS = 'Du hast zuerst − gerechnet. Was kommt vor dem −?', ERSTER = 'Die Zahl vor der Klammer gilt für die ganze Klammer.'
  const [a, b, c, n] = nimm(kombis([[2, 9], [2, 4 + VON[niveau]], [1, 6], [3, 8]], (x, y, z, w) => verschieden(x, y, z, w))), plus = `${a}+${b}(n+${c})`
  const teil1 = zahl(`Berechne ${plus} für n = ${n}.`, plus, n, [[(a + b) * (n + c), PLUS], [a + b * n + c, ERSTER], [n + c, 'Das ist erst die Klammer.'], [b * (n + c), `Es fehlt noch die ${a}.`]])
  const [d, e, m] = nimm(kombis([[2, 9], [2, 6], [3, 9]], (x, y, z) => verschieden(x, y, z)))
  const ohne = `${d}+${e}n`, ziffern = `${e}n heisst nicht, dass die Ziffern nebeneinander stehen. Welches Zeichen gehört dazwischen?`
  if (niveau === 'leicht') return [{ id: 'k1', station: 're1', lernziel: ZIEL_REIHENFOLGE, titel: 'Reihenfolge beachten', teile: [zahl(`Berechne ${ohne} für n = ${m}.`, ohne, m, [[(d + e) * m, PLUS], [d + Number(`${e}${m}`), ziffern], [d + e + m, `${e}n heisst nicht ${e} + n.`]]), teil1] }]
  const name = NAMEN[nr % NAMEN.length], name2 = NAMEN[(nr + 3) % NAMEN.length]
  const falschText = (wer: string, term: string, w: number, f: number) => `${wer} setzt n = ${w} in ${term} ein und kommt auf ${f}. Das stimmt nicht. Wie heisst das richtige Ergebnis?`
  const seins = (wer: string): string => `Das ist das falsche Ergebnis von ${wer}.`
  if (niveau === 'mittel') {
    const [p, q, s, w] = nimm(kombis([[2, 6], [1, 6], [2, 9], [3, 8]], (x, y, z, u) => verschieden(x, y, z, u) && x * (u + y) > z)), minus = `${p}(n+${q})−${s}`, f = p * w + q
    const nur = `${p}(n+${q})`
    return [
      { id: 'k1', station: 're1', lernziel: ZIEL_REIHENFOLGE, titel: 'Reihenfolge beachten', teile: [teil1, zahl(`Berechne ${minus} für n = ${w}.`, minus, w, [[p * w + q - s, ERSTER], [p * (w + q), `Es fehlt noch − ${s}.`]])] },
      { id: 'k2', station: 're3', lernziel: ZIEL_REIHENFOLGE, titel: 'Fehler verbessern', teile: [
        zahl(falschText(name, ohne, m, (d + e) * m), ohne, m, [[(d + e) * m, seins(name)], [d + Number(`${e}${m}`), ziffern]], 'Was muss man zuerst rechnen, + oder ⋅?'),
        zahl(falschText(name2, nur, w + 1, f + p), nur, w + 1, [[f + p, seins(name2)], [p + w + 1 + q, 'Vor der Klammer steht ein ⋅, kein +.']], 'Gilt die Zahl vor der Klammer nur für das n?'),
      ] },
    ]
  }
  const [g, k, l, o, w] = nimm(kombis([[40, 60], [2, 4], [2, 4], [1, 5], [3, 6]], (x, y, z, u, v) => verschieden(y, z, u, v) && x > y * (z * v + u))), lang = `${g}−${k}(${l}n+${o})`
  const [p, q, s, x] = nimm(kombis([[2, 6], [2, 5], [1, 6], [3, 8]], (u, v, y, z) => verschieden(u, v, y, z))), zwei = `${p}a+${q}(a+${s})`
  const [h, i, j, y] = nimm(kombis([[30, 50], [2, 5], [2, 8], [3, 7]], (u, v, t, z) => verschieden(v, t, z) && u > v * z + t)), reihe = `${h}−${i}n+${j}`
  const [u, t, v, z] = nimm(kombis([[30, 50], [2, 4], [1, 5], [3, 7]], (aa, bb, cc, dd) => verschieden(bb, cc, dd) && aa > bb * (cc + dd))), dritte = `${u}−${t}(n+${v})`, dritteFalsch = u - t * z + v
  return [
    { id: 'k1', station: 're1', lernziel: ZIEL_REIHENFOLGE, titel: 'Reihenfolge beachten', teile: [
      zahl(`Berechne ${lang} für n = ${w}.`, lang, w, [[(g - k) * (l * w + o), MINUS], [g - k * l * w + o, ERSTER], [g - k * l * w - o, ERSTER], [k * (l * w + o), `Das musst du noch von ${g} abziehen.`]]),
      zahl(`Berechne ${zwei} für a = ${x}.`, zwei, x, [[p * x + q * x + s, ERSTER], [(p * x + q) * (x + s), PLUS], [p * x, 'Das ist erst der erste Teil.']], 'Setze die Zahl an beiden Stellen für a ein.'),
    ] },
    { id: 'k2', station: 're3', lernziel: ZIEL_REIHENFOLGE, titel: 'Fehler verbessern', teile: [
      zahl(falschText(name, reihe, y, h - (i * y + j)), reihe, y, [[h - (i * y + j), seins(name)], [(h - i) * y + j, MINUS]], 'Am Schluss stehen − und + da. Was kommt zuerst?'),
      zahl(falschText(name2, dritte, z, dritteFalsch), dritte, z, [[dritteFalsch, seins(name2)], [(u - t) * (z + v), MINUS]], 'Gilt die Zahl vor der Klammer nur für das n?'),
    ] },
  ]
}

/* Jeder Platz in der Klasse bekommt pro Station eine eigene Aufgabe (wie in den anderen Lektionen) */
const CACHE = new Map<string, Record<string, number[]>>()
export function seedsFuerPlatzBuchstaben(niveau: Niveau, klasse: string, platz: number): Seeds {
  const ck = `${niveau}|${klasse}`
  let liste = CACHE.get(ck)
  if (!liste) {
    liste = {}
    const start = hash(`platzS2L3|${klasse}|${niveau}`) % 100000, kind = klassenKind(klasse)
    const gesehen: Record<string, Set<string>> = {}
    const ids = buchstabenNiveau(niveau, kind).flatMap((s) => s.stationen.map((st) => st.id))
    for (let i = 0; i < 900 && ids.some((id) => (liste![id]?.length ?? 0) < PLATZ_MAX); i++) {
      const samen = start + i + 1
      for (const s of buchstabenNiveau(niveau, kind, Object.fromEntries(ids.map((id) => [id, samen])))) for (const st of s.stationen) {
        const g = (gesehen[st.id] ??= new Set()), l = (liste[st.id] ??= []), schluessel = JSON.stringify(st)
        if (l.length >= PLATZ_MAX || g.has(schluessel)) continue
        g.add(schluessel); l.push(samen)
      }
    }
    CACHE.set(ck, liste)
  }
  return Object.fromEntries(Object.entries(liste).map(([id, l]) => [id, l[platz % l.length]]))
}
