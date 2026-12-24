/* Level 7: Lernziel 7.3 «Folgen untersuchen, in denen n² oder n³ vorkommt, und Terme dazu finden».
   Vier Vorlagen, jede mit leicht, mittel und schwer. Bild nur bei «Würfel»: leicht der Würfel, schwer die ersten drei Würfel der Folge. Nur ein Buchstabe. */
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import { schwerZahl, textErklaerung } from './vorlagen'
import { folgeWerte, polyT, waehle5, wertK, wuerfelBild, wuerfelReihe, type Bild, type Koef } from './hochzahl'

const rot = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
const NAMEN = ['Mia', 'Ben', 'Lena', 'Noah']
type S = 1 | 2 | 3
const SCHW: Record<S, Schwierigkeit> = { 1: 1, 2: 2, 3: 3 }
const BUCH = ['n', 'a', 'x']
const erkl = (v: number): Aufgabe['erklaerung'] => ({
  ...textErklaerung('Hochzahlen', [{ titel: 'Quadrat und Würfel', text: 'Bei einem Quadrat mit Seite n liegen n mal n Felder. Bei einem Würfel mit Kante n liegen n mal n mal n Kleinwürfel.' }], 'Vergleiche eine Folge mit den Quadratzahlen oder den Würfelzahlen.'),
  hochzahlMitmach: { v },
})
const H_WUERFEL = ['Wie viele Kleinwürfel liegen in einer Schicht? Wie viele Schichten gibt es?', 'Eine Schicht hat Kantenlänge mal Kantenlänge Kleinwürfel. Dann kommen so viele Schichten, wie die Kante lang ist.', 'Rechne zuerst die Zahl der Kleinwürfel in einer Schicht.']
const H_EINSETZEN = ['Was bedeutet die kleine Hochzahl? Wie oft wird die Zahl mit sich selbst malgenommen?', 'Rechne die Potenzen einzeln aus und danach Plus oder Minus.', 'Rechne zuerst die erste Potenz aus.']
const H_TERM = ['Vergleiche die Folge mit den Quadratzahlen oder den Würfelzahlen. Welche passt besser?', 'Berechne, wie weit jedes Glied von der Quadratzahl oder Würfelzahl entfernt ist.', 'Schreibe zuerst die Quadratzahlen oder Würfelzahlen unter die Folge.']
const H_VERGLEICH = ['Probiere ein paar Zahlen aus. Wer liegt vorne?', 'Setze Zahl für Zahl ein und vergleiche beide Seiten.', 'Probiere zuerst die kleinen Zahlen.']

interface Wahl { text: string; feedback: string }
function auswahl(p: { id: string; vorlage: string; s: S; themaId: string; stufe: Stufe; frage: string; bild?: Bild; antworten: Wahl[]; richtig: string; dreh: number; hinweise: string[]; v: number }): Aufgabe | null {
  const einmalig = p.antworten.filter((x, i) => p.antworten.findIndex((y) => y.text === x.text) === i)
  if (einmalig.length < 4) return null
  const g = rot(einmalig.slice(0, 4), p.dreh % 4)
  return { id: p.id, vorlage: p.vorlage, schwierigkeit: SCHW[p.s], themaId: p.themaId, stufe: p.stufe, frage: p.frage, bild: p.bild ?? null, antworten: g, richtig: g.findIndex((x) => x.text === p.richtig), mischen: false, hinweise: p.hinweise, erklaerung: erkl(p.v) }
}
function termAufgabe(p: { id: string; vorlage: string; s: S; themaId: string; stufe: Stufe; frage: string; bild?: Bild; richtig: string; fehler: { term: string; text: string }[]; weg: string; tipp: string; hinweise: string[]; v: number }): Aufgabe {
  return {
    id: p.id, vorlage: p.vorlage, schwierigkeit: SCHW[p.s], themaId: p.themaId, stufe: p.stufe, frage: p.frage, bild: p.bild ?? null,
    antworten: [{ text: p.richtig, feedback: p.weg }], richtig: 0, mischen: false,
    zahl: {
      wert: 0, gesamt: -1, nenner: -1, restZahl: -1, stellen: 10, etikett: 'Term:', weg: p.weg,
      rueck: { gesamt: '', nenner: '', rest: '', sonst: '' },
      fehler: [],
      term: { richtig: p.richtig, fehler: p.fehler.filter((f) => f.term !== p.richtig), tipp: p.tipp },
    },
    hinweise: p.hinweise, erklaerung: erkl(p.v),
  }
}
function zahl(p: Parameters<typeof schwerZahl>[0], stellen = 4): Aufgabe {
  const z = schwerZahl({ ...p, fehler: p.fehler.filter((f) => f.wert !== p.wert && f.wert > 0) })
  return { ...z, zahl: { ...z.zahl!, stellen } }
}
const wahl = (z: [string, string][]): Wahl[] => z.map(([text, feedback]) => ({ text, feedback }))
const nichtNull = (l: (Aufgabe | null)[]): Aufgabe[] => l.filter((x): x is Aufgabe => x !== null)
const ganz = 'Schreibe den Term so kurz wie möglich.'

/* ═══════ Vorlage 1: «Würfel» ═══════ */
export function wuerfelFolgeAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 0
  const DING = ['Zuckerwürfel', 'Holzwürfel', 'Bauklötze']
  const l1: { k: number; d: string; art: 'ganz' | 'schicht' }[] = []
  for (const k of [3, 4, 5, 6]) for (const d of DING) for (const art of ['ganz', 'schicht'] as const) l1.push({ k, d, art })
  waehle5(l1, 14).forEach(({ k, d, art }, i) => {
    const soll = art === 'ganz' ? k ** 3 : k ** 2
    const frage = art === 'ganz'
      ? `Aus ${d}n wird ein grosser Würfel gebaut. An jeder Kante liegen ${k} ${d}. Wie viele ${d} braucht man insgesamt?`
      : `Aus ${d}n wird ein grosser Würfel gebaut. An jeder Kante liegen ${k} ${d}. Wie viele ${d} liegen in der untersten Schicht?`
    const x = auswahl({
      id: `wuerfel-folge-1-${i}-${k}-${d}-${art}`, vorlage: 'wuerfel-folge', s: 1, themaId, stufe, frage, bild: wuerfelBild(k), richtig: String(soll), dreh: i, hinweise: H_WUERFEL, v: v++,
      antworten: wahl(art === 'ganz'
        ? [[String(k ** 3), 'Eine Schicht und dann so viele Schichten, wie die Kante lang ist.'], [String(k ** 2), 'Das ist nur eine Schicht.'], [String(3 * k), 'Das wäre dreimal die Kantenlänge. Der Würfel hat viel mehr Teile.'], [String(2 * k ** 2), 'Das sind nur zwei Schichten.']]
        : [[String(k ** 2), 'Eine Schicht ist ein Quadrat aus Kantenlänge mal Kantenlänge.'], [String(k ** 3), 'Das ist der ganze Würfel.'], [String(4 * k), 'So viele liegen nur am Rand.'], [String(2 * k), 'Das ist nur die Länge und die Breite zusammen.']]),
    })
    if (x) e.push(x)
  })
  const l2: { k: number; art: 'ganz' | 'dazu' }[] = []
  for (const k of [2, 3, 4, 5, 6, 7, 8, 9, 10]) { l2.push({ k, art: 'ganz' }); if (k <= 8) l2.push({ k, art: 'dazu' }) }
  waehle5(l2, 14).forEach(({ k, art }, i) => {
    if (art === 'ganz') {
      e.push(zahl({
        id: `wuerfel-folge-2-${i}-ganz-${k}`, vorlage: 'wuerfel-folge', schw: 2, themaId, stufe, frage: `Ein Würfel besteht aus Kleinwürfeln. An jeder Kante liegen ${k} Kleinwürfel. Wie viele Kleinwürfel hat der Würfel?`, etikett: 'Kleinwürfel:', wert: k ** 3,
        fehler: [{ wert: k ** 2, text: 'Das ist nur eine Schicht.' }, { wert: 3 * k, text: 'Das wäre nur die Kantenlänge dreimal. Der Würfel hat mehrere Schichten.' }, { wert: k ** 2 * 2, text: 'Das sind nur zwei Schichten.' }],
        weg: `Eine Schicht: ${k} ⋅ ${k} = ${k ** 2}. Es gibt ${k} Schichten: ${k ** 2} ⋅ ${k} = ${k ** 3}.`, hinweise: H_WUERFEL, erklaerung: erkl(v++),
      }, 4))
    } else {
      e.push(zahl({
        id: `wuerfel-folge-2-${i}-dazu-${k}`, vorlage: 'wuerfel-folge', schw: 2, themaId, stufe, frage: `Du baust zuerst einen Würfel mit ${k} Kleinwürfeln an jeder Kante, danach einen mit ${k + 1} Kleinwürfeln an jeder Kante. Wie viele Kleinwürfel hat der zweite Würfel mehr?`, etikett: 'Mehr:', wert: (k + 1) ** 3 - k ** 3,
        fehler: [{ wert: (k + 1) ** 3, text: 'Das sind alle Kleinwürfel des zweiten Würfels. Es wird die Differenz gesucht.' }, { wert: 1, text: 'Das ist nur der Unterschied der Kanten. Rechne beide Würfel aus.' }, { wert: (k + 1) ** 2, text: 'Das ist nur eine Schicht des zweiten Würfels.' }],
        weg: `${k + 1} ⋅ ${k + 1} ⋅ ${k + 1} = ${(k + 1) ** 3} und ${k} ⋅ ${k} ⋅ ${k} = ${k ** 3}. Unterschied: ${(k + 1) ** 3 - k ** 3}.`, hinweise: H_WUERFEL, erklaerung: erkl(v++),
      }, 4))
    }
  })
  const F: { t: Koef; text: (L: string) => string; fehler: (L: string) => { term: string; text: string }[]; weg: (L: string) => string }[] = [
    { t: [1, 0, 0, 1], text: () => 'Auf den Würfel wird noch ein Kleinwürfel gelegt.', fehler: (L) => [{ term: `${L}³+${L}`, text: 'Es kommt nur ein einzelner Kleinwürfel dazu.' }, { term: `${L}²+1`, text: 'Der Würfel hat mehrere Schichten, nicht nur eine.' }, { term: `3${L}+1`, text: 'Die Zahl der Kleinwürfel im Würfel wächst viel schneller.' }], weg: (L) => `Würfel: ${L} ⋅ ${L} ⋅ ${L}. Dazu 1 Kleinwürfel.` },
    { t: [1, 0, 0, -1], text: () => 'Ein Kleinwürfel wird weggenommen.', fehler: (L) => [{ term: `${L}³+1`, text: 'Es wird einer weggenommen, nicht dazugelegt.' }, { term: `${L}²−1`, text: 'Der Würfel hat mehrere Schichten, nicht nur eine.' }, { term: `3${L}−1`, text: 'Die Zahl der Kleinwürfel im Würfel wächst viel schneller.' }], weg: (L) => `Würfel: ${L} ⋅ ${L} ⋅ ${L}. Davon 1 Kleinwürfel weg.` },
    { t: [1, 0, 1, 0], text: () => 'Neben dem Würfel liegt eine Reihe aus Kleinwürfeln. Die Reihe ist so lang wie eine Kante.', fehler: (L) => [{ term: `${L}³+1`, text: 'Die Reihe hat mehr als einen Kleinwürfel.' }, { term: `${L}²+${L}`, text: 'Der Würfel besteht aus mehreren Schichten.' }, { term: `2${L}³`, text: 'Die Reihe ist viel kleiner als ein zweiter Würfel.' }], weg: (L) => `Würfel: ${L} ⋅ ${L} ⋅ ${L}. Reihe: ${L} Kleinwürfel.` },
    { t: [1, 1, 0, 0], text: () => 'Neben dem Würfel liegt eine Platte aus einer Schicht Kleinwürfel. Die Platte ist so lang und so breit wie eine Kante.', fehler: (L) => [{ term: `${L}³+${L}`, text: 'Die Platte hat mehrere Reihen, nicht nur eine.' }, { term: `2${L}²`, text: 'Der Würfel ist mehr als eine Platte.' }, { term: `${L}³+1`, text: 'Die Platte hat viele Kleinwürfel.' }], weg: (L) => `Würfel: ${L} ⋅ ${L} ⋅ ${L}. Platte: ${L} ⋅ ${L}.` },
    { t: [1, -1, 0, 0], text: () => 'Die oberste Schicht wird abgetragen.', fehler: (L) => [{ term: `${L}³+${L}²`, text: 'Die Schicht wird weggenommen, nicht dazugelegt.' }, { term: `${L}³−${L}`, text: 'Eine ganze Schicht hat mehr Kleinwürfel als eine Reihe.' }, { term: `${L}²−${L}`, text: 'Es bleibt vom Würfel mehr als eine Schicht übrig.' }], weg: (L) => `Würfel: ${L} ⋅ ${L} ⋅ ${L}. Oberste Schicht: ${L} ⋅ ${L}.` },
    { t: [2, 0, 0, 0], text: () => 'Zwei gleich grosse Würfel stehen nebeneinander.', fehler: (L) => [{ term: `${L}³+2`, text: 'Es kommt ein ganzer Würfel dazu, nicht nur zwei Kleinwürfel.' }, { term: `3${L}³`, text: 'Es sind nur zwei Würfel, nicht drei.' }, { term: `2${L}²`, text: 'Ein Würfel hat mehr Teile als ein Quadrat.' }], weg: (L) => `Ein Würfel: ${L} ⋅ ${L} ⋅ ${L}. Zwei davon.` },
    { t: [1, 0, -1, 0], text: () => 'Eine Reihe von Kleinwürfeln, so lang wie eine Kante, wird weggenommen.', fehler: (L) => [{ term: `${L}³+${L}`, text: 'Die Reihe wird weggenommen, nicht dazugelegt.' }, { term: `${L}³−1`, text: 'Die Reihe hat mehr als einen Kleinwürfel.' }, { term: `${L}²−${L}`, text: 'Der ganze Würfel hat mehr Teile als eine Schicht.' }], weg: (L) => `Würfel: ${L} ⋅ ${L} ⋅ ${L}. Reihe: ${L} Kleinwürfel.` },
  ]
  const l3: { f: number; L: string }[] = []
  F.forEach((_, f) => BUCH.forEach((L) => l3.push({ f, L })))
  waehle5(l3, 14).forEach(({ f, L }, i) => {
    const F1 = F[f]
    const r = polyT(F1.t, L)
    e.push(termAufgabe({
      id: `wuerfel-folge-3-${i}-${L}-${f}`, vorlage: 'wuerfel-folge', s: 3, themaId, stufe, bild: wuerfelReihe(), frage: `Figur ${L} ist ein Würfel mit ${L} Kleinwürfeln an jeder Kante. ${F1.text(L)} Wie heisst der Term für die Zahl der Kleinwürfel? ${ganz}`, richtig: r,
      fehler: F1.fehler(L), weg: `${F1.weg(L)} Term: ${r}.`, tipp: `Der Würfel hat ${L} mal ${L} mal ${L} Kleinwürfel. Überlege, was dazukommt oder wegfällt.`, hinweise: H_WUERFEL, v: v++,
    }))
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 2: «Hochzahlen einsetzen» ═══════ */
export function hochzahlEinsetzenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 100
  const l1: { p: 2 | 3; k: number; L: string }[] = []
  for (const k of [2, 3, 4, 5, 6, 7, 8, 9]) for (const L of BUCH) { l1.push({ p: 2, k, L }); if (k <= 6) l1.push({ p: 3, k, L }) }
  waehle5(l1, 15).forEach(({ p, k, L }, i) => {
    const w = k ** p
    const hoch = p === 2 ? '²' : '³'
    const x = auswahl({
      id: `hochzahl-einsetzen-1-${i}-${L}-${p}-${k}`, vorlage: 'hochzahl-einsetzen', s: 1, themaId, stufe, frage: `Was ist ${L}${hoch}, wenn ${L} = ${k} ist?`, richtig: String(w), dreh: i, hinweise: H_EINSETZEN, v: v++,
      antworten: wahl([[String(w), 'So ist es.'], [String(k * p), `Die Hochzahl heisst nicht, dass ${p} dazugenommen oder malgenommen wird.`], [String(k + p), 'Die Hochzahl wird nicht addiert.'], [String(p === 2 ? k ** 3 : k ** 2), 'Die Hochzahl ist eine andere.']]),
    })
    if (x) e.push(x)
  })
  const M: Koef[] = [[1, 1, 0, 0], [1, 0, 1, 0], [0, 1, 1, 0], [0, 2, 1, 0], [0, 2, 0, 1], [1, 0, 2, 0], [0, 3, 0, 0], [2, 0, 0, 0], [1, 1, 1, 0], [0, 1, 3, 0]]
  const l2: { c: Koef; k: number; L: string }[] = []
  for (const c of M) for (const k of [2, 3, 4, 5]) for (const L of BUCH) l2.push({ c, k, L })
  waehle5(l2, 14).forEach(({ c, k, L }, i) => {
    const w = wertK(c, k)
    const t = polyT(c, L)
    e.push(zahl({
      id: `hochzahl-einsetzen-2-${i}-${L}-${c.join('_')}-${k}`, vorlage: 'hochzahl-einsetzen', schw: 2, themaId, stufe, frage: `Wie gross ist ${t}, wenn ${L} = ${k} ist?`, etikett: 'Ergebnis:', wert: w,
      fehler: [{ wert: w + k, text: 'Rechne jeden Teil einzeln aus.' }, { wert: c[0] * 3 * k + c[1] * 2 * k + c[2] * k + c[3], text: 'Die Hochzahl bedeutet nicht malnehmen mit der Hochzahl.' }],
      weg: `${t} mit ${L} = ${k}: ${[c[0] ? `${c[0] === 1 ? '' : c[0] + ' ⋅ '}${k ** 3}` : '', c[1] ? `${c[1] === 1 ? '' : c[1] + ' ⋅ '}${k ** 2}` : '', c[2] ? `${c[2] === 1 ? '' : c[2] + ' ⋅ '}${k}` : '', c[3] ? String(c[3]) : ''].filter(Boolean).join(' + ')} = ${w}.`,
      hinweise: H_EINSETZEN, erklaerung: erkl(v++),
    }, 4))
  })
  const S3: Koef[] = [[1, -1, 0, 0], [1, -2, 0, 0], [1, -1, -1, 0], [1, 0, -2, 0], [2, -1, 0, 0], [2, -3, 0, 0], [1, -2, 1, 0], [1, 1, -1, 0], [2, 0, -1, 0], [1, -3, 0, 4]]
  const l3: { c: Koef; k: number; L: string }[] = []
  for (const c of S3) for (const k of [3, 4, 5, 6]) for (const L of BUCH) if (wertK(c, k) > 0) l3.push({ c, k, L })
  waehle5(l3, 14).forEach(({ c, k, L }, i) => {
    const w = wertK(c, k)
    const t = polyT(c, L)
    const teile = c.map((a, j) => a * [k ** 3, k ** 2, k, 1][j])
    e.push(zahl({
      id: `hochzahl-einsetzen-3-${i}-${L}-${c.join('_')}-${k}`, vorlage: 'hochzahl-einsetzen', schw: 3, themaId, stufe, frage: `Wie gross ist ${t}, wenn ${L} = ${k} ist?`, etikett: 'Ergebnis:', wert: w,
      fehler: [{ wert: w + k, text: 'Rechne jeden Teil einzeln aus und achte auf Plus und Minus.' }, { wert: Math.abs(teile.reduce((a, x) => a + Math.abs(x), 0)), text: 'Beim Minus wird abgezogen, nicht addiert.' }],
      weg: `${teile.filter((x) => x !== 0).map((x, j) => (j === 0 ? String(x) : x < 0 ? `− ${-x}` : `+ ${x}`)).join(' ')} = ${w}.`,
      hinweise: H_EINSETZEN, erklaerung: erkl(v++),
    }, 4))
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 3: «Welcher Term gehört zur Folge?» ═══════ */
export function hochzahlTermAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 200
  const gleich = (a: Koef, b: Koef) => folgeWerte(a, 5).join() === folgeWerte(b, 5).join()
  const passtNicht = (f: Koef, r: Koef) => { const a = folgeWerte(f, 5), b = folgeWerte(r, 5), k = a.findIndex((x, j) => x !== b[j]); return `Setze ${k + 1} ein: Dieser Term gibt ${a[k]}. Das ${k + 1}. Glied ist aber ${b[k]}.` }
  const wahlVon = (r: Koef, pool: Koef[], L: string, i: number, vorlage: string, s: S, frage: string): Aufgabe | null => {
    const falsch = rot(pool.filter((p) => !gleich(p, r)), i % pool.length).slice(0, 3)
    return auswahl({
      id: `${vorlage}-${s}-${i}-${L}-${r.join('_')}`, vorlage, s, themaId, stufe, frage, richtig: polyT(r, L), dreh: i, hinweise: H_TERM, v: v++,
      antworten: wahl([[polyT(r, L), 'Setze 1, 2, 3 und 4 ein: Es kommen die Glieder der Folge heraus.'], ...falsch.map((f): [string, string] => [polyT(f, L), passtNicht(f, r)])]),
    })
  }
  const Q: Koef[] = [[0, 1, 0, 1], [0, 1, 0, 2], [0, 1, 0, 3], [0, 1, 0, -1], [0, 2, 0, 0], [0, 2, 0, 1], [0, 1, 1, 0], [0, 1, 1, 1], [0, 3, 0, 0]]
  const poolQ: Koef[] = [[0, 0, 1, 1], [0, 0, 2, 1], [0, 0, 3, 0], [0, 0, 1, 2], [1, 0, 0, 1], [0, 1, 0, 0], [0, 0, 2, 0], [0, 2, 0, 2], [0, 1, 0, 5]]
  const l1: { c: Koef; L: string }[] = []
  for (const c of Q) for (const L of BUCH) l1.push({ c, L })
  waehle5(l1, 14).forEach(({ c, L }, i) => {
    const x = wahlVon(c, poolQ, L, i, 'hochzahl-term', 1, `Die Folge beginnt so: ${folgeWerte(c).join(', ')}, … Welcher Term gehört zu Glied ${L}?`)
    if (x) e.push(x)
  })
  const K: Koef[] = [[1, 0, 0, 1], [1, 0, 0, 2], [1, 0, 0, -1], [2, 0, 0, 0], [2, 0, 0, 1], [1, 0, 1, 0], [1, 1, 0, 0], [1, 0, 0, 3]]
  const poolK: Koef[] = [[0, 1, 0, 1], [0, 1, 0, 2], [0, 0, 3, 0], [0, 0, 1, 1], [1, 0, 0, 0], [0, 0, 2, 1], [3, 0, 0, 0], [0, 2, 0, 0], [1, 1, 1, 0], [0, 1, 1, 0]]
  const l2: { c: Koef; L: string }[] = []
  for (const c of K) for (const L of BUCH) l2.push({ c, L })
  waehle5(l2, 14).forEach(({ c, L }, i) => {
    const x = wahlVon(c, [...poolK.filter((p) => !gleich(p, c))], L, i, 'hochzahl-term', 2, `Die Folge beginnt so: ${folgeWerte(c).join(', ')}, … Welcher Term gehört zu Glied ${L}?`)
    if (x) e.push(x)
  })
  const T: Koef[] = [[1, 0, -1, 0], [1, 0, 1, 0], [1, 1, 0, 0], [1, -1, 0, 0], [0, 1, 1, 1], [0, 1, -1, 1], [0, 1, 2, 0], [0, 2, 1, 0], [0, 2, 0, -1], [1, 0, 0, 5], [0, 1, 3, 1], [1, 0, 2, 0], [0, 1, 0, 4], [2, 0, 0, 1]]
  const l3: { c: Koef; L: string }[] = []
  for (const c of T) for (const L of BUCH) l3.push({ c, L })
  waehle5(l3, 15).forEach(({ c, L }, i) => {
    const r = polyT(c, L)
    const abw = (d: number): Koef => [c[0], c[1], c[2], c[3] + d]
    e.push(termAufgabe({
      id: `hochzahl-term-3-${i}-${L}-${c.join('_')}`, vorlage: 'hochzahl-term', s: 3, themaId, stufe, frage: `Die Folge beginnt so: ${folgeWerte(c).join(', ')}, … Wie heisst der Term für Glied ${L}? ${ganz}`, richtig: r,
      fehler: [{ term: polyT(abw(1), L), text: 'Die Zahl am Ende stimmt nicht ganz. Prüfe das erste Glied.' }, { term: polyT(abw(-1), L), text: 'Die Zahl am Ende stimmt nicht ganz. Prüfe das erste Glied.' }, { term: polyT([0, 0, c[2] || 1, c[3]], L), text: 'Die Folge wächst schneller als gleichmässig. Es braucht eine Hochzahl.' }],
      weg: `Die Glieder ${folgeWerte(c).join(', ')} gehören zu ${r}. Für ${L} = 1 und ${L} = 2 stimmt es.`, tipp: `Schreibe 1, 4, 9, 16 und 1, 8, 27, 64 unter die Folge ${folgeWerte(c).join(', ')}. Welche Zahlen liegen am nächsten?`, hinweise: H_TERM, v: v++,
    }))
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 4: «Wächst schneller?» ═══════ */
export function hochzahlVergleichAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 300
  const POOL: Koef[] = [[0, 0, 1, 0], [0, 0, 3, 0], [0, 0, 5, 0], [0, 1, 0, 0], [0, 0, 2, 9], [0, 0, 0, 20], [1, 0, 0, 0], [0, 1, 1, 0], [0, 2, 0, 0], [0, 0, 10, 0], [0, 0, 0, 30], [0, 1, 0, 10]]
  const l1: { k: number; i0: number; L: string }[] = []
  for (const k of [3, 4, 5, 6]) for (let i0 = 0; i0 < POOL.length; i0 += 1) for (const L of BUCH) l1.push({ k, i0, L })
  let n1 = 0
  for (const { k, i0, L } of waehle5(l1, 60)) {
    if (n1 >= 14) break
    const vier = [0, 3, 5, 7].map((d) => POOL[(i0 + d) % POOL.length])
    const werte = vier.map((c) => wertK(c, k))
    const mx = Math.max(...werte)
    if (werte.filter((x) => x === mx).length !== 1 || new Set(werte).size < 4) continue
    const sieger = vier[werte.indexOf(mx)]
    const x = auswahl({
      id: `hochzahl-vergleich-1-${n1}-${k}-${i0}-${L}`, vorlage: 'hochzahl-vergleich', s: 1, themaId, stufe, frage: `Für ${L} = ${k}: Welcher Term hat den grössten Wert?`, richtig: polyT(sieger, L), dreh: n1, hinweise: H_VERGLEICH, v: v++,
      antworten: vier.map((c) => ({ text: polyT(c, L), feedback: c === sieger ? 'Der Wert ist am grössten.' : `Der Wert ist nur ${wertK(c, k)}. Ein anderer Term hat mehr.` })),
    })
    if (x) { e.push(x); n1++ }
  }
  const l2: { c: number; art: 'n2' | 'n3' }[] = []
  for (const c of [2, 3, 4, 5, 6, 7, 8, 9]) { l2.push({ c, art: 'n2' }); l2.push({ c, art: 'n3' }) }
  waehle5(l2, 14).forEach(({ c, art }, i) => {
    const L = BUCH[i % 3]
    const links = art === 'n2' ? `${L}²` : `${L}³`
    const rechts = art === 'n2' ? `${c}${L}` : `${c}${L}²`
    e.push(zahl({
      id: `hochzahl-vergleich-2-${i}-${art}-${c}-${L}`, vorlage: 'hochzahl-vergleich', schw: 2, themaId, stufe, frage: `Ab welcher Zahl ${L} ist ${links} grösser als ${rechts}? Probiere ${L} = 1, 2, 3, … Wie heisst die kleinste Zahl?`, etikett: `${L} =`, wert: c + 1,
      fehler: [{ wert: c, text: 'Bei dieser Zahl sind beide Seiten gleich gross. Gesucht ist die erste Zahl, bei der die linke Seite grösser ist.' }, { wert: c - 1, text: 'Bei dieser Zahl ist die linke Seite noch kleiner.' }, { wert: c * c, text: 'Es geht viel früher.' }],
      weg: art === 'n2' ? `Bei ${L} = ${c} sind beide Seiten ${c * c}. Bei ${L} = ${c + 1}: ${(c + 1) ** 2} ist grösser als ${c * (c + 1)}.` : `Bei ${L} = ${c} sind beide Seiten ${c ** 3}. Bei ${L} = ${c + 1}: ${(c + 1) ** 3} ist grösser als ${c * (c + 1) ** 2}.`,
      hinweise: H_VERGLEICH, erklaerung: erkl(v++),
    }, 3))
  })
  const l3: { c: number; art: 'n2' | 'n3' }[] = []
  for (const c of [2, 3, 4, 5, 6, 7, 8, 9]) { l3.push({ c, art: 'n2' }); l3.push({ c, art: 'n3' }) }
  waehle5(l3, 14).forEach(({ c, art }, i) => {
    const L = BUCH[i % 3]
    const links = art === 'n2' ? `${L}²` : `${L}³`
    const rechts = art === 'n2' ? `${c}${L}` : `${c}${L}²`
    const r = art === 'n2' ? `${L}² ist ${L} mal ${L}. Sobald ${L} grösser als ${c} ist, ist ${L} mal ${L} grösser als ${c} mal ${L}.` : `${L}³ ist ${L} mal ${L}². Sobald ${L} grösser als ${c} ist, ist ${L} mal ${L}² grösser als ${c} mal ${L}².`
    const x = auswahl({
      id: `hochzahl-vergleich-3-${i}-${art}-${c}-${L}`, vorlage: 'hochzahl-vergleich', s: 3, themaId, stufe, frage: `${NAMEN[i % 4]} sagt: ${links} wird irgendwann grösser als ${rechts}. Welche Begründung stimmt für alle grossen Zahlen ${L}?`, richtig: r, dreh: i, hinweise: H_VERGLEICH, v: v++,
      antworten: wahl([[r, 'Die linke Seite hat einen Faktor mehr, der irgendwann grösser als die Zahl ist.'], [`Bei ${L} = ${c + 1} ist es so. Also gilt es auch für alle anderen Zahlen, ohne dass man es prüfen muss.`, 'Ein Beispiel allein ist keine Begründung für alle Zahlen.'], [`${links} fängt schon bei ${L} = 1 grösser an.`, `Bei ${L} = 1 ist ${links} gleich 1. Das stimmt also nicht.`], [`${rechts} hört irgendwann auf zu wachsen.`, 'Beide Seiten wachsen immer weiter.']]),
    })
    if (x) e.push(x)
  })
  return nichtNull(e)
}
