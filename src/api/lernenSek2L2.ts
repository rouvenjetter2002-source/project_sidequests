/* 2. Sek, Lektion 2 «Besondere Folgen». Schritt 1: Fibonacci-Folge (Schritt 2 steht in lernenSek2L2Treppe.ts, Schritt 3 in lernenSek2L2Regeln.ts, Schritt 4 in lernenSek2L2Wuerfel.ts). Jede Zahl ist die Summe der zwei Zahlen davor. Alle Zahlen hängen vom Kind ab. */
import { hash, zufall } from './plaettchen'
import { klassenKind, PLATZ_MAX, type KontrollAufgabe, type Schritt, type Seeds, type StandSchritt, type Station } from './lernenL1'
import type { AufgabeTeil } from './types'
import { fallen, NAMEN, VON, type Niveau, type Zufall } from './lernenSek2Basis'
import { kontrolleRegeln, MERKE_3, STATIONEN_3, ZIEL_REGELN, type BogenBild, type Regel, type WettlaufBild } from './lernenSek2L2Regeln'
import { kontrolleWuerfel, MERKE_4, STATIONEN_4, ZIEL_WUERFEL, type WuerfelBild, type WuerfelFigur } from './lernenSek2L2Wuerfel'
import { kontrolleTreppen, MERKE_2, STATIONEN_2, ZIEL_TREPPEN, type StufenBild } from './lernenSek2L2Treppe'

/** Türme aus Kästchen nebeneinander, darunter ihre Höhe. platz: so viele Türme haben Platz, max: so viele Kästchen nach oben */
export interface TurmBild { art: 'tuerme'; hoehen: number[]; platz: number; max: number; /** Dieser Turm (ab 0 gezählt) steht aus den zwei Türmen davor zusammengesetzt da */ stapel?: number }
/** Zahlenkarten in einer Zeile. namen stehen über den Karten */
export interface KartenBild { art: 'karten'; zahlen: (number | '?')[]; namen?: string[]; hell?: number }
export interface TreppenBild { art: 'treppe'; stufen: number }
export type FolgeBilder = TurmBild | KartenBild | TreppenBild | StufenBild | BogenBild | WettlaufBild | WuerfelBild

interface Grund extends StandSchritt {
  /** Neues Bild: Diese Sätze stehen dann statt der Einleitung darüber */
  rede?: string
  bild: FolgeBilder
  geloest?: FolgeBilder
}
export type FolgeAufgabe = Grund & (
  /** Zwei Türme auf den leeren Platz ziehen, richtig sind die letzten zwei */
  | { art: 'stapeln' }
  /** fallen: typische falsche Zahlen mit ihrem Tipp */
  | { art: 'zahl'; vor: string; nach: string; richtig: number; fallen: Record<number, string>; /** Zum Ausprobieren: Startzahlen verstellbar, gezeigt bis zu dieser Stelle */ probieren?: number }
  /** Fehlende Zahlen in die Karten schreiben. offen: Plätze ab 0 */
  | { art: 'luecken'; zahlen: number[]; offen: number[] }
  /** Zwei Startzahlen einstellen, bis an der Stelle «stelle» die Zahl «ziel» steht. andere: nicht dasselbe Paar wie vorher. fest: Die erste Zahl bleibt */
  | { art: 'start'; stelle: number; ziel: number; von: [number, number]; andere?: boolean; fest?: number }
  /** Alle Wege mit 1 oder 2 Stufen pro Schritt finden */
  | { art: 'wege'; stufen: number }
  | { art: 'wahl'; antworten: string[]; richtig: number; tipps: string[]; /** Nur schätzen: Jede Antwort zählt */ schaetzen?: boolean }
  | { art: 'satz'; muster: string }
  /** Die nächste Reihe der Treppe legen: richtig = so viele Kästchen, felder = so viele haben Platz */
  | { art: 'legen'; felder: number; richtig: number }
  /** Die zweite Treppe drehen und an die erste ziehen */
  | { art: 'anlegen' }
  /** Mehrere Zahlen in einen Satz schreiben (teile: Text vor, zwischen und nach den Feldern). tausch: Die ersten zwei Zahlen dürfen vertauscht sein */
  | { art: 'zahlen'; teile: string[]; richtig: number[]; fallen: Record<number, string>[]; tausch?: boolean }
  /** Term mit n; fallen: typische falsche Terme */
  | { art: 'term'; vor: string; nach: string; richtig: string; fallen: [string, string][] }
  /** Zahlen direkt ins Bild schreiben: auf eine Karte oder über einen Bogen (Reihe r, Platz i) */
  | { art: 'eintragen'; felder: { ort: 'zahl' | 'dazu'; r: number; i: number; richtig: number; tipp: string }[] }
  /** Folgen in vier Felder legen, eines pro Regel */
  | { art: 'sortieren'; folgen: { zahlen: number[]; regel: Regel }[] }
  /** Die falsche Zahl im Bild antippen (Platz ab 0) */
  | { art: 'finde'; falsch: number }
  /** Schritt für Schritt weitergehen, bis B zum ersten Mal grösser ist als A */
  | { art: 'rennen'; ziel: number }
  /** Schichten aufeinanderlegen, bis ein Würfel mit dieser Kante entsteht */
  | { art: 'schichten'; kante: number }
  /** Zu jedem Bild die passende Karte legen (richtig: Nummer der Karte pro Bild) */
  | { art: 'zuordnen'; figuren: WuerfelFigur[]; karten: string[]; richtig: number[]; tipps: string[] }
  /** Den grössten Würfel einstellen, für den der Vorrat reicht */
  | { art: 'vorrat'; vorrat: number; max: number; richtig: number }
  /** Eine Treppe grösser und kleiner ziehen, bis sie genau «vorrat» Kästchen braucht. max: so viele Reihen gehen */
  | { art: 'bauen'; vorrat: number; max: number }
)
export interface Folge { rede: string; bildText: string; aufgaben: FolgeAufgabe[]; lob: string }
export interface Plan { id: string; titel: string; bau: (r: Zufall, n: Niveau) => Folge }

export const START_MAX = 12
/** Folge, bei der jede Zahl die Summe der zwei Zahlen davor ist */
export function fibo(a: number, b: number, bis: number): number[] { const l = [a, b]; while (l.length < bis) l.push(l[l.length - 1] + l[l.length - 2]); return l.slice(0, bis) }
/** Alle Startpaare, bei denen an der Stelle «stelle» die Zahl «ziel» steht */
export function startPaare(stelle: number, ziel: number): [number, number][] {
  const l: [number, number][] = []
  for (let a = 1; a <= START_MAX; a++) for (let b = 1; b <= START_MAX; b++) if (fibo(a, b, stelle)[stelle - 1] === ziel) l.push([a, b])
  return l
}
/** Alle Wege über so viele Stufen, mit 1 oder 2 Stufen pro Schritt */
export function wegeUeber(stufen: number): string[] {
  if (stufen === 0) return ['']
  return [1, 2].filter((s) => s <= stufen).flatMap((s) => wegeUeber(stufen - s).map((w) => (w ? `${s} + ${w}` : String(s))))
}

const REGEL = 'Jede Zahl ist die Summe der zwei Zahlen davor.'
const NICHT_GLEICH = 'Hier kommt nicht immer gleich viel dazu. Welche zwei Zahlen stehen direkt davor?'
const DOPPELT = 'Du hast die letzte Zahl verdoppelt. Nimm die zwei Zahlen direkt davor.'
/** Falsche Zahlen für die nächste Zahl der Folge w (ohne die gesuchte) */
const weiterFallen = (w: number[]): [number, string][] => { const [x, y] = w.slice(-2); return [[y + (y - x), NICHT_GLEICH], [2 * y, DOPPELT], [y + 1, NICHT_GLEICH]] }
const paare = (a: [number, number], b: [number, number], passt: (a: number, b: number) => boolean): [number, number][] => {
  const l: [number, number][] = []
  for (let x = a[0]; x <= a[1]; x++) for (let y = b[0]; y <= b[1]; y++) if (passt(x, y)) l.push([x, y])
  return l
}
const LANG: Record<Niveau, number> = { leicht: 7, mittel: 8, schwer: 10 }
const WORT = ['erste', 'zweite', 'dritte', 'vierte', 'fünfte', 'sechste']

/* ═══════ Station 1: Türme bauen (gleiche Türme wie die Theorie) ═══════ */
function tuerme(r: Zufall, niveau: Niveau): Folge {
  const max = [17, 20, 22][VON[niveau]], n = LANG[niveau]
  /* 2, 3 und 3, 5 sind Stücke der bekannten Folge 1, 1, 2, 3, 5 */
  const [a, b] = r.wahl(paare([1, 6], [2, 5], (x, y) => x !== y && ![[2, 3], [3, 5]].some(([p, q]) => p === x && q === y) && fibo(x, y, 5)[4] <= max && fibo(x, y, 5)[4] >= 10))
  /* Bei den zweiten Türmen ist der erste höher als der zweite: Die zwei höchsten sind nicht immer die richtigen */
  const [c, d] = r.wahl(paare([3, 9], [1, 5], (x, y) => x > y + 1 && x !== a && x + 2 * y <= max))
  const f = fibo(a, b, 6), g = fibo(c, d, n)
  const T = (hoehen: number[], platz: number, m: number, stapel?: number): TurmBild => ({ art: 'tuerme', hoehen, platz, max: m, stapel })
  const stapelText = { tipp: 'Mit diesen zwei Türmen geht es nicht. Welche zwei stehen direkt vor dem leeren Platz?', hinweise: ['Schau dir nur die Türme direkt vor dem leeren Platz an.', 'Du brauchst die letzten zwei Türme.'] }
  const aufgaben: FolgeAufgabe[] = [
    { art: 'stapeln', bild: T(f.slice(0, 4), 5, f[4]), geloest: T(f.slice(0, 4), 5, f[4], 4), text: 'Baue den fünften Turm. Ziehe dazu zwei Türme auf den leeren Platz.', ...stapelText, danach: `Der neue Turm besteht aus ${f[2]} und ${f[3]} Kästchen.` },
    { art: 'zahl', bild: T(f.slice(0, 4), 5, f[4], 4), geloest: T(f.slice(0, 5), 5, f[4], 4), vor: 'Der neue Turm ist ', nach: ' Kästchen hoch.', richtig: f[4], fallen: fallen(f[4], [[f[3], 'Das ist nur der eine Teil. Der andere Turm liegt auch noch da.'], [f[2], 'Das ist nur der eine Teil. Der andere Turm liegt auch noch da.']]), text: 'Wie hoch ist der neue Turm?', tipp: 'Der Turm hat zwei Teile. Zähle ihre Höhen zusammen.', hinweise: ['Musst du jedes Kästchen einzeln zählen?', 'Die Höhe der beiden Teile steht unter den zwei Türmen davor.'], danach: `${f[2]} + ${f[3]} = ${f[4]}. Der fünfte Turm ist ${f[4]} Kästchen hoch.` },
    { art: 'zahl', bild: T(f.slice(0, 5), 5, f[4]), vor: 'Er ist ', nach: ' Kästchen hoch.', richtig: f[5], fallen: fallen(f[5], weiterFallen(f.slice(0, 5))), text: 'Stell dir den sechsten Turm vor. Wie hoch ist er?', tipp: 'Zähle die letzten zwei Türme noch einmal zusammen.', hinweise: ['Welche zwei Türme stehen direkt vor dem sechsten?', 'Zähle den vierten und den fünften Turm zusammen.'], danach: `${f[3]} + ${f[4]} = ${f[5]}. Der sechste Turm ist ${f[5]} Kästchen hoch.` },
    { art: 'stapeln', bild: T(g.slice(0, 3), 4, g[3]), geloest: T(g.slice(0, 4), 4, g[3], 3), rede: `Das sind andere Türme. Sie beginnen mit ${c} und ${d}. Auch hier entsteht jeder neue Turm aus den zwei Türmen davor.`, text: 'Baue den vierten Turm.', ...stapelText, danach: `${g[1]} + ${g[2]} = ${g[3]}. Der vierte Turm ist ${g[3]} Kästchen hoch.` },
    { art: 'zahl', bild: T(g.slice(0, 4), 4, g[3]), vor: `Der ${n}. Turm ist `, nach: ' Kästchen hoch.', richtig: g[n - 1], fallen: fallen(g[n - 1], [[g[n - 2], `Das ist erst der ${n - 1}. Turm. Rechne noch einen Schritt weiter.`], [fibo(c, d, n + 1)[n], `Das ist schon der ${n + 1}. Turm. Zähle die Türme noch einmal.`]]), text: `Rechne jetzt ohne Bild weiter. Wie hoch ist der ${n}. Turm?`, tipp: 'Schreibe die Höhen der Reihe nach auf. Zähle immer die letzten zwei zusammen.', hinweise: ['Wie hoch ist der fünfte Turm?', `Rechne Turm für Turm weiter, bis du beim ${n}. Turm bist.`], danach: `${g.join(', ')}. Der ${n}. Turm ist ${g[n - 1]} Kästchen hoch.` },
  ]
  return { rede: 'Das sind vier Türme aus der Theorie. Der fünfte Turm fehlt noch.', bildText: 'Türme aus Kästchen und ein leerer Platz', aufgaben, lob: 'Merke dir: Nimm immer die zwei Türme direkt davor und zähle sie zusammen.' }
}

/* ═══════ Station 2: Lücken füllen ═══════ */
/** Rückmeldung zur ersten falschen Karte (i ab 0) */
export function lueckenTipp(a: Extract<FolgeAufgabe, { art: 'luecken' }>, i: number, wert: number): string {
  const w = a.zahlen, da = (k: number) => k >= 0 && k < w.length && !a.offen.includes(k)
  if (da(i - 1) && da(i - 2)) return wert === 2 * w[i - 1] - w[i - 2] ? NICHT_GLEICH : 'Zähle die zwei Zahlen direkt vor der Lücke zusammen.'
  if (wert === (da(i + 1) && da(i + 2) ? w[i + 1] + w[i + 2] : -1)) return 'Die Zahl muss kleiner sein. Rechne hier mit − statt mit +.'
  if (wert === (da(i + 1) && da(i + 2) ? 2 * w[i + 1] - w[i + 2] : -1) || (da(i - 1) && da(i + 1) && wert * 2 === w[i - 1] + w[i + 1])) return 'Hier kommt nicht immer gleich viel dazu. Prüfe mit den zwei Zahlen nach der Lücke.'
  return `Die ${WORT[i] ?? `${i + 1}.`} Zahl passt nicht. Diese Zahl und die Zahl danach ergeben zusammen die übernächste Zahl.`
}
const FEHLER = [
  { text: 'Der letzte Abstand wurde noch einmal dazugezählt.', wert: (w: number[]) => 2 * w[3] - w[2], tipp: 'Rechne den letzten Abstand aus und zähle ihn dazu. Das gibt eine andere Zahl.' },
  { text: 'Die letzte Zahl wurde verdoppelt.', wert: (w: number[]) => 2 * w[3], tipp: 'Verdopple die vierte Zahl. Das gibt eine andere Zahl.' },
  { text: 'Zur letzten Zahl wurde nur 1 dazugezählt.', wert: (w: number[]) => w[3] + 1, tipp: 'Vergleiche die vierte und die fünfte Zahl. Der Unterschied ist nicht 1.' },
  { text: 'Zur letzten Zahl wurde die erste Zahl dazugezählt.', wert: (w: number[]) => w[3] + w[0], tipp: 'Zähle die erste und die vierte Zahl zusammen. Das gibt eine andere Zahl.' },
]
function luecken(r: Zufall, niveau: Niveau): Folge {
  const bereich: [number, number] = [2, [7, 9, 12][VON[niveau]]], name = r.wahl(NAMEN)
  const [p1, p2, p3, p4] = r.mischen(paare(bereich, bereich, (x, y) => x !== y))
  const neu = 'Das ist eine andere Folge. Die Regel bleibt gleich.'
  const vor = ['Welche zwei Zahlen stehen direkt vor der Lücke?', 'Zähle diese zwei Zahlen zusammen.'], zurueck = ['Welche zwei Zahlen kommen nach der Lücke?', 'Ziehe von der grösseren dieser zwei Zahlen die kleinere ab.']
  const L = (p: [number, number], lang: number, offen: number[], mehr: { rede?: string; hinweise: string[]; danach: string }): FolgeAufgabe => {
    const w = fibo(p[0], p[1], lang)
    return { art: 'luecken', zahlen: w, offen, bild: { art: 'karten', zahlen: w.map((x, i) => (offen.includes(i) ? '?' : x)) }, geloest: { art: 'karten', zahlen: w }, text: offen.length === 1 ? 'Schreibe die fehlende Zahl auf die Karte.' : 'Schreibe die zwei fehlenden Zahlen auf die Karten.', tipp: '', ...mehr }
  }
  const plus = (p: [number, number], i: number) => { const w = fibo(p[0], p[1], i + 1); return `${w[i - 2]} + ${w[i - 1]} = ${w[i]}.` }
  const minus = (p: [number, number], i: number) => { const w = fibo(p[0], p[1], i + 3); return `${w[i + 2]} − ${w[i + 1]} = ${w[i]}.` }
  const w = fibo(p4[0], p4[1], 5), folge = w.slice(0, 4), art = r.int(0, 3), ist = FEHLER[art].wert(folge), reihe = r.mischen([0, 1, 2, 3])
  const falsch: KartenBild = { art: 'karten', zahlen: [...folge, ist], hell: 4 }
  const fehler: FolgeAufgabe[] = [
    { art: 'wahl', bild: falsch, rede: `${name} hat diese Folge weitergeschrieben. Die letzte Zahl ist falsch.`, text: `Wie kommt ${name} auf ${ist}?`, antworten: reihe.map((k) => FEHLER[k].text), richtig: reihe.indexOf(art), tipps: reihe.map((k) => (k === art ? '' : FEHLER[k].tipp)), tipp: 'Rechne jede Antwort nach.', hinweise: ['Wie gross ist der Unterschied zwischen den letzten zwei Zahlen?', 'Rechne jede Antwort nach. Nur eine gibt genau die falsche Zahl.'], danach: FEHLER[art].text },
    { art: 'zahl', bild: falsch, geloest: { art: 'karten', zahlen: w }, vor: 'Die richtige Zahl ist ', nach: '.', richtig: w[4], fallen: fallen(w[4], weiterFallen(folge)), text: 'Verbessere die letzte Zahl.', tipp: 'Zähle die zwei Zahlen direkt davor zusammen.', hinweise: ['Welche zwei Zahlen stehen direkt vor der falschen Zahl?', 'Zähle die dritte und die vierte Zahl zusammen.'], danach: `${w[2]} + ${w[3]} = ${w[4]}.` },
  ]
  const k = r.int(3, 4)
  const aufgaben: FolgeAufgabe[] = niveau === 'leicht' ? [
    L(p1, 6, [k], { hinweise: vor, danach: plus(p1, k) }),
    L(p2, 7, [6], { rede: neu, hinweise: vor, danach: plus(p2, 6) }),
    ...fehler,
  ] : niveau === 'mittel' ? [
    L(p1, 6, [k], { hinweise: vor, danach: plus(p1, k) }),
    L(p2, 5, [1], { rede: `${neu} Die Lücke ist jetzt weiter vorne.`, hinweise: zurueck, danach: `${minus(p2, 1)} Probe: ${plus(p2, 2)}` }),
    L(p3, 5, [0], { rede: `${neu} Jetzt fehlt die erste Zahl.`, hinweise: zurueck, danach: `${minus(p3, 0)} Probe: ${plus(p3, 2)}` }),
    ...fehler,
  ] : [
    L(p1, 7, [1, 5], { hinweise: ['Bei einer Lücke hilft + weiter, bei der anderen −.', 'Für die zweite Zahl brauchst du die zwei Zahlen danach.'], danach: `${minus(p1, 1)} ${plus(p1, 5)}` }),
    L(p2, 5, [0, 1], { rede: `${neu} Jetzt fehlen die ersten zwei Zahlen.`, hinweise: ['Welche der zwei Lücken kannst du zuerst füllen?', 'Beginne mit der zweiten Zahl. Dafür brauchst du die dritte und die vierte.'], danach: `${minus(p2, 1)} ${minus(p2, 0)}` }),
    L(p3, 5, [1, 2], { rede: `${neu} Jetzt fehlen zwei Zahlen nebeneinander.`, hinweise: ['Welche der zwei Lücken kannst du zuerst füllen?', 'Beginne mit der dritten Zahl. Dafür brauchst du die vierte und die fünfte.'], danach: `${minus(p3, 2)} ${minus(p3, 1)}` }),
    ...fehler,
    { art: 'satz', bild: { art: 'karten', zahlen: ['?', ...w.slice(1)] }, rede: 'Bei dieser Folge fehlt die erste Zahl.', text: 'Wie findest du die erste Zahl? Erkläre es in einem Satz.', tipp: '', hinweise: [], danach: '', muster: 'Ich ziehe die zweite Zahl von der dritten Zahl ab.' },
  ]
  return { rede: `${REGEL} ${niveau === 'schwer' ? 'Zwei Zahlen fehlen.' : 'Eine Zahl fehlt.'}`, bildText: 'Zahlenkarten einer Folge, einige sind leer', aufgaben, lob: niveau === 'leicht' ? 'Merke dir: Zähle immer die zwei Zahlen direkt davor zusammen.' : 'Merke dir: Vorwärts rechnest du mit +, zurück rechnest du mit −.' }
}

/* ═══════ Station 3: Deine eigene Folge ═══════ */
function eigene(r: Zufall, niveau: Niveau): Folge {
  const stelle = niveau === 'schwer' ? 6 : 5, wort = WORT[stelle - 1], [ka, kb] = stelle === 6 ? [3, 5] : [2, 3]
  const [von, bis] = [[13, 24], [18, 32], [28, 52]][VON[niveau]]
  const ziele = Array.from({ length: bis - von + 1 }, (_, i) => von + i).filter((z) => startPaare(stelle, z).length >= 2)
  const ziel = r.wahl(ziele), start: [number, number] = [r.int(1, 3), r.int(1, 2)]
  const namen = Array.from({ length: stelle }, (_, i) => `${i + 1}. Zahl`)
  const leer: KartenBild = { art: 'karten', zahlen: namen.map(() => '?' as const), namen, hell: stelle - 1 }
  /* Neue Folge: erste Zahl und Ziel sind bekannt */
  const a = r.int(2, [4, 6, 9][VON[niveau]]), b = r.int(3, [6, 8, 9][VON[niveau]]), w = fibo(a, b, stelle), z2 = w[stelle - 1]
  const mitZiel: KartenBild = { ...leer, zahlen: w.map((x, i) => (i === 0 || i === stelle - 1 ? x : '?')) }
  const aufgaben: FolgeAufgabe[] = [
    { art: 'start', stelle, ziel, von: start, bild: leer, text: `Stelle zwei Startzahlen ein. Die ${wort} Zahl soll ${ziel} sein.`, tipp: '', hinweise: [`Was passiert mit der ${wort}n Zahl, wenn du eine Startzahl grösser machst?`, 'Stelle zuerst die zweite Zahl ein. Passe danach die erste an.'], danach: `Die ${wort} Zahl ist ${ziel}.` },
    { art: 'start', stelle, ziel, von: start, andere: true, bild: leer, text: `Es geht auch mit anderen Startzahlen. Finde ein zweites Paar für ${ziel}.`, tipp: '', hinweise: ['Mach eine Startzahl kleiner und die andere grösser.', `Mach die zweite Zahl um ${ka} kleiner oder grösser. Passe danach die erste an.`], danach: `Auch so ist die ${wort} Zahl ${ziel}.` },
    ...(niveau === 'leicht' ? [
      { art: 'start' as const, stelle, ziel: z2, von: [a, 1] as [number, number], fest: a, bild: leer, text: `Jetzt bleibt die erste Zahl ${a}. Die ${wort} Zahl soll ${z2} sein. Stelle die zweite Zahl ein.`, tipp: '', hinweise: ['Verändere die zweite Zahl immer nur um 1. Was passiert?', `Vergleiche deine ${wort} Zahl mit ${z2}. Ist sie zu gross oder zu klein?`], danach: `${w.join(', ')}. Die zweite Zahl ist ${b}.` },
    ] : [
      { art: 'zahl' as const, probieren: stelle, bild: leer, vor: 'Sie wächst um ', nach: '.', richtig: ka, fallen: fallen(ka, [[1, `Verstelle die erste Zahl um 1. Schau nur auf die ${wort} Zahl.`], [kb, 'Das gilt für die zweite Zahl. Verstelle nur die erste.']]), text: `Mach die erste Zahl um 1 grösser. Um wie viel wächst die ${wort} Zahl?`, tipp: `Merke dir die ${wort} Zahl. Drücke dann einmal auf + bei der ersten Zahl.`, hinweise: ['Probiere es mit den Knöpfen aus.', `Vergleiche die ${wort} Zahl vorher und nachher.`], danach: `Mit jeder 1 mehr wächst die ${wort} Zahl um ${ka}.` },
      { art: 'zahl' as const, probieren: stelle, bild: leer, vor: 'Sie wächst um ', nach: '.', richtig: kb, fallen: fallen(kb, [[1, `Verstelle die zweite Zahl um 1. Schau nur auf die ${wort} Zahl.`], [ka, 'Das gilt für die erste Zahl. Verstelle nur die zweite.']]), text: `Mach die zweite Zahl um 1 grösser. Um wie viel wächst die ${wort} Zahl?`, tipp: `Merke dir die ${wort} Zahl. Drücke dann einmal auf + bei der zweiten Zahl.`, hinweise: ['Probiere es mit den Knöpfen aus.', `Vergleiche die ${wort} Zahl vorher und nachher.`], danach: `Mit jeder 1 mehr wächst die ${wort} Zahl um ${kb}.` },
      { art: 'zahl' as const, rede: `Das ist eine neue Folge. Du kennst nur die erste und die ${wort} Zahl.`, bild: mitZiel, geloest: { ...mitZiel, zahlen: w }, vor: 'Die zweite Zahl ist ', nach: '.', richtig: b, fallen: fallen(b, [[z2 - a, `Zwischen der ersten und der ${wort}n Zahl liegen noch andere Zahlen.`], [w[2], 'Das ist die dritte Zahl. Gesucht ist die zweite.']]), text: 'Wie heisst die zweite Zahl?', tipp: `Probiere eine Zahl aus und rechne bis zur ${wort}n Zahl. Ist das Ergebnis zu gross oder zu klein?`, hinweise: [`Nimm eine Zahl an, zum Beispiel ${b === 5 ? 4 : 5}. Rechne die Folge aus.`, `Wird die zweite Zahl um 1 grösser, wächst die ${wort} Zahl um ${kb}.`], danach: `${w.join(', ')}. Die zweite Zahl ist ${b}.` },
    ]),
    ...(niveau === 'schwer' ? [{ art: 'satz' as const, bild: { ...mitZiel, zahlen: w }, text: `Wie findet man schnell Startzahlen, bei denen die ${wort} Zahl stimmt? Erkläre es in einem Satz.`, tipp: '', hinweise: [], danach: '', muster: `Zuerst verändere ich die zweite Zahl, weil die ${wort} Zahl dann um ${kb} wächst, und danach passe ich die erste an.` }] : []),
  ]
  return { rede: `Jetzt machst du eine eigene Folge. Du wählst nur die ersten zwei Zahlen, alle anderen ergeben sich von selbst.`, bildText: `Eine Folge mit ${stelle} Zahlen. Die ersten zwei kann man verstellen.`, aufgaben, lob: 'Merke dir: Die zwei Startzahlen legen die ganze Folge fest.' }
}

/* ═══════ Station 4: Wie viele Wege? ═══════ */
function wege(r: Zufall, niveau: Niveau): Folge {
  const name = r.wahl(NAMEN), W = [1, ...fibo(1, 2, 14)], stufen = (n: number) => (n === 1 ? '1 Stufe' : `${n} Stufen`)
  const ziel = r.int(...([[6, 7], [7, 8], [8, 10]][VON[niveau]] as [number, number])), p = r.wahl([ziel + 1, ziel + 2, ziel + 3].filter((x) => x <= 11))
  const karten = (n: number[], leer: number): KartenBild => ({ art: 'karten', namen: n.map(stufen), zahlen: n.map((x) => (x === leer ? '?' : W[x])), hell: n.indexOf(leer) })
  const rueck = niveau === 'schwer', gesucht = rueck ? p - 1 : p + 2, drei = rueck ? [p - 1, p, p + 1] : [p, p + 1, p + 2]
  const finde = (n: number): FolgeAufgabe => ({ art: 'wege', stufen: n, bild: { art: 'treppe', stufen: n }, text: `Finde alle Wege über ${n} Stufen. Ziehe die Figur von Stufe zu Stufe oder tippe auf die Stufen.`, tipp: 'Es gibt noch mehr Wege. Beginne einmal mit 1 Stufe und einmal mit 2 Stufen.', hinweise: ['Gehe zuerst immer nur 1 Stufe pro Schritt.', 'Ersetze dann zwei kleine Schritte durch einen grossen. An welchen Stellen geht das?'], danach: `Für ${n} Stufen gibt es ${W[n]} Wege.` })
  const nf = `Vergleiche die Anzahl Wege. Wie entsteht jede Zahl aus den zwei Zahlen davor?`
  const aufgaben: FolgeAufgabe[] = [
    ...(niveau === 'leicht' ? [finde(3)] : []),
    { ...finde(4), ...(niveau === 'leicht' ? { rede: 'Jetzt hat die Treppe eine Stufe mehr.' } : {}) },
    { art: 'zahl', rede: 'Auf den Karten steht, wie viele Wege es für jede Treppe gibt.', bild: karten([1, 2, 3, 4, 5], 5), geloest: karten([1, 2, 3, 4, 5], 0), vor: 'Es gibt ', nach: ' Wege.', richtig: W[5], fallen: fallen(W[5], [[7, NICHT_GLEICH], [6, NICHT_GLEICH], [10, DOPPELT]]), text: 'Wie viele Wege gibt es für 5 Stufen?', tipp: 'Schau, wie die 5 aus den zwei Zahlen davor entsteht.', hinweise: [nf, 'Es ist die gleiche Regel wie bei den Türmen.'], danach: `${W[3]} + ${W[4]} = ${W[5]}. Es gibt ${W[5]} Wege.` },
  ]
  if (niveau !== 'schwer') {
    const antworten = r.mischen([
      ['Der letzte Schritt ist entweder 1 Stufe oder 2 Stufen gross.', ''], ['Bei jeder neuen Stufe kommt genau ein Weg dazu.', 'Prüfe es auf den Karten: Von 3 auf 4 Stufen kommt mehr als ein Weg dazu.'],
      ['Mit jeder Stufe gibt es doppelt so viele Wege.', 'Prüfe es auf den Karten: Von 2 auf 3 Stufen sind es nicht doppelt so viele.'], ['Man kann jeden Weg auch rückwärts gehen.', 'Das stimmt, aber es erklärt nicht, warum es mehr Wege werden.']])
    aufgaben.push({ art: 'wahl', bild: karten([1, 2, 3, 4, 5], 0), text: 'Warum zählt man die zwei Zahlen davor zusammen?', antworten: antworten.map((x) => x[0]), richtig: antworten.findIndex((x) => !x[1]), tipps: antworten.map((x) => x[1]), tipp: '', hinweise: ['Denke an die oberste Stufe. Von wo kann man dorthin kommen?', 'Auf Stufe 5 kommt man von Stufe 4 oder von Stufe 3.'], danach: 'Auf die oberste Stufe kommt man von einer oder von zwei Stufen tiefer. Darum zählt man diese Wege zusammen.' })
  }
  aufgaben.push(
    { art: 'zahl', bild: karten([1, 2, 3, 4, 5], 0), vor: 'Es gibt ', nach: ' Wege.', richtig: W[ziel], fallen: fallen(W[ziel], [[W[ziel - 1], `So viele Wege gibt es für ${ziel - 1} Stufen. Rechne noch einen Schritt weiter.`], [W[ziel + 1], `So viele Wege gibt es für ${ziel + 1} Stufen. Das ist ein Schritt zu viel.`]]), text: `Wie viele Wege gibt es für ${ziel} Stufen? Rechne Schritt für Schritt.`, tipp: 'Schreibe die Zahlen der Reihe nach auf. Zähle immer die letzten zwei zusammen.', hinweise: ['Berechne zuerst die Wege für 6 Stufen.', 'Zähle immer die letzten zwei Zahlen zusammen.'], danach: `${W.slice(1, ziel + 1).join(', ')}. Für ${ziel} Stufen gibt es ${W[ziel]} Wege.` },
    { art: 'zahl', rede: 'Das sind drei hohe Treppen. Bei einer fehlt die Anzahl Wege.', bild: karten(drei, gesucht), geloest: karten(drei, 0), vor: 'Es gibt ', nach: ' Wege.', richtig: W[gesucht], fallen: fallen(W[gesucht], rueck ? [[W[p] + W[p + 1], 'Die Zahl muss kleiner sein. Rechne hier mit − statt mit +.']] : weiterFallen([W[p], W[p + 1]])), text: `Wie viele Wege gibt es für ${gesucht} Stufen?`, tipp: rueck ? 'Die gesuchte Zahl und die mittlere Zahl ergeben zusammen die letzte.' : 'Du brauchst nur die zwei Zahlen auf den Karten.', hinweise: rueck ? ['Welche zwei Zahlen ergeben zusammen die letzte Zahl?', 'Ziehe die mittlere Zahl von der letzten ab.'] : ['Musst du ganz am Anfang beginnen?', 'Zähle die zwei Zahlen auf den Karten zusammen.'], danach: rueck ? `${W[p + 1]} − ${W[p]} = ${W[p - 1]}.` : `${W[p]} + ${W[p + 1]} = ${W[p + 2]}.` },
  )
  if (niveau === 'schwer') aufgaben.push({ art: 'satz', bild: karten([1, 2, 3, 4, 5], 0), text: 'Warum zählt man für 5 Stufen die Wege für 3 und für 4 Stufen zusammen? Erkläre es in einem Satz.', tipp: '', hinweise: [], danach: '', muster: 'Auf Stufe 5 kommt man nur von Stufe 4 oder von Stufe 3, darum zähle ich die Wege bis dorthin zusammen.' })
  return { rede: `${name} geht eine Treppe hinauf. Jeder Schritt ist 1 Stufe oder 2 Stufen gross.`, bildText: 'Eine Treppe mit einer Figur', aufgaben, lob: 'Merke dir: Die Anzahl Wege wächst wie die Fibonacci-Folge.' }
}

const STATIONEN_1: Plan[] = [
  { id: 'fi1', titel: 'Türme bauen', bau: tuerme },
  { id: 'fi2', titel: 'Lücken füllen', bau: luecken },
  { id: 'fi3', titel: 'Deine eigene Folge', bau: eigene },
  { id: 'fi4', titel: 'Wie viele Wege?', bau: wege },
]
export const ZIEL_FIBO = 'tv-6-5-fibonacci'
/** Schritte der Lektion, soweit sie schon stehen */
export function besondereNiveau(niveau: Niveau, kind: string, seeds: Seeds = {}): Schritt[] {
  const stationen = (plan: Plan[], lernziel: string): Station[] => plan.map((s) => ({ id: s.id, titel: s.titel, lernziel, folge: s.bau(zufall(hash(`${kind}|s2l2-${s.id}-${niveau}|${seeds[s.id] ?? 1}`)), niveau) }))
  return [
    { id: 'schritt-1', lernziel: ZIEL_FIBO, titel: 'Fibonacci-Folge', stationen: stationen(STATIONEN_1, ZIEL_FIBO),
      zusammenfassung: [REGEL, niveau === 'leicht' ? 'Zwei Startzahlen legen die ganze Folge fest.' : 'Fehlt eine Zahl weiter vorne, rechnest du mit − zurück.'] },
    { id: 'schritt-2', lernziel: ZIEL_TREPPEN, titel: 'Treppen', stationen: stationen(STATIONEN_2, ZIEL_TREPPEN), zusammenfassung: MERKE_2(niveau) },
    { id: 'schritt-3', lernziel: ZIEL_REGELN, titel: 'Welche Regel gilt?', stationen: stationen(STATIONEN_3, ZIEL_REGELN), zusammenfassung: MERKE_3 },
    ...(niveau === 'leicht' ? [] : [{ id: 'schritt-4', lernziel: ZIEL_WUERFEL, titel: 'Würfel', stationen: stationen(STATIONEN_4, ZIEL_WUERFEL), zusammenfassung: MERKE_4 }]),
  ]
}

/* ═══════ Lernkontrolle: leicht eine Aufgabe pro Schritt, mittel und schwer zwei ═══════ */
export function kontrolleBesondere(niveau: Niveau, kind: string, samen = 1, platz?: number, klasse?: string): KontrollAufgabe[] {
  const wurzel = platz !== undefined && klasse ? `klasse-${klasse}` : kind
  /* Jeder Platz in der Klasse beginnt mit einem eigenen Startpaar */
  const alle = paare([2, [8, 9, 12][VON[niveau]]], [2, [8, 9, 12][VON[niveau]]], (x, y) => x !== y)
  const gemischt = zufall(hash(`${wurzel}|mischenS2L2|${samen}`)).mischen(alle), nr = hash(`${wurzel}#kontrolleS2L2#${samen}`) + (platz ?? 0)
  const [a, b] = gemischt[nr % alle.length], [c, d] = gemischt[(nr + 40) % alle.length]
  const zahl = (frage: string, richtig: number, hinweise: string[], fehler: [number, string][]): AufgabeTeil => ({ frage, art: 'zahl', richtig: String(richtig), etikett: 'Zahl:', hinweise, fehler: fehler.filter(([z]) => z !== richtig && z > 0).map(([z, text]) => ({ antwort: String(z), text })) })
  const n = [6, 7, 8][VON[niveau]], w = fibo(a, b, n + 1), anfang = `${w.slice(0, 4).join(', ')}, …`
  const k1: KontrollAufgabe = { id: 'k1', station: 'fi1', lernziel: ZIEL_FIBO, titel: 'Fibonacci-Folge', teile: [
    zahl(`${REGEL} Die Folge beginnt so: ${anfang} Wie heisst die fünfte Zahl?`, w[4], ['Welche zwei Zahlen stehen direkt davor?', 'Zähle die letzten zwei Zahlen zusammen.', `Rechne ${w[2]} + ${w[3]}.`], weiterFallen(w.slice(0, 4))),
    zahl(`Die Folge ${anfang} geht nach der gleichen Regel weiter. Wie heisst die ${n}. Zahl?`, w[n - 1], ['Wie viele Zahlen fehlen noch bis dorthin?', 'Zähle Schritt für Schritt immer die letzten zwei Zahlen zusammen.', 'Schreibe zuerst die fünfte Zahl auf und rechne von dort weiter.'], [[w[n - 2], 'Rechne noch einen Schritt weiter.'], [w[n], 'Das ist ein Schritt zu viel.']]),
  ] }
  const weitere = [...kontrolleTreppen(niveau, wurzel, samen, platz ?? 0), ...kontrolleRegeln(niveau, wurzel, samen, platz ?? 0), ...kontrolleWuerfel(niveau, wurzel, samen, platz ?? 0)]
  if (niveau === 'leicht') return [k1, ...weitere]
  const v = fibo(c, d, 5), schwer = niveau === 'schwer'
  const k2: KontrollAufgabe = { id: 'k2', station: 'fi2', lernziel: ZIEL_FIBO, titel: 'Lücken füllen', teile: [
    zahl(schwer ? `${REGEL} Zwei Zahlen fehlen: __, __, ${v[2]}, ${v[3]}, ${v[4]}. Wie heisst die zweite Zahl?` : `${REGEL} Welche Zahl fehlt? ${v[0]}, __, ${v[2]}, ${v[3]}`, v[1], ['Welche zwei Zahlen kommen nach der Lücke?', 'Ziehe von der grösseren dieser zwei Zahlen die kleinere ab.', `Rechne ${v[3]} − ${v[2]}.`], [[v[2] + v[3], 'Die Zahl muss kleiner sein. Rechne mit −.'], [2 * v[2] - v[3], 'Hier kommt nicht immer gleich viel dazu.']]),
    schwer ? zahl(`${REGEL} Wie heisst die erste Zahl dieser Folge: __, __, ${v[2]}, ${v[3]}, ${v[4]}?`, v[0], ['Du kennst jetzt auch die zweite Zahl.', 'Ziehe die zweite Zahl von der dritten ab.', `Die dritte Zahl ist ${v[2]}.`], [[v[2], 'Das ist die dritte Zahl.'], [v[1], 'Das ist die zweite Zahl. Gesucht ist die erste.']])
      : zahl(`${REGEL} In dieser Folge fehlt die erste Zahl: __, ${w[1]}, ${w[2]}, ${w[3]}. Wie heisst sie?`, w[0], ['Welche zwei Zahlen kommen nach der Lücke?', 'Die erste und die zweite Zahl ergeben zusammen die dritte.', `Rechne ${w[2]} − ${w[1]}.`], [[w[1] + w[2], 'Die Zahl muss kleiner sein. Rechne mit −.'], [2 * w[1] - w[2], 'Hier kommt nicht immer gleich viel dazu.']]),
  ] }
  return [k1, k2, ...weitere]
}

/* Jeder Platz in der Klasse bekommt pro Station eine eigene Aufgabe (wie in den anderen Lektionen) */
const CACHE = new Map<string, Record<string, number[]>>()
export function seedsFuerPlatzBesondere(niveau: Niveau, klasse: string, platz: number): Seeds {
  const ck = `${niveau}|${klasse}`
  let liste = CACHE.get(ck)
  if (!liste) {
    liste = {}
    const start = hash(`platzS2L2|${klasse}|${niveau}`) % 100000, kind = klassenKind(klasse)
    const gesehen: Record<string, Set<string>> = {}
    const ids = besondereNiveau(niveau, kind).flatMap((s) => s.stationen.map((st) => st.id))
    for (let i = 0; i < 900 && ids.some((id) => (liste![id]?.length ?? 0) < PLATZ_MAX); i++) {
      const samen = start + i + 1
      for (const s of besondereNiveau(niveau, kind, Object.fromEntries(ids.map((id) => [id, samen])))) for (const st of s.stationen) {
        const g = (gesehen[st.id] ??= new Set()), l = (liste[st.id] ??= []), schluessel = JSON.stringify(st)
        if (l.length >= PLATZ_MAX || g.has(schluessel)) continue
        g.add(schluessel); l.push(samen)
      }
    }
    CACHE.set(ck, liste)
  }
  return Object.fromEntries(Object.entries(liste).map(([id, l]) => [id, l[platz % l.length]]))
}
