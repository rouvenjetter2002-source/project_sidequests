/* 3. Sek, Lektion 2 «Terme mit Brüchen». Schritt 1: Zahlen einsetzen.
   Schritt 2 «Kürzen» steht in lernenSek3L2Kuerzen.ts, Schritt 3 «Zusammenfassen» in lernenSek3L2Zusammen.ts, Schritt 4 «Buchstabe im Nenner» in lernenSek3L2Nenner.ts.
   Ein Band ist n Zentimeter lang und wird in gleich lange Stücke geschnitten: Zwei von drei Stücken sind 2n/3 lang. Alle Zahlen hängen vom Kind ab.
   Brüche stehen in den Texten mit Schrägstrich («2n/3»). TermText zeichnet daraus einen richtigen Bruchstrich. */
import { hash, zufall } from './plaettchen'
import { klassenKind, PLATZ_MAX, type KontrollAufgabe, type Schritt, type Seeds, type StandSchritt, type Station } from './lernenL1'
import type { AufgabeTeil } from './types'
import { fallen, NAMEN, type Niveau, type Zufall } from './lernenSek2Basis'
import { kontrolleKuerzen, STATIONEN_KUERZEN, ZIEL_KUERZEN, type KTerm } from './lernenSek3L2Kuerzen'
import { kontrolleNenner, STATIONEN_NENNER, ZIEL_NENNER, type FrankenBild, type NTerm, type StrahlBild, type StreichBild, type VerbotTerm } from './lernenSek3L2Nenner'
import { kontrolleZusammen, STATIONEN_ZUSAMMEN, ZIEL_ZUSAMMEN, type FlascheBild, type Luecke, type LueckenGlied, type PaarBild, type Summe } from './lernenSek3L2Zusammen'

/* ---------- Bilder ---------- */
/** Ein Band, in d gleich lange Stücke geschnitten. d = 1: noch ganz */
export interface BandBild {
  art: 'band'
  d: number
  /** Nummern der gefärbten Stücke, von 0 an */
  farbig: number[]
  /** Steht über dem Band */
  laenge: string
  /** Hängt noch ein Band daran: Text darüber und sein Anteil am Ganzen (0 bis 1) */
  zusatz?: { text: string; anteil: number }
  /** Immer so viele Stücke sind zu einem grossen Stück zusammengeklebt */
  kleben?: number
  /** Steht in jedem gefärbten Stück */
  stueck?: string
  /** Steht unter den gefärbten Stücken */
  zusammen?: string
  /** Breite im Bild (0 bis 1), damit ein längeres Band auch länger aussieht */
  breite?: number
  /** Das Band ist nur halb so lang wie sonst */
  halb?: boolean
  titel?: string
}
/** Rechnen Schritt für Schritt: Zahl, Rechenschritt, Zahl … «?» ist noch gesucht */
export interface SchritteBild { art: 'schritte'; titel: string; werte: string[]; rechnen: string[] }
export interface TermeBild { art: 'terme'; zeilen: string[] }
/** Ein Bruch und daneben derselbe Bruch, Zähler und Nenner durch k geteilt. «✗»: geht nicht auf */
export interface KuerzBild { art: 'kuerzen'; von: string; k: number; zaehler: string; nenner: string; notiz?: string }
export type BandBilder = BandBild | SchritteBild | TermeBild | KuerzBild | PaarBild | FlascheBild | FrankenBild | StrahlBild | StreichBild

/* ---------- Terme: (a n + z) / d ---------- */
export interface BruchTerm { a: number; z: number; d: number }
const an = (a: number) => (a === 1 ? 'n' : `${a}n`)
export const zaehler = (t: BruchTerm) => (t.z ? `${an(t.a)}+${t.z}` : an(t.a))
export const bruchText = (t: BruchTerm) => (t.z ? `(${zaehler(t)})/${t.d}` : `${an(t.a)}/${t.d}`)
export const bruchWert = (t: BruchTerm, n: number) => (t.a * n + t.z) / t.d
/** Rechenweg in Zeilen, zuerst der ganze Zähler */
export function rechenweg(t: BruchTerm, n: number): string[] {
  const l: string[] = [], m = t.a * n
  if (t.a > 1) l.push(`${t.a} ⋅ ${n} = ${m}`)
  if (t.z) l.push(`${m} + ${t.z} = ${m + t.z}`)
  return [...l, `${m + t.z} : ${t.d} = ${bruchWert(t, n)}`]
}

/* ---------- Aufgaben ---------- */
export interface FeldKarte { text: string; fach: 0 | 1; tipp: string }
export interface RechenKarte { text: string; richtig: number; fallen: Record<number, string> }
interface Grund extends StandSchritt { rede?: string; bild: BandBilder; geloest?: BandBilder }
export type BruchAufgabe = Grund & (
  /** Länge einstellen, Band schneiden, Stücke färben, Länge der gefärbten Stücke eintippen */
  | { art: 'schneiden'; t: BruchTerm; n: number; start: number }
  | { art: 'zahl'; vor: string; nach: string; richtig: number; fallen: Record<number, string> }
  /** Derselbe Term auf zwei Wegen: zuerst teilen oder zuerst malnehmen */
  | { art: 'wege'; t: BruchTerm; n: number }
  | { art: 'wahl'; antworten: { text: string; tipp: string }[]; richtig: number; /** Zeilen einer Rechnung: Nummern statt Buchstaben */ nummern?: boolean }
  /** Karten auf zwei Felder verteilen */
  | { art: 'felder'; faecher: [string, string]; karten: FeldKarte[] }
  | { art: 'werte'; karten: RechenKarte[] }
  /** n so einstellen, dass der Term diesen Wert hat */
  | { art: 'stellen'; t: BruchTerm; ziel: number; n: number; start: number }
  /** Stücke zusammenkleben, bis es nicht mehr weitergeht, und den gekürzten Bruch schreiben */
  | { art: 'kleben'; t: KTerm }
  /** Die grösste Zahl einstellen, durch die Zähler und Nenner teilbar sind */
  | { art: 'teiler'; t: KTerm }
  /** Den gekürzten Bruch schreiben */
  | { art: 'bruch'; t: KTerm }
  /** Alle Bänder in gleich grosse Stücke schneiden und die gefärbten zusammenzählen */
  | { art: 'schnitt'; s: Summe }
  /** Das Ergebnis einer Summe aus Brüchen schreiben */
  | { art: 'summe'; s: Summe }
  /** Die erste gemeinsame Zahl der Reihen antippen und die Brüche neu schreiben */
  | { art: 'reihen'; s: Summe }
  /** Lücken in einer Rechnung mit mehreren Zeilen */
  | { art: 'luecken'; b: string; zeilen: LueckenGlied[][]; luecken: Luecke[] }
  /** Zahl der Kinder einstellen, die Franken verteilen sich, Tabelle ausfüllen */
  | { art: 'franken'; geld: number; zahlen: number[]; b: string }
  /** Auf dem Zahlenstrahl die Zahl antippen, bei der der Nenner 0 wird */
  | { art: 'verboten'; t: VerbotTerm }
  /** Zähler und Nenner in Karten zerlegen, gleiche Karten streichen, schreiben, was bleibt. k: schon zerlegt */
  | { art: 'streichen'; t: NTerm; k?: number }
  /** Einen Bruch mit Buchstabe im Nenner kürzen */
  | { art: 'nenner'; t: NTerm }
  | { art: 'satz'; muster: string }
)
export interface BruchStation { rede: string; bildText: string; aufgaben: BruchAufgabe[]; lob: string; /** Für die Theorie */ band?: { a: number; d: number; n: number; summe?: { z: number; d: number; n: number } }; kuerzen?: { a: number; d: number; /** (2n+2q)/4 = (n+q)/2 */ summe?: number }; /** n/d + n/e, fremd: zwei Nenner, von denen keiner in den anderen passt */ zusammen?: { d: number; e: number; fremd?: [number, number] }; /** Franken und verbotene Zahl */ franken?: { geld: number; wenig: number; viel: number; weg: number; k: number } }

/** So weit geht der Regler für n */
export const REGLER = 24
const STRICH = 'Der Bruchstrich bedeutet geteilt.'
const GANZ = 'Der Bruchstrich geht unter dem ganzen Zähler durch.'

/* ---------- Rückmeldungen ---------- */
export const bandLaenge = (n: number, z = 0) => (n + z) / REGLER
export const bandVon = (t: BruchTerm, n: number, d: number, farbig: number[], mehr: Partial<BandBild> = {}): BandBild => ({
  art: 'band', d, farbig, laenge: `n = ${n}`, breite: bandLaenge(n, t.z), titel: bruchText(t), ...(t.z ? { zusatz: { text: `${t.z} cm`, anteil: t.z / (n + t.z) } } : {}), ...mehr,
})
export const bandLoesung = (t: BruchTerm, n: number): BandBild => bandVon(t, n, t.d, Array.from({ length: t.z ? 1 : t.a }, (_, i) => i), { zusammen: `${bruchWert(t, n)} cm` })
/** Typische falsche Ergebnisse */
export function wertFallen(t: BruchTerm, n: number): [number, string][] {
  const m = t.a * n
  return t.z ? [
    [m + t.z / t.d, `Du hast nur die ${t.z} geteilt. ${GANZ}`], [m / t.d + t.z, `Du hast nur ${an(t.a)} geteilt. ${GANZ}`], [m + t.z, 'Das ist erst der Zähler. Teile noch durch den Nenner.'], [(n + t.z) / t.d, `Im Zähler steht ${an(t.a)}, nicht nur n.`], [n + t.z - t.d, STRICH],
  ] : [
    ...(t.a > 1 ? [[n / t.d, `Das ist erst n/${t.d}. Im Zähler steht aber ${an(t.a)}.`] as [number, string]] : []), [m, 'Das ist erst der Zähler. Teile noch durch den Nenner.'], [m - t.d, STRICH], [n / t.d + t.a, `${an(t.a)} bedeutet ${t.a} ⋅ n, nicht ${t.a} + n.`], [n - t.d, STRICH],
  ]
}
export function schneidTipp(a: { t: BruchTerm; n: number }, laenge: number, d: number, farbig: number, eingabe: number): string | null {
  const { t, n } = a, stuecke = t.z ? 1 : t.a
  if (laenge !== n) return `Stelle zuerst die Länge auf n = ${n} ein.`
  if (d !== t.d) return 'Der Nenner sagt, in wie viele gleich lange Stücke du das Band schneidest.'
  if (farbig !== stuecke) return t.z || t.a === 1 ? 'Hier geht es nur um ein einziges Stück.' : 'Die Zahl vor dem n sagt, wie viele Stücke du färbst.'
  return eingabe === bruchWert(t, n) ? null : fallen(bruchWert(t, n), wertFallen(t, n))[eingabe] ?? (t.z ? 'Wie lang ist das ganze Band? Teile diese Länge.' : 'Wie lang ist ein einziges Stück? Wie viele sind gefärbt?')
}
/** Felder: zuerst teilen (nach :, nach ⋅), zuerst malnehmen (nach ⋅, nach :) */
export const wegeWerte = (t: BruchTerm, n: number) => [n / t.d, bruchWert(t, n), t.a * n, bruchWert(t, n)]
export function wegeTipp(t: BruchTerm, n: number, l: number[]): string | null {
  const w = wegeWerte(t, n), i = w.findIndex((x, k) => x !== l[k])
  return i < 0 ? null : [`Rechne beim ersten Weg zuerst ${n} : ${t.d}.`, `Rechne beim ersten Weg mit deinem Zwischenergebnis weiter: ⋅ ${t.a}.`, `Rechne beim zweiten Weg zuerst ${t.a} ⋅ ${n}.`, `Rechne beim zweiten Weg mit deinem Zwischenergebnis weiter: : ${t.d}.`][i]
}
export function stellTipp(t: BruchTerm, ziel: number, n: number): string | null {
  const w = bruchWert(t, n)
  if (w === ziel) return null
  return `${Number.isInteger(w) ? `Für n = ${n} kommt ${w} heraus.` : `Für n = ${n} kommt keine ganze Zahl heraus.`} Du brauchst eine ${w < ziel ? 'grössere' : 'kleinere'} Zahl.`
}

/* ---------- Helfer ---------- */
export type Mehr = { rede?: string; danach?: string; text?: string; hinweise?: string[]; geloest?: BandBilder; tipp?: string }
export const terme = (...zeilen: string[]): TermeBild => ({ art: 'terme', zeilen })
/** Zahlen für den Term: [a, d] */
const PAARE: Record<Niveau, [number, number][]> = {
  leicht: [[2, 3], [3, 4], [2, 5], [3, 5]],
  mittel: [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6]],
  schwer: [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6]],
}
/** Vielfache des Nenners, die ins Bild passen */
const laengen = (d: number, bis = REGLER) => Array.from({ length: 12 }, (_, i) => d * (i + 1)).filter((x) => x >= 8 && x <= bis && x > d)
/** Summen (n+z)/d mit ganzem Ergebnis. Teilt man nur einen Teil, stimmt das Ergebnis nie */
function summe(r: Zufall, a: number, ds: number[], bis: number): { t: BruchTerm; n: number } {
  const l: { t: BruchTerm; n: number }[] = []
  for (const d of ds) for (let z = 2; z <= 9; z++) for (let n = 4; n <= bis; n++) if ((a * n + z) % d === 0 && z !== n && z !== d && n !== d && (a * n + z) / d > 1) l.push({ t: { a, z, d }, n })
  return r.wahl(l)
}
const start = (n: number) => (n === 12 ? 9 : 12)
const schneiden = (t: BruchTerm, n: number, mehr: Mehr = {}): BruchAufgabe => ({
  art: 'schneiden', t, n, start: start(n), bild: bandVon(t, start(n), 1, []), geloest: bandLoesung(t, n),
  text: `Stelle n = ${n} ein, schneide das Band und färbe ${bruchText(t)}. Wie viele Zentimeter sind gefärbt?`, tipp: '',
  hinweise: t.z ? ['Der Nenner sagt, in wie viele Stücke du schneidest.', `Wie lang sind n und die ${t.z} cm zusammen? Teile diese Länge.`] : ['Der Nenner sagt, in wie viele Stücke du schneidest.', t.a === 1 ? 'Du färbst nur ein Stück. Teile die Länge des Bandes.' : `Rechne zuerst aus, wie lang ein Stück ist. Du färbst ${t.a} davon.`],
  danach: t.z || t.a === 1 ? `${rechenweg(t, n).join(', ')}. Gefärbt sind ${bruchWert(t, n)} cm.` : `${n} : ${t.d} = ${n / t.d}, ${t.a} ⋅ ${n / t.d} = ${bruchWert(t, n)}. Gefärbt sind ${bruchWert(t, n)} cm.`, ...mehr,
})
const einsetzen = (t: BruchTerm, n: number, mehr: Mehr = {}): BruchAufgabe => ({
  art: 'zahl', vor: 'Ergebnis: ', nach: '', bild: terme(bruchText(t), `n = ${n}`), text: `Wie viel ist ${bruchText(t)} für n = ${n}?`, richtig: bruchWert(t, n), fallen: fallen(bruchWert(t, n), wertFallen(t, n)),
  tipp: 'Rechne zuerst den ganzen Zähler aus. Teile dann durch den Nenner.', hinweise: ['Was steht im Zähler, wenn du die Zahl einsetzt?', 'Rechne zuerst den ganzen Zähler aus. Teile dann durch den Nenner.'], danach: rechenweg(t, n).join(', '),
  geloest: terme(bruchText(t), `n = ${n}`, ...rechenweg(t, n)), ...mehr,
})
export const satz = (bild: BandBilder, text: string, muster: string, rede?: string): BruchAufgabe => ({ art: 'satz', rede, bild, text, tipp: '', hinweise: [], danach: '', muster })
export const mische = (r: Zufall, l: { text: string; tipp: string }[]): { antworten: { text: string; tipp: string }[]; richtig: number } => { const m = r.mischen(l); return { antworten: m, richtig: m.findIndex((x) => x.tipp === '') } }

/* ═══════ Station 1: Band schneiden (gleiches Band wie die Theorie) ═══════ */
function bandSchneiden(r: Zufall, niveau: Niveau): BruchStation {
  const p = r.mischen(PAARE[niveau]), [a, d] = p[0], n = r.wahl(laengen(d)), [a2, d2] = p[1], [a3, d3] = p[2], s = summe(r, 1, [2, 3, 4], 15)
  const eins = r.wahl([2, 3, 4]), n1 = r.wahl(laengen(eins)), T = (x: number, y: number): BruchTerm => ({ a: x, z: 0, d: y })
  const welcher: BruchAufgabe = {
    art: 'wahl', rede: `Jetzt umgekehrt: Das Band ist schon geschnitten und gefärbt. Es ist n Zentimeter lang.`, bild: { art: 'band', d: d3, farbig: Array.from({ length: a3 }, (_, i) => i), laenge: 'n cm' }, geloest: { art: 'band', d: d3, farbig: Array.from({ length: a3 }, (_, i) => i), laenge: 'n cm', stueck: `n/${d3}`, zusammen: `${an(a3)}/${d3}` },
    text: 'Welcher Term sagt, wie viele Zentimeter gefärbt sind?', tipp: '', hinweise: ['Wie lang ist ein einziges Stück?', 'Zähle alle Stücke. Das ist der Nenner.'], danach: `Ein Stück ist n/${d3} cm lang, ${a3} Stücke zusammen sind ${an(a3)}/${d3} cm lang.`,
    ...mische(r, [{ text: `${an(a3)}/${d3}`, tipp: '' }, { text: `${an(d3)}/${a3}`, tipp: 'Zähler und Nenner sind vertauscht. In wie viele Stücke ist das Band geschnitten?' }, { text: `n/${d3}`, tipp: 'So lang ist nur ein Stück.' }, { text: `${an(a3)} − ${d3}`, tipp: 'Schneiden bedeutet teilen, nicht abziehen.' }]),
  }
  const lang = schneiden(s.t, s.n, { rede: `An das Band von n Zentimetern ist noch ein Band von ${s.t.z} Zentimetern geklebt. Geschnitten wird alles zusammen.` })
  const aufgaben: BruchAufgabe[] = niveau === 'leicht' ? [schneiden(T(1, eins), n1), schneiden(T(a, d), n), schneiden(T(a2, d2), r.wahl(laengen(d2))), welcher]
    : niveau === 'mittel' ? [schneiden(T(a, d), n), schneiden(T(a2, d2), r.wahl(laengen(d2))), welcher, lang]
      : [schneiden(T(a, d), n), welcher, lang, satz(terme(`${an(a)}/${d}`, `${an(d)}/${a}`), `Warum sind ${an(a)}/${d} und ${an(d)}/${a} nicht gleich lang? Erkläre es in einem Satz.`, `${an(a)}/${d} ist kürzer als das ganze Band, weil es nur ${a} von ${d} Stücken sind, und ${an(d)}/${a} ist länger als das ganze Band.`, 'Diese zwei Terme sehen ähnlich aus.')]
  const s0 = summe(r, 1, [2, 3], 12)
  return { band: { a, d, n, ...(niveau === 'leicht' ? {} : { summe: { z: s0.t.z, d: s0.t.d, n: s0.n } }) }, rede: 'Hier schneidest du selbst ein Band. Der Term sagt dir, wie.', bildText: 'Ein Band, das in gleich lange Stücke geschnitten wird', aufgaben, lob: 'Merke dir: Der Nenner sagt, in wie viele Stücke man schneidet.' }
}

/* ═══════ Station 2: Zwei Wege ═══════ */
const TEILEN = 'Zuerst teilen', MAL = 'Zuerst malnehmen'
/** Bei diesen Zahlen geht «zuerst teilen» nicht auf, «zuerst malnehmen» schon */
const KRUMM: [number, number, number][] = [[6, 4, 6], [6, 4, 10], [6, 4, 14], [4, 6, 9], [4, 6, 15], [2, 4, 6], [2, 4, 10], [2, 4, 14], [2, 6, 9], [2, 6, 15], [3, 6, 8], [3, 6, 10], [3, 6, 14]]
function zweiWege(r: Zufall, niveau: Niveau): BruchStation {
  const p = r.mischen<[number, number]>(niveau === 'leicht' ? PAARE.leicht : [...PAARE.mittel, [3, 2], [5, 3], [5, 2], [4, 3]]), T = (i: number): BruchTerm => ({ a: p[i][0], z: 0, d: p[i][1] })
  const wert = (d: number) => d * r.wahl(niveau === 'leicht' ? [2, 3, 4, 5] : [3, 4, 5, 6, 7])
  const wege = (t: BruchTerm, n: number, mehr: Mehr = {}): BruchAufgabe => ({ art: 'wege', t, n, bild: terme(), text: `Rechne ${bruchText(t)} für n = ${n} auf zwei Wegen. Fülle alle Felder aus.`, tipp: '', hinweise: ['Beim ersten Weg teilst du zuerst durch den Nenner.', `Beim zweiten Weg rechnest du zuerst den ganzen Zähler aus.`], danach: `Beide Wege geben ${bruchWert(t, n)}.`, ...mehr })
  const g = T(2), gross = g.d * r.wahl([10, 20, 30]), [ka, kd, kn] = r.wahl(KRUMM), k: BruchTerm = { a: ka, z: 0, d: kd }
  const klein: BruchAufgabe = { art: 'wahl', rede: 'Beide Wege geben immer dasselbe Ergebnis. Oft ist aber einer einfacher.', bild: terme(bruchText(g), `n = ${gross}`), geloest: terme(`${TEILEN}: ${gross} : ${g.d} = ${gross / g.d}`, `${MAL}: ${g.a} ⋅ ${gross} = ${g.a * gross}`), text: 'Bei welchem Weg bleiben die Zahlen kleiner?', tipp: '', hinweise: ['Rechne bei beiden Wegen nur den ersten Schritt.', 'Vergleiche die beiden Zwischenergebnisse.'], danach: `${TEILEN} gibt ${gross / g.d}, zuerst malnehmen gibt ${g.a * gross}.`, antworten: [{ text: TEILEN, tipp: '' }, { text: MAL, tipp: `Rechne ${g.a} ⋅ ${gross} und vergleiche mit ${gross} : ${g.d}.` }, { text: 'Bei beiden gleich', tipp: 'Rechne bei beiden Wegen den ersten Schritt und vergleiche.' }], richtig: 0 }
  const ganz: BruchAufgabe = { art: 'wahl', rede: 'Nicht bei jeder Zahl gehen beide Wege gleich gut.', bild: terme(bruchText(k), `n = ${kn}`), geloest: terme(...rechenweg(k, kn)), text: 'Bei welchem Weg rechnest du nur mit ganzen Zahlen?', tipp: '', hinweise: ['Rechne bei beiden Wegen nur den ersten Schritt.', `Steht die ${kn} in der ${kd}er-Reihe?`], danach: `${rechenweg(k, kn).join(', ')}`, antworten: [{ text: TEILEN, tipp: `Schau genau: Geht ${kn} : ${kd} ohne Rest auf?` }, { text: MAL, tipp: '' }, { text: 'Bei beiden', tipp: `Schau genau: Geht ${kn} : ${kd} ohne Rest auf?` }], richtig: 1 }
  const klug = einsetzen(g, gross, { text: `Wähle den einfacheren Weg: Wie viel ist ${bruchText(g)} für n = ${gross}?`, danach: `${gross} : ${g.d} = ${gross / g.d}, ${g.a} ⋅ ${gross / g.d} = ${bruchWert(g, gross)}`, geloest: terme(bruchText(g), `${gross} : ${g.d} = ${gross / g.d}`, `${g.a} ⋅ ${gross / g.d} = ${bruchWert(g, gross)}`), hinweise: ['Bei welchem Weg bleiben die Zahlen klein?', 'Teile zuerst durch den Nenner.'], tipp: `Teile ${gross} zuerst durch ${g.d}.` })
  const aufgaben: BruchAufgabe[] = [wege(T(0), wert(p[0][1])), ...(niveau === 'schwer' ? [] : [wege(T(1), wert(p[1][1]))]), klein, klug, ...(niveau === 'leicht' ? [] : [ganz])]
  if (niveau === 'schwer') aufgaben.push(satz(terme(bruchText(k), `n = ${kn}`), `Warum ist es bei ${bruchText(k)} für n = ${kn} besser, zuerst malzunehmen? Erkläre es in einem Satz.`, `${kn} lässt sich nicht ohne Rest durch ${kd} teilen, aber ${ka} ⋅ ${kn} = ${ka * kn} schon.`))
  return { rede: 'Du kannst zuerst teilen oder zuerst malnehmen. Probiere beides aus.', bildText: 'Zwei Rechenwege nebeneinander', aufgaben, lob: 'Merke dir: Beide Wege geben dasselbe Ergebnis. Wähle den einfacheren.' }
}

/* ═══════ Station 3: Gleich oder nicht? ═══════ */
function gleichOderNicht(r: Zufall, niveau: Niveau): BruchStation {
  const [a, d] = r.wahl(PAARE[niveau].filter(([x]) => x < 4)), t: BruchTerm = { a, z: 0, d }, n = d * r.wahl([2, 3, 4]), nd = `n/${d}`
  const ja = [{ text: `${an(a)} : ${d}`, tipp: STRICH }, { text: Array.from({ length: a }, () => nd).join(' + '), tipp: 'Wie viele Stücke sind das zusammen?' }, { text: `n : ${d} ⋅ ${a}`, tipp: `Hier wird zuerst geteilt und dann ⋅ ${a} gerechnet. Denk an die zwei Wege.` }]
  const nein = [{ text: `${an(a)} − ${d}`, tipp: 'Hier wird abgezogen, nicht geteilt.' }, { text: `${nd} + ${a}`, tipp: `Hier kommt ${a} dazu. Im Zähler steht aber ${a} ⋅ n.` }, { text: `${an(d)}/${a}`, tipp: 'Schau genau, welche Zahl im Zähler steht und welche im Nenner.' }]
  const felder = (name: string, j: { text: string; tipp: string }[], x: { text: string; tipp: string }[], mehr: Mehr = {}): BruchAufgabe => ({ art: 'felder', faecher: [name, 'etwas anderes'], bild: terme(), karten: r.mischen([...j.map((k): FeldKarte => ({ ...k, fach: 0 })), ...x.map((k): FeldKarte => ({ ...k, fach: 1 }))]), text: `Was ist dasselbe wie ${name}? Zieh jede Karte in ihr Feld oder tippe Karte und Feld an.`, tipp: '', hinweise: [STRICH, 'Setze eine Zahl ein, wenn du nicht sicher bist.'], danach: `${name} ist dasselbe wie ${j.map((k) => k.text).join(', ').replace(/, ([^,]+)$/, ' und $1')}.`, ...mehr })
  const wertKarte = (text: string, richtig: number, f: [number, string][]): RechenKarte => ({ text, richtig, fallen: fallen(richtig, f) })
  const zwei = 2, w = bruchWert(t, n)
  const probe: BruchAufgabe = { art: 'werte', rede: `Jetzt prüfst du mit einer Zahl nach. Setze überall n = ${n} ein.`, bild: terme(), text: `Rechne jeden Term für n = ${n} aus und vergleiche.`, tipp: '', hinweise: [`${an(a)} bedeutet ${a} ⋅ n.`, 'Rechne bei einem Bruch zuerst den ganzen Zähler aus.'], danach: `${bruchText(t)} und ${ja[1].text} geben beide ${w}.`,
    karten: [wertKarte(bruchText(t), w, wertFallen(t, n)), wertKarte(ja[1].text, w, [[n / d, `Das ist nur ein Stück. Es sind ${a}.`]]), wertKarte(nein[0].text, a * n - d, [[w, 'Hier wird abgezogen, nicht geteilt.'], [a * n, `Zieh noch ${d} ab.`]])] }
  /* Summe im Zähler: z und n sind durch d teilbar, so gibt auch jeder falsche Weg eine ganze Zahl */
  const e = r.wahl([2, 3]), z = e * r.wahl([2, 3, 4]), m = e * r.wahl([2, 3, 4, 5].filter((x) => x * e !== z)), s: BruchTerm = { a: 1, z, d: e }
  const sj = [{ text: `(n+${z}) : ${e}`, tipp: STRICH }, { text: `n/${e} + ${z / e}`, tipp: `Hier ist beides geteilt: n und die ${z}.` }], sx = [{ text: `n + ${z / e}`, tipp: `Hier ist nur die ${z} geteilt.` }, { text: `n/${e} + ${z}`, tipp: 'Hier ist nur n geteilt.' }]
  const aufgaben: BruchAufgabe[] = [felder(bruchText(t), niveau === 'leicht' ? ja.slice(0, zwei) : ja, niveau === 'leicht' ? nein.slice(0, zwei) : nein), probe]
  if (niveau === 'leicht') aufgaben.push(einsetzen(t, n + d, { rede: 'Jetzt mit einer anderen Zahl.' }))
  else aufgaben.push(felder(bruchText(s), sj, sx, { rede: 'Jetzt steht im Zähler eine Summe.' }), einsetzen(s, m, { rede: 'Prüfe auch hier mit einer Zahl nach.' }))
  if (niveau === 'schwer') aufgaben.push(satz(terme(bruchText(s), `n + ${z / e}`), `Warum ist ${bruchText(s)} nicht dasselbe wie n + ${z / e}? Erkläre es in einem Satz.`, `Der Bruchstrich geht unter dem ganzen Zähler durch, darum muss man auch n durch ${e} teilen und nicht nur die ${z}.`, 'Diese zwei Terme werden oft verwechselt.'))
  return { rede: 'Einige Terme sehen verschieden aus und sind doch gleich viel wert.', bildText: 'Zwei Felder für die Karten', aufgaben, lob: 'Merke dir: Bist du nicht sicher, setzt du eine Zahl ein.' }
}

/* ═══════ Station 4: Triff die Zahl ═══════ */
/** Rechenschritte des Terms, zuerst der Zähler */
const schritte = (t: BruchTerm) => [...(t.a > 1 ? [`⋅ ${t.a}`] : []), ...(t.z ? [`+ ${t.z}`] : []), `: ${t.d}`]
export const schritteBild = (t: BruchTerm, n: number | null, ziel: number, alle = false): SchritteBild => {
  const werte = [n === null ? '?' : String(n)]
  if (t.a > 1) werte.push(alle && n !== null ? String(t.a * n) : '')
  if (t.z) werte.push(alle && n !== null ? String(t.a * n + t.z) : '')
  return { art: 'schritte', titel: `${bruchText(t)} = ${ziel}`, werte: [...werte, String(ziel)], rechnen: schritte(t) }
}
/** Rückwärts gerechnet, ohne Ergebnis */
const zurueck = (t: BruchTerm) => [`⋅ ${t.d}`, ...(t.z ? [`− ${t.z}`] : []), ...(t.a > 1 ? [`: ${t.a}`] : [])]
function triffDieZahl(r: Zufall, niveau: Niveau): BruchStation {
  const p = r.mischen(PAARE[niveau]), eins = r.wahl([2, 3, 4, 5]), T = ([a, d]: [number, number]): BruchTerm => ({ a, z: 0, d }), wahlN = (d: number) => r.wahl(laengen(d))
  const text = (t: BruchTerm, n: number) => `${rechenweg(t, n).join(', ')}. Für n = ${n} stimmt es.`
  const hin = (t: BruchTerm) => ['Probiere eine Zahl aus. Kommt zu viel oder zu wenig heraus?', `Du kannst auch rückwärts rechnen. Beginne beim Ergebnis und rechne zuerst ${zurueck(t)[0]}.`]
  const stellen = (t: BruchTerm, n: number, mehr: Mehr = {}): BruchAufgabe => { const ziel = bruchWert(t, n); return { art: 'stellen', t, ziel, n, start: start(n), bild: schritteBild(t, start(n), ziel), geloest: schritteBild(t, n, ziel, true), text: `Stelle n so ein, dass ${bruchText(t)} = ${ziel} stimmt.`, tipp: '', hinweise: hin(t), danach: text(t, n), ...mehr } }
  const tippen = (t: BruchTerm, n: number, mehr: Mehr = {}): BruchAufgabe => { const ziel = bruchWert(t, n); return { art: 'zahl', vor: 'n = ', nach: '', bild: schritteBild(t, null, ziel), geloest: schritteBild(t, n, ziel, true), text: `Für welche Zahl n ist ${bruchText(t)} = ${ziel}?`, richtig: n, fallen: fallen(n, [[ziel * t.d, t.z ? 'Das ist der ganze Zähler, noch nicht n.' : `Das ist ${an(t.a)}, noch nicht n.`], [ziel, 'Das ist das Ergebnis des Terms. Gesucht ist n.'], ...(t.z ? [[ziel * t.d + t.z, `Rückwärts musst du ${t.z} abziehen.`] as [number, string]] : [])]), tipp: 'Setze deine Zahl in den Term ein. Kommt das richtige Ergebnis heraus?', hinweise: hin(t), danach: text(t, n), ...mehr } }
  const s = summe(r, 1, [2, 3, 4], 20), s2 = summe(r, r.wahl([2, 3]), [2, 4, 5], 14), l = T(p[1]), ln = wahlN(l.d)
  const ohneRegler = 'Jetzt ohne Regler.'
  const aufgaben: BruchAufgabe[] = niveau === 'leicht' ? [stellen({ a: 1, z: 0, d: eins }, wahlN(eins)), stellen(T(p[0]), wahlN(p[0][1])), tippen(l, ln, { rede: ohneRegler })]
    : niveau === 'mittel' ? [stellen(T(p[0]), wahlN(p[0][1])), stellen(s.t, s.n, { rede: 'Jetzt steht im Zähler eine Summe.' }), tippen(l, ln, { rede: ohneRegler })]
      : [stellen(s.t, s.n), tippen(l, ln, { rede: ohneRegler }), tippen(s2.t, s2.n), satz(schritteBild(l, ln, bruchWert(l, ln), true), `Wie findest du n bei ${bruchText(l)} = ${bruchWert(l, ln)}, ohne zu probieren? Erkläre es in einem Satz.`, `Ich rechne rückwärts: zuerst ${bruchWert(l, ln)} ⋅ ${l.d} = ${l.a * ln}, dann ${l.a * ln} : ${l.a} = ${ln}.`)]
  return { rede: 'Hier kennst du das Ergebnis schon. Gesucht ist die Zahl für n.', bildText: 'Rechenschritte vom Buchstaben bis zum Ergebnis', aufgaben, lob: 'Merke dir: Wer rückwärts rechnet, beginnt beim Ergebnis.' }
}

/* ═══════ Schritte der Lektion ═══════ */
interface Plan { id: string; titel: string; bau: (r: Zufall, n: Niveau) => BruchStation }
const STATIONEN_1: Plan[] = [
  { id: 'br1', titel: 'Band schneiden', bau: bandSchneiden },
  { id: 'br2', titel: 'Zwei Wege', bau: zweiWege },
  { id: 'br3', titel: 'Gleich oder nicht?', bau: gleichOderNicht },
  { id: 'br4', titel: 'Triff die Zahl', bau: triffDieZahl },
]
export const ZIEL_EINSETZEN = 'tv-7-4-einsetzen'
export const MERKSATZ_EINSETZEN = 'Der Bruchstrich bedeutet geteilt. Rechne zuerst den ganzen Zähler aus, dann teile durch den Nenner.'
export function bruecheNiveau(niveau: Niveau, kind: string, seeds: Seeds = {}): Schritt[] {
  const stationen = (plan: Plan[], lernziel: string): Station[] => plan.map((s) => ({ id: s.id, titel: s.titel, lernziel, bruch: s.bau(zufall(hash(`${kind}|s3l2-${s.id}-${niveau}|${seeds[s.id] ?? 1}`)), niveau) }))
  return [
    { id: 'schritt-1', lernziel: ZIEL_EINSETZEN, titel: 'Zahlen einsetzen', stationen: stationen(STATIONEN_1, ZIEL_EINSETZEN), zusammenfassung: ['Der Bruchstrich bedeutet geteilt.', 'Zuerst rechnest du den ganzen Zähler aus, dann teilst du durch den Nenner.'] },
    { id: 'schritt-2', lernziel: ZIEL_KUERZEN, titel: 'Kürzen', stationen: stationen(STATIONEN_KUERZEN, ZIEL_KUERZEN), zusammenfassung: ['Beim Kürzen teilst du Zähler und Nenner durch dieselbe Zahl.', 'Steht im Zähler eine Summe, teilst du jeden Teil davon.'] },
    { id: 'schritt-3', lernziel: ZIEL_ZUSAMMEN, titel: 'Zusammenfassen', stationen: stationen(STATIONEN_ZUSAMMEN, ZIEL_ZUSAMMEN), zusammenfassung: ['Zuerst machst du die Nenner gleich.', 'Dann zählst du nur die Zähler zusammen. Der Nenner bleibt.'] },
    ...(niveau === 'leicht' ? [] : [{ id: 'schritt-4', lernziel: ZIEL_NENNER, titel: 'Buchstabe im Nenner', stationen: stationen(STATIONEN_NENNER, ZIEL_NENNER), zusammenfassung: ['Der Nenner darf nie 0 werden.', 'Beim Kürzen bleibt der Buchstabe im Nenner stehen, ausser er ist auch im Zähler ein Faktor.'] }]),
  ]
}

/* ═══════ Lernkontrolle: leicht eine Aufgabe pro Schritt, mittel und schwer zwei ═══════ */
export function kontrolleBrueche(niveau: Niveau, kind: string, samen = 1, platz?: number, klasse?: string): KontrollAufgabe[] {
  const wurzel = platz !== undefined && klasse ? `klasse-${klasse}` : kind
  return [...kontrolleEinsetzen(niveau, wurzel, samen, platz ?? 0), ...kontrolleKuerzen(niveau, wurzel, samen, platz ?? 0), ...kontrolleZusammen(niveau, wurzel, samen, platz ?? 0), ...(niveau === 'leicht' ? [] : kontrolleNenner(niveau, wurzel, samen, platz ?? 0))]
}
function kontrolleEinsetzen(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  const r = zufall(hash(`${wurzel}|mischenS3L2|${samen}`)), nr = hash(`${wurzel}#kontrolleS3L2#${samen}`) + platz, NAME = NAMEN[nr % NAMEN.length]
  const nimm = <T>(l: T[]) => { const m = r.mischen(l); return m[nr % m.length] }
  const alsFehler = (l: Record<number, string>) => Object.entries(l).map(([antwort, text]) => ({ antwort, text }))
  const wert = (t: BruchTerm, n: number): AufgabeTeil => { const w = bruchWert(t, n); return { frage: `Wie viel ist ${bruchText(t)} für n = ${n}?`, art: 'zahl', etikett: 'Ergebnis:', richtig: String(w), hinweise: ['Was bedeutet der Bruchstrich?', 'Rechne zuerst den ganzen Zähler aus. Teile dann durch den Nenner.', t.a > 1 ? `Beginne mit ${t.a} ⋅ ${n}.` : t.z ? `Beginne mit ${n} + ${t.z}.` : `Teile ${n} durch den Nenner.`], fehler: alsFehler(fallen(w, wertFallen(t, n).filter(([x]) => Number.isInteger(x)))) } }
  const [a, d] = nimm(PAARE[niveau]), n = nimm(laengen(d)), [a2, d2] = nimm(PAARE[niveau].filter(([, y]) => y !== d)), n2 = nimm(laengen(d2)), t2: BruchTerm = { a: a2, z: 0, d: d2 }
  const ein = n2 / d2
  const band: AufgabeTeil = { frage: `${NAME} schneidet ein Band in ${d2} gleich lange Stücke. Das Band ist n Zentimeter lang. ${a2} Stücke zusammen sind ${bruchText(t2)} Zentimeter lang. Wie viele Zentimeter sind das für n = ${n2}?`, art: 'zahl', etikett: 'Zentimeter:', richtig: String(bruchWert(t2, n2)), hinweise: ['Wie lang ist ein einziges Stück?', 'Teile die Länge durch die Anzahl Stücke. Rechne dann alle gesuchten Stücke zusammen.', `Beginne mit ${n2} : ${d2}.`], fehler: alsFehler(fallen(bruchWert(t2, n2), [[ein, `So lang ist nur ein Stück. Gesucht sind ${a2} Stücke.`], [a2 * n2, 'Das ist erst der Zähler. Teile noch durch den Nenner.'], [n2 - ein * a2, 'So lang sind die Stücke, die übrig bleiben.']])) }
  const erste: KontrollAufgabe = { id: 'k1', station: 'br1', lernziel: ZIEL_EINSETZEN, titel: 'Zahlen einsetzen', teile: [wert({ a, z: 0, d }, n), band] }
  if (niveau === 'leicht') return [erste]
  const s = summe(r, 1, [2, 3], 12 + (nr % 5)), s2 = summe(r, nimm([2, 3]), [2, 4, 5], 10 + (nr % 4))
  const [a3, d3] = nimm(PAARE[niveau]), n3 = nimm(laengen(d3)), ziel = (a3 * n3) / d3
  const suche: AufgabeTeil = { frage: `Für welche Zahl n ist ${bruchText({ a: a3, z: 0, d: d3 })} = ${ziel}?`, art: 'zahl', etikett: 'n:', richtig: String(n3), hinweise: ['Probiere eine Zahl aus. Kommt zu viel oder zu wenig heraus?', 'Du kannst auch rückwärts rechnen, mit dem letzten Schritt zuerst.', `Beginne mit ${ziel} ⋅ ${d3}.`], fehler: alsFehler(fallen(n3, [[ziel * d3, `Das ist ${an(a3)}, noch nicht n.`], [ziel, 'Das ist das Ergebnis des Terms. Gesucht ist n.']])) }
  return [erste, { id: 'k2', station: 'br3', lernziel: ZIEL_EINSETZEN, titel: 'Summe im Zähler', teile: [wert(s.t, s.n), ...(niveau === 'schwer' ? [wert(s2.t, s2.n), suche] : [])] }]
}

/* Jeder Platz in der Klasse bekommt pro Station eine eigene Aufgabe (wie in den anderen Lektionen) */
const CACHE = new Map<string, Record<string, number[]>>()
export function seedsFuerPlatzBrueche(niveau: Niveau, klasse: string, platz: number): Seeds {
  const ck = `${niveau}|${klasse}`
  let liste = CACHE.get(ck)
  if (!liste) {
    liste = {}
    const anfang = hash(`platzS3L2|${klasse}|${niveau}`) % 100000, kind = klassenKind(klasse)
    const gesehen: Record<string, Set<string>> = {}
    const ids = bruecheNiveau(niveau, kind).flatMap((s) => s.stationen.map((st) => st.id))
    for (let i = 0; i < 900 && ids.some((id) => (liste![id]?.length ?? 0) < PLATZ_MAX); i++) {
      const samen = anfang + i + 1
      for (const s of bruecheNiveau(niveau, kind, Object.fromEntries(ids.map((id) => [id, samen])))) for (const st of s.stationen) {
        const g = (gesehen[st.id] ??= new Set()), l = (liste[st.id] ??= []), schluessel = JSON.stringify(st)
        if (l.length >= PLATZ_MAX || g.has(schluessel)) continue
        g.add(schluessel); l.push(samen)
      }
    }
    CACHE.set(ck, liste)
  }
  return Object.fromEntries(Object.entries(liste).map(([id, l]) => [id, l[platz % l.length]]))
}
