/* Level 6: Lernziel 6.1 «Folgen untersuchen, die schneller als gleichmässig wachsen, und Terme dazu aufstellen».
   Vier Vorlagen, jede mit leicht, mittel und schwer. Bilder: nur leicht (Plättchen-Quadrate). */
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import { schwerZahl, textErklaerung } from './vorlagen'
import { fq, folgeText, qt, quadrate, quadratMitZusatz, waehle5, type Bild } from './quadrat'
import { mitFolge } from './quadratFolge'

const rot = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
type S = 1 | 2 | 3
const SCHW: Record<S, Schwierigkeit> = { 1: 1, 2: 2, 3: 3 }
const erkl = (v: number): Aufgabe['erklaerung'] => ({
  ...textErklaerung('Quadratisch wachsen', [{ titel: 'Der Zuwachs wächst', text: 'Bei Quadraten kommt von Figur zu Figur immer mehr dazu. Figur n hat n mal n Plättchen, also n².' }], 'Quadrate: Figur n hat n² Plättchen.'),
  quadratMitmach: { v },
})
const H_WACHS = ['Vergleiche, wie viel von Figur zu Figur dazukommt. Ist es immer gleich viel?', 'Rechne den Zuwachs von einer Figur zur nächsten und vergleiche die Zuwächse.', 'Subtrahiere zuerst die ersten beiden Zahlen der Folge.']
const H_ZUWACHS = ['Welche Plättchen kommen neu dazu? Sie liegen in einer Reihe am Rand.', 'Der Zuwachs ist die neue Figur minus die alte Figur.', 'Rechne zuerst die Plättchen der neuen Figur.']
const H_ZUWACHS_TERM = ['Rechne beide Figuren aus.', 'Der Zuwachs ist die neue Figur minus die alte Figur.', 'Rechne zuerst die Plättchen der neuen Figur.']
const H_ZUWACHS_FOLGE = ['Um wie viel wird der Zuwachs jedes Mal grösser?', 'Zähle die Schritte vom ersten Zuwachs bis zum gesuchten.', 'Rechne zuerst, wie viel bei allen Schritten zusammen dazukommt.']
const H_QUADRAT = ['Wie viele Plättchen sind in einer Reihe? Und wie viele Reihen sind es?', 'Rechne Reihen mal Plättchen pro Reihe.', 'Zähle zuerst die Plättchen in einer Reihe.']
const H_VERGLEICH_DIFF = ['Rechne beide Folgen für diese Figur aus.', 'n² heisst n mal n. Danach vergleichst du die beiden Ergebnisse.', 'Rechne zuerst Folge B aus: die Figurnummer mal sich selbst.']
const H_VERGLEICH_B = ['Welche Folge ist gefragt, A oder B?', 'n² heisst n mal n.', 'Setze die Nummer der Figur für n ein.']
const H_VERGLEICH_SUCHE = ['Probiere Figuren nacheinander aus.', 'Rechne für jede Figur beide Folgen aus und vergleiche.', 'Beginne mit Figur 2 und rechne beide Folgen aus.']
const H_ZUSATZ_REIHE = ['Wie lang ist eine Zusatzreihe?', 'Jede Zusatzreihe ist so lang wie eine Seite des Quadrats.', 'Zähle zuerst die Plättchen in einer Zusatzreihe.']
const H_TERM = ['Welche Folge von Zahlen ergibt n mal n? Vergleiche mit den Plättchen der Figuren.', 'Vergleiche die Plättchen mit den Quadratzahlen. Wie viel mehr oder weniger sind es, und wie oft kommt n² vor?', 'Rechne zuerst die Quadratzahl der ersten Figur.']
const H_FLIESEN = ['Zeichne dir den Raum mit seinen Reihen auf.', 'Es sind gleich viele Fliesen in einer Reihe wie Reihen.', 'Rechne zuerst die Fliesen im ganzen Quadrat.']
const H_RAND = ['Wie viele Fliesen liegen im Inneren, ohne den Rand?', 'Ziehe die inneren Fliesen von allen Fliesen ab. Das Innere ist ein kleineres Quadrat.', 'Rechne zuerst das Innere: eine Reihe weniger auf jeder Seite.']
const H_EINSETZEN = ['Setze für n die Zahl der Figur ein.', 'Rechne zuerst n² (n mal n), dann den Rest.', 'Rechne zuerst die Zahl mal sich selbst.']

interface Wahl { text: string; feedback: string }
function auswahl(p: { id: string; vorlage: string; s: S; themaId: string; stufe: Stufe; frage: string; bild?: Bild; antworten: Wahl[]; richtig: string; dreh: number; hinweise: string[]; v: number }): Aufgabe | null {
  const einmalig = p.antworten.filter((x, i) => p.antworten.findIndex((y) => y.text === x.text) === i)
  if (einmalig.length < 4) return null
  const g = rot(einmalig.slice(0, 4), p.dreh % 4)
  return { id: p.id, vorlage: p.vorlage, schwierigkeit: SCHW[p.s], themaId: p.themaId, stufe: p.stufe, frage: p.frage, bild: p.bild ?? null, antworten: g, richtig: g.findIndex((x) => x.text === p.richtig), mischen: false, hinweise: p.hinweise, erklaerung: erkl(p.v) }
}
function termAufgabe(p: { id: string; vorlage: string; s: S; themaId: string; stufe: Stufe; frage: string; richtig: string; fehler: { term: string; text: string }[]; weg: string; tipp: string; hinweise: string[]; v: number }): Aufgabe {
  return {
    id: p.id, vorlage: p.vorlage, schwierigkeit: SCHW[p.s], themaId: p.themaId, stufe: p.stufe, frage: p.frage, bild: null,
    antworten: [{ text: p.richtig, feedback: p.weg }], richtig: 0, mischen: false,
    zahl: {
      wert: 0, gesamt: -1, nenner: -1, restZahl: -1, stellen: 10, etikett: 'Term:', weg: p.weg,
      rueck: { gesamt: '', nenner: '', rest: '', sonst: 'Das stimmt noch nicht. Schreibe es noch einmal.' },
      zuWenig: 'Das stimmt noch nicht. Schreibe es noch einmal.', zuViel: 'Das stimmt noch nicht. Schreibe es noch einmal.', fehler: [],
      term: { richtig: p.richtig, fehler: p.fehler.filter((f) => f.term !== p.richtig), tipp: p.tipp },
    },
    hinweise: p.hinweise, erklaerung: erkl(p.v),
  }
}
/** Zahl-Eingabe mit bis zu drei Stellen */
function zahl(p: Parameters<typeof schwerZahl>[0], stellen = 3): Aufgabe {
  const z = schwerZahl(p)
  return { ...z, zahl: { ...z.zahl!, stellen } }
}
const wahl = (z: [string, string][]): Wahl[] => z.map(([text, feedback]) => ({ text, feedback }))
const nichtNull = (l: (Aufgabe | null)[]): Aufgabe[] => l.filter((x): x is Aufgabe => x !== null)
const KC = (ks: number[], cs: number[]) => ks.flatMap((k) => cs.map((c) => ({ k, c })))

/* ═══════ Vorlage 1: «Wächst es gleichmässig?» ═══════ */
export function quadratWachstumAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 0
  /* leicht: Bild, drei Quadrate mit s, s+1 und s+2 Plättchen pro Seite */
  for (let s = 1; s <= 6; s++) for (const art of ['wachs', 'zahl'] as const) {
    const bild = quadrate([s, s + 1, s + 2], `Drei Quadrate aus Plättchen mit ${s}, ${s + 1} und ${s + 2} Plättchen pro Seite.`)
    const i = e.length
    if (art === 'wachs') {
      e.push(auswahl({
        id: `quadrat-wachstum-1-${s}-wachs`, vorlage: 'quadrat-wachstum', s: 1, themaId, stufe, frage: 'Was geschieht mit dem Zuwachs von Figur zu Figur?', bild, richtig: 'Er wird grösser.', dreh: i, hinweise: H_WACHS, v: v++,
        antworten: wahl([['Er wird grösser.', 'Von Figur zu Figur kommt eine längere Reihe dazu.'], ['Er bleibt gleich.', 'Die neuen Reihen werden länger. Vergleiche die Zuwächse.'], ['Er wird kleiner.', 'Die neuen Reihen werden länger, nicht kürzer.'], ['Er wechselt hin und her.', 'Der Zuwachs ändert sich in einer festen Richtung.']]),
      })!)
    } else {
      const z = 2 * s + 1
      e.push(auswahl({
        id: `quadrat-wachstum-1-${s}-zahl`, vorlage: 'quadrat-wachstum', s: 1, themaId, stufe, frage: 'Wie viele Plättchen kommen von der ersten zur zweiten Figur dazu?', bild, richtig: String(z), dreh: i, hinweise: H_WACHS, v: v++,
        antworten: wahl([[String(z), 'Die zweite Figur hat so viele Plättchen mehr.'], [String(s + 1), 'Das ist nur die Seite der zweiten Figur.'], [String(z + 2), 'Das ist der Zuwachs zur dritten Figur.'], [String((s + 1) * (s + 1)), 'Das sind alle Plättchen der zweiten Figur, nicht nur die neuen.']]),
      })!)
    }
  }
  /* mittel: Auswahl ohne Bild, welche Folge gleichmässig wächst */
  const gl: { start: number; d: number }[] = []
  for (let st = 1; st <= 6; st++) for (const d of [2, 3, 4, 5]) gl.push({ start: st, d })
  waehle5(gl, 14).forEach(({ start, d }, i) => {
    const lin = [0, 1, 2, 3].map((j) => start + d * j)
    const qs = waehle5(KC([1, 2, 3], [0, 1, 2, 3]), 12)
    const q = [qs[i % 12], qs[(i + 4) % 12], qs[(i + 8) % 12]].map(({ k, c }) => [1, 2, 3, 4].map((n) => fq(k, c, n)))
    const t = (f: number[]) => f.join(', ')
    const zuw = (f: number[]) => f.slice(1).map((x, j) => x - f[j]).join(', ')
    const r = t(lin)
    const x = auswahl({
      id: `quadrat-wachstum-2-${i}-${start}-${d}`, vorlage: 'quadrat-wachstum', s: 2, themaId, stufe, frage: 'Bei welcher Folge kommt von Zahl zu Zahl immer gleich viel dazu?', richtig: r, dreh: i + 1, hinweise: H_WACHS, v: v++,
      antworten: [{ text: r, feedback: `Es kommt immer ${d} dazu.` }, ...q.map((f) => ({ text: t(f), feedback: `Hier kommt nicht immer gleich viel dazu: ${zuw(f)}.` }))],
    })
    if (x) e.push(x)
  })
  /* schwer: Zahl, der nächste Zuwachs */
  waehle5(KC([1, 2, 3], [0, 1, 2, 3, 4]), 14).forEach(({ k, c }, i) => {
    const w = [2, 3, 4, 5].map((n) => fq(k, c, n))
    const z = fq(k, c, 6) - fq(k, c, 5)
    const letzter = w[3] - w[2]
    e.push(zahl({
      id: `quadrat-wachstum-3-${i}-${k}-${c}`, vorlage: 'quadrat-wachstum', schw: 3, themaId, stufe, frage: `Eine Folge beginnt mit ${folgeText(w)}. Der Zuwachs wächst immer gleich schnell. Wie gross ist der nächste Zuwachs?`, etikett: 'Zuwachs:', wert: z,
      fehler: [{ wert: letzter, text: 'Das ist der letzte Zuwachs. Der nächste ist grösser.' }, { wert: w[3] + z, text: 'Gesucht ist nur, wie viel dazukommt, nicht die nächste Zahl.' }, { wert: letzter + 4 * k, text: 'Das ist zu viel. Der Zuwachs wächst nur um einen festen Betrag.' }],
      weg: `Zuwächse: ${w.slice(1).map((x, j) => x - w[j]).join(', ')}. Sie wachsen jedes Mal um ${2 * k}. Der nächste Zuwachs ist ${letzter} + ${2 * k} = ${z}.`, hinweise: H_WACHS, erklaerung: erkl(v++),
    }, 3))
  })
  return nichtNull(e).map(mitFolge)
}

/* ═══════ Vorlage 2: «Wie viel kommt dazu?» ═══════ */
export function quadratZuwachsAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 100
  for (let m = 1; m <= 12; m++) {
    e.push(zahl({
      id: `quadrat-zuwachs-1-${m}`, vorlage: 'quadrat-zuwachs', schw: 1, mitmachen: { art: 'quadrat', m }, themaId, stufe, frage: `Das kleinere Quadrat hat ${m} Plättchen pro Seite. Wie viele Plättchen kommen zum grösseren Quadrat dazu?`, etikett: 'Plättchen:', wert: 2 * m + 1,
      fehler: [{ wert: m + 1, text: 'Das sind nur die Plättchen einer Seite. Es gibt zwei Reihen, die sich eine Ecke teilen.' }, { wert: (m + 1) * (m + 1), text: 'Das sind alle Plättchen des grösseren Quadrats, nicht nur die neuen.' }, { wert: 2 * (m + 1), text: 'Die Ecke wurde doppelt gezählt.' }],
      weg: `Eine Reihe hat ${m + 1} Plättchen, die andere ${m}. Zusammen ${m + 1} + ${m} = ${2 * m + 1}.`, hinweise: H_ZUWACHS, erklaerung: erkl(v++),
    }, 3))
    const last = e[e.length - 1]
    last.bild = quadrate([m + 1], `Ein Quadrat aus Plättchen mit ${m + 1} Plättchen pro Seite. Die neue Reihe ist farbig.`, true)
  }
  waehle5(KC([1, 2, 3], [0, 1, 2, 3]).flatMap((x) => [3, 4, 5, 6].map((n) => ({ ...x, n }))), 16).forEach(({ k, c, n }, i) => {
    const z = fq(k, c, n + 1) - fq(k, c, n)
    e.push(zahl({
      id: `quadrat-zuwachs-2-${i}-${k}-${c}-${n}`, vorlage: 'quadrat-zuwachs', schw: 2, themaId, stufe, frage: `Figur n hat ${qt(k, c)} Plättchen. Wie viele Plättchen kommen von Figur ${n} zu Figur ${n + 1} dazu?`, etikett: 'Plättchen:', wert: z,
      fehler: [{ wert: fq(k, c, n + 1), text: 'Das sind alle Plättchen der grösseren Figur, nicht nur die neuen.' }, { wert: fq(k, c, n + 1) - fq(k, c, n) + k, text: 'Rechne beide Figuren noch einmal aus.' }, { wert: fq(k, c, n), text: 'Das sind die Plättchen der kleineren Figur.' }],
      weg: `Figur ${n}: ${fq(k, c, n)} Plättchen. Figur ${n + 1}: ${fq(k, c, n + 1)} Plättchen. Zuwachs: ${fq(k, c, n + 1)} − ${fq(k, c, n)} = ${z}.`, hinweise: H_ZUWACHS_TERM, erklaerung: erkl(v++),
    }, 3))
  })
  const l3: { z1: number; d: number; j: number }[] = []
  for (const z1 of [3, 4, 5, 6]) for (const d of [2, 3, 4, 6]) for (const j of [5, 6, 7]) l3.push({ z1, d, j })
  waehle5(l3, 15).forEach(({ z1, d, j }, i) => {
    const z = z1 + (j - 1) * d
    e.push(zahl({
      id: `quadrat-zuwachs-3-${i}-${z1}-${d}-${j}`, vorlage: 'quadrat-zuwachs', schw: 3, themaId, stufe, frage: `Die ersten Zuwächse einer Folge sind ${folgeText([z1, z1 + d, z1 + 2 * d])}. Die Zuwächse wachsen immer um gleich viel. Wie gross ist der Zuwachs von Figur ${j} zu Figur ${j + 1}?`, etikett: 'Zuwachs:', wert: z,
      fehler: [{ wert: z - d, text: 'Das ist der Zuwachs davor. Es fehlt noch ein Schritt.' }, { wert: z + d, text: 'Das ist der Zuwachs danach. Zähle die Schritte noch einmal.' }, { wert: z1 + j * d, text: 'Zähle nach: Der erste Zuwachs gehört zu Figur 1 und 2.' }],
      weg: `Der Zuwachs wächst jedes Mal um ${d}. Von Figur 1 zu Figur ${j} sind es ${j - 1} Schritte: ${z1} + ${j - 1} ⋅ ${d} = ${z}.`, hinweise: H_ZUWACHS_FOLGE, erklaerung: erkl(v++),
    }, 3))
  })
  return nichtNull(e).map(mitFolge)
}

/* ═══════ Vorlage 3: «Term aufstellen» ═══════ */
export function quadratTermAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 200
  /* leicht: Auswahl, Quadrate und einzelne Plättchen */
  KC([1, 2, 3], [0, 1, 2, 3]).forEach(({ k, c }, i) => {
    const anzahl = k === 1 ? 'einem Quadrat' : `${k} Quadraten`
    const dazu = c === 0 ? '' : c === 1 ? ' Dazu kommt 1 einzelnes Plättchen.' : ` Dazu kommen ${c} einzelne Plättchen.`
    const r = qt(k, c)
    const x = auswahl({
      id: `quadrat-term-1-${k}-${c}`, vorlage: 'quadrat-term', s: 1, themaId, stufe, frage: `Figur n besteht aus ${anzahl} mit je n Plättchen pro Seite.${dazu} Welcher Term gibt die Plättchen an?`, richtig: r, dreh: i, hinweise: H_TERM, v: v++,
      antworten: wahl([[r, 'Ein Quadrat hat n mal n Plättchen.'], [`${k + 1}n${c ? `+${c}` : ''}`, 'Ein Quadrat hat n mal n Plättchen, nicht n plus n.'], [qt(k + 1, c), 'Die Zahl der Quadrate stimmt nicht.'], [qt(k, c + 1), 'Die Zahl der einzelnen Plättchen stimmt nicht.']]),
    })
    if (x) e.push(x)
  })
  /* leicht: Zahl einsetzen */
  const l1: { k: number; c: number; m: number }[] = []
  for (const k of [1, 2]) for (const c of [0, 1, 2]) for (const m of [3, 4, 5]) l1.push({ k, c, m })
  waehle5(l1, 12).forEach(({ k, c, m }, i) => {
    e.push(zahl({
      id: `quadrat-term-1z-${i}-${k}-${c}-${m}`, vorlage: 'quadrat-term', schw: 1, themaId, stufe, frage: `Figur n hat ${qt(k, c)} Plättchen. Wie viele Plättchen hat Figur ${m}?`, etikett: 'Plättchen:', wert: fq(k, c, m),
      fehler: [{ wert: k * m + c, text: 'n² heisst n mal n, nicht n mal die Zahl vor dem n.' }, { wert: k * m * m, text: 'Die einzelnen Plättchen fehlen.' }, { wert: m * m + c, text: 'Die Zahl vor dem n² fehlt.' }, { wert: k * m * m * m + c, text: 'n² heisst nur zweimal n.' }],
      weg: `${m} ⋅ ${m} = ${m * m}${k === 1 ? '' : `. ${k} ⋅ ${m * m} = ${k * m * m}`}${c ? `. Dazu ${c}: ${fq(k, c, m)}` : ''}.`, hinweise: H_EINSETZEN, erklaerung: erkl(v++),
    }, 3))
  })
  /* mittel: Term eintippen, Figuren 1 bis 4 */
  const fehlerTerm = (k: number, c: number) => [
    ...(k !== 1 ? [{ term: qt(1, c), text: 'Die Zahl vor dem n² fehlt. Prüfe es mit Figur 1.' }] : []),
    ...(c !== 0 ? [{ term: qt(k, 0), text: 'Es fehlt noch eine Zahl. Vergleiche mit den Plättchen.' }] : []),
    { term: `${k === 1 ? '' : k}n${c > 0 ? `+${c}` : c < 0 ? `−${-c}` : ''}`, text: 'Hier wächst der Zuwachs nicht. Es braucht ein Quadrat von n.' },
    { term: qt(k, c > 0 ? -c : c + 1), text: 'Die Zahl hinter dem Quadrat stimmt nicht.' },
  ]
  waehle5(KC([1, 2, 3], [0, 1, 2, 3, 4, 5]), 14).forEach(({ k, c }, i) => {
    const w = [1, 2, 3, 4].map((n) => fq(k, c, n))
    e.push(termAufgabe({
      id: `quadrat-term-2-${i}-${k}-${c}`, vorlage: 'quadrat-term', s: 2, themaId, stufe, frage: `Die Figuren 1, 2, 3 und 4 haben ${folgeText(w)} Plättchen. Welcher Term gehört dazu?`, richtig: qt(k, c), fehler: fehlerTerm(k, c),
      weg: `Die Quadratzahlen sind 1, 4, 9, 16.${k !== 1 ? ` Die Plättchen sind ${k} mal so viele: ${w.map((x) => x - c).join(', ')}.` : ''}${c !== 0 ? ` Es ${Math.abs(c) === 1 ? 'kommt' : 'kommen'} ${c > 0 ? c : -c} ${c > 0 ? 'dazu' : 'weg'}.` : ''} Term: ${qt(k, c)}.`,
      tipp: `Vergleiche ${w[0]} mit 1 und ${w[1]} mit 4. Wie viel Unterschied ist es jedes Mal?`, hinweise: H_TERM, v: v++,
    }))
  })
  /* schwer: Term eintippen, Figuren 3 bis 5, auch mit Minus */
  waehle5(KC([1, 2, 3], [-2, -1, 1, 2, 3, 5]), 14).forEach(({ k, c }, i) => {
    const w = [3, 4, 5].map((n) => fq(k, c, n))
    e.push(termAufgabe({
      id: `quadrat-term-3-${i}-${k}-${c}`, vorlage: 'quadrat-term', s: 3, themaId, stufe, frage: `Die Figuren 3, 4 und 5 haben ${folgeText(w)} Plättchen. Welcher Term gehört dazu?`, richtig: qt(k, c), fehler: fehlerTerm(k, c),
      weg: `Die Quadratzahlen für 3, 4 und 5 sind 9, 16 und 25.${k !== 1 ? ` ${k} mal so viele: ${[9, 16, 25].map((x) => k * x).join(', ')}.` : ''} Die Plättchen sind ${c > 0 ? `${c} mehr` : `${-c} weniger`}. Term: ${qt(k, c)}.`,
      tipp: `Rechne für Figur 3: ${k === 1 ? '3 ⋅ 3' : `${k} ⋅ 3 ⋅ 3`} = ${k * 9}. Vergleiche mit ${w[0]}.`, hinweise: H_TERM, v: v++,
    }))
  })
  const l3: { k: number; c: number; m: number }[] = []
  for (const k of [2, 3, 4]) for (const c of [-2, 1, 3, 5]) for (const m of [6, 7, 8, 9]) l3.push({ k, c, m })
  waehle5(l3, 14).forEach(({ k, c, m }, i) => {
    e.push(zahl({
      id: `quadrat-term-3z-${i}-${k}-${c}-${m}`, vorlage: 'quadrat-term', schw: 3, themaId, stufe, frage: `Figur n hat ${qt(k, c)} Plättchen. Wie viele Plättchen hat Figur ${m}?`, etikett: 'Plättchen:', wert: fq(k, c, m),
      fehler: [{ wert: k * m + c, text: 'n² heisst n mal n, nicht n mal die Zahl vor dem n.' }, { wert: (k * m) * (k * m) + c, text: 'Nur das n wird mit sich selbst malgenommen, nicht die Zahl davor.' }, { wert: k * m * m - c, text: 'Das Vorzeichen der letzten Zahl stimmt nicht.' }],
      weg: `${m} ⋅ ${m} = ${m * m}. ${k} ⋅ ${m * m} = ${k * m * m}. ${c > 0 ? `Dazu ${c}` : `Minus ${-c}`}: ${fq(k, c, m)}.`, hinweise: H_EINSETZEN, erklaerung: erkl(v++),
    }, 3))
  })
  return nichtNull(e).map(mitFolge)
}

/* ═══════ Vorlage 4: «Fliesen und Quadrate» ═══════ */
const DINGE: [string, string][] = [['Fliesen', 'Fliese'], ['Kacheln', 'Kachel'], ['Platten', 'Platte'], ['Felder', 'Feld']]
/** Nach «mit» steht die dritte Form: «mit Feldern», aber «mit Fliesen» */
const dativ = (viele: string) => (viele === 'Felder' ? 'Feldern' : viele)
export function quadratFliesenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 300
  /* leicht: Bild, wie viele Plättchen hat das Quadrat */
  for (let s = 2; s <= 13; s++) {
    const z = zahl({
      id: `quadrat-fliesen-1-${s}`, vorlage: 'quadrat-fliesen', schw: 1, themaId, stufe, frage: 'Wie viele Plättchen hat dieses Quadrat?', etikett: 'Plättchen:', wert: s * s,
      fehler: [{ wert: 2 * s, text: 'Das ist n plus n. Es sind n Reihen mit je n Plättchen.' }, { wert: 4 * s - 4, text: 'Das sind nur die Plättchen am Rand.' }, { wert: s * s + s, text: 'Es sind genau so viele Reihen wie Plättchen pro Reihe.' }],
      weg: `${s} Reihen mit je ${s} Plättchen: ${s} ⋅ ${s} = ${s * s}.`, hinweise: H_QUADRAT, erklaerung: erkl(v++),
    }, 3)
    e.push({ ...z, bild: quadrate([s], `Ein Quadrat aus Plättchen mit ${s} Plättchen pro Seite.`) })
  }
  /* mittel: Auswahl ohne Bild */
  for (let n = 3; n <= 14; n++) {
    const [viele, eins] = DINGE[n % 4]
    const r = String(n * n)
    const x = auswahl({
      id: `quadrat-fliesen-2-${n}`, vorlage: 'quadrat-fliesen', s: 2, themaId, stufe, frage: `Ein Raum ist mit ${dativ(viele)} belegt: ${n} Reihen mit je ${n} ${dativ(viele)}. Wie viele ${viele} sind es?`, richtig: r, dreh: n, hinweise: H_FLIESEN, v: v++,
      antworten: wahl([[r, `${n} Reihen mit je ${n} ${viele}.`], [String(2 * n), `Das ist ${n} plus ${n}. Gesucht ist ${n} mal ${n}.`], [String(4 * n - 4), `Das sind nur die ${viele} am Rand.`], [String(n * n + n), `Das sind zu viele. Jede Reihe hat nur ${n} ${viele}.`]]),
    })
    void eins
    if (x) e.push(x)
  }
  /* schwer: Randreihe, Zahl */
  for (let n = 4; n <= 15; n++) {
    const [viele] = DINGE[n % 4]
    const rand = n * n - (n - 2) * (n - 2)
    e.push(zahl({
      id: `quadrat-fliesen-3-${n}`, vorlage: 'quadrat-fliesen', schw: 3, themaId, stufe, frage: `Ein Raum hat ${n} Reihen mit je ${n} ${dativ(viele)}. Alle ${viele} ganz aussen am Rand sind farbig. Wie viele ${viele} sind farbig?`, etikett: 'Farbig:', wert: rand,
      fehler: [{ wert: 4 * n, text: 'Die Ecken wurden doppelt gezählt.' }, { wert: n * n, text: 'Das sind alle, nicht nur die am Rand.' }, { wert: (n - 2) * (n - 2), text: 'Das sind die inneren, nicht die am Rand.' }, { wert: 2 * n - 1, text: 'Das sind nur zwei Seiten. Der Rand geht ganz herum.' }],
      weg: `Alle: ${n} ⋅ ${n} = ${n * n}. Innen: ${n - 2} ⋅ ${n - 2} = ${(n - 2) * (n - 2)}. Am Rand: ${n * n} − ${(n - 2) * (n - 2)} = ${rand}.`, hinweise: H_RAND, erklaerung: erkl(v++),
    }, 3))
  }
  return nichtNull(e).map(mitFolge)
}

/* ═══════ Lernziel «Linear und quadratisch unterscheiden»: Vorlage «Zwei Folgen vergleichen» ═══════ */
/** Erste Figur n (ab 1), bei der n² mehr Plättchen hat als dn+c */
export const ersteFigurQuadratVorne = (d: number, c: number) => { let n = 1; while (n * n <= d * n + c) n++; return n }
const H_VERGLEICH = ['Vergleiche, wie viel von Figur zu Figur dazukommt. Bei welcher Folge ist es immer gleich viel?', 'Bei einer gleichmässig wachsenden Folge kommt jedes Mal dasselbe dazu. Bei n² wird der Zuwachs immer grösser.', 'Setze die Figurnummer in beide Terme ein und vergleiche die Ergebnisse.']
const EINL = 'Zwei Folgen von Plättchen-Figuren: Folge A hat bei Figur n genau '
export function quadratVergleichAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 400
  /* leicht: Folge A (immer d mehr) gegen Folge B (Quadrate im Bild) */
  for (const d of [2, 3, 4, 5, 6, 7]) for (const art of ['schnell', 'zuwachs'] as const) {
    const bild = quadrate([1, 2, 3, 4], 'Vier Quadrate aus Plättchen mit 1, 2, 3 und 4 Plättchen pro Seite (Folge B).')
    const a = [1, 2, 3, 4].map((n) => d * n).join(', ')
    const einl = `Folge A hat ${a} Plättchen bei den Figuren 1 bis 4. Folge B sind die Quadrate im Bild (Figur n hat n mal n Plättchen).`
    const i = e.length
    const x = art === 'schnell'
      ? auswahl({
        id: `quadrat-vergleich-1-${d}-schnell`, vorlage: 'quadrat-vergleich', s: 1, themaId, stufe, bild, frage: `${einl} Welche Folge wächst immer schneller?`, richtig: 'Folge B: Es kommt jedes Mal mehr dazu.', dreh: i, hinweise: H_VERGLEICH, v: v++,
        antworten: wahl([['Folge B: Es kommt jedes Mal mehr dazu.', 'Von Figur zu Figur kommt bei B eine längere Reihe dazu.'], ['Folge A: Sie hat die grösseren Zahlen.', 'Vergleiche nicht die Zahlen, sondern wie viel jedes Mal dazukommt.'], ['Beide gleich schnell: Bei beiden kommen Plättchen dazu.', 'Vergleiche die Zuwächse von Folge A und Folge B.'], ['Keine: Beide wachsen gleichmässig.', 'Vergleiche die Zuwächse von Folge B.']]),
      })
      : auswahl({
        id: `quadrat-vergleich-1-${d}-zuwachs`, vorlage: 'quadrat-vergleich', s: 1, themaId, stufe, frage: `Folge A hat ${a} Plättchen bei den Figuren 1 bis 4. Wie viele Plättchen kommen bei Folge A von Figur zu Figur dazu?`, richtig: `Immer ${d}.`, dreh: i + 1, hinweise: H_VERGLEICH, v: v++,
        antworten: wahl([[`Immer ${d}.`, 'Folge A wächst gleichmässig.'], [`Immer mehr: ${d}, ${d + 2}, ${d + 4}.`, 'Das passt zu den Quadraten (Folge B), nicht zu Folge A.'], [`${4 * d}.`, `Das sind die Plättchen von Figur 4, nicht der Zuwachs.`], [`${d + 1}.`, 'Rechne den Unterschied zwischen zwei Figuren genau nach.']]),
      })
    if (x) e.push(x)
  }
  /* mittel: Eingabe, Folge A = dn, Folge B = n² */
  const Dm: { d: number; m: number }[] = []
  for (const d of [2, 3, 4, 5, 6]) for (const m of [7, 8, 9, 10, 11, 12]) Dm.push({ d, m })
  waehle5(Dm, 14).forEach(({ d, m }, i) => {
    e.push(zahl({
      id: `quadrat-vergleich-2-${i}-${d}-${m}-diff`, vorlage: 'quadrat-vergleich', schw: 2, themaId, stufe, frage: `${EINL}${d}n Plättchen und Folge B genau n² Plättchen. Wie viele Plättchen hat Folge B bei Figur ${m} mehr als Folge A?`, etikett: 'Mehr:', wert: m * m - d * m,
      fehler: [{ wert: m * m, text: 'Das sind alle Plättchen von Folge B. Gesucht ist der Unterschied.' }, { wert: d * m, text: 'Das sind die Plättchen von Folge A.' }, { wert: d * m - m * m, text: 'Folge B hat mehr. Ziehe Folge A von Folge B ab.' }],
      weg: `Folge B: ${m} ⋅ ${m} = ${m * m}. Folge A: ${d} ⋅ ${m} = ${d * m}. Unterschied: ${m * m} − ${d * m} = ${m * m - d * m}.`, hinweise: H_VERGLEICH_DIFF, erklaerung: erkl(v++),
    }, 3))
  })
  for (const m of [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]) {
    const d = 2 + (m % 5)
    e.push(zahl({
      id: `quadrat-vergleich-2-b-${m}-${d}`, vorlage: 'quadrat-vergleich', schw: 2, themaId, stufe, frage: `${EINL}${d}n Plättchen und Folge B genau n² Plättchen. Wie viele Plättchen hat Folge B bei Figur ${m}?`, etikett: 'Plättchen:', wert: m * m,
      fehler: [{ wert: d * m, text: 'Das sind die Plättchen von Folge A.' }, { wert: 2 * m, text: 'n² heisst n mal n, nicht n plus n.' }, { wert: m * m * m, text: 'n² heisst nur zweimal n.' }],
      weg: `${m} ⋅ ${m} = ${m * m}.`, hinweise: H_VERGLEICH_B, erklaerung: erkl(v++),
    }, 3))
  }
  /* schwer: ab welcher Figur ist Folge B vorne? */
  const Dc: { d: number; c: number }[] = []
  for (const d of [3, 4, 5, 6, 7, 8, 9]) for (const c of [0, 4, 6, 10, 12]) Dc.push({ d, c })
  waehle5(Dc, 14).forEach(({ d, c }, i) => {
    const n = ersteFigurQuadratVorne(d, c)
    const vorher = n - 1
    e.push(zahl({
      id: `quadrat-vergleich-3-${i}-${d}-${c}`, vorlage: 'quadrat-vergleich', schw: 3, themaId, stufe, frage: `${EINL}${d}n${c ? `+${c}` : ''} Plättchen und Folge B genau n² Plättchen. Bei welcher Figur hat Folge B zum ersten Mal mehr Plättchen als Folge A?`, etikett: 'Figur:', wert: n,
      fehler: [{ wert: vorher, text: `Bei Figur ${vorher} hat Folge B noch nicht mehr.` }, { wert: n + 1, text: 'Das stimmt, aber es geht schon früher. Gesucht ist die erste Figur.' }, { wert: d, text: 'Prüfe, ob Folge B hier wirklich mehr hat. Setze für n ein.' }],
      weg: `Figur ${vorher}: Folge B ${vorher * vorher}, Folge A ${d * vorher + c}. Figur ${n}: Folge B ${n * n}, Folge A ${d * n + c}. Ab Figur ${n} hat B mehr.`, hinweise: H_VERGLEICH_SUCHE, erklaerung: erkl(v++),
    }, 2))
  })
  for (const d of [3, 4, 5, 6, 7, 8, 9]) {
    e.push(zahl({
      id: `quadrat-vergleich-3-gleich-${d}`, vorlage: 'quadrat-vergleich', schw: 3, themaId, stufe, frage: `${EINL}${d}n Plättchen und Folge B genau n² Plättchen. Bei welcher Figur haben beide Folgen gleich viele Plättchen?`, etikett: 'Figur:', wert: d,
      fehler: [{ wert: d + 1, text: 'Prüfe, ob beide Folgen hier gleich viele Plättchen haben. Setze für n ein.' }, { wert: d - 1, text: 'Hier hat Folge A noch mehr. Setze für n ein und vergleiche.' }, { wert: d * d, text: 'Das sind die Plättchen, nicht die Figur.' }],
      weg: `Figur ${d}: Folge A ${d} ⋅ ${d} = ${d * d}, Folge B ${d} ⋅ ${d} = ${d * d}. Gleich viele.`, hinweise: H_VERGLEICH_SUCHE, erklaerung: erkl(v++),
    }, 2))
  }
  return nichtNull(e).map(mitFolge)
}

/* ═══════ Lernziel «Quadrate mit Zusatzreihen beschreiben»: Vorlage «Quadrat und Zusatzreihen» ═══════ */
const H_ZUSATZ = ['Wie viele Plättchen hat das Quadrat? Und wie viele haben die Zusatzreihen zusammen?', 'Das Quadrat hat n mal n Plättchen. Jede Zusatzreihe hat n Plättchen.', 'Rechne zuerst das Quadrat, dann die Zusatzreihen. Dann zähle zusammen.']
export function quadratZusatzAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 500
  const reihen = (z: number) => (z === 1 ? '1 Zusatzreihe' : `${z} Zusatzreihen`)
  const zn = (z: number) => (z === 1 ? 'n' : `${z}n`)
  const zt = (z: number) => `n²+${z === 1 ? '' : z}n`
  /* leicht: Bild, Eingabe und Auswahl */
  for (const m of [3, 4, 5, 6]) for (const z of [1, 2, 3]) {
    const bild = quadratMitZusatz(m, z, `Eine Figur: ein Quadrat aus Plättchen mit ${m} Plättchen pro Seite und ${reihen(z)} (orange) mit je ${m} Plättchen.`)
    const einl = `Die Figur besteht aus einem Quadrat aus Plättchen (blau) und ${reihen(z)} (orange).`
    const x = zahl({
      id: `quadrat-zusatz-1-${m}-${z}-zahl`, vorlage: 'quadrat-zusatz', schw: 1, themaId, stufe, frage: `${einl} Wie viele Plättchen hat die ganze Figur?`, etikett: 'Plättchen:', wert: m * (m + z),
      fehler: [{ wert: m * m, text: 'Das sind nur die Plättchen des Quadrats. Die Zusatzreihen fehlen.' }, { wert: m + z, text: 'Das ist die Länge einer Reihe, nicht alle Plättchen.' }, { wert: m * m + z, text: 'Jede Zusatzreihe hat mehr als 1 Plättchen.' }],
      weg: `Quadrat: ${m} ⋅ ${m} = ${m * m}. Zusatzreihen: ${z} ⋅ ${m} = ${z * m}. Zusammen: ${m * m} + ${z * m} = ${m * (m + z)}.`, hinweise: H_ZUSATZ, erklaerung: erkl(v++),
    }, 3)
    e.push({ ...x, bild })
    const y = auswahl({
      id: `quadrat-zusatz-1-${m}-${z}-wahl`, vorlage: 'quadrat-zusatz', s: 1, themaId, stufe, bild, frage: `${einl} Wie viele Plättchen sind orange?`, richtig: String(z * m), dreh: m + z, hinweise: H_ZUSATZ_REIHE, v: v++,
      antworten: wahl([[String(z * m), `${reihen(z)} mit je ${m} Plättchen.`], [String(m * m), 'Das ist das Quadrat (blau).'], [String(m + z), 'Das ist die Länge einer Reihe.'], [String(m * (m + z)), 'Das sind alle Plättchen, nicht nur die orangen.']]),
    })
    if (y) e.push(y)
  }
  /* mittel: Term eintippen */
  const fehlerZ = (z: number) => [
    { term: `n²+${z}`, text: 'Jede Zusatzreihe hat n Plättchen, nicht nur 1.' },
    { term: `n+${z === 1 ? '' : z}n`, text: 'Das Quadrat hat n mal n Plättchen, nicht n.' },
    { term: `${z === 1 ? 2 : z}n²`, text: 'Die Zusatzreihen sind keine Quadrate. Jede hat n Plättchen.' },
    { term: `n²${z === 1 ? '' : z}n`, text: 'Zwischen Quadrat und Zusatzreihen fehlt ein Zeichen.' },
  ]
  for (const z of [1, 2, 3, 4, 5, 6]) {
    e.push(termAufgabe({
      id: `quadrat-zusatz-2-${z}-text`, vorlage: 'quadrat-zusatz', s: 2, themaId, stufe, frage: `Figur n besteht aus einem Quadrat aus Plättchen (n Plättchen pro Seite) und ${reihen(z)} mit je n Plättchen. Welcher Term gibt die Plättchen von Figur n an?`, richtig: zt(z), fehler: fehlerZ(z),
      weg: `Quadrat: n². Zusatzreihen: ${zn(z)}. Term: ${zt(z)}.`, tipp: `Das Quadrat hat n mal n Plättchen. Dazu kommen ${z} Reihen mit je n Plättchen.`, hinweise: H_ZUSATZ, v: v++,
    }))
    const w = [1, 2, 3, 4].map((n) => n * n + z * n)
    e.push(termAufgabe({
      id: `quadrat-zusatz-2-${z}-folge`, vorlage: 'quadrat-zusatz', s: 2, themaId, stufe, frage: `Die Figuren sind Quadrate aus Plättchen mit Zusatzreihen. Die Figuren 1, 2, 3 und 4 haben ${folgeText(w)} Plättchen. Welcher Term gehört dazu?`, richtig: zt(z), fehler: fehlerZ(z),
      weg: `Die Quadratzahlen sind 1, 4, 9, 16. Es kommen ${z}, ${2 * z}, ${3 * z}, ${4 * z} dazu, also ${zn(z)}. Term: ${zt(z)}.`, tipp: `Ziehe von jeder Zahl die Quadratzahl (1, 4, 9, 16) ab. Was bleibt übrig?`, hinweise: H_ZUSATZ, v: v++,
    }))
    const w2 = [5, 6, 7].map((n) => n * n + z * n)
    e.push(termAufgabe({
      id: `quadrat-zusatz-2-${z}-fern`, vorlage: 'quadrat-zusatz', s: 2, themaId, stufe, frage: `Die Figuren sind Quadrate aus Plättchen mit Zusatzreihen. Die Figuren 5, 6 und 7 haben ${folgeText(w2)} Plättchen. Welcher Term gehört dazu?`, richtig: zt(z), fehler: fehlerZ(z),
      weg: `Die Quadratzahlen für 5, 6 und 7 sind 25, 36 und 49. Es bleiben ${5 * z}, ${6 * z} und ${7 * z} übrig: ${zn(z)}. Term: ${zt(z)}.`, tipp: `Ziehe von jeder Zahl die Quadratzahl (25, 36, 49) ab. Was bleibt übrig?`, hinweise: H_ZUSATZ, v: v++,
    }))
  }
  /* schwer: einsetzen und rückwärts */
  const Zm: { z: number; m: number }[] = []
  for (const z of [2, 3, 4, 5, 6]) for (const m of [8, 9, 10, 11, 12, 13]) Zm.push({ z, m })
  waehle5(Zm, 14).forEach(({ z, m }, i) => {
    e.push(zahl({
      id: `quadrat-zusatz-3-${i}-${z}-${m}-vor`, vorlage: 'quadrat-zusatz', schw: 3, themaId, stufe, frage: `Die Figuren sind Quadrate aus Plättchen mit Zusatzreihen. Figur n hat ${zt(z)} Plättchen. Wie viele Plättchen hat Figur ${m}?`, etikett: 'Plättchen:', wert: m * m + z * m,
      fehler: [{ wert: m * m, text: 'Die Zusatzreihen fehlen.' }, { wert: m * m + z, text: `Die Zusatzreihen haben je ${m} Plättchen, nicht 1.` }, { wert: m * z * m, text: `Das sind ${z} Quadrate. Die Zusatzreihen haben je ${m} Plättchen.` }],
      weg: `${m} ⋅ ${m} = ${m * m}. ${z} ⋅ ${m} = ${z * m}. Zusammen: ${m * m} + ${z * m} = ${m * m + z * m}.`, hinweise: H_ZUSATZ, erklaerung: erkl(v++),
    }, 3))
  })
  const Zn: { z: number; n: number }[] = []
  for (const z of [2, 3, 4, 5, 6]) for (const n of [5, 6, 7, 8, 9, 10, 11, 12]) Zn.push({ z, n })
  waehle5(Zn, 14).forEach(({ z, n }, i) => {
    const t = n * n + z * n
    e.push(zahl({
      id: `quadrat-zusatz-3-${i}-${z}-${n}-rueck`, vorlage: 'quadrat-zusatz', schw: 3, themaId, stufe, frage: `Die Figuren sind Quadrate aus Plättchen mit Zusatzreihen. Figur n hat ${zt(z)} Plättchen. Welche Figur hat ${t} Plättchen?`, etikett: 'Figur:', wert: n,
      fehler: [{ wert: Math.round(Math.sqrt(t)), text: 'So findest du nur die Figur ohne Zusatzreihen. Die Zusatzreihen gehören dazu.' }, { wert: n + 1, text: 'Setze die Figur in den Term ein und prüfe, ob es genau stimmt.' }, { wert: n - 1, text: 'Setze die Figur in den Term ein und prüfe, ob es genau stimmt.' }],
      weg: `Figur ${n}: ${n} ⋅ ${n} = ${n * n}. ${z} ⋅ ${n} = ${z * n}. Zusammen ${n * n} + ${z * n} = ${t}.`, hinweise: H_ZUSATZ, erklaerung: erkl(v++),
    }, 3))
  })
  return nichtNull(e).map(mitFolge)
}
