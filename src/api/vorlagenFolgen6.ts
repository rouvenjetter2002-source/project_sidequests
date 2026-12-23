/* Level 6: Lernziel 6.5 «Besondere Folgen untersuchen».
   Vier Vorlagen, jede mit leicht, mittel und schwer. Bilder: nur leicht. Nur Zahlen als Eingabe. */
import { beiDiesemFehler } from './rueckTerm'
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import { schwerZahl, textErklaerung } from './vorlagen'
import { fib, folgeText, karten, kaestchen, tri, waehle5, type Bild } from './folgen'

const rot = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
const NAMEN = ['Mia', 'Ben', 'Lena', 'Noah']
type S = 1 | 2 | 3
const SCHW: Record<S, Schwierigkeit> = { 1: 1, 2: 2, 3: 3 }
const erkl = (v: number): Aufgabe['erklaerung'] => ({
  ...textErklaerung('Besondere Folgen', [{ titel: 'Fibonacci und Treppen', text: 'Bei der Fibonacci-Folge ist jede Zahl die Summe der zwei Zahlen davor. Bei Treppen kommt in jeder Reihe ein Kästchen mehr dazu.' }], 'Fibonacci: Summe der letzten zwei. Treppe: Zuwachs wächst um 1.'),
  besondereFolgenMitmach: { v },
})
const H_FIB = ['Schau dir drei Zahlen hintereinander an. Wie hängen sie zusammen?', 'Jede Zahl ist die Summe der zwei Zahlen davor.', 'Addiere zuerst die letzten beiden Zahlen der Folge.']
const H_TREPPE = ['Wie viele Kästchen hat eine Reihe, wie viele die nächste?', 'In jeder neuen Reihe liegt ein Kästchen mehr als in der Reihe davor. Zwei gleiche Treppen ergeben ein Rechteck.', 'Rechne zuerst die Zahl der Reihen mal die Zahl der Reihen plus 1.']
const H_UNT = ['Wie gross ist der Abstand zwischen den Zahlen? Bleibt er gleich?', 'Prüfe: Wächst der Abstand, bleibt er gleich oder ist jede Zahl eine Summe?', 'Rechne zuerst die Abstände zwischen den ersten Zahlen.']
const H_PRUEF = ['Prüfe die Regel mit den letzten Zahlen der Folge.', 'Rechne die Regel selbst nach und vergleiche mit der Behauptung.', 'Rechne zuerst die nächste Zahl selbst aus.']

interface Wahl { text: string; feedback: string }
function auswahl(p: { id: string; vorlage: string; s: S; themaId: string; stufe: Stufe; frage: string; bild?: Bild; antworten: Wahl[]; richtig: string; dreh: number; hinweise: string[]; v: number }): Aufgabe | null {
  const einmalig = p.antworten.filter((x, i) => p.antworten.findIndex((y) => y.text === x.text) === i)
  if (einmalig.length < 4) return null
  const g = rot(einmalig.slice(0, 4), p.dreh % 4)
  return { id: p.id, vorlage: p.vorlage, schwierigkeit: SCHW[p.s], themaId: p.themaId, stufe: p.stufe, frage: p.frage, bild: p.bild ?? null, antworten: g, richtig: g.findIndex((x) => x.text === p.richtig), mischen: false, hinweise: p.hinweise, erklaerung: erkl(p.v) }
}
function zahl(p: Parameters<typeof schwerZahl>[0], bild?: Bild): Aufgabe {
  const z = schwerZahl(p)
  return { ...z, bild: bild ?? null, zahl: { ...z.zahl!, stellen: 3 } }
}
const wahl = (z: [string, string][]): Wahl[] => z.map(([text, feedback]) => ({ text, feedback }))
const nichtNull = (l: (Aufgabe | null)[]): Aufgabe[] => l.filter((x): x is Aufgabe => x !== null)
const REGEL = 'Jede Zahl ist die Summe der zwei Zahlen davor.'
const PAARE: [number, number][] = [[1, 1], [1, 2], [2, 1], [2, 3], [1, 3], [3, 2], [2, 2], [1, 4], [3, 1], [2, 4], [3, 4], [4, 1], [1, 5], [2, 5]]
const FIBSTART = (n: number) => waehle5(PAARE, n)

/* ═══════ Vorlage 1: «Fibonacci-Folge» ═══════ */
export function folgenFibonacciAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 0
  FIBSTART(12).forEach(([a, b], i) => {
    const w = fib(a, b, 5)
    const n = fib(a, b, 6)[5]
    e.push(zahl({
      id: `folgen-fibonacci-1-${i}-${a}-${b}-zahl`, vorlage: 'folgen-fibonacci', schw: 1, themaId, stufe, frage: `Die Folge beginnt mit ${folgeText(w)}. ${REGEL} Wie heisst die nächste Zahl?`, etikett: 'Zahl:', wert: n,
      fehler: [{ wert: w[4] + (w[4] - w[3]), text: 'Es wird nicht immer gleich viel dazugezählt.' }, { wert: 2 * w[4], text: 'Es werden die letzten zwei Zahlen addiert, nicht die letzte verdoppelt.' }, { wert: w[4] + w[2], text: 'Addiere die zwei letzten Zahlen der Folge.' }],
      weg: `${w[3]} + ${w[4]} = ${n}.`, hinweise: H_FIB, erklaerung: erkl(v++),
    }, karten(w)))
    const x = auswahl({
      id: `folgen-fibonacci-1-${i}-${a}-${b}-regel`, vorlage: 'folgen-fibonacci', s: 1, themaId, stufe, frage: `Die Folge beginnt mit ${folgeText(w)}. Welche Regel gilt?`, bild: karten(w), richtig: REGEL, dreh: i, hinweise: H_FIB, v: v++,
      antworten: wahl([[REGEL, 'Prüfe es: Die dritte Zahl ist die Summe der ersten beiden.'], [`Es kommt jedes Mal ${w[4] - w[3]} dazu.`, 'Der Abstand zwischen den Zahlen bleibt nicht gleich.'], ['Jede Zahl ist doppelt so gross wie die davor.', 'Rechne nach: Das gilt nicht für die ersten Zahlen.'], ['Jede Zahl ist die Summe der drei Zahlen davor.', 'Schon die dritte Zahl ist die Summe von nur zwei Zahlen.']]),
    })
    if (x) e.push(x)
  })
  FIBSTART(14).forEach(([a, b], i) => {
    const w = fib(a, b, 8)
    if (i % 2 === 0) {
      e.push(zahl({
        id: `folgen-fibonacci-2-${i}-${a}-${b}-uebernaechste`, vorlage: 'folgen-fibonacci', schw: 2, themaId, stufe, frage: `Die Folge beginnt mit ${folgeText(w.slice(0, 4))}. ${REGEL} Wie heisst die übernächste Zahl?`, etikett: 'Zahl:', wert: w[5],
        fehler: [{ wert: w[4], text: 'Das ist die nächste Zahl. Gesucht ist die übernächste.' }, { wert: w[3] + w[4] + w[4], text: 'Addiere die letzten zwei Zahlen, nicht die letzten drei.' }, { wert: w[4] + (w[4] - w[3]), text: 'Es wird nicht immer gleich viel dazugezählt.' }],
        weg: `${w[2]} + ${w[3]} = ${w[4]}. ${w[3]} + ${w[4]} = ${w[5]}.`, hinweise: H_FIB, erklaerung: erkl(v++),
      }))
    } else {
      e.push(zahl({
        id: `folgen-fibonacci-2-${i}-${a}-${b}-luecke`, vorlage: 'folgen-fibonacci', schw: 2, themaId, stufe, frage: `${REGEL} Welche Zahl fehlt? ${w[0]}, ${w[1]}, ${w[2]}, __, ${w[4]}`, etikett: 'Zahl:', wert: w[3],
        fehler: [{ wert: w[2] + (w[2] - w[1]), text: 'Es wird nicht immer gleich viel dazugezählt.' }, { wert: w[4] - w[2] + w[2] + 1, text: 'Prüfe: Die letzte Zahl ist die Summe der zwei Zahlen davor.' }, { wert: w[4], text: 'Das ist die Zahl rechts von der Lücke.' }],
        weg: `${w[1]} + ${w[2]} = ${w[3]}. Probe: ${w[2]} + ${w[3]} = ${w[4]}.`, hinweise: H_FIB, erklaerung: erkl(v++),
      }))
    }
  })
  const rueck = waehle5([[8, 13], [5, 8], [13, 21], [3, 5], [21, 34], [2, 3], [34, 55], [1, 2], [5, 8], [3, 5], [8, 13], [13, 21], [2, 3], [1, 2]], 14)
  FIBSTART(14).forEach(([a, b], i) => {
    const k = i % 2 === 0
    if (k) {
      const w = fib(a, b, 7)
      e.push(zahl({
        id: `folgen-fibonacci-3-${i}-${a}-${b}-siebte`, vorlage: 'folgen-fibonacci', schw: 3, themaId, stufe, frage: `Die ersten beiden Zahlen einer Folge sind ${a} und ${b}. ${REGEL} Wie heisst die 7. Zahl?`, etikett: 'Zahl:', wert: w[6],
        fehler: [{ wert: w[5], text: 'Das ist die 6. Zahl. Zähle noch einmal.' }, { wert: w[6] + w[5], text: 'Das ist die 8. Zahl. Zähle noch einmal.' }, { wert: w[4] + w[5] + w[3], text: 'Addiere nur die letzten zwei Zahlen.' }],
        weg: `${w.join(', ')}. Die 7. Zahl ist ${w[6]}.`, hinweise: H_FIB, erklaerung: erkl(v++),
      }))
    } else {
      const [p, q] = rueck[i]
      e.push(zahl({
        id: `folgen-fibonacci-3-${i}-${p}-${q}-rueckwaerts`, vorlage: 'folgen-fibonacci', schw: 3, themaId, stufe, frage: `${REGEL} Die Folge endet mit …, ${p}, ${q}. Welche Zahl steht vor ${p}?`, etikett: 'Zahl:', wert: q - p,
        fehler: [{ wert: p + q, text: 'Das wäre die nächste Zahl nach ' + q + ', nicht die vorherige.' }, { wert: q - p - 1, text: 'Die Summe der gesuchten Zahl und ' + p + ' ist ' + q + '.' }, { wert: p - 1, text: 'Die Zahl vor ' + p + ' plus ' + p + ' ergibt ' + q + '.' }],
        weg: `Die Zahl vor ${p} plus ${p} ist ${q}. Also ${q} − ${p} = ${q - p}.`, hinweise: H_FIB, erklaerung: erkl(v++),
      }))
    }
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 2: «Quadrate und Treppen aus Kästchen» ═══════ */
export function folgenTreppeAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 100
  for (let s = 1; s <= 6; s++) for (const art of ['quadrat', 'treppe'] as const) {
    const m = s + 3
    const wert = art === 'quadrat' ? m * m : tri(m)
    e.push(zahl({
      id: `folgen-treppe-1-${art}-${s}`, vorlage: 'folgen-treppe', schw: 1, themaId, stufe, frage: 'Wie viele Kästchen hat die nächste Figur?', etikett: 'Kästchen:', wert,
      fehler: art === 'quadrat'
        ? [{ wert: m * m - 2, text: 'Der Zuwachs wird bei jeder Figur grösser.' }, { wert: 2 * m, text: 'Das Quadrat hat so viele Reihen wie Kästchen pro Reihe.' }, { wert: m * m - 1, text: 'Zähle die neue Figur noch einmal genau.' }]
        : [{ wert: tri(m - 1) + (m - 1), text: 'Die neue Reihe hat ein Kästchen mehr als die Reihe davor.' }, { wert: m * m, text: 'Eine Treppe ist kein Quadrat. Jede Reihe ist kürzer.' }, { wert: tri(m) + 1, text: 'Zähle die neue Figur noch einmal genau.' }],
      weg: art === 'quadrat' ? `Die nächste Figur hat ${m} Kästchen pro Seite: ${m} ⋅ ${m} = ${m * m}.` : `Die nächste Treppe hat ${m} Reihen: ${Array.from({ length: m }, (_, k) => k + 1).join(' + ')} = ${tri(m)}.`, hinweise: H_TREPPE, erklaerung: erkl(v++),
    }, kaestchen(art, s)))
  }
  const l2: { art: 'quadrat' | 'treppe'; n: number }[] = []
  /* Das Bild zeigt Figur 1 bis 3, gefragt ist immer eine spätere */
  for (let n = 4; n <= 15; n++) l2.push({ art: 'quadrat', n })
  for (let n = 4; n <= 11; n++) l2.push({ art: 'treppe', n })
  waehle5(l2, 16).forEach(({ art, n }, i) => {
    if (art === 'quadrat') {
      e.push(zahl({
        id: `folgen-treppe-2-${i}-quadrat-${n}`, vorlage: 'folgen-treppe', schw: 2, themaId, stufe, frage: `Figur ${n} ist ein Quadrat aus ${n} mal ${n} Kästchen. Wie viele Kästchen hat es?`, etikett: 'Kästchen:', wert: n * n,
        fehler: [{ wert: 2 * n, text: `Das ist ${n} plus ${n}. Gesucht ist ${n} mal ${n}.` }, { wert: 4 * n - 4, text: 'Das sind nur die Kästchen am Rand.' }, { wert: n * n + n, text: 'Es sind genauso viele Reihen wie Kästchen pro Reihe.' }],
        weg: `${n} ⋅ ${n} = ${n * n}.`, hinweise: H_TREPPE, erklaerung: erkl(v++),
      }, kaestchen('quadrat', 1)))
    } else {
      e.push(zahl({
        id: `folgen-treppe-2-${i}-treppe-${n}`, vorlage: 'folgen-treppe', schw: 2, themaId, stufe, frage: `Eine Treppe hat in den Reihen 1, 2, 3 … Kästchen. Wie viele Kästchen hat eine Treppe mit ${n} Reihen?`, etikett: 'Kästchen:', wert: tri(n),
        fehler: [{ wert: n * n, text: 'Eine Treppe ist kein Quadrat. Jede Reihe ist kürzer.' }, { wert: tri(n - 1), text: 'Die letzte Reihe fehlt noch.' }, { wert: tri(n) + n, text: 'Es wurde eine Reihe zu viel gezählt.' }],
        weg: `${Array.from({ length: n }, (_, k) => k + 1).join(' + ')} = ${tri(n)}.`, hinweise: H_TREPPE, erklaerung: erkl(v++),
      }, kaestchen('treppe', 1)))
    }
  })
  for (let n = 6; n <= 17; n++) {
    e.push(zahl({
      id: `folgen-treppe-3-${n}-zahl`, vorlage: 'folgen-treppe', schw: 3, themaId, stufe, frage: `Zwei gleiche Treppen mit ${n} Reihen ergeben zusammen ein Rechteck mit ${n} mal ${n + 1} Kästchen. Wie viele Kästchen hat eine Treppe?`, etikett: 'Kästchen:', wert: tri(n),
      fehler: [{ wert: n * (n + 1), text: 'Das sind beide Treppen zusammen.' }, { wert: n * n, text: 'Die Treppe ist nicht ein Quadrat.' }, { wert: tri(n) + n, text: 'Rechne das Rechteck geteilt durch 2.' }],
      weg: `${n} ⋅ ${n + 1} = ${n * (n + 1)}. Eine Treppe ist die Hälfte: ${tri(n)}.`, hinweise: H_TREPPE, erklaerung: erkl(v++),
    }))
    const r = `${n} und ${n + 1}`
    const x = auswahl({
      id: `folgen-treppe-3-${n}-seiten`, vorlage: 'folgen-treppe', s: 3, themaId, stufe, frage: `Zwei gleiche Treppen mit ${n} Reihen werden zu einem Rechteck zusammengelegt. Welche Seitenlängen hat das Rechteck?`, richtig: r, dreh: n, hinweise: H_TREPPE, v: v++,
      antworten: wahl([[r, 'Die eine Seite hat so viele Kästchen wie die Treppe Reihen, die andere ein Kästchen mehr.'], [`${n} und ${n}`, 'Dann wäre es ein Quadrat. Die zweite Treppe ergänzt eine Spalte.'], [`${n} und ${2 * n}`, 'Die zweite Treppe ergänzt nur eine Spalte.'], [`${2 * n} und ${n + 1}`, 'Die Treppe hat n Reihen, nicht 2n.']]),
    })
    if (x) e.push(x)
  }
  return nichtNull(e)
}

/* ═══════ Vorlage 3: «Welche Folge ist das?» ═══════ */
type Typ = 'gleich' | 'treppe' | 'fib' | 'doppelt'
const folgeVon = (typ: Typ, p: number, q: number, len = 5): number[] => {
  if (typ === 'gleich') return Array.from({ length: len }, (_, i) => p + q * i)
  if (typ === 'treppe') return Array.from({ length: len }, (_, i) => tri(p + i))
  if (typ === 'fib') return fib(p, q, len)
  return Array.from({ length: len }, (_, i) => p * 2 ** i)
}
const REGELN: Record<Typ, string> = {
  gleich: 'Es kommt immer gleich viel dazu.',
  treppe: 'Der Zuwachs wird jedes Mal um 1 grösser.',
  fib: 'Jede Zahl ist die Summe der zwei Zahlen davor.',
  doppelt: 'Jede Zahl ist doppelt so gross wie die davor.',
}
/** Die erste Stelle, an der die Regel nicht zur Folge passt */
function warumNicht(regel: Typ, w: number[]): string {
  const plus = w.slice(1).map((x, i) => `+${x - w[i]}`).join(', ')
  if (regel === 'gleich') return `Die Abstände sind ${plus}. Sie sind nicht alle gleich.`
  if (regel === 'treppe') return `Die Abstände sind ${plus}. Sie werden nicht jedes Mal um 1 grösser.`
  if (regel === 'doppelt') { const i = w.findIndex((x, k) => k > 0 && x !== 2 * w[k - 1]); return `Das Doppelte von ${w[i - 1]} ist ${2 * w[i - 1]}. In der Folge steht aber ${w[i]}.` }
  const i = w.findIndex((x, k) => k > 1 && x !== w[k - 1] + w[k - 2])
  return `${w[i - 2]} + ${w[i - 1]} = ${w[i - 2] + w[i - 1]}. In der Folge steht aber ${w[i]}.`
}
export function folgenUnterscheidenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 200
  FIBSTART(14).forEach(([a, b], i) => {
    const r = folgeText(fib(a, b, 5))
    const d = (i % 3) + 2
    const st = (i % 4) + 1
    const x = auswahl({
      id: `folgen-unterscheiden-1-${i}-${a}-${b}`, vorlage: 'folgen-unterscheiden', s: 1, themaId, stufe, frage: 'Bei welcher Folge ist jede Zahl die Summe der zwei Zahlen davor?', richtig: r, dreh: i, hinweise: H_UNT, v: v++,
      antworten: wahl([[r, 'Prüfe es: Zwei Zahlen zusammen ergeben die nächste.'], [folgeText(folgeVon('gleich', st + 1, d)), 'Hier kommt immer gleich viel dazu.'], [folgeText(folgeVon('doppelt', st + 1, 0)), 'Hier wird jede Zahl verdoppelt.'], [folgeText(folgeVon('treppe', st + 1, 0)), 'Hier wird der Zuwachs jedes Mal grösser.']]),
    })
    if (x) e.push(x)
  })
  const typen: Typ[] = ['gleich', 'treppe', 'fib', 'doppelt']
  const l2: { typ: Typ; p: number; q: number }[] = []
  for (const p of [1, 2, 3, 4]) for (const typ of typen) l2.push({ typ, p, q: typ === 'gleich' ? p + 1 : typ === 'fib' ? p + 1 : 0 })
  waehle5(l2, 16).forEach(({ typ, p, q }, i) => {
    const w = folgeVon(typ, typ === 'gleich' ? p + 1 : p, q)
    const x = auswahl({
      id: `folgen-unterscheiden-2-${i}-${typ}-${p}-${q}`, vorlage: 'folgen-unterscheiden', s: 2, themaId, stufe, frage: `Die Folge beginnt mit ${folgeText(w)}. Welche Regel passt?`, richtig: REGELN[typ], dreh: i, hinweise: H_UNT, v: v++,
      antworten: typen.map((t) => ({ text: REGELN[t], feedback: t === typ ? 'So ist es.' : warumNicht(t, w) })),
    })
    if (x) e.push(x)
  })
  for (const s of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const w = folgeVon('treppe', s, 0)
    const sieben = tri(s + 6)
    e.push(zahl({
      id: `folgen-unterscheiden-3-treppe-${s}`, vorlage: 'folgen-unterscheiden', schw: 3, themaId, stufe, frage: `Die Folge beginnt mit ${folgeText(w)}. Der Zuwachs wird jedes Mal um 1 grösser. Wie heisst die 7. Zahl?`, etikett: 'Zahl:', wert: sieben,
      fehler: [{ wert: tri(s + 5), text: 'Das ist die 6. Zahl. Zähle noch einmal.' }, { wert: tri(s + 7), text: 'Das ist die 8. Zahl. Zähle noch einmal.' }, { wert: w[4] + 2 * (w[4] - w[3]), text: 'Der Zuwachs bleibt nicht gleich. Er wird jedes Mal um 1 grösser.' }],
      weg: `Die Zuwächse sind ${w[1] - w[0]}, ${w[2] - w[1]}, ${w[3] - w[2]}, ${w[4] - w[3]}, ${w[4] - w[3] + 1}, ${w[4] - w[3] + 2}. Die 7. Zahl ist ${sieben}.`, hinweise: H_UNT, erklaerung: erkl(v++),
    }))
  }
  FIBSTART(8).forEach(([a, b], i) => {
    const w = fib(a, b, 7)
    e.push(zahl({
      id: `folgen-unterscheiden-3-fib-${i}-${a}-${b}`, vorlage: 'folgen-unterscheiden', schw: 3, themaId, stufe, frage: `Die Folge beginnt mit ${folgeText(w.slice(0, 5))}. Jede Zahl ist die Summe der zwei Zahlen davor. Wie heisst die 7. Zahl?`, etikett: 'Zahl:', wert: w[6],
      fehler: [{ wert: w[5], text: 'Das ist die 6. Zahl. Zähle noch einmal.' }, { wert: w[6] + w[5], text: 'Das ist die 8. Zahl. Zähle noch einmal.' }, { wert: w[4] + 2 * (w[4] - w[3]), text: 'Es wird nicht immer gleich viel dazugezählt.' }],
      weg: `${w[3]} + ${w[4]} = ${w[5]}. ${w[4]} + ${w[5]} = ${w[6]}.`, hinweise: H_UNT, erklaerung: erkl(v++),
    }))
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 4: «Stimmt das?» ═══════ */
export function folgenPruefenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 300
  const JA = 'Ja, das stimmt.'
  const l1: { a: number; b: number; art: number }[] = []
  for (const [a, b] of FIBSTART(8)) for (const art of [0, 1, 2, 3]) l1.push({ a, b, art })
  l1.forEach(({ a, b, art }, i) => {
    const w = fib(a, b, 6)
    const richtig = w[5]
    const gaebe = [richtig, w[4] + (w[4] - w[3]), 2 * w[4], w[4] + 1]
    const beh = gaebe[art]
    if (art > 0 && beh === richtig) return
    const texte = [JA, 'Nein, es wurde einfach der letzte Abstand wiederholt.', 'Nein, die letzte Zahl wurde nur verdoppelt.', 'Nein, zur letzten Zahl wurde nur 1 dazugezählt.']
    const x = auswahl({
      id: `folgen-pruefen-1-${i}-${a}-${b}-${art}`, vorlage: 'folgen-pruefen', s: 1, themaId, stufe, frage: `${NAMEN[i % 4]} sagt: Die Folge beginnt mit ${folgeText(w.slice(0, 5))}. ${REGEL} Die nächste Zahl ist ${beh}. Stimmt das?`, richtig: texte[art], dreh: i, hinweise: H_PRUEF, v: v++,
      antworten: texte.map((t, k) => ({ text: t, feedback: k === art ? 'So ist es.' : k === 0 ? `Rechne nach: ${w[3]} + ${w[4]} = ${richtig}, nicht ${beh}.` : beiDiesemFehler(gaebe[k], beh) })),
    })
    if (x) e.push(x)
  })
  const l2: { n: number; art: number }[] = []
  for (const n of [4, 5, 6, 7, 8, 9, 10, 11, 12]) for (const art of [0, 1, 2, 3]) l2.push({ n, art })
  waehle5(l2, 16).forEach(({ n, art }, i) => {
    const gaebe = [tri(n), n * n, n * (n + 1), tri(n + 1)]
    const beh = gaebe[art]
    const texte = [JA, 'Nein, das ist ein Quadrat, keine Treppe.', 'Nein, das sind zwei Treppen zusammen.', 'Nein, das ist eine Treppe mit einer Reihe mehr.']
    const x = auswahl({
      id: `folgen-pruefen-2-${i}-${n}-${art}`, vorlage: 'folgen-pruefen', s: 2, themaId, stufe, frage: `${NAMEN[i % 4]} sagt: Eine Treppe mit ${n} Reihen hat ${beh} Kästchen. In den Reihen liegen 1, 2, 3 … Kästchen. Stimmt das?`, richtig: texte[art], dreh: i, hinweise: H_PRUEF, v: v++,
      antworten: texte.map((t, k) => ({ text: t, feedback: k === art ? 'So ist es.' : k === 0 ? `Zähle die Reihen zusammen: 1 + 2 + … + ${n} = ${gaebe[0]}, nicht ${beh}.` : `Das wären ${gaebe[k]} Kästchen, nicht ${beh}.` })),
    })
    if (x) e.push(x)
  })
  for (let n = 4; n <= 15; n++) {
    e.push(zahl({
      id: `folgen-pruefen-3-${n}`, vorlage: 'folgen-pruefen', schw: 3, themaId, stufe, frage: `Eine Treppe hat ${n} Reihen. In den Reihen liegen 1, 2, 3 … Kästchen. Wie viele Kästchen kommen dazu, wenn die Treppe auf ${n + 3} Reihen erweitert wird?`, etikett: 'Kästchen:', wert: tri(n + 3) - tri(n),
      fehler: [{ wert: n + 3, text: 'Das ist nur die letzte Reihe. Es kommen drei Reihen dazu.' }, { wert: 3 * (n + 1), text: 'Jede neue Reihe hat ein Kästchen mehr als die Reihe davor.' }, { wert: tri(n + 3), text: 'Das sind alle Kästchen der grossen Treppe, nicht nur die neuen.' }],
      weg: `Neue Reihen: ${n + 1}, ${n + 2} und ${n + 3} Kästchen. ${n + 1} + ${n + 2} + ${n + 3} = ${tri(n + 3) - tri(n)}.`, hinweise: H_PRUEF, erklaerung: erkl(v++),
    }))
  }
  return nichtNull(e)
}
