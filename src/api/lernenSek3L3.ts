/* 3. Sek, Lektion 3 «Formeln umstellen». Schritt 1: Formeln lesen (Taxi P = 4+3k, Rechteck, Quader).
   Schritt 2 «Plus und Minus umkehren» steht in lernenSek3L3Strich.ts, Schritt 3 «Mal und Durch umkehren» in lernenSek3L3Punkt.ts, Schritt 4 «In mehreren Schritten» in lernenSek3L3Schritte.ts.
   Eine Formel sagt: Zwei Balken sind gleich lang. Was man mit dem einen macht, macht man auch mit dem anderen. Alle Zahlen und Buchstaben hängen vom Kind ab. */
import { formelStimmt } from './formelUmstellen'
import { klassenKind, PLATZ_MAX, type KontrollAufgabe, type Schritt, type Seeds, type StandSchritt, type Station } from './lernenL1'
import { fallen, NAMEN, type Niveau, type Zufall } from './lernenSek2Basis'
import { mische } from './lernenSek3L2'
import { kontrollePunkt, MERKSATZ_PUNKT, STATIONEN_PUNKT, ZIEL_PUNKT, type VeloDaten } from './lernenSek3L3Punkt'
import { kontrolleSchritte, STATIONEN_SCHRITTE, ZIEL_SCHRITTE, type KettenDaten } from './lernenSek3L3Schritte'
import { kontrolleStrich, STATIONEN_STRICH, ZIEL_STRICH, type KorbDaten } from './lernenSek3L3Strich'
import { hash, zufall } from './plaettchen'
import type { AufgabeTeil } from './types'

/* ---------- Bilder ---------- */
/** Ein Stück in einem Balken. b: Breite, f: Farbe, weg: weggenommen (gestrichelt) */
export interface Stueck { text: string; b: number; f: 'ganz' | 'a' | 'b' | 'c'; weg?: boolean }
/** Zwei Balken untereinander. platz: So viele Einheiten passen in die ganze Breite */
export interface BalkenBild { art: 'balken'; titel?: string; ganz: Stueck[]; teile: Stueck[]; platz: number; /** Steht unter den Balken: Farbe und Bedeutung */ legende?: { f: Stueck['f']; text: string }[] }
/** Hin und zurück: x, ⋅ 3, 3x, + 5, y. zurueck: Rechenschritte in der Reihenfolge, wie man sie rechnet. «?» ist noch gesucht */
export interface WegKette { art: 'wegkette'; titel?: string; knoten: string[]; hin: string[]; zurueck: string[]; /** Was auf dem Rückweg in den Feldern steht, vom Ende her */ rueckKnoten: string[] }
export interface ZeilenBild { art: 'zeilen'; zeilen: string[]; klein?: string }
export type FormelBilderL3 = BalkenBild | WegKette | ZeilenBild
export const zeilen = (...z: string[]): ZeilenBild => ({ art: 'zeilen', zeilen: z })

/* ---------- Aufgaben ---------- */
export interface FeldKarteL3 { text: string; fach: 0 | 1; tipp: string }
export interface Falle { term: string; text: string }
/** Ein Rechenschritt auf beiden Seiten: «− 3» macht aus G = x+3 die Zeile G−3 = x */
export interface BeideSchritt { op: string; links: string; rechts: string; bild?: FormelBilderL3 }
interface Grund extends StandSchritt { rede?: string; bild: FormelBilderL3; geloest?: FormelBilderL3 }
export type UmstellAufgabe = Grund & (
  /** Kilometer einstellen und die Preise in eine Tabelle schreiben */
  | { art: 'preis'; s: number; j: number; v: string; zahlen: number[] }
  /** So viele Kilometer einstellen, dass der Preis stimmt */
  | { art: 'stellen'; s: number; j: number; v: string; ziel: number }
  | { art: 'zahl'; vor: string; nach: string; richtig: number; fallen: Record<number, string> }
  | { art: 'wahl'; antworten: { text: string; tipp: string }[]; richtig: number }
  | { art: 'felder'; faecher: [string, string]; karten: FeldKarteL3[] }
  | { art: 'werte'; karten: { text: string; richtig: number; fallen: Record<number, string> }[] }
  /** Eine Formel eintippen. vor: «x =» */
  | { art: 'formel'; vor: string; richtig: string; falsch: Falle[] }
  /** Zeichen und Zahl wählen, beides wird auf beiden Seiten gerechnet. folgen: erlaubte Wege */
  | { art: 'beide'; links: string; rechts: string; ziel: string; groessen: string[]; folgen: BeideSchritt[][] }
  /** Karten mit Rechenschritten auf den Rückweg legen */
  | { art: 'kette'; knoten: string[]; hin: string[]; karten: string[]; rueck: string[] }
  /** Eigener Satz, danach mit einem Muster vergleichen (keine Note) */
  | { art: 'satz'; muster: string }
)
export interface UmstellStation {
  rede: string; bildText: string; aufgaben: UmstellAufgabe[]; lob: string
  taxi?: { s: number; j: number; k: number; wer: string }; korb?: KorbDaten; velo?: VeloDaten; kette?: KettenDaten
}
export type MehrL3 = { rede?: string; danach?: string; text?: string; hinweise?: string[]; geloest?: FormelBilderL3; tipp?: string }
export const satzL3 = (bild: FormelBilderL3, text: string, muster: string, rede?: string): UmstellAufgabe => ({ art: 'satz', bild, text, muster, tipp: '', hinweise: ['Beginne deinen Satz mit einem Grund oder mit einem Beispiel.', 'Benutze Wörter wie «weil», «zuerst» oder «rückgängig».'], danach: '', ...(rede ? { rede } : {}) })
/** Formel zum Eintippen. Falsche Formeln, die zufällig gleichwertig sind, fallen weg */
export const formel = (ziel: string, richtig: string, falsch: [string, string][], rest: { text: string; tipp: string; hinweise: string[]; danach: string; bild: FormelBilderL3; geloest?: FormelBilderL3; rede?: string }): UmstellAufgabe => ({ art: 'formel', vor: `${ziel} =`, richtig, falsch: falsch.filter(([t]) => !formelStimmt(t, richtig)).map(([term, text]) => ({ term, text })), ...rest })

/* ---------- Rückmeldungen ---------- */
export const FUER_GETEILT = 'Für geteilt tippst du : ein.'
/** Vergleicht eine getippte Formel. null = richtig */
export function formelTipp(a: { richtig: string; falsch: Falle[]; tipp: string }, eingabe: string): string | null {
  return formelStimmt(eingabe, a.richtig) ? null : a.falsch.find((f) => formelStimmt(eingabe, f.term))?.text ?? a.tipp
}
const GEGEN: Record<string, string> = { '+': '−', '−': '+', '⋅': ':', ':': '⋅' }
/** «− 3» wird zu «+ 3» */
export const gegen = (op: string) => `${GEGEN[op[0]]}${op.slice(1)}`
/** Was kann das Kind nach diesen Schritten noch richtig wählen? */
export const naechste = (folgen: BeideSchritt[][], getan: string[]) => folgen.filter((l) => getan.every((op, i) => l[i]?.op === op)).map((l) => l[getan.length]).filter(Boolean)
export function beideTipp(a: UmstellAufgabe & { art: 'beide' }, getan: string[], op: string): string | null {
  const l = naechste(a.folgen, getan)
  if (l.some((x) => x.op === op)) return null
  const passend = l.find((x) => x.op.slice(2) === op.slice(2)), dran = passend ?? l[0], seite = getan.length ? stand(a, getan).rechts : a.rechts
  const spaeter = a.folgen.some((f) => f.slice(getan.length + 1).some((x) => x.op === op))
  if (spaeter) return `Dann müsstest du auch mit dem anderen Teil so rechnen. Einfacher ist es, zuerst «${gegen(dran.op)}» rückgängig zu machen.`
  if (passend) return `In ${seite} steckt «${gegen(passend.op)}». Mit «${op}» fällt das nicht weg. Was ist das Gegenteil?`
  return `Schau auf ${seite}. Welcher Teil stört, damit ${a.ziel} allein steht?`
}
/** So sieht die Gleichung nach diesen Schritten aus */
export function stand(a: { links: string; rechts: string; folgen: BeideSchritt[][] }, getan: string[]): { links: string; rechts: string; bild?: FormelBilderL3 } {
  return getan.length ? a.folgen.find((l) => getan.every((op, i) => l[i]?.op === op))?.[getan.length - 1] ?? a : a
}
export function ketteTipp(a: { rueck: string[]; hin: string[]; knoten: string[] }, l: string[]): string | null {
  const i = a.rueck.findIndex((x, k) => l[k] !== x)
  if (i < 0) return null
  if (a.rueck.length > 1 && [...a.rueck].reverse().every((x, k) => l[k] === x)) return 'Die Karten stimmen, aber die Reihenfolge nicht. Was hinten zuletzt gerechnet wurde, kommt zuerst zurück.'
  return `Auf dem Hinweg steht dort «${gegen(a.rueck[i])}». Was macht das rückgängig?`
}
export function stellTippL3(a: { s: number; j: number; ziel: number; v: string }, n: number): string | null {
  const w = a.s + a.j * n
  return w === a.ziel ? null : `Bei ${a.v} = ${n} kostet es ${w} Franken. Das ist noch zu ${w < a.ziel ? 'wenig' : 'viel'}.`
}

/* ---------- Preise: ein fester Teil und ein Teil, der wächst ---------- */
interface Lage { v: string; satz: (s: number, j: number) => string; anzahl: string; mehrzahl: string; dativ: string; fix: string; je: string; eins: string }
const TAXI: Lage = { v: 'k', satz: (s, j) => `Ein Taxi kostet ${s} Franken beim Einsteigen und ${j} Franken für jeden Kilometer.`, anzahl: 'die Zahl der Kilometer', mehrzahl: 'Kilometer', dativ: 'Kilometern', fix: 'der Preis beim Einsteigen', je: 'der Preis für jeden Kilometer', eins: '1 Kilometer mehr' }
const LAGEN: Lage[] = [
  { v: 'm', satz: (s, j) => `Ein Abo kostet ${s} Franken bei der Anmeldung und ${j} Franken für jeden Monat.`, anzahl: 'die Zahl der Monate', mehrzahl: 'Monate', dativ: 'Monaten', fix: 'der Preis für die Anmeldung', je: 'der Preis für jeden Monat', eins: '1 Monat mehr' },
  { v: 'b', satz: (s, j) => `Eine Kletterhalle kostet ${s} Franken für die Mitgliedskarte und ${j} Franken für jeden Besuch.`, anzahl: 'die Zahl der Besuche', mehrzahl: 'Besuche', dativ: 'Besuchen', fix: 'der Preis für die Mitgliedskarte', je: 'der Preis für jeden Besuch', eins: '1 Besuch mehr' },
  { v: 'h', satz: (s, j) => `Ein Mietvelo kostet ${s} Franken beim Abholen und ${j} Franken für jede Stunde.`, anzahl: 'die Zahl der Stunden', mehrzahl: 'Stunden', dativ: 'Stunden', fix: 'der Preis beim Abholen', je: 'der Preis für jede Stunde', eins: '1 Stunde mehr' },
]
export const preisFormel = (s: number, j: number, v: string) => `${s}+${j}${v}`
export const KM_MAX = 8
/** Zusammengesetzter Preis: ein festes Stück und n gleich grosse */
export function preisBild(s: number, j: number, v: string, n: number, mehr: Partial<BalkenBild> = {}): BalkenBild {
  return { art: 'balken', titel: `P = ${preisFormel(s, j, v)}`, platz: s + j * KM_MAX, ganz: [{ text: `P = ${s + j * n}`, b: s + j * n, f: 'ganz' }], teile: [{ text: String(s), b: s, f: 'b' }, ...Array.from({ length: n }, (): Stueck => ({ text: String(j), b: j, f: 'a' }))], ...mehr }
}
const taxiLegende: BalkenBild['legende'] = [{ f: 'b', text: 'Einsteigen' }, { f: 'a', text: 'je 1 Kilometer' }]
const zahlenFuer = (r: Zufall, niveau: Niveau): [number, number] => { const j = r.wahl({ leicht: [2, 3, 4], mittel: [2, 3, 4, 5, 6], schwer: [3, 4, 5, 6, 7] }[niveau]); return [r.wahl({ leicht: [5, 6, 7, 8], mittel: [4, 5, 6, 7, 8, 9], schwer: [6, 7, 8, 9, 10, 11, 12] }[niveau].filter((x) => x !== j && x % j)), j] }
export const preisFallen = (s: number, j: number, n: number): [number, string][] => [[(s + j) * n, `Die ${s} zahlst du nur einmal, nicht jedes Mal.`], [j * n, `Die ${s} Franken fehlen noch.`], [s + j + n, `Zwischen ${j} und dem Buchstaben gehört ein ⋅ dazu.`], [s * n + j, `Welche Zahl steht direkt vor dem Buchstaben? Nur diese rechnest du ⋅ ${n}.`]]
const preisRechnung = (s: number, j: number, n: number) => `${s} + ${j} ⋅ ${n} = ${s + j * n}`

/* ═══════ Station 1: Preis zusammenstellen (gleiche Geschichte wie die Theorie) ═══════ */
function preisStation(r: Zufall, niveau: Niveau): UmstellStation {
  const [s, j] = zahlenFuer(r, niveau), F = `P = ${preisFormel(s, j, 'k')}`, werte = r.mischen([2, 3, 4, 5, 6, 7, 8]).slice(0, 4), zahlen = werte.slice(0, 3).sort((a, b) => a - b), n = werte[3], [wer, wer2] = r.mischen(NAMEN)
  const legende = { legende: taxiLegende }, bild = (k: number, mehr: Partial<BalkenBild> = {}) => preisBild(s, j, 'k', k, { ...legende, ...mehr }), gross = r.wahl(niveau === 'mittel' ? [10, 12, 15, 20] : [15, 20, 25, 30])
  const tabelle: UmstellAufgabe = { art: 'preis', s, j, v: 'k', zahlen, bild: bild(1), geloest: bild(zahlen[2]), text: `${TAXI.satz(s, j)} Stelle k ein und fülle die Tabelle aus.`, tipp: '', hinweise: ['Stelle zuerst die erste Zahl der Tabelle ein. Lies ab, aus welchen Stücken der Balken besteht.', 'Das Stück für das Einsteigen kommt nur einmal vor.'], danach: `${zahlen.map((x) => preisRechnung(s, j, x)).join(', ')}.` }
  const mehr: UmstellAufgabe = { art: 'wahl', bild: bild(3), text: 'Eine Fahrt ist 1 Kilometer länger als die andere. Wie viel mehr kostet sie?', tipp: '', hinweise: ['Vergleiche zwei Preise in deiner Tabelle.', 'Welches Stück kommt am Balken neu dazu?'], danach: `Für jeden Kilometer kommen ${j} Franken dazu.`,
    ...mische(r, [{ text: `${j} Franken`, tipp: '' }, { text: `${s} Franken`, tipp: 'So viel kostet das Einsteigen. Das zahlst du nur einmal.' }, { text: `${s + j} Franken`, tipp: 'Kommt bei einem Kilometer mehr auch das Einsteigen noch einmal dazu?' }, { text: 'Gleich viel', tipp: 'Schau auf den Balken: Mit jedem Kilometer wird er länger.' }]) }
  const stellen: UmstellAufgabe = { art: 'stellen', s, j, v: 'k', ziel: s + j * n, rede: 'Jetzt umgekehrt: Du kennst den Preis schon.', bild: bild(1), geloest: bild(n), text: `${wer} zahlt ${s + j * n} Franken. Stelle ein, wie viele Kilometer die Fahrt lang war.`, tipp: '', hinweise: ['Verschiebe den Regler. Wird der Preis zu gross oder zu klein?', `Wie viel bleibt vom Preis übrig, wenn du das Einsteigen wegnimmst?`], danach: `${preisRechnung(s, j, n)}. Die Fahrt war ${n} Kilometer lang.` }
  const weit: UmstellAufgabe = { art: 'zahl', rede: 'So weit reicht der Regler nicht. Dafür hast du die Formel.', bild: zeilen(F), geloest: zeilen(F, preisRechnung(s, j, gross)), text: `Wie viel kostet eine Fahrt von ${gross} Kilometern?`, vor: '', nach: ' Franken', richtig: s + j * gross, fallen: fallen(s + j * gross, preisFallen(s, j, gross)), tipp: 'Setze die Zahl für k ein. Rechne zuerst ⋅, dann +.', hinweise: ['Welche Zahl gehört an die Stelle von k?', `Rechne zuerst ${j} ⋅ ${gross}.`], danach: `${preisRechnung(s, j, gross)}.` }
  const aufgaben = niveau === 'leicht' ? [tabelle, mehr, stellen] : niveau === 'mittel' ? [tabelle, mehr, stellen, weit]
    : [tabelle, stellen, weit, satzL3(zeilen(F), `${wer2} sagt: «Eine doppelt so lange Fahrt kostet doppelt so viel.» Stimmt das bei diesem Taxi? Erkläre es in einem Satz.`, `Nein, das stimmt nicht, weil man die ${s} Franken beim Einsteigen auch bei der langen Fahrt nur einmal zahlt.`)]
  return { taxi: { s, j, k: r.wahl([3, 4]), wer }, rede: 'Hier baust du den Preis einer Taxifahrt aus Stücken zusammen.', bildText: 'Zwei gleich lange Balken: der ganze Preis und die Stücke, aus denen er besteht', aufgaben, lob: 'Merke dir: Die Formel gilt für jede Fahrt. Du setzt nur eine andere Zahl ein.' }
}

/* ═══════ Station 2: Was bedeutet was? ═══════ */
const GLEICH = 'bleibt immer gleich', ANDERS = 'ändert sich'
function bedeutung(r: Zufall, niveau: Niveau): UmstellStation {
  const [A, B] = r.mischen(LAGEN), [s, j] = zahlenFuer(r, niveau), [s2, j2] = zahlenFuer(r, niveau), F = `P = ${preisFormel(s, j, A.v)}`, F2 = `P = ${preisFormel(s2, j2, B.v)}`
  const gross = (t: string) => t[0].toUpperCase() + t.slice(1)
  const felder: UmstellAufgabe = { art: 'felder', bild: zeilen(F), text: `${A.satz(s, j)} Die Formel heisst ${F}. Was bleibt immer gleich, und was ändert sich?`, tipp: '', faecher: [GLEICH, ANDERS], hinweise: ['Stelle dir zwei verschiedene Rechnungen vor. Was steht auf beiden?', 'Zahlen in der Formel sind fest. Buchstaben stehen für etwas, das sich ändern kann.'], danach: `Fest sind ${s} und ${j}. P und ${A.v} können sich ändern.`,
    karten: r.mischen<FeldKarteL3>([{ text: gross(A.fix), fach: 0, tipp: 'Diesen Preis zahlst du immer genau einmal.' }, { text: gross(A.je), fach: 0, tipp: 'Steht dafür in der Formel eine Zahl oder ein Buchstabe?' }, { text: gross(A.anzahl), fach: 1, tipp: 'Steht dafür in der Formel eine Zahl oder ein Buchstabe?' }, { text: 'Der ganze Preis', fach: 1, tipp: 'Ist der ganze Preis bei jeder Rechnung gleich hoch?' }]) }
  const wahl = (L: Lage, f: string, was: string, ist: 0 | 1 | 2 | 3, rede?: string): UmstellAufgabe => { const l = [L.fix, L.je, L.anzahl, 'der ganze Preis'], tipps = [`Das steht ohne Buchstaben in der Formel.`, 'Das ist die Zahl direkt vor dem Buchstaben.', `Dafür steht in der Formel der Buchstabe ${L.v}.`, 'Dafür steht in der Formel der Buchstabe P.']; return { art: 'wahl', ...(rede ? { rede } : {}), bild: zeilen(f), text: `Was bedeutet ${was} in dieser Formel?`, tipp: '', hinweise: ['Lies die Formel als Satz: Der Preis ist …', 'Was wird mit einer Anzahl multipliziert? Was kommt nur einmal vor?'], danach: `${was} ist ${l[ist]}.`, ...mische(r, [{ text: l[ist], tipp: '' }, ...l.map((text, i) => ({ text, tipp: tipps[i] })).filter((_, i) => i !== ist)]) } }
  const neu = `Jetzt eine andere Formel. ${B.satz(s2, j2)}`
  const null0: UmstellAufgabe = { art: 'zahl', bild: zeilen(F2), geloest: zeilen(F2, preisRechnung(s2, j2, 0)), text: `Wie gross ist P für ${B.v} = 0?`, vor: 'P = ', nach: '', richtig: s2, fallen: fallen(s2, [[j2, `Die ${j2} wird ⋅ 0 gerechnet. Was bleibt übrig?`], [s2 + j2, `Rechne ${j2} ⋅ 0. Ist das wirklich ${j2}?`]]), tipp: `Setze 0 für ${B.v} ein. Welcher Teil fällt weg?`, hinweise: ['Was zahlst du schon, bevor du etwas benutzt hast?', `Rechne zuerst ${j2} ⋅ 0.`], danach: `${preisRechnung(s2, j2, 0)}. Das ist ${B.fix}.` }
  const [s3, j3] = [s2 + r.wahl([4, 5, 6]), j2 - 1], gleichBei = s3 - s2
  const vergleich: UmstellAufgabe = { art: 'werte', rede: 'Ein zweites Angebot hat eine andere Formel.', bild: zeilen(`A: ${F2}`, `B: P = ${preisFormel(s3, j3, B.v)}`), geloest: zeilen(`A: ${preisRechnung(s2, j2, 10)}`, `B: ${preisRechnung(s3, j3, 10)}`), text: `Rechne beide Preise für ${B.v} = 10 aus.`, tipp: '', hinweise: ['Setze 10 in beide Formeln ein.', 'Rechne zuerst ⋅, dann +.'], danach: `Bei 10 ${B.dativ} ist ${s2 + 10 * j2 < s3 + 10 * j3 ? 'A' : 'B'} günstiger.`,
    karten: [{ text: 'Angebot A', richtig: s2 + 10 * j2, fallen: fallen(s2 + 10 * j2, preisFallen(s2, j2, 10)) }, { text: 'Angebot B', richtig: s3 + 10 * j3, fallen: fallen(s3 + 10 * j3, preisFallen(s3, j3, 10)) }] }
  const aufgaben: UmstellAufgabe[] = niveau === 'leicht' ? [felder, wahl(A, F, String(j), 1), wahl(B, F2, String(s2), 0, neu)] : niveau === 'mittel' ? [felder, wahl(B, F2, String(j2), 1, neu), wahl(B, F2, B.v, 2), null0]
    : [felder, wahl(B, F2, String(j2), 1, neu), vergleich, satzL3(zeilen(`A: ${F2}`, `B: P = ${preisFormel(s3, j3, B.v)}`), `Bei ${gleichBei} ${B.dativ} kosten beide Angebote gleich viel. Welches ist bei mehr ${B.dativ} günstiger, und warum? Schreibe einen Satz.`, `Angebot B ist dann günstiger, weil dort ${B.eins} nur ${j3} statt ${j2} Franken kostet.`)]
  return { rede: 'In einer Formel hat jede Zahl und jeder Buchstabe eine Bedeutung.', bildText: 'Eine Formel für einen Preis', aufgaben, lob: 'Merke dir: Zahlen sind fest, Buchstaben können sich ändern.' }
}

/* ═══════ Station 3: Zahlen einsetzen ═══════ */
interface Fest { formel: string; was: string; werte: Record<string, number>; richtig: number; rechnung: string; fallen: [number, string][]; tipp: string; erster: string }
const rechteck = (a: number, b: number): Fest => ({ formel: 'A = ab', was: 'Fläche eines Rechtecks', werte: { a, b }, richtig: a * b, rechnung: `${a} ⋅ ${b} = ${a * b}`, fallen: [[a + b, 'ab ohne Zeichen dazwischen bedeutet a ⋅ b.'], [Number(`${a}${b}`), 'Du hast die Zahlen nur nebeneinander geschrieben. Dazwischen gehört ein ⋅.'], [2 * a + 2 * b, 'Das ist der Umfang. Hier geht es um die Fläche.']], tipp: 'Zwischen zwei Buchstaben ohne Zeichen steht ein ⋅.', erster: 'Setze beide Zahlen ein und schreibe das ⋅ dazwischen.' })
const strecke = (v: number, t: number): Fest => ({ formel: 's = vt', was: `Strecke: v Kilometer in jeder Stunde, t Stunden lang`, werte: { v, t }, richtig: v * t, rechnung: `${v} ⋅ ${t} = ${v * t}`, fallen: [[v + t, 'vt ohne Zeichen dazwischen bedeutet v ⋅ t.'], [Number(`${v}${t}`), 'Du hast die Zahlen nur nebeneinander geschrieben. Dazwischen gehört ein ⋅.']], tipp: 'Zwischen zwei Buchstaben ohne Zeichen steht ein ⋅.', erster: 'Setze beide Zahlen ein und schreibe das ⋅ dazwischen.' })
const umfang = (a: number, b: number): Fest => ({ formel: 'U = 2a+2b', was: 'Umfang eines Rechtecks', werte: { a, b }, richtig: 2 * a + 2 * b, rechnung: `2 ⋅ ${a} + 2 ⋅ ${b} = ${2 * a + 2 * b}`, fallen: [[a + b, 'Die 2 vor den Buchstaben fehlt noch.'], [2 * a + b, 'Auch b wird ⋅ 2 gerechnet.'], [a + 2 * b, 'Auch a wird ⋅ 2 gerechnet.'], [a * b, 'Das ist die Fläche. Hier geht es um den Umfang.'], [20 + a + 20 + b, '2a bedeutet 2 ⋅ a.']], tipp: 'Rechne zuerst beide ⋅, dann +.', erster: `Beginne mit 2 ⋅ ${a}.` })
const klammer = (a: number, b: number): Fest => ({ formel: 'U = 2(a+b)', was: 'Umfang eines Rechtecks, anders geschrieben', werte: { a, b }, richtig: 2 * (a + b), rechnung: `2 ⋅ (${a} + ${b}) = ${2 * (a + b)}`, fallen: [[2 * a + b, 'Rechne zuerst die Klammer aus.'], [a + b, 'Das ist erst die Klammer. Was steht noch davor?'], [2 + a + b, 'Vor der Klammer ohne Zeichen steht ein ⋅.']], tipp: 'Rechne zuerst die Klammer aus.', erster: `Beginne mit ${a} + ${b}.` })
const quader = (a: number, b: number, c: number): Fest => ({ formel: 'V = abc', was: 'Rauminhalt eines Quaders', werte: { a, b, c }, richtig: a * b * c, rechnung: `${a} ⋅ ${b} ⋅ ${c} = ${a * b * c}`, fallen: [[a + b + c, 'abc ohne Zeichen dazwischen bedeutet a ⋅ b ⋅ c.'], [a * b, `Die ${c} fehlt noch.`], [a * b + c, 'Auch c wird mit ⋅ gerechnet.']], tipp: 'Zwischen Buchstaben ohne Zeichen steht immer ein ⋅.', erster: `Beginne mit ${a} ⋅ ${b}.` })
const zweiTeile = (a: number, b: number, c: number, d: number): Fest => ({ formel: 'A = ab+cd', was: 'Fläche aus zwei Rechtecken', werte: { a, b, c, d }, richtig: a * b + c * d, rechnung: `${a} ⋅ ${b} + ${c} ⋅ ${d} = ${a * b + c * d}`, fallen: [[(a * b + c) * d, 'Rechne zuerst beide ⋅, dann +.'], [a * b * c * d, 'Zwischen den beiden Teilen steht ein +.'], [a + b + c + d, 'ab bedeutet a ⋅ b, cd bedeutet c ⋅ d.'], [a * b, 'Der zweite Teil fehlt noch.']], tipp: 'Rechne zuerst beide ⋅, dann +.', erster: `Beginne mit ${a} ⋅ ${b}.` })
const einsatz = (f: Fest) => Object.entries(f.werte).map(([k, x]) => `${k} = ${x}`).join(', ').replace(/, ([^,]*)$/, ' und $1')
const einsetzen = (f: Fest, rede?: string): UmstellAufgabe => ({ art: 'zahl', ...(rede ? { rede } : {}), bild: { ...zeilen(f.formel), klein: f.was }, geloest: { ...zeilen(f.formel, `${f.formel[0]} = ${f.rechnung}`), klein: f.was }, text: `Setze ${einsatz(f)} ein. Wie gross ist ${f.formel[0]}?`, vor: `${f.formel[0]} = `, nach: '', richtig: f.richtig, fallen: fallen(f.richtig, f.fallen), tipp: f.tipp, hinweise: ['Welche Zahl gehört an welche Stelle? Schreibe die Formel mit den Zahlen auf.', f.erster], danach: `${f.rechnung}.` })
const paarAusL = (r: Zufall, l: number[]): [number, number] => { const [a, b] = r.mischen(l); return [a, b] }
function einsetzStation(r: Zufall, niveau: Niveau): UmstellStation {
  const gross = niveau === 'leicht' ? [3, 4, 5, 6, 7, 8, 9] : [4, 5, 6, 7, 8, 9, 11, 12], [a, b] = paarAusL(r, gross), u = umfang(...paarAusL(r, gross)), [x, y, z] = r.mischen([2, 3, 4, 5, 6]), R = rechteck(a, b), k = klammer(...paarAusL(r, gross)), S = strecke(r.wahl([4, 5, 12, 14, 15, 16, 18, 20]), r.wahl([2, 3])), [c, d, e, g] = r.mischen([2, 3, 4, 5, 6, 7, 8, 9])
  const { a: p, b: q } = u.werte, wahl: UmstellAufgabe = { art: 'wahl', bild: { ...zeilen(u.formel), klein: u.was }, geloest: { ...zeilen(u.formel, `U = ${u.rechnung}`), klein: u.was }, text: `Welche Rechnung passt für a = ${p} und b = ${q}?`, tipp: '', hinweise: ['Was bedeutet 2a?', 'Schreibe zwischen jede Zahl und ihren Buchstaben ein ⋅.'], danach: `${u.rechnung}.`,
    ...mische(r, [{ text: `2 ⋅ ${p} + 2 ⋅ ${q}`, tipp: '' }, { text: `2${p} + 2${q}`, tipp: '2a ist nicht eine Zahl mit zwei Ziffern. Dazwischen gehört ein ⋅.' }, { text: `2 + ${p} + 2 + ${q}`, tipp: 'Zwischen 2 und a steht ein ⋅, kein +.' }, { text: `2 ⋅ ${p} ⋅ 2 ⋅ ${q}`, tipp: 'Schau auf das Zeichen in der Mitte der Formel.' }]) }
  const Z = zweiTeile(c, d, e, g), falsch = (c * d + e) * g, wer = r.wahl(NAMEN)
  const fehler: UmstellAufgabe = { art: 'zahl', bild: { ...zeilen(Z.formel, `A = ${falsch}`), klein: Z.was }, geloest: { ...zeilen(Z.formel, `A = ${Z.rechnung}`), klein: Z.was }, text: `${wer} hat ${einsatz(Z)} eingesetzt und ${falsch} bekommen. Das ist falsch. Wie gross ist A wirklich?`, vor: 'A = ', nach: '', richtig: Z.richtig, fallen: fallen(Z.richtig, [[falsch, `Das ist die Zahl von ${wer}. Rechne zuerst beide ⋅, dann +.`], ...Z.fallen.slice(1)]), tipp: Z.tipp, hinweise: ['In welcher Reihenfolge rechnest du ⋅ und +?', Z.erster], danach: `${Z.rechnung}.` }
  const aufgaben = niveau === 'leicht' ? [einsetzen(R), wahl, einsetzen(u, 'Jetzt mit den Zahlen der letzten Aufgabe.')] : niveau === 'mittel' ? [einsetzen(R), wahl, einsetzen(k, 'Dieselbe Grösse kann man auch mit einer Klammer schreiben.'), einsetzen(quader(x, y, z))]
    : [einsetzen(S), einsetzen(k), einsetzen(quader(x, y, z)), fehler]
  return { rede: 'Diese Formeln kennst du schon. Jetzt setzt du Zahlen ein.', bildText: 'Eine Formel und was sie berechnet', aufgaben, lob: 'Merke dir: Zwischen zwei Buchstaben ohne Zeichen steht immer ein ⋅.' }
}

/* ═══════ Station 4: Eigene Formel ═══════ */
const eigene = (L: Lage, s: number, j: number, text: string, rede?: string): UmstellAufgabe => formel('P', preisFormel(s, j, L.v), [[`${j}+${s}${L.v}`, `Welche Zahl gehört zu ${L.v}? Welche zahlst du nur einmal?`], [`${s + j}${L.v}`, `Die ${s} Franken zahlst du nur einmal, nicht für jedes ${L.v}.`], [`${j}${L.v}`, `Die ${s} Franken fehlen noch.`], [`${s}+${j}+${L.v}`, `Für ${L.v} zahlst du ${j} Franken ⋅ ${L.v}. Das schreibst du ohne Zeichen dazwischen.`], [`${s}+${L.v}`, `Der Preis ${j} für jedes Mal fehlt noch.`]], {
  ...(rede ? { rede } : {}), bild: zeilen('P = …'), geloest: zeilen(`P = ${preisFormel(s, j, L.v)}`), text, tipp: 'Der feste Preis steht allein. Der andere Preis steht direkt vor dem Buchstaben.', hinweise: ['Welcher Preis kommt nur einmal vor? Welcher kommt immer wieder dazu?', `Schreibe zuerst den festen Preis auf. Dann kommt + und der Teil mit ${L.v}.`], danach: `P = ${preisFormel(s, j, L.v)}.` })
function eigeneFormel(r: Zufall, niveau: Niveau): UmstellStation {
  const [A, B, C] = r.mischen(LAGEN), [s, j] = zahlenFuer(r, niveau), [s2, j2] = zahlenFuer(r, niveau), g = r.wahl([5, 10, 15, 20]), p = r.wahl([6, 7, 8, 9, 12]), [x, y] = r.mischen([7, 8, 9, 11, 12, 13, 14]).slice(0, 2)
  const frage = (L: Lage, a: number, b: number) => `${L.satz(a, b)} Schreibe die Formel für den Preis P. Für ${L.anzahl} schreibst du ${L.v}.`
  const passt: UmstellAufgabe = { art: 'wahl', bild: zeilen('P = …'), geloest: zeilen(`P = ${preisFormel(s, j, A.v)}`), text: `${A.satz(s, j)} Welche Formel passt?`, tipp: '', hinweise: ['Welcher Preis kommt nur einmal vor?', `Welcher Preis gehört zu ${A.v}, also zu «${A.anzahl}»?`], danach: `Der feste Preis ${s} steht allein, die ${j} steht vor dem ${A.v}.`,
    ...mische(r, [{ text: `P = ${preisFormel(s, j, A.v)}`, tipp: '' }, { text: `P = ${preisFormel(j, s, A.v)}`, tipp: `Hier würdest du die ${s} Franken immer wieder zahlen.` }, { text: `P = ${s + j}${A.v}`, tipp: `Hier würdest du auch die ${s} Franken immer wieder zahlen.` }, { text: `P = ${s}+${j}+${A.v}`, tipp: `Hier kämen für jedes ${A.v} nur 1 Franken dazu.` }]) }
  const gutschein = formel('P', `${p}${B.v}−${g}`, [[`${p}${B.v}+${g}`, 'Mit einem Gutschein zahlst du weniger, nicht mehr.'], [`${g}−${p}${B.v}`, 'Womit beginnst du: mit dem vollen Preis oder mit dem Gutschein?'], [`${p}${B.v}`, `Der Gutschein über ${g} Franken fehlt noch.`], [`${p}−${g}${B.v}`, 'Der Gutschein gilt nur einmal.']], { rede: 'Jetzt mit einem Gutschein.', bild: zeilen('P = …'), geloest: zeilen(`P = ${p}${B.v}−${g}`), text: `${B.je[0].toUpperCase()}${B.je.slice(1)} ist ${p} Franken. Du hast einen Gutschein über ${g} Franken. Schreibe die Formel für P mit dem Buchstaben ${B.v}.`, tipp: 'Schreibe zuerst den vollen Preis ohne Gutschein. Was geht dann noch weg?', hinweise: ['Wie viel zahlst du ohne Gutschein?', 'Der Gutschein macht den Preis kleiner. Welches Zeichen brauchst du?'], danach: `P = ${p}${B.v}−${g}.` })
  const zwei = formel('P', `${x}e+${y}k`, [[`${x + y}ek`, 'Erwachsene und Kinder zahlen getrennt. Schreibe zwei Teile mit + dazwischen.'], [`${y}e+${x}k`, 'Welcher Preis gehört zu e, welcher zu k?'], [`${x}+e+${y}+k`, 'Für e Erwachsene rechnest du den Preis ⋅ e.'], [`${x + y}+e+k`, 'Für e Erwachsene rechnest du den Preis ⋅ e.']], { rede: 'Jetzt mit zwei Buchstaben.', bild: zeilen('P = …'), geloest: zeilen(`P = ${x}e+${y}k`), text: `Ein Eintritt kostet für Erwachsene ${x} Franken und für Kinder ${y} Franken. Schreibe die Formel für den Preis P bei e Erwachsenen und k Kindern.`, tipp: 'Schreibe zuerst auf, was alle Erwachsenen zahlen. Dann kommen die Kinder dazu.', hinweise: ['Wie viel zahlen e Erwachsene zusammen?', 'Schreibe zwei Teile und verbinde sie mit +.'], danach: `P = ${x}e+${y}k.` })
  const probe = (L: Lage, a: number, b: number, n: number): UmstellAufgabe => ({ art: 'zahl', bild: zeilen(`P = ${preisFormel(a, b, L.v)}`), geloest: zeilen(`P = ${preisFormel(a, b, L.v)}`, `P = ${preisRechnung(a, b, n)}`), text: `Benutze deine Formel: Wie viel kosten ${n} ${L.mehrzahl}?`, vor: '', nach: ' Franken', richtig: a + b * n, fallen: fallen(a + b * n, preisFallen(a, b, n)), tipp: 'Setze die Zahl ein. Rechne zuerst ⋅, dann +.', hinweise: [`Welche Zahl gehört an die Stelle von ${L.v}?`, `Rechne zuerst ${b} ⋅ ${n}.`], danach: `${preisRechnung(a, b, n)}.` })
  const n = r.wahl([4, 5, 6, 7, 9, 10]), aufgaben = niveau === 'leicht' ? [passt, eigene(B, s2, j2, frage(B, s2, j2), 'Jetzt schreibst du die Formel selbst.'), probe(B, s2, j2, n)] : niveau === 'mittel' ? [eigene(A, s, j, frage(A, s, j)), probe(A, s, j, n), gutschein, eigene(C, s2, j2, frage(C, s2, j2), 'Zum Schluss noch einmal ohne Gutschein.')]
    : [eigene(A, s, j, frage(A, s, j)), gutschein, zwei, satzL3(zeilen(`P = ${x}e+${y}k`), `Was bedeutet in dieser Formel der Teil ${y}k? Erkläre es in einem Satz.`, `${y}k ist das, was alle Kinder zusammen zahlen, denn jedes der k Kinder zahlt ${y} Franken.`)]
  return { rede: 'Du liest eine Geschichte und schreibst dazu die Formel.', bildText: 'Eine Formel, die noch fehlt', aufgaben, lob: 'Merke dir: Was nur einmal vorkommt, steht allein. Was immer wieder dazukommt, steht vor dem Buchstaben.' }
}

/* ---------- Niveau ---------- */
export interface PlanL3 { id: string; titel: string; bau: (r: Zufall, n: Niveau) => UmstellStation }
const STATIONEN_LESEN: PlanL3[] = [
  { id: 'fl1', titel: 'Preis zusammenstellen', bau: preisStation },
  { id: 'fl2', titel: 'Was bedeutet was?', bau: bedeutung },
  { id: 'fl3', titel: 'Zahlen einsetzen', bau: einsetzStation },
  { id: 'fl4', titel: 'Eigene Formel', bau: eigeneFormel },
]
export const ZIEL_LESEN = 'tv-5-5'
export const MERKSATZ_LESEN = 'Eine Formel sagt, wie du etwas berechnest. Setze für jeden Buchstaben seine Zahl ein. Rechne zuerst ⋅, dann + und −.'
export { MERKSATZ_PUNKT }
export function umstellenNiveau(niveau: Niveau, kind: string, seeds: Seeds = {}): Schritt[] {
  const stationen = (plan: PlanL3[], lernziel: string): Station[] => plan.map((s) => ({ id: s.id, titel: s.titel, lernziel, umstellen: s.bau(zufall(hash(`${kind}|s3l3-${s.id}-${niveau}|${seeds[s.id] ?? 1}`)), niveau) }))
  return [
    { id: 'schritt-1', lernziel: ZIEL_LESEN, titel: 'Formeln lesen', stationen: stationen(STATIONEN_LESEN, ZIEL_LESEN), zusammenfassung: ['Eine Formel sagt, wie du etwas berechnest.', 'Setze für jeden Buchstaben seine Zahl ein. Rechne zuerst ⋅, dann + und −.'] },
    { id: 'schritt-2', lernziel: ZIEL_STRICH, titel: 'Plus und Minus umkehren', stationen: stationen(STATIONEN_STRICH, ZIEL_STRICH), zusammenfassung: ['Rechne auf beiden Seiten dasselbe.', '«−» macht «+» rückgängig, und «+» macht «−» rückgängig.'] },
    { id: 'schritt-3', lernziel: ZIEL_PUNKT, titel: 'Mal und Durch umkehren', stationen: stationen(STATIONEN_PUNKT, ZIEL_PUNKT), zusammenfassung: ['Rechne auf beiden Seiten dasselbe.', '«:» macht «⋅» rückgängig, und «⋅» macht «:» rückgängig.'] },
    ...(niveau === 'leicht' ? [] : [{ id: 'schritt-4', lernziel: ZIEL_SCHRITTE, titel: 'In mehreren Schritten', stationen: stationen(STATIONEN_SCHRITTE, ZIEL_SCHRITTE), zusammenfassung: ['Mach die Rechenschritte rückwärts rückgängig, den letzten zuerst.', 'Teilst du am Schluss, kommt alles davor in eine Klammer.'] }]),
  ]
}

/* ═══════ Lernkontrolle: leicht eine Aufgabe pro Schritt, mittel und schwer zwei ═══════ */
export const alsFehler = (l: Record<number, string>) => Object.entries(l).map(([antwort, text]) => ({ antwort, text }))
/** Formel eintippen in der Lernkontrolle. Drei Hinweise, der dritte zeigt höchstens den ersten Schritt */
export const formelTeil = (frage: string, ziel: string, richtig: string, falsch: [string, string][], tipp: string, hinweise: string[]): AufgabeTeil => ({ frage, art: 'term', formel: true, etikett: `${ziel} =`, richtig, tipp, hinweise, fehler: falsch.filter(([t]) => !formelStimmt(t, richtig)).map(([antwort, text]) => ({ antwort, text })) })
export function kontrolleUmstellen(niveau: Niveau, kind: string, samen = 1, platz?: number, klasse?: string): KontrollAufgabe[] {
  const wurzel = platz !== undefined && klasse ? `klasse-${klasse}` : kind, p = platz ?? 0
  return [...kontrolleLesen(niveau, wurzel, samen, p), ...kontrolleStrich(niveau, wurzel, samen, p), ...kontrollePunkt(niveau, wurzel, samen, p), ...(niveau === 'leicht' ? [] : kontrolleSchritte(niveau, wurzel, samen, p))]
}
function kontrolleLesen(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  const r = zufall(hash(`${wurzel}|mischenS3L3|${samen}`)), nr = hash(`${wurzel}#kontrolleS3L3#${samen}`) + platz, nimm = <T>(l: T[]) => { const m = r.mischen(l); return m[nr % m.length] }
  const L = nimm(LAGEN), j = nimm({ leicht: [2, 3, 4], mittel: [3, 4, 5, 6], schwer: [4, 5, 6, 7] }[niveau]), s = nimm([5, 7, 8, 9, 10, 11].filter((x) => x % j)), n = nimm([4, 5, 6, 7, 8].filter((x) => x !== j)), w = s + j * n
  const f = eigene(L, s, j, '') as UmstellAufgabe & { art: 'formel' }
  const erste: KontrollAufgabe = { id: 'k1', station: 'fl4', lernziel: ZIEL_LESEN, titel: 'Formel schreiben', teile: [
    formelTeil(`${L.satz(s, j)} Schreibe die Formel für den Preis P. Für ${L.anzahl} schreibst du ${L.v}.`, 'P', f.richtig, f.falsch.map((x) => [x.term, x.text]), f.tipp, [...f.hinweise, 'Beginne mit dem Preis, den du nur einmal zahlst.']),
    { frage: `${L.satz(s, j)} Wie viel kosten ${n} ${L.mehrzahl}?`, art: 'zahl', etikett: 'Franken:', richtig: String(w), hinweise: ['Welcher Preis kommt nur einmal dazu?', 'Rechne zuerst ⋅, dann +.', `Beginne mit ${j} ⋅ ${n}.`], fehler: alsFehler(fallen(w, preisFallen(s, j, n))) },
  ] }
  const [a, b, c] = [nimm([4, 5, 6, 7, 8, 9]), nimm([3, 10, 11, 12]), nimm([2, 13])], fest = (x: Fest): AufgabeTeil => ({ frage: `${x.formel} ist die Formel für: ${x.was}. Setze ${einsatz(x)} ein. Wie gross ist ${x.formel[0]}?`, art: 'zahl', etikett: `${x.formel[0]}:`, richtig: String(x.richtig), hinweise: ['Schreibe die Formel mit den Zahlen auf.', x.tipp, x.erster], fehler: alsFehler(fallen(x.richtig, x.fallen)) })
  if (niveau === 'leicht') return [erste]
  return [erste, { id: 'k2', station: 'fl3', lernziel: ZIEL_LESEN, titel: 'Zahlen einsetzen', teile: niveau === 'mittel' ? [fest(umfang(a, b)), fest(quader(a, 2 + (nr % 4), 3))] : [fest(klammer(a, b)), fest(zweiTeile(a, 3 + (nr % 5), b === 3 ? 10 : b, c === 13 ? 4 : c))] }]
}

/* Jeder Platz in der Klasse bekommt pro Station eine eigene Aufgabe (wie in den anderen Lektionen) */
const CACHE = new Map<string, Record<string, number[]>>()
export function seedsFuerPlatzUmstellen(niveau: Niveau, klasse: string, platz: number): Seeds {
  const ck = `${niveau}|${klasse}`
  let liste = CACHE.get(ck)
  if (!liste) {
    liste = {}
    const anfang = hash(`platzS3L3|${klasse}|${niveau}`) % 100000, kind = klassenKind(klasse), gesehen: Record<string, Set<string>> = {}
    const ids = umstellenNiveau(niveau, kind).flatMap((s) => s.stationen.map((st) => st.id))
    for (let i = 0; i < 900 && ids.some((id) => (liste![id]?.length ?? 0) < PLATZ_MAX); i++) {
      const samen = anfang + i + 1
      for (const s of umstellenNiveau(niveau, kind, Object.fromEntries(ids.map((id) => [id, samen])))) for (const st of s.stationen) {
        const g = (gesehen[st.id] ??= new Set()), l = (liste[st.id] ??= []), schluessel = JSON.stringify(st)
        if (l.length >= PLATZ_MAX || g.has(schluessel)) continue
        g.add(schluessel); l.push(samen)
      }
    }
    CACHE.set(ck, liste)
  }
  return Object.fromEntries(Object.entries(liste).map(([id, l]) => [id, l[platz % l.length]]))
}
