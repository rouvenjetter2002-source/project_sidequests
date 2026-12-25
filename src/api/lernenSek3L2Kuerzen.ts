/* 3. Sek, Lektion 2 «Terme mit Brüchen», Schritt 2: Kürzen.
   Am Band klebt das Kind immer gleich viele Stücke zusammen: Aus 2n/6 wird n/3. Zähler und Nenner werden dabei durch dieselbe Zahl geteilt. Alle Zahlen hängen vom Kind ab. */
import { bruchTermStatus } from './bruchTerm'
import { formelWert } from './formelUmstellen'
import type { KontrollAufgabe } from './lernenL1'
import { fallen, NAMEN, type Niveau, type Zufall } from './lernenSek2Basis'
import { mische, satz, terme, type BandBild, type BandBilder, type BruchAufgabe, type BruchStation, type FeldKarte, type KuerzBild, type Mehr } from './lernenSek3L2'
import { hash, zufall } from './plaettchen'
import type { AufgabeTeil } from './types'

export const ZIEL_KUERZEN = 'tv-7-4-kuerzen'
export const MERKSATZ_KUERZEN = 'Beim Kürzen teilst du Zähler und Nenner durch dieselbe Zahl. Steht im Zähler eine Summe, teilst du jeden Teil davon.'

/* ---------- Terme: (a b + z) / d mit dem Buchstaben b ---------- */
export interface KTerm { a: number; z: number; d: number; b: string }
const ggt = (a: number, b: number): number => (b ? ggt(b, a % b) : a)
const mitZahl = (a: number, b: string) => (a === 1 ? b : `${a}${b}`)
const zaehlerK = (t: KTerm) => (t.z ? `${mitZahl(t.a, t.b)}+${t.z}` : mitZahl(t.a, t.b))
export const kText = (t: KTerm) => (t.z ? `(${zaehlerK(t)})/${t.d}` : `${zaehlerK(t)}/${t.d}`)
/** Die grösste Zahl, durch die Zähler und Nenner teilbar sind */
export const groesste = (t: KTerm) => ggt(ggt(t.a, t.z), t.d)
export const geteilt = (t: KTerm, k: number): KTerm => ({ ...t, a: t.a / k, z: t.z / k, d: t.d / k })
export const gekuerzt = (t: KTerm) => geteilt(t, groesste(t))
/** Jeder Teil einzeln geteilt, zum Beispiel «4n : 2 = 2n, 6 : 2 = 3 und 8 : 2 = 4» */
const teilRechnung = (t: KTerm, k = groesste(t)) => { const g = geteilt(t, k); return `${mitZahl(t.a, t.b)} : ${k} = ${mitZahl(g.a, t.b)}${t.z ? `, ${t.z} : ${k} = ${g.z}` : ''} und ${t.d} : ${k} = ${g.d}` }
const loesungsweg = (t: KTerm) => `${teilRechnung(t)}. Also ist ${kText(t)} = ${kText(gekuerzt(t))}.`

/* ---------- Bilder ---------- */
export const klebeBild = (t: KTerm, k: number, mehr: Partial<BandBild> = {}): BandBild => ({ art: 'band', d: t.d, farbig: Array.from({ length: t.a }, (_, i) => i), laenge: `${t.b} cm`, titel: kText(t), kleben: k, ...mehr })
const geklebt = (t: KTerm): BandBild => klebeBild(t, groesste(t), { stueck: `${t.b}/${gekuerzt(t).d}`, zusammen: kText(gekuerzt(t)) })
/** Beide Brüche nebeneinander. Was nicht aufgeht, bekommt ein Kreuz */
export function kuerzBild(t: KTerm, k: number): KuerzBild {
  const krumm = [t.a, t.z, t.d].filter((x) => x % k), a = t.a % k ? '✗' : mitZahl(t.a / k, t.b)
  return { art: 'kuerzen', von: kText(t), k, zaehler: t.z ? `${a} + ${t.z % k ? '✗' : t.z / k}` : a, nenner: t.d % k ? '✗' : String(t.d / k), ...(krumm.length ? { notiz: `${krumm[0]} : ${k} geht nicht auf.` } : {}) }
}

/* ---------- Rückmeldungen ---------- */
/** Vergleicht einen getippten Bruch mit dem gekürzten Term. null = richtig */
export function kuerzTipp(t: KTerm, eingabe: string): string | null {
  const status = bruchTermStatus(eingabe, kText(gekuerzt(t))), i = eingabe.lastIndexOf('/'), z = eingabe.slice(0, i), d = Number(eingabe.slice(i + 1))
  if (status === 'richtig') return null
  const w0 = formelWert(z, { [t.b]: 0 }), w1 = formelWert(z, { [t.b]: 1 }), a = w0 === null || w1 === null ? null : w1 - w0
  if (!z.includes(t.b)) return `Der Buchstabe ${t.b} gehört zum Zähler und bleibt stehen.`
  if (status === 'ungekuerzt') return a === t.a && d === t.d ? 'Das ist noch der Bruch aus der Aufgabe. Teile Zähler und Nenner durch dieselbe Zahl.' : 'Das stimmt schon, aber es geht noch weiter. Suche noch eine Zahl, durch die alles teilbar ist.'
  if (a === t.a && w0 === t.z) return 'Du hast nur den Nenner geteilt. Was passiert mit dem Zähler?'
  if (d === t.d) return 'Du hast nur den Zähler geteilt. Was passiert mit dem Nenner?'
  if (t.z && a === t.a) return `Du hast im Zähler nur die ${t.z} geteilt. ${mitZahl(t.a, t.b)} gehört auch zum Zähler.`
  if (t.z && w0 === t.z) return `Du hast im Zähler nur ${mitZahl(t.a, t.b)} geteilt. Die ${t.z} gehört auch zum Zähler.`
  if (t.z && w0 === 0) return 'Im Zähler steht eine Summe. Beide Teile bleiben stehen.'
  if (a !== null && t.a - a === t.d - d) return 'Beim Kürzen teilst du. Du ziehst nichts ab.'
  return t.z ? 'Teile jeden Teil im Zähler und den Nenner durch dieselbe Zahl.' : 'Teile Zähler und Nenner durch dieselbe Zahl.'
}
export function klebTipp(t: KTerm, k: number, eingabe: string): string | null {
  if (t.d % k) return 'Am Schluss bleiben Stücke übrig. Alle grossen Stücke müssen gleich lang sein.'
  if (t.a % k) return 'Ein grosses Stück ist nur zum Teil gefärbt. Klebe eine andere Anzahl zusammen.'
  if (k < groesste(t)) return k === 1 ? 'Klebe zuerst Stücke zusammen.' : 'Das passt, aber es geht noch weiter. Kannst du noch mehr Stücke zusammenkleben?'
  return kuerzTipp(t, eingabe) === null ? null : 'Zähle nur noch die grossen Stücke: Wie viele sind gefärbt, wie viele sind es im Ganzen?'
}
export function teilerTipp(t: KTerm, k: number): string | null {
  if (k === groesste(t)) return null
  if (k === 1) return 'Teilst du durch 1, ändert sich nichts. Suche eine grössere Zahl.'
  return kuerzBild(t, k).notiz ? 'Hier geht nicht alles auf. Zähler und Nenner müssen beide teilbar sein.' : 'Das geht, aber es gibt noch eine grössere Zahl.'
}

/* ---------- Zahlen ---------- */
type Paar = [number, number]
/** Einmal teilen genügt */
const EINMAL: Paar[] = [[2, 6], [2, 8], [4, 6], [3, 9], [6, 8], [4, 10], [6, 9], [2, 10], [3, 6]]
/** Zähler und Nenner haben mehrere gemeinsame Teiler */
const MEHRMALS: Paar[] = [[4, 8], [4, 12], [6, 12], [8, 12]]
const OHNE_BAND: Paar[] = [[9, 12], [6, 15], [10, 15], [9, 6], [10, 4], [8, 6], [14, 6], [6, 10], [10, 12], [15, 6], [15, 9], [12, 9]]
const GROSS: Paar[] = [[12, 18], [12, 16], [8, 20], [12, 20], [16, 24], [18, 24], [12, 30], [18, 12], [20, 8], [12, 8], [16, 12], [6, 18]]
const FERTIG: Paar[] = [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 8], [4, 9], [5, 8], [2, 9], [3, 10], [7, 8]]
/** Summen, die sich genau durch k kürzen lassen */
const summenDurch = (k: number, bis: number, klein: boolean): [number, number, number][] => {
  const l: [number, number, number][] = []
  for (let p = 1; p <= (klein ? 2 : 4); p++) for (let q = 1; q <= (klein ? 5 : 7); q++) for (let d = 2; d <= 5; d++) if (p !== q && k * d <= bis && k * q !== k * d && ggt(ggt(p, q), d) === 1) l.push([k * p, k * q, k * d])
  return l
}
const KLEINE_SUMMEN = [...summenDurch(2, 10, true), ...summenDurch(3, 12, true)]
const GROSSE_SUMMEN = [...summenDurch(4, 20, true), ...summenDurch(6, 18, true), ...summenDurch(3, 15, false)]
/** Sieht kürzbar aus, ist es aber nicht: Nur ein Teil des Zählers passt zum Nenner */
const FALLEN: [number, number, number][] = [[4, 3, 6], [2, 5, 6], [6, 5, 9], [3, 4, 9], [2, 3, 4], [6, 1, 8], [4, 5, 8], [3, 6, 4], [5, 4, 6], [3, 8, 4], [5, 6, 9], [1, 6, 8], [5, 2, 4], [1, 4, 6], [1, 9, 6]]
const T = ([a, d]: Paar, b = 'n'): KTerm => ({ a, z: 0, d, b })
const S = ([a, z, d]: [number, number, number], b = 'n'): KTerm => ({ a, z, d, b })
const buchstaben = (r: Zufall) => r.mischen(['n', 'x', 'a'])

/* ---------- Aufgaben ---------- */
const HILFE = ['Gibt es eine Zahl, durch die Zähler und Nenner beide teilbar sind?', 'Teile Zähler und Nenner durch dieselbe Zahl. Prüfe danach, ob es noch weitergeht.']
const HILFE_SUMME = ['Schau alle Zahlen an: beide Teile im Zähler und den Nenner. Gibt es eine Zahl, die alle teilt?', 'Teile jeden Teil im Zähler und den Nenner durch dieselbe Zahl.']
const bruch = (t: KTerm, mehr: Mehr = {}, bild: BandBilder = terme(kText(t))): BruchAufgabe => ({
  art: 'bruch', t, bild, geloest: bild.art === 'band' ? geklebt(t) : kuerzBild(t, groesste(t)), text: `Kürze ${kText(t)} so weit wie möglich.`, tipp: '', hinweise: t.z ? HILFE_SUMME : HILFE, danach: loesungsweg(t), ...mehr,
})
const kleben = (t: KTerm, mehr: Mehr = {}): BruchAufgabe => ({
  art: 'kleben', t, bild: klebeBild(t, 1), geloest: geklebt(t), text: 'Klebe immer gleich viele Stücke zusammen, bis es nicht mehr weitergeht. Schreibe dann den gekürzten Bruch.', tipp: '',
  hinweise: ['Jedes grosse Stück muss ganz gefärbt oder ganz leer sein.', 'Der Zähler zählt die gefärbten grossen Stücke, der Nenner alle grossen Stücke.'], danach: `Immer ${groesste(t)} Stücke sind zusammengeklebt. ${loesungsweg(t)}`, ...mehr,
})
const teiler = (t: KTerm, mehr: Mehr = {}): BruchAufgabe => ({
  art: 'teiler', t, bild: kuerzBild(t, 1), geloest: kuerzBild(t, groesste(t)), text: 'Durch welche Zahl kannst du alles teilen? Suche die grösste.', tipp: '',
  hinweise: ['Probiere eine Zahl nach der anderen. Bei einem Kreuz geht es nicht auf.', 'Hast du eine Zahl gefunden? Prüfe, ob auch eine grössere geht.'], danach: loesungsweg(t), ...mehr,
})

/* ═══════ Station 1: Stücke zusammenkleben (gleiches Band wie die Theorie) ═══════ */
function zusammenkleben(r: Zufall, niveau: Niveau): BruchStation {
  const p = r.mischen(EINMAL), m = r.mischen(MEHRMALS), [L] = r.mischen(['x', 'a']), k = r.wahl<Paar>(niveau === 'leicht' ? [[2, 6], [2, 8], [4, 6], [6, 8]] : [[2, 6], [2, 8], [4, 6], [6, 8], [3, 9], [6, 9], [4, 10]])
  const weiter = 'Bei diesem Band kannst du mehr als einmal kleben.', ohne = 'Jetzt ohne Kleben: Du rechnest nur mit dem Bruch.'
  const t = T(m[0]), aufgaben: BruchAufgabe[] = niveau === 'leicht' ? [kleben(T(p[0])), kleben(T(p[1])), kleben(t, { rede: weiter }), bruch(T(p[2]), { rede: 'Jetzt ohne Kleben: Das Band hilft dir beim Überlegen.' }, klebeBild(T(p[2]), 1))]
    : niveau === 'mittel' ? [kleben(T(p[0])), kleben(t, { rede: weiter }), kleben(T(m[1])), bruch(T(p[1], L), { rede: ohne })]
      : [kleben(T(p[0])), kleben(t, { rede: weiter }), bruch(T(m[1], L), { rede: ohne }), satz(geklebt(t), `Warum sind ${kText(t)} und ${kText(gekuerzt(t))} gleich lang? Erkläre es in einem Satz.`, `Es ist gleich viel vom Band gefärbt, nur sind immer ${groesste(t)} kleine Stücke zu einem grossen zusammengeklebt.`, 'Schau noch einmal das Band an.')]
  const q = r.wahl([1, 3, 5])
  return { kuerzen: { a: k[0], d: k[1], ...(niveau === 'leicht' ? {} : { summe: q }) }, rede: 'Hier klebst du selbst. Du bestimmst, wie viele Stücke zusammenkommen.', bildText: 'Ein Band, bei dem man Stücke zusammenkleben kann', aufgaben, lob: 'Merke dir: Es wird immer gleich viel zusammengeklebt, darum bleibt die Länge gleich.' }
}

/* ═══════ Station 2: Durch welche Zahl? ═══════ */
function welcheZahl(r: Zufall, niveau: Niveau): BruchStation {
  const [L, M, N] = buchstaben(r), e = r.mischen([...EINMAL, ...OHNE_BAND.filter(([a, d]) => a < d)]), g = r.mischen(niveau === 'leicht' ? [...MEHRMALS, [8, 20], [12, 16]] as Paar[] : GROSS), s = r.mischen(KLEINE_SUMMEN), gs = r.mischen(GROSSE_SUMMEN)
  const summe = 'Jetzt steht im Zähler eine Summe. Jeder Teil wird geteilt.', selbst = 'Jetzt kürzt du ohne Hilfe.'
  const aufgaben: BruchAufgabe[] = niveau === 'leicht' ? [teiler(T(e[0], L)), teiler(T(g[0], M)), bruch(T(e[1], N), { rede: selbst })]
    : niveau === 'mittel' ? [teiler(T(g[0], L)), teiler(S(s[0], M), { rede: summe }), bruch(T(g[1], N), { rede: selbst }), bruch(S(s[1], L))]
      : [teiler(T(g[0], L)), teiler(S(gs[0], M), { rede: summe }), bruch(S(gs[1], N), { rede: selbst }), satz(kuerzBild(S(gs[0], M), groesste(S(gs[0], M))), `Warum teilst du bei ${kText(S(gs[0], M))} beide Teile im Zähler? Erkläre es in einem Satz.`, 'Der Bruchstrich geht unter dem ganzen Zähler durch, darum muss jeder Teil der Summe geteilt werden.', 'Diese Aufgabe hast du vorhin gelöst.')]
  return { rede: 'Stelle ein, durch welche Zahl du teilst. Du siehst sofort, was aus dem Bruch wird.', bildText: 'Ein Bruch und daneben der geteilte Bruch', aufgaben, lob: 'Merke dir: Mit der grössten Zahl bist du in einem Schritt fertig.' }
}

/* ═══════ Station 3: Fertig gekürzt? ═══════ */
const FAECHER: [string, string] = ['fertig gekürzt', 'geht noch weiter']
function fertigGekuerzt(r: Zufall, niveau: Niveau): BruchStation {
  const f = r.mischen(FERTIG), e = r.mischen([...EINMAL, ...OHNE_BAND.filter(([a]) => a < 12)]), s = r.mischen(niveau === 'schwer' ? [...KLEINE_SUMMEN, ...GROSSE_SUMMEN] : KLEINE_SUMMEN), x = r.mischen(FALLEN)
  const fertig = niveau === 'leicht' ? [T(f[0]), T(f[1])] : niveau === 'mittel' ? [T(f[0]), T(f[1]), S(x[0])] : [T(f[0]), S(x[0]), S(x[1])]
  const weiter = niveau === 'leicht' ? [T(e[0]), T(e[1])] : niveau === 'mittel' ? [T(e[0]), T(e[1]), S(s[0])] : [T(e[0]), S(s[0]), S(s[1])]
  const karten: FeldKarte[] = [...fertig.map((t): FeldKarte => ({ text: kText(t), fach: 0, tipp: t.z ? 'Schau jeden Teil im Zähler an. Lässt sich wirklich alles durch dieselbe Zahl teilen?' : 'Findest du eine Zahl, die Zähler und Nenner teilt?' })), ...weiter.map((t): FeldKarte => ({ text: kText(t), fach: 1, tipp: t.z ? 'Alle drei Zahlen lassen sich noch durch dieselbe Zahl teilen.' : 'Zähler und Nenner lassen sich noch durch dieselbe Zahl teilen.' }))]
  const sortieren: BruchAufgabe = { art: 'felder', faecher: FAECHER, bild: terme(), karten: r.mischen(karten), text: 'Welche Brüche sind schon fertig gekürzt? Zieh jede Karte in ihr Feld oder tippe Karte und Feld an.', tipp: '', hinweise: ['Suche bei jedem Bruch eine Zahl, die Zähler und Nenner teilt.', niveau === 'leicht' ? 'Probiere bei jedem Bruch, ob du durch 2, 3 oder 5 teilen kannst.' : 'Bei einer Summe muss diese Zahl jeden Teil im Zähler teilen.'], danach: `Noch weiter geht es bei ${weiter.map(kText).join(', ').replace(/, ([^,]+)$/, ' und $1')}.` }
  const zu = niveau === 'leicht' ? weiter : weiter.slice(1), aufgaben: BruchAufgabe[] = [sortieren, ...zu.map((t, i) => bruch(t, i ? {} : { rede: 'Kürze jetzt zu Ende, was noch weitergeht.' }))]
  if (niveau === 'schwer') aufgaben.push(satz(terme(kText(fertig[1])), `Warum kann man ${kText(fertig[1])} nicht kürzen? Erkläre es in einem Satz.`, `Keine Zahl ausser 1 teilt alle drei Zahlen ${fertig[1].a}, ${fertig[1].z} und ${fertig[1].d}.`, 'Dieser Bruch ist schon fertig gekürzt.'))
  return { rede: 'Nicht jeder Bruch lässt sich kürzen. Schau genau hin.', bildText: 'Zwei Felder für die Karten', aufgaben, lob: 'Merke dir: Fertig bist du, wenn keine Zahl mehr alles teilt.' }
}

/* ═══════ Station 4: Wo steckt der Fehler? ═══════ */
interface Heft { name: string; t: KTerm; zeilen: string[]; falsch: number; warum: string; /** Fehler dieser Art lassen sich nicht verbessern, der Bruch ist schon fertig */ fertig?: boolean }
const zeilen = (k: number, zaehlerText: string, nennerText: string, ergebnis: string) => [`Ich teile durch ${k}.`, `Zähler: ${zaehlerText}`, `Nenner: ${nennerText}`, `Ergebnis: ${ergebnis}`]
const an = (t: KTerm) => mitZahl(t.a, t.b)
/** Der Nenner bleibt stehen */
function nurZaehler(name: string, t: KTerm): Heft { const k = groesste(t), g = gekuerzt(t); return { name, t, falsch: 2, warum: `Auch der Nenner wird durch ${k} geteilt`, zeilen: zeilen(k, `${an(t)} : ${k} = ${an(g)}`, `Die ${t.d} bleibt.`, `${an(g)}/${t.d}`) } }
/** Zähler und Nenner durch verschiedene Zahlen */
function verschieden(name: string, b: string, r: Zufall): Heft { const [a, d, k, m] = r.wahl([[4, 12, 2, 4], [6, 12, 3, 2], [6, 12, 2, 3], [8, 12, 4, 2], [8, 12, 2, 4], [4, 8, 4, 2], [12, 18, 6, 2], [12, 18, 2, 3], [12, 18, 3, 2]]), t = T([a, d], b); return { name, t, falsch: 2, warum: `Der Nenner muss auch durch ${k} geteilt werden, nicht durch ${m}`, zeilen: zeilen(k, `${an(t)} : ${k} = ${mitZahl(a / k, b)}`, `${d} : ${m} = ${d / m}`, `${mitZahl(a / k, b)}/${d / m}`) } }
/** Abgezogen statt geteilt */
function abgezogen(name: string, b: string, r: Zufall): Heft { const [a, d, k] = r.wahl([[6, 8, 2], [6, 9, 3], [6, 10, 2], [9, 12, 3], [8, 10, 2], [6, 15, 3], [10, 12, 2]]), t = T([a, d], b); return { name, t, falsch: 1, warum: `Beim Kürzen teilt man durch ${k}, man zieht nicht ${k} ab`, zeilen: zeilen(k, `${a} − ${k} = ${a - k}, also ${mitZahl(a - k, b)}`, `${d} − ${k} = ${d - k}`, `${mitZahl(a - k, b)}/${d - k}`) } }
/** Von der Summe wurde nur ein Teil geteilt */
function nurTeil(name: string, t: KTerm, welcher: boolean): Heft {
  const k = groesste(t), g = gekuerzt(t), falsch = welcher ? `${an(g)}+${t.z}` : `${an(t)}+${g.z}`
  return { name, t, falsch: 1, warum: welcher ? `Auch die ${t.z} im Zähler wird durch ${k} geteilt` : `Auch ${an(t)} im Zähler wird durch ${k} geteilt`, zeilen: zeilen(k, `${welcher ? `${an(t)} : ${k} = ${an(g)}` : `${t.z} : ${k} = ${g.z}`}, also ${falsch}`, `${t.d} : ${k} = ${g.d}`, `(${falsch})/${g.d}`) }
}
/** (n+4)/4 = n+1: Der Bruch ist schon fertig gekürzt */
function garNicht(name: string, b: string, r: Zufall): Heft { const [z, d] = r.wahl<Paar>([[2, 2], [3, 3], [4, 4], [5, 5], [6, 3], [6, 2], [8, 4], [9, 3], [4, 2], [10, 5]]), t = S([1, z, d], b); return { name, t, falsch: 1, fertig: true, warum: `Auch der Teil ${b} im Zähler müsste durch ${d} geteilt werden`, zeilen: zeilen(d, `${z} : ${d} = ${z / d}, also ${b}+${z / d}`, `${d} : ${d} = 1`, `${b}+${z / d}`) } }
function fehlerSuchen(r: Zufall, niveau: Niveau): BruchStation {
  const [n1, n2] = r.mischen(NAMEN), [L, M] = buchstaben(r), einfach = T(r.wahl([...EINMAL, ...OHNE_BAND.filter(([a, d]) => a < d)]), L), sum = S(r.wahl(niveau === 'schwer' ? [...KLEINE_SUMMEN, ...GROSSE_SUMMEN] : KLEINE_SUMMEN), niveau === 'schwer' ? L : M)
  const hefte = niveau === 'leicht' ? [nurZaehler(n1, einfach), r.wahl([verschieden, abgezogen])(n2, M, r)] : niveau === 'mittel' ? [r.wahl([verschieden, abgezogen])(n1, L, r), nurTeil(n2, sum, r.wahl([true, false]))] : [nurTeil(n1, sum, r.wahl([true, false])), garNicht(n2, M, r)]
  const seite = (h: Heft, i: number): BruchAufgabe[] => {
    const suchen: BruchAufgabe = { art: 'wahl', nummern: true, ...(i ? { rede: `Jetzt kommt die Rechnung von ${h.name}.` } : {}), bild: terme(kText(h.t)), text: `${h.name} kürzt ${kText(h.t)}. In welcher Zeile steckt der erste Fehler? Tippe sie an.`, tipp: '', richtig: h.falsch, antworten: h.zeilen.map((text, j) => ({ text, tipp: j === h.falsch ? '' : j > h.falsch ? 'Der erste Fehler kommt schon früher.' : 'Diese Zeile stimmt. Prüfe die anderen.' })), hinweise: ['Prüfe Zeile für Zeile und beginne mit der ersten.', 'Zähler und Nenner müssen beide durch dieselbe Zahl geteilt werden.'], danach: `Zeile ${h.falsch + 1} ist falsch. ${h.warum}.` }
    if (!h.fertig) return [suchen, bruch(h.t, { text: `Verbessere: Kürze ${kText(h.t)} richtig.` })]
    const { z, d, b } = h.t, n = d * r.wahl([2, 3].filter((x) => x * d !== z)), w = (n + z) / d
    const probe: BruchAufgabe = { art: 'zahl', vor: 'Ergebnis: ', nach: '', bild: terme(kText(h.t), `${b} = ${n}`), geloest: terme(`(${n} + ${z}) : ${d} = ${w}`, `${n} + ${z / d} = ${n + z / d}`), text: `Prüfe nach: Wie viel ist ${kText(h.t)} für ${b} = ${n}?`, richtig: w, fallen: fallen(w, [[n + z / d, `Das kommt bei ${h.name} heraus. Rechne zuerst den ganzen Zähler aus.`], [n + z, 'Das ist erst der Zähler. Teile noch durch den Nenner.'], [n / d + z, `Du hast nur ${b} geteilt. Rechne zuerst den ganzen Zähler aus.`]]), tipp: 'Rechne zuerst den ganzen Zähler aus. Teile dann durch den Nenner.', hinweise: ['Setze die Zahl in den Zähler ein.', 'Rechne zuerst den ganzen Zähler aus. Teile dann durch den Nenner.'], danach: `Es kommt ${w} heraus. Beim Ergebnis von ${h.name} wären es ${n} + ${z / d} = ${n + z / d}.` }
    const stimmt: BruchAufgabe = { art: 'wahl', bild: terme(kText(h.t)), text: `Was stimmt für ${kText(h.t)}?`, tipp: '', hinweise: [`Welche Zahlen teilen ${d}?`, `Vor dem ${b} steht unsichtbar eine 1. Welche Zahl teilt auch diese 1?`], danach: `Vor dem ${b} steht unsichtbar eine 1. Keine Zahl ausser 1 teilt alles.`, ...mische(r, [{ text: 'Der Bruch ist schon fertig gekürzt.', tipp: '' }, { text: `Man kann durch ${d} teilen.`, tipp: `Vor dem ${b} steht unsichtbar eine 1. Lässt sich auch die 1 durch ${d} teilen?` }, { text: `Man kann nur die ${z} teilen, ${b} bleibt.`, tipp: 'Der Bruchstrich geht unter dem ganzen Zähler durch.' }, { text: `Man kann die ${z} einfach weglassen.`, tipp: `Setze eine Zahl für ${b} ein und vergleiche.` }]) }
    return [suchen, probe, stimmt]
  }
  const aufgaben = hefte.flatMap(seite), h = hefte[0]
  if (niveau === 'schwer') aufgaben.push(satz(terme(kText(h.t), kText(gekuerzt(h.t))), `Welchen Tipp gibst du ${h.name}, damit der Fehler nicht mehr passiert? Schreibe einen Satz.`, 'Teile immer jeden Teil im Zähler und den Nenner durch dieselbe Zahl.', `Das ist die richtige Lösung zur Rechnung von ${h.name}.`))
  return { rede: `${n1} hat einen Bruch gekürzt und dabei einen Fehler gemacht. Findest du ihn?`, bildText: 'Ein Bruch, der falsch gekürzt wurde', aufgaben, lob: 'Merke dir: Setze zur Kontrolle eine Zahl in beide Brüche ein.' }
}

export const STATIONEN_KUERZEN = [
  { id: 'bk1', titel: 'Stücke zusammenkleben', bau: zusammenkleben },
  { id: 'bk2', titel: 'Durch welche Zahl?', bau: welcheZahl },
  { id: 'bk3', titel: 'Fertig gekürzt?', bau: fertigGekuerzt },
  { id: 'bk4', titel: 'Wo steckt der Fehler?', bau: fehlerSuchen },
]

/* ═══════ Lernkontrolle ═══════ */
/** Typische falsche Brüche mit dem Tipp aus den Stationen */
function falscheBrueche(t: KTerm): { antwort: string; text: string }[] {
  const g = gekuerzt(t), k = groesste(t), l = [{ ...g, d: t.d }, { ...t, d: g.d }, ...(t.z ? [{ ...g, a: t.a }, { ...g, z: t.z }, { ...g, z: 0 }] : [{ ...t, a: t.a - k, d: t.d - k }])]
  return [...l.filter((x) => x.a > 0 && x.d > 1).map(kText), t.z ? '' : `${g.a}/${g.d}`].filter((x, i, a) => x && a.indexOf(x) === i).flatMap((antwort) => { const text = kuerzTipp(t, antwort); return text ? [{ antwort, text }] : [] })
}
export function kontrolleKuerzen(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  const r = zufall(hash(`${wurzel}|mischenS3L2K|${samen}`)), nr = hash(`${wurzel}#kontrolleS3L2K#${samen}`) + platz, [L, M] = [['x', 'a'], ['a', 'n'], ['n', 'x']][nr % 3]
  const nimm = <X>(l: X[]) => { const m = r.mischen(l); return m[nr % m.length] }
  const teil = (t: KTerm): AufgabeTeil => ({ frage: `Kürze so weit wie möglich: ${kText(t)}`, art: 'term', bruch: true, etikett: 'Bruch:', richtig: kText(gekuerzt(t)), tipp: t.z ? 'Teile jeden Teil im Zähler und den Nenner durch dieselbe Zahl.' : 'Teile Zähler und Nenner durch dieselbe Zahl.', fehler: falscheBrueche(t),
    hinweise: [...(t.z ? HILFE_SUMME : HILFE), t.z ? `Teile zuerst ${an(t)} durch ${groesste(t)}.` : `Teile zuerst den Zähler durch ${groesste(t)}.`] })
  const [a, d] = nimm(niveau === 'leicht' ? EINMAL : niveau === 'mittel' ? [...EINMAL, ...OHNE_BAND] : GROSS), e = T([a, d], L)
  const [a2, d2] = nimm([...MEHRMALS, ...GROSS].filter(([x, y]) => x !== a && y !== d)), g2 = ggt(a2, d2)
  const zahl: AufgabeTeil = { frage: `Du kürzt ${kText(T([a2, d2], M))}. Welches ist die grösste Zahl, durch die du Zähler und Nenner teilen kannst?`, art: 'zahl', etikett: 'Zahl:', richtig: String(g2), hinweise: ['Welche Zahlen teilen den Zähler? Welche davon teilen auch den Nenner?', 'Hast du eine Zahl gefunden? Prüfe, ob auch eine grössere geht.', 'Beginne mit 2.'],
    fehler: Array.from({ length: Math.max(a2, d2) }, (_, i) => i + 1).filter((x) => x !== g2 && (a2 % x === 0 || d2 % x === 0)).map((x) => ({ antwort: String(x), text: x === 1 ? 'Durch 1 teilen ändert nichts. Suche eine grössere Zahl.' : a2 % x ? 'Diese Zahl teilt nur den Nenner, nicht den Zähler.' : d2 % x ? 'Diese Zahl teilt nur den Zähler, nicht den Nenner.' : 'Das geht, aber es gibt noch eine grössere Zahl.' })) }
  const erste: KontrollAufgabe = { id: 'k3', station: 'bk1', lernziel: ZIEL_KUERZEN, titel: 'Brüche kürzen', teile: [teil(e), zahl] }
  if (niveau === 'leicht') return [erste]
  const s = S(nimm(niveau === 'schwer' ? GROSSE_SUMMEN : KLEINE_SUMMEN), M), fertig = S(nimm(FALLEN), L), m = mische(r, [{ text: kText(fertig), tipp: '' }, ...[S(nimm(KLEINE_SUMMEN), L), T(nimm(OHNE_BAND), L), T(nimm(EINMAL), L)].map((t) => ({ text: kText(t), tipp: `Bei ${kText(t)} teilt eine Zahl noch alles.` }))])
  const welcher: AufgabeTeil = { frage: 'Welcher Bruch ist schon fertig gekürzt?', art: 'wahl', antworten: m.antworten.map((x) => x.text), richtig: String(m.richtig), hinweise: ['Suche bei jedem Bruch eine Zahl, die Zähler und Nenner teilt.', 'Bei einer Summe muss diese Zahl jeden Teil im Zähler teilen.', 'Beginne bei jedem Bruch mit der Zahl 2, dann mit 3.'], fehler: m.antworten.flatMap((x, i) => (x.tipp ? [{ antwort: String(i), text: x.tipp }] : [])) }
  return [erste, { id: 'k4', station: 'bk3', lernziel: ZIEL_KUERZEN, titel: 'Summe im Zähler', teile: [teil(s), ...(niveau === 'schwer' ? [welcher] : [])] }]
}
