/* Lektion 5, Schritt 4 «Stimmt das immer?» (nur mittel und schwer): Behauptungen testen, gerecht verteilen, gerade oder ungerade, der Beweis.
   Beutel = n Kugeln, einzelne Kugeln = bekannte Zahlen (wie in Schritt 3). */
import type { StandSchritt } from './lernenL1'
import { standTerm, type TrickStand } from './lernenL5'

interface Zufall { int: (a: number, b: number) => number; wahl: <T>(l: T[]) => T; mischen: <T>(l: T[]) => T[] }

/* ---------- Behauptungen, die man mit einer Zahl testen kann ---------- */
export type Behauptung =
  /** Summe von k Zahlen nacheinander ist durch k teilbar */
  | { art: 'summe'; k: number }
  /** a mal eine Zahl plus b ist durch t teilbar */
  | { art: 'vielfach'; a: number; b: number; t: number }
  /** Eine Zahl mal sich selbst ist grösser als die Zahl */
  | { art: 'quadrat' }
  /** Zwei Zahlen nacheinander malnehmen ergibt eine gerade Zahl */
  | { art: 'produkt' }
  /** n ⋅ n + n + p ist eine Primzahl */
  | { art: 'prim'; p: number }
const kleinsterTeiler = (x: number) => { for (let t = 2; t * t <= x; t++) if (x % t === 0) return t; return x }
export const TEST_MAX = 100
export function testen(b: Behauptung, n: number): { ok: boolean; text: string } {
  if (b.art === 'summe') { const l = Array.from({ length: b.k }, (_, i) => n + i), s = l.reduce((x, y) => x + y, 0); return { ok: s % b.k === 0, text: `${l.join(' + ')} = ${s}` } }
  if (b.art === 'vielfach') { const s = b.a * n + b.b; return { ok: s % b.t === 0, text: `${b.a} ⋅ ${n} + ${b.b} = ${s}` } }
  if (b.art === 'quadrat') return { ok: n * n > n, text: `${n} ⋅ ${n} = ${n * n}` }
  if (b.art === 'produkt') return { ok: (n * (n + 1)) % 2 === 0, text: `${n} ⋅ ${n + 1} = ${n * (n + 1)}` }
  const s = n * n + n + b.p, t = kleinsterTeiler(s)
  return { ok: t === s, text: `${n} ⋅ ${n} + ${n} + ${b.p} = ${s}${t === s ? '' : ` = ${t} ⋅ ${s / t}`}` }
}
export const stimmtImmer = (b: Behauptung) => Array.from({ length: TEST_MAX }, (_, i) => i + 1).every((n) => testen(b, n).ok)
const ZAHLWORT = ['', '', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben']
const behauptungText = (b: Behauptung) => (b.art === 'summe' ? `Die Summe von ${ZAHLWORT[b.k]} aufeinanderfolgenden Zahlen ist immer durch ${b.k} teilbar.`
  : b.art === 'vielfach' ? `Rechnest du eine Zahl mal ${b.a} und zählst ${b.b} dazu, ist das Ergebnis immer durch ${b.t} teilbar.`
    : b.art === 'quadrat' ? 'Rechnest du eine Zahl mal sich selbst, ist das Ergebnis immer grösser als die Zahl.'
      : b.art === 'produkt' ? 'Das Produkt von zwei aufeinanderfolgenden Zahlen ist immer gerade.' : `Rechnest du eine Zahl mal sich selbst, dann plus die Zahl, dann plus ${b.p}, gibt es immer eine Primzahl.`)

/* ---------- Bilder und Aufgaben ---------- */
export type BeweisBild =
  | { art: 'tests'; b: Behauptung; text: string }
  /** Eine Reihe pro Summand. Die einzelnen Kugeln lassen sich von Reihe zu Reihe schieben */
  | { art: 'reihen'; teile: TrickStand[] }
  /** Terme in drei Fächer: immer gerade, immer ungerade, mal so, mal so */
  | { art: 'faecher'; terme: TrickStand[] }
  /** Sätze eines Beweises in Reihenfolge bringen: karten liegen gemischt, loesung = richtige Folge der Nummern */
  | { art: 'karten'; text: string; karten: string[]; loesung: number[] }
  | { art: 'tafel'; text: string }
export interface BeweisAufgabe extends StandSchritt {
  /** testen/verteilen/sortieren/ordnen: im Bild lösen · eigen: selbst einen Term erfinden, der immer ungerade ist · klammer: gleicher Term mit Klammer */
  art: 'testen' | 'verteilen' | 'sortieren' | 'ordnen' | 'eigen' | 'term' | 'klammer' | 'zahl' | 'wahl' | 'satz'
  bild: BeweisBild
  vor?: string
  richtig?: string
  falsch?: [string, string][]
  antworten?: { text: string; richtig?: boolean; tipp: string }[]
}
export interface Beweis { rede: string; bildText: string; aufgaben: BeweisAufgabe[]; lob: string; /** Mit dieser Zahl beginnt das Beispiel in der Theorie */ start?: number }

export const summeVon = (teile: TrickStand[]): TrickStand => teile.reduce((s, x) => ({ a: s.a + x.a, b: s.b + x.b }), { a: 0, b: 0 })
/** 0 = immer gerade, 1 = immer ungerade, 2 = mal so, mal so */
export const fachVon = (x: TrickStand): number => (x.a % 2 ? 2 : x.b % 2)
export const FAECHER = ['immer gerade', 'immer ungerade', 'mal so, mal so']
const klammer = (k: number, innen: TrickStand) => `${k}(${standTerm(innen)})`

function behauptungenTesten(r: Zufall, schwer: boolean): Beweis {
  const t = r.int(3, 5), a = t + r.int(1, t - 1), b = t - (a % t)
  const falsch1: Behauptung = r.wahl([{ art: 'summe', k: 2 }, { art: 'summe', k: 4 }, { art: 'vielfach', a, b, t }])
  const wahr: Behauptung = r.wahl(schwer ? [{ art: 'produkt' }, { art: 'summe', k: 7 }] : [{ art: 'produkt' }, { art: 'summe', k: 5 }])
  const falsch2: Behauptung = { art: 'quadrat' }, prim: Behauptung = { art: 'prim', p: r.wahl([5, 11]) }
  const auf = (x: Behauptung): BeweisAufgabe => {
    const gegen = Array.from({ length: TEST_MAX }, (_, i) => i + 1).find((n) => !testen(x, n).ok)
    return { art: 'testen', bild: { art: 'tests', b: x, text: behauptungText(x) }, text: 'Stimmt die Behauptung immer? Teste sie mit eigenen Zahlen.', tipp: 'Es gibt ein Gegenbeispiel. Teste noch andere Zahlen, auch ganz kleine.',
      hinweise: ['Teste ganz verschiedene Zahlen: gerade, ungerade, kleine und grosse.', x.art === 'prim' ? 'Teste der Reihe nach, bei 1 beginnend.' : 'Teste auch besondere Zahlen, zum Beispiel die kleinste mögliche.'],
      danach: gegen === undefined ? 'Kein Gegenbeispiel gefunden. Bewiesen ist die Behauptung damit aber noch nicht.' : 'Ein einziges Gegenbeispiel genügt: Die Behauptung stimmt nicht immer.' }
  }
  const aufgaben: BeweisAufgabe[] = [auf(falsch1), auf(wahr), auf(schwer ? prim : falsch2),
    { art: 'wahl', bild: { art: 'tests', b: wahr, text: behauptungText(wahr) }, text: 'Du testest diese Behauptung mit zehn Zahlen. Sie stimmt jedes Mal. Was weisst du jetzt?', tipp: '', hinweise: ['Wie viele Zahlen hast du noch nicht getestet?', 'Denke an die anderen Behauptungen. Auch dort gab es Zahlen, bei denen es gestimmt hat.'], danach: 'Beispiele machen eine Behauptung glaubhaft. Beweisen kannst du sie erst mit einem Term.',
      antworten: r.mischen([{ text: 'Sie könnte immer stimmen. Sicher ist es noch nicht.', richtig: true, tipp: '' }, { text: 'Sie stimmt immer, zehn Beispiele reichen als Beweis.', tipp: 'Die elfte Zahl könnte ein Gegenbeispiel sein.' }, { text: 'Sie stimmt nur für diese zehn Zahlen.', tipp: 'Über die anderen Zahlen weisst du noch gar nichts.' }, { text: 'Sie stimmt nicht, weil ein Beweis fehlt.', tipp: 'Ein fehlender Beweis macht eine Behauptung nicht falsch.' }]) }]
  return { start: r.int(4, 9), aufgaben, bildText: 'Eine Behauptung und darunter die Zahlen, mit denen du sie getestet hast', rede: 'Hier stehen Behauptungen. Manche stimmen immer, manche nicht. Suche ein Gegenbeispiel.', lob: 'Merke dir: Ein Gegenbeispiel widerlegt eine Behauptung. Viele Beispiele beweisen sie noch nicht.' }
}

/** Zahlen, die bei n beginnen und jedes Mal um d grösser werden */
export const zahlenReihe = (k: number, d: number): TrickStand[] => Array.from({ length: k }, (_, i) => ({ a: 1, b: i * d }))
function gerechtVerteilen(r: Zufall, schwer: boolean): Beweis {
  const d = r.int(2, 3), drei = zahlenReihe(3, d), fuenf = zahlenReihe(5, 1), vier = zahlenReihe(4, 1), start = r.int(18, 78)
  const B3: BeweisBild = { art: 'reihen', teile: drei }, B5: BeweisBild = { art: 'reihen', teile: fuenf }, B4: BeweisBild = { art: 'reihen', teile: vier }
  const vh = ['In welcher Reihe liegen zu viele Kugeln? In welcher zu wenige?', 'Schiebe immer eine Kugel von der längsten in die kürzeste Reihe.'], vt = 'Noch sind nicht alle Reihen gleich. Vergleiche die oberste mit der untersten.'
  const aufgaben: BeweisAufgabe[] = [
    { art: 'verteilen', bild: B3, text: `Das sind drei Zahlen. Jede ist um ${d} grösser als die vorherige. Schiebe Kugeln, bis in allen Reihen gleich viel liegt.`, tipp: vt, hinweise: vh, danach: `Jetzt liegt in jeder Reihe dasselbe: ${standTerm({ a: 1, b: d })}.` },
    { art: 'term', bild: B3, vor: 'Summe:', richtig: standTerm(summeVon(drei)), text: 'Wie gross ist die Summe der drei Zahlen? Schreibe einen kurzen Term ohne Klammer.', tipp: 'Zähle alle Beutel und alle einzelnen Kugeln.', falsch: [[standTerm({ a: 1, b: d }), 'Das ist nur eine Reihe. Es sind drei.'], [standTerm({ a: 3, b: d }), 'Die Beutel stimmen. Zähle die Kugeln aller Reihen.'], [standTerm({ a: 1, b: 3 * d }), 'Die Kugeln stimmen. Zähle auch alle Beutel.']], hinweise: ['Wie viele Beutel siehst du? Wie viele einzelne Kugeln?', 'Zuerst die Beutel mit n, dann die Kugeln dazu.'], danach: `Die Summe ist ${standTerm(summeVon(drei))}.` },
    { art: 'klammer', bild: B3, vor: 'Mit Klammer:', richtig: klammer(3, { a: 1, b: d }), text: 'Es sind drei gleiche Reihen. Schreibe die Summe mit einer Klammer.', tipp: 'Vor der Klammer steht die Anzahl Reihen, in der Klammer eine Reihe.', hinweise: ['Was liegt in einer einzigen Reihe?', 'Schreibe: Anzahl Reihen, dann eine Reihe in Klammern.'], danach: `${standTerm(summeVon(drei))} = ${klammer(3, { a: 1, b: d })}. Das ist 3 mal eine ganze Zahl. Die Summe ist immer durch 3 teilbar.` },
    { art: 'verteilen', bild: B5, text: 'Jetzt sind es fünf aufeinanderfolgende Zahlen. Mache wieder alle Reihen gleich.', tipp: vt, hinweise: vh, danach: `In jeder Reihe liegt ${standTerm({ a: 1, b: 2 })}. Die Summe ist ${klammer(5, { a: 1, b: 2 })}, also immer durch 5 teilbar.` },
    { art: 'zahl', bild: B5, vor: 'Summe:', richtig: String(5 * (start + 2)), text: `Rechne im Kopf: Wie gross ist die Summe von fünf aufeinanderfolgenden Zahlen, wenn die erste ${start} ist?`, tipp: `Setze ${start} für n ein. Was liegt dann in jeder Reihe?`, hinweise: ['Du musst die fünf Zahlen nicht einzeln zusammenzählen.', 'Rechne zuerst eine Reihe aus, dann mal die Anzahl Reihen.'], danach: `5 ⋅ ${start + 2} = ${5 * (start + 2)}` },
    { art: 'zahl', bild: B4, vor: 'Übrig:', richtig: '2', text: 'Hier sind vier aufeinanderfolgende Zahlen. Verteile die einzelnen Kugeln gerecht. Wie viele bleiben übrig?', tipp: 'Es sind 6 einzelne Kugeln für 4 Reihen. Jede Reihe soll gleich viele bekommen.', hinweise: ['Schiebe die Kugeln, so gut es geht.', 'Wie viele Kugeln bekommt jede Reihe sicher?'], danach: 'Zwei Kugeln bleiben immer übrig, egal wie gross n ist. Die Summe ist nie durch 4 teilbar.' },
    ...(schwer ? [{ art: 'satz' as const, bild: { art: 'tafel' as const, text: '6n+15' }, text: 'Die Summe von sechs aufeinanderfolgenden Zahlen ist 6n+15. Ist sie durch 6 teilbar? Begründe.', tipp: '', hinweise: [], danach: 'Zum Vergleichen: Nein. 6n ist durch 6 teilbar, 15 aber nicht. Es bleiben immer 3 übrig.' }] : []),
  ]
  return { aufgaben, bildText: 'Reihen mit je einem Beutel und einzelnen Kugeln', rede: 'Jede Reihe ist eine Zahl. Im Beutel sind n Kugeln, dazu kommen einzelne Kugeln.', lob: 'Merke dir: Sind alle Reihen gleich, kannst du die Summe durch die Anzahl Reihen teilen.' }
}

function geradeUngerade(r: Zufall, schwer: boolean): Beweis {
  const g = () => 2 * r.int(1, 4), u = () => 2 * r.int(1, 4) + 1
  let terme: TrickStand[]
  do terme = [{ a: 2, b: 0 }, { a: g(), b: g() }, { a: 2, b: 1 }, { a: g(), b: u() }, { a: u(), b: g() }, { a: schwer ? u() : 1, b: u() }]; while (new Set(terme.map(standTerm)).size < 6)
  const k = r.int(2, 4), c = r.int(1, 6), T: TrickStand = { a: 2 * k, b: 2 * c }, innen: TrickStand = { a: k, b: c }
  const F: BeweisBild = { art: 'faecher', terme: r.mischen(terme) }, bt: BeweisBild = { art: 'tafel', text: standTerm(T) }, m: TrickStand = { a: 3, b: r.wahl([1, 5, 7]) }
  const aufgaben: BeweisAufgabe[] = [
    { art: 'sortieren', bild: F, text: 'Für n darfst du jede ganze Zahl einsetzen. Ziehe jeden Term in das passende Fach.', tipp: '', hinweise: ['Setze zuerst n = 1 ein, dann n = 2. Vergleiche die Ergebnisse.', 'Ist die Zahl vor dem n gerade, ist auch der Teil mit n immer gerade.'], danach: 'Ist die Zahl vor dem n gerade, entscheidet nur noch die Zahl am Schluss. Ist sie ungerade, wechselt es ab.' },
    { art: 'eigen', bild: F, vor: 'Mein Term:', text: 'Erfinde selbst einen Term mit n, der immer ungerade ist. Er darf noch nicht oben stehen.', tipp: 'Teste deinen Term mit n = 1 und n = 2.', hinweise: ['Wie sieht der Teil mit n aus, wenn er immer gerade sein soll?', 'Zähle zu einem geraden Teil etwas dazu, das ungerade macht.'], danach: 'Ein gerader Teil mit n plus eine ungerade Zahl ist immer ungerade.' },
    { art: 'klammer', bild: bt, vor: 'Mit Klammer:', richtig: klammer(2, innen), text: `Zeige, dass ${standTerm(T)} immer gerade ist. Schreibe den Term als 2 mal eine Klammer.`, tipp: 'Teile beide Teile durch 2. Das Ergebnis kommt in die Klammer.', hinweise: ['Gerade heisst: 2 mal eine ganze Zahl.', `Womit musst du 2 malnehmen, damit es ${T.a}n gibt?`], danach: `${standTerm(T)} = ${klammer(2, innen)}. Das ist 2 mal eine ganze Zahl, also immer gerade.` },
    { art: 'wahl', bild: { art: 'tafel', text: standTerm(m) }, text: `Mia sagt: «${standTerm(m)} ist immer gerade.» Was stimmt?`, tipp: '', hinweise: ['Setze eine ungerade Zahl für n ein, danach eine gerade.', 'Ein einziges Gegenbeispiel genügt.'], danach: `Mit n = 1 ist das Ergebnis ${m.a + m.b}, mit n = 2 ist es ${2 * m.a + m.b}. Es wechselt ab.`,
      antworten: r.mischen([{ text: 'Mia hat nicht recht, denn n = 2 ist ein Gegenbeispiel.', richtig: true, tipp: '' }, { text: 'Mia hat recht, denn mit n = 1 und n = 3 klappt es.', tipp: 'Das sind nur zwei Beispiele. Teste auch eine gerade Zahl.' }, { text: `Der Term ist immer ungerade, denn 3 und ${m.b} sind ungerade.`, tipp: 'Teste n = 1.' }, { text: 'Das kann man nicht wissen, weil n unbekannt ist.', tipp: 'Du kannst Zahlen für n einsetzen und schauen, was passiert.' }]) },
    ...(schwer ? [{ art: 'satz' as const, bild: { art: 'tafel' as const, text: '2n+1' }, text: 'Warum ist die Summe von zwei ungeraden Zahlen immer gerade? Erkläre es mit Beuteln, Kugeln oder einem Term.', tipp: '', hinweise: [], danach: 'Zum Vergleichen: Bei jeder ungeraden Zahl bleibt eine Kugel ohne Partner. Die zwei übrigen Kugeln bilden zusammen ein Paar.' }] : []),
  ]
  return { aufgaben, bildText: 'Sechs Terme und drei Fächer: immer gerade, immer ungerade, mal so, mal so', rede: 'Bei manchen Termen kommt immer eine gerade Zahl heraus, bei anderen nicht.', lob: 'Merke dir: 2n ist immer gerade, 2n+1 immer ungerade. Das gilt für jede ganze Zahl n.' }
}

const FACH = ['', '', 'Doppeltes', 'Dreifaches', 'Vierfaches', 'Fünffaches']
function derBeweis(r: Zufall, schwer: boolean): Beweis {
  const p = r.int(2, schwer ? 4 : 3), c = r.int(2, 6), t = p + 1
  const [q1, q2] = r.wahl(schwer ? [[5, 2], [4, 3], [5, 3]] : [[3, 2], [4, 2], [2, 2]]), t2 = q1 + q2, c2 = r.wahl([2, 3, 4, 5, 6].filter((x) => x % t2 !== 0))
  const text = `Zähle eine Zahl, ihr ${FACH[p]} und ${t * c} zusammen. Das Ergebnis ist immer durch ${t} teilbar.`
  const saetze = [`Die Zahl heisst n. Ihr ${FACH[p]} ist ${p}n.`, `Die Summe ist n+${p}n+${t * c}.`, `Kurz geschrieben: ${t}n+${t * c}.`, `Mit Klammer: ${klammer(t, { a: 1, b: c })}.`, `Das ist ${t} mal eine ganze Zahl, also durch ${t} teilbar.`]
  let mix: number[]
  do mix = r.mischen([0, 1, 2, 3, 4]); while (mix.filter((x, i) => x === i).length > 1)
  const K: BeweisBild = { art: 'karten', text, karten: mix.map((i) => saetze[i]), loesung: saetze.map((_, i) => mix.indexOf(i)) }
  const S: TrickStand = { a: t2, b: t2 * c2 }
  const aufgaben: BeweisAufgabe[] = [
    { art: 'ordnen', bild: K, text: 'Die Sätze in diesem Beweis sind vertauscht. Bringe sie in die richtige Reihenfolge.', tipp: '', hinweise: ['Was musst du zuerst festlegen, bevor du rechnen kannst?', 'Der letzte Satz sagt, warum die Behauptung stimmt.'], danach: 'So geht jeder Beweis: Zahl benennen, Term schreiben, vereinfachen, Klammer setzen, Schluss ziehen.' },
    { art: 'term', bild: K, vor: 'Kurz:', richtig: standTerm(S), text: `Jetzt du. Behauptung: Das ${FACH[q1].slice(0, -1)} einer Zahl plus ${q1 === q2 ? 'nochmals ' : ''}ihr ${FACH[q2]} plus ${t2 * c2} ist immer durch ${t2} teilbar. Schreibe den Term zuerst kurz.`, tipp: 'Zähle nur die Teile mit n zusammen. Die andere Zahl bleibt.', falsch: [[`${t2 + t2 * c2}n`, 'Die Zahl ohne n gehört nicht zu den Teilen mit n.']], hinweise: ['Welche Teile gehören zusammen?', 'Zähle die Teile mit n zusammen.'], danach: `${q1}n+${q2}n+${t2 * c2} = ${standTerm(S)}` },
    { art: 'klammer', bild: K, vor: 'Mit Klammer:', richtig: klammer(t2, { a: 1, b: c2 }), text: `Schreibe ${standTerm(S)} so, dass man «durch ${t2} teilbar» sofort sieht.`, tipp: `Vor der Klammer muss ${t2} stehen. Teile beide Teile durch ${t2}.`, hinweise: ['Welche Zahl muss vor der Klammer stehen?', 'Teile jeden Teil durch diese Zahl.'], danach: `${standTerm(S)} = ${klammer(t2, { a: 1, b: c2 })}` },
    { art: 'wahl', bild: K, text: `Dein Term heisst jetzt ${klammer(t2, { a: 1, b: c2 })}. Mit welchem Satz ist dein Beweis fertig?`, tipp: '', hinweise: ['Der Satz muss für jede Zahl n gelten.', `Was bedeutet «durch ${t2} teilbar»?`], danach: 'Dieser Satz gilt für jede ganze Zahl n. Damit ist die Behauptung bewiesen.',
      antworten: r.mischen([{ text: `In der Klammer steht eine ganze Zahl. Das Ergebnis ist ${t2} mal diese Zahl.`, richtig: true, tipp: '' }, { text: `Mit n = 1, n = 2 und n = 3 ist es durch ${t2} teilbar.`, tipp: 'Das sind nur Beispiele. Der Satz muss für jede Zahl gelten.' }, { text: `Das Ergebnis ist durch ${t2} teilbar, weil n durch ${t2} teilbar ist.`, tipp: `n kann jede ganze Zahl sein, auch eine, die nicht durch ${t2} teilbar ist.` }, { text: `Die ${t2 * c2} ist durch ${t2} teilbar, also auch das Ergebnis.`, tipp: 'Die Zahl stimmt, aber das reicht nicht. Auch der Teil mit n gehört dazu.' }]) },
    ...(schwer ? [{ art: 'satz' as const, bild: K, text: 'Schreibe selbst einen Beweis: Die Summe von drei aufeinanderfolgenden Zahlen ist immer durch 3 teilbar.', tipp: '', hinweise: [], danach: 'Zum Vergleichen: Die Zahlen heissen n, n+1 und n+2. Die Summe ist 3n+3 = 3(n+1). Das ist 3 mal eine ganze Zahl, also immer durch 3 teilbar.' }] : []),
  ]
  return { aufgaben, bildText: 'Karten mit den Sätzen eines Beweises', rede: 'Ein Beweis erklärt Schritt für Schritt, warum etwas immer stimmt.', lob: 'Merke dir: Mit einem Term beweist du eine Behauptung für alle Zahlen auf einmal.' }
}

export const STATIONEN_4 = [
  { id: 'b1', titel: 'Behauptungen testen', bau: (r: Zufall, n: string) => ({ beweis: behauptungenTesten(r, n === 'schwer') }) },
  { id: 'b2', titel: 'Gerecht verteilen', bau: (r: Zufall, n: string) => ({ beweis: gerechtVerteilen(r, n === 'schwer') }) },
  { id: 'b3', titel: 'Gerade oder ungerade?', bau: (r: Zufall, n: string) => ({ beweis: geradeUngerade(r, n === 'schwer') }) },
  { id: 'b4', titel: 'Der Beweis', bau: (r: Zufall, n: string) => ({ beweis: derBeweis(r, n === 'schwer') }) },
]
