/* Level 6: Lernziel 6.1 «Folgen untersuchen, die schneller als gleichmässig wachsen, und Terme dazu aufstellen».
   Vier Vorlagen, jede mit leicht, mittel und schwer. Bilder: nur leicht (Punkte-Quadrate). */
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import { schwerZahl, textErklaerung } from './vorlagen'
import { fq, folgeText, qt, quadrate, waehle5, type Bild } from './quadrat'

const rot = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
type S = 1 | 2 | 3
const SCHW: Record<S, Schwierigkeit> = { 1: 1, 2: 2, 3: 3 }
const erkl = (v: number): Aufgabe['erklaerung'] => ({
  ...textErklaerung('Quadratisch wachsen', [{ titel: 'Der Zuwachs wächst', text: 'Bei Quadraten kommt von Figur zu Figur immer mehr dazu. Figur n hat n mal n Punkte, also n².' }], 'Quadrate: Figur n hat n² Punkte.'),
  quadratMitmach: { v },
})
const H_WACHS = ['Vergleiche, wie viel von Figur zu Figur dazukommt. Ist es immer gleich viel?', 'Rechne den Zuwachs von einer Figur zur nächsten und vergleiche die Zuwächse.', 'Subtrahiere zuerst die ersten beiden Zahlen der Folge.']
const H_ZUWACHS = ['Welche Punkte kommen neu dazu? Sie liegen in einer Reihe am Rand.', 'Der Zuwachs ist die neue Figur minus die alte Figur.', 'Rechne zuerst die Punkte der neuen Figur.']
const H_TERM = ['Welche Folge von Zahlen ergibt n mal n? Vergleiche mit den Punkten der Figuren.', 'Vergleiche die Punkte mit den Quadratzahlen. Wie viel mehr oder weniger sind es, und wie oft kommt n² vor?', 'Rechne zuerst die Quadratzahl der ersten Figur.']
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
  /* leicht: Bild, drei Quadrate mit s, s+1 und s+2 Punkten pro Seite */
  for (let s = 1; s <= 6; s++) for (const art of ['wachs', 'zahl'] as const) {
    const bild = quadrate([s, s + 1, s + 2], `Drei Quadrate aus Punkten mit ${s}, ${s + 1} und ${s + 2} Punkten pro Seite.`)
    const i = e.length
    if (art === 'wachs') {
      e.push(auswahl({
        id: `quadrat-wachstum-1-${s}-wachs`, vorlage: 'quadrat-wachstum', s: 1, themaId, stufe, frage: 'Was geschieht mit dem Zuwachs von Figur zu Figur?', bild, richtig: 'Er wird grösser.', dreh: i, hinweise: H_WACHS, v: v++,
        antworten: wahl([['Er wird grösser.', 'Von Figur zu Figur kommt eine längere Reihe dazu.'], ['Er bleibt gleich.', 'Die neuen Reihen werden länger. Vergleiche die Zuwächse.'], ['Er wird kleiner.', 'Die neuen Reihen werden länger, nicht kürzer.'], ['Er wechselt hin und her.', 'Der Zuwachs ändert sich in einer festen Richtung.']]),
      })!)
    } else {
      const z = 2 * s + 1
      e.push(auswahl({
        id: `quadrat-wachstum-1-${s}-zahl`, vorlage: 'quadrat-wachstum', s: 1, themaId, stufe, frage: 'Wie viele Punkte kommen von der ersten zur zweiten Figur dazu?', bild, richtig: String(z), dreh: i, hinweise: H_WACHS, v: v++,
        antworten: wahl([[String(z), 'Die zweite Figur hat so viele Punkte mehr.'], [String(s + 1), 'Das ist nur die Seite der zweiten Figur.'], [String(z + 2), 'Das ist der Zuwachs zur dritten Figur.'], [String((s + 1) * (s + 1)), 'Das sind alle Punkte der zweiten Figur, nicht nur die neuen.']]),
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
  return nichtNull(e)
}

/* ═══════ Vorlage 2: «Wie viel kommt dazu?» ═══════ */
export function quadratZuwachsAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 100
  for (let m = 1; m <= 12; m++) {
    e.push(zahl({
      id: `quadrat-zuwachs-1-${m}`, vorlage: 'quadrat-zuwachs', schw: 1, themaId, stufe, frage: `Das kleinere Quadrat hat ${m} Punkte pro Seite. Wie viele Punkte kommen zum grösseren Quadrat dazu?`, etikett: 'Punkte:', wert: 2 * m + 1,
      fehler: [{ wert: m + 1, text: 'Das sind nur die Punkte einer Seite. Es gibt zwei Reihen, die sich eine Ecke teilen.' }, { wert: (m + 1) * (m + 1), text: 'Das sind alle Punkte des grösseren Quadrats, nicht nur die neuen.' }, { wert: 2 * (m + 1), text: 'Die Ecke wurde doppelt gezählt.' }],
      weg: `Eine Reihe hat ${m + 1} Punkte, die andere ${m}. Zusammen ${m + 1} + ${m} = ${2 * m + 1}.`, hinweise: H_ZUWACHS, erklaerung: erkl(v++),
    }, 3))
    const last = e[e.length - 1]
    last.bild = quadrate([m + 1], `Ein Quadrat aus Punkten mit ${m + 1} Punkten pro Seite. Die neue Reihe ist farbig.`, true)
  }
  waehle5(KC([1, 2, 3], [0, 1, 2, 3]).flatMap((x) => [3, 4, 5, 6].map((n) => ({ ...x, n }))), 16).forEach(({ k, c, n }, i) => {
    const z = fq(k, c, n + 1) - fq(k, c, n)
    e.push(zahl({
      id: `quadrat-zuwachs-2-${i}-${k}-${c}-${n}`, vorlage: 'quadrat-zuwachs', schw: 2, themaId, stufe, frage: `Figur n hat ${qt(k, c)} Punkte. Wie viele Punkte kommen von Figur ${n} zu Figur ${n + 1} dazu?`, etikett: 'Punkte:', wert: z,
      fehler: [{ wert: fq(k, c, n + 1), text: 'Das sind alle Punkte der grösseren Figur, nicht nur die neuen.' }, { wert: fq(k, c, n + 1) - fq(k, c, n) + k, text: 'Rechne beide Figuren noch einmal aus.' }, { wert: fq(k, c, n), text: 'Das sind die Punkte der kleineren Figur.' }],
      weg: `Figur ${n}: ${fq(k, c, n)} Punkte. Figur ${n + 1}: ${fq(k, c, n + 1)} Punkte. Zuwachs: ${fq(k, c, n + 1)} − ${fq(k, c, n)} = ${z}.`, hinweise: H_ZUWACHS, erklaerung: erkl(v++),
    }, 3))
  })
  const l3: { z1: number; d: number; j: number }[] = []
  for (const z1 of [3, 4, 5, 6]) for (const d of [2, 3, 4, 6]) for (const j of [5, 6, 7]) l3.push({ z1, d, j })
  waehle5(l3, 15).forEach(({ z1, d, j }, i) => {
    const z = z1 + (j - 1) * d
    e.push(zahl({
      id: `quadrat-zuwachs-3-${i}-${z1}-${d}-${j}`, vorlage: 'quadrat-zuwachs', schw: 3, themaId, stufe, frage: `Die ersten Zuwächse einer Folge sind ${folgeText([z1, z1 + d, z1 + 2 * d])}. Die Zuwächse wachsen immer um gleich viel. Wie gross ist der Zuwachs von Figur ${j} zu Figur ${j + 1}?`, etikett: 'Zuwachs:', wert: z,
      fehler: [{ wert: z - d, text: 'Das ist der Zuwachs davor. Es fehlt noch ein Schritt.' }, { wert: z + d, text: 'Das ist der Zuwachs danach. Zähle die Schritte noch einmal.' }, { wert: z1 + j * d, text: 'Zähle nach: Der erste Zuwachs gehört zu Figur 1 und 2.' }],
      weg: `Der Zuwachs wächst jedes Mal um ${d}. Von Figur 1 zu Figur ${j} sind es ${j - 1} Schritte: ${z1} + ${j - 1} ⋅ ${d} = ${z}.`, hinweise: H_ZUWACHS, erklaerung: erkl(v++),
    }, 3))
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 3: «Term aufstellen» ═══════ */
export function quadratTermAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 200
  /* leicht: Auswahl, Quadrate und einzelne Punkte */
  KC([1, 2, 3], [0, 1, 2, 3]).forEach(({ k, c }, i) => {
    const anzahl = k === 1 ? 'einem Quadrat' : `${k} Quadraten`
    const dazu = c === 0 ? '' : c === 1 ? ' Dazu kommt 1 einzelner Punkt.' : ` Dazu kommen ${c} einzelne Punkte.`
    const r = qt(k, c)
    const x = auswahl({
      id: `quadrat-term-1-${k}-${c}`, vorlage: 'quadrat-term', s: 1, themaId, stufe, frage: `Figur n besteht aus ${anzahl} mit je n Punkten pro Seite.${dazu} Welcher Term gibt die Punkte an?`, richtig: r, dreh: i, hinweise: H_TERM, v: v++,
      antworten: wahl([[r, 'Ein Quadrat hat n mal n Punkte.'], [`${k + 1}n${c ? `+${c}` : ''}`, 'Ein Quadrat hat n mal n Punkte, nicht n plus n.'], [qt(k + 1, c), 'Die Zahl der Quadrate stimmt nicht.'], [qt(k, c + 1), 'Die Zahl der einzelnen Punkte stimmt nicht.']]),
    })
    if (x) e.push(x)
  })
  /* leicht: Zahl einsetzen */
  const l1: { k: number; c: number; m: number }[] = []
  for (const k of [1, 2]) for (const c of [0, 1, 2]) for (const m of [3, 4, 5]) l1.push({ k, c, m })
  waehle5(l1, 12).forEach(({ k, c, m }, i) => {
    e.push(zahl({
      id: `quadrat-term-1z-${i}-${k}-${c}-${m}`, vorlage: 'quadrat-term', schw: 1, themaId, stufe, frage: `Figur n hat ${qt(k, c)} Punkte. Wie viele Punkte hat Figur ${m}?`, etikett: 'Punkte:', wert: fq(k, c, m),
      fehler: [{ wert: k * m + c, text: 'n² heisst n mal n, nicht n mal die Zahl vor dem n.' }, { wert: k * m * m, text: 'Die einzelnen Punkte fehlen.' }, { wert: m * m + c, text: 'Die Zahl vor dem n² fehlt.' }, { wert: k * m * m * m + c, text: 'n² heisst nur zweimal n.' }],
      weg: `${m} ⋅ ${m} = ${m * m}${k === 1 ? '' : `. ${k} ⋅ ${m * m} = ${k * m * m}`}${c ? `. Dazu ${c}: ${fq(k, c, m)}` : ''}.`, hinweise: H_EINSETZEN, erklaerung: erkl(v++),
    }, 3))
  })
  /* mittel: Term eintippen, Figuren 1 bis 4 */
  const fehlerTerm = (k: number, c: number) => [
    ...(k !== 1 ? [{ term: qt(1, c), text: 'Die Zahl vor dem n² fehlt. Prüfe es mit Figur 1.' }] : []),
    ...(c !== 0 ? [{ term: qt(k, 0), text: 'Es fehlt noch eine Zahl. Vergleiche mit den Punkten.' }] : []),
    { term: `${k === 1 ? '' : k}n${c > 0 ? `+${c}` : c < 0 ? `−${-c}` : ''}`, text: 'Hier wächst der Zuwachs nicht. Es braucht ein Quadrat von n.' },
    { term: qt(k, c > 0 ? -c : c + 1), text: 'Die Zahl hinter dem Quadrat stimmt nicht.' },
  ]
  waehle5(KC([1, 2, 3], [0, 1, 2, 3, 4, 5]), 14).forEach(({ k, c }, i) => {
    const w = [1, 2, 3, 4].map((n) => fq(k, c, n))
    e.push(termAufgabe({
      id: `quadrat-term-2-${i}-${k}-${c}`, vorlage: 'quadrat-term', s: 2, themaId, stufe, frage: `Die Figuren 1, 2, 3 und 4 haben ${folgeText(w)} Punkte. Welcher Term gehört dazu?`, richtig: qt(k, c), fehler: fehlerTerm(k, c),
      weg: `Die Quadratzahlen sind 1, 4, 9, 16.${k !== 1 ? ` Die Punkte sind ${k} mal so viele: ${w.map((x) => x - c).join(', ')}.` : ''}${c !== 0 ? ` Es kommen ${c > 0 ? c : -c} ${c > 0 ? 'dazu' : 'weg'}.` : ''} Term: ${qt(k, c)}.`,
      tipp: `Vergleiche ${w[0]} mit 1 und ${w[1]} mit 4. Wie viel Unterschied ist es jedes Mal?`, hinweise: H_TERM, v: v++,
    }))
  })
  /* schwer: Term eintippen, Figuren 3 bis 5, auch mit Minus */
  waehle5(KC([1, 2, 3], [-2, -1, 1, 2, 3, 5]), 14).forEach(({ k, c }, i) => {
    const w = [3, 4, 5].map((n) => fq(k, c, n))
    e.push(termAufgabe({
      id: `quadrat-term-3-${i}-${k}-${c}`, vorlage: 'quadrat-term', s: 3, themaId, stufe, frage: `Die Figuren 3, 4 und 5 haben ${folgeText(w)} Punkte. Welcher Term gehört dazu?`, richtig: qt(k, c), fehler: fehlerTerm(k, c),
      weg: `Die Quadratzahlen für 3, 4 und 5 sind 9, 16 und 25.${k !== 1 ? ` ${k} mal so viele: ${[9, 16, 25].map((x) => k * x).join(', ')}.` : ''} Die Punkte sind ${c > 0 ? `${c} mehr` : `${-c} weniger`}. Term: ${qt(k, c)}.`,
      tipp: `Rechne für Figur 3: ${k === 1 ? '3 ⋅ 3' : `${k} ⋅ 3 ⋅ 3`} = ${k * 9}. Vergleiche mit ${w[0]}.`, hinweise: H_TERM, v: v++,
    }))
  })
  const l3: { k: number; c: number; m: number }[] = []
  for (const k of [2, 3, 4]) for (const c of [-2, 1, 3, 5]) for (const m of [6, 7, 8, 9]) l3.push({ k, c, m })
  waehle5(l3, 14).forEach(({ k, c, m }, i) => {
    e.push(zahl({
      id: `quadrat-term-3z-${i}-${k}-${c}-${m}`, vorlage: 'quadrat-term', schw: 3, themaId, stufe, frage: `Figur n hat ${qt(k, c)} Punkte. Wie viele Punkte hat Figur ${m}?`, etikett: 'Punkte:', wert: fq(k, c, m),
      fehler: [{ wert: k * m + c, text: 'n² heisst n mal n, nicht n mal die Zahl vor dem n.' }, { wert: (k * m) * (k * m) + c, text: 'Nur das n wird mit sich selbst malgenommen, nicht die Zahl davor.' }, { wert: k * m * m - c, text: 'Das Vorzeichen der letzten Zahl stimmt nicht.' }],
      weg: `${m} ⋅ ${m} = ${m * m}. ${k} ⋅ ${m * m} = ${k * m * m}. ${c > 0 ? `Dazu ${c}` : `Minus ${-c}`}: ${fq(k, c, m)}.`, hinweise: H_EINSETZEN, erklaerung: erkl(v++),
    }, 3))
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 4: «Fliesen und Quadrate» ═══════ */
const DINGE: [string, string][] = [['Fliesen', 'Fliese'], ['Kacheln', 'Kachel'], ['Platten', 'Platte'], ['Felder', 'Feld']]
export function quadratFliesenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 300
  /* leicht: Bild, wie viele Punkte hat das Quadrat */
  for (let s = 2; s <= 13; s++) {
    const z = zahl({
      id: `quadrat-fliesen-1-${s}`, vorlage: 'quadrat-fliesen', schw: 1, themaId, stufe, frage: 'Wie viele Punkte hat dieses Quadrat?', etikett: 'Punkte:', wert: s * s,
      fehler: [{ wert: 2 * s, text: 'Das ist n plus n. Es sind n Reihen mit je n Punkten.' }, { wert: 4 * s - 4, text: 'Das sind nur die Punkte am Rand.' }, { wert: s * s + s, text: 'Es sind genau so viele Reihen wie Punkte pro Reihe.' }],
      weg: `${s} Reihen mit je ${s} Punkten: ${s} ⋅ ${s} = ${s * s}.`, hinweise: H_FLIESEN, erklaerung: erkl(v++),
    }, 3)
    e.push({ ...z, bild: quadrate([s], `Ein Quadrat aus Punkten mit ${s} Punkten pro Seite.`) })
  }
  /* mittel: Auswahl ohne Bild */
  for (let n = 3; n <= 14; n++) {
    const [viele, eins] = DINGE[n % 4]
    const r = String(n * n)
    const x = auswahl({
      id: `quadrat-fliesen-2-${n}`, vorlage: 'quadrat-fliesen', s: 2, themaId, stufe, frage: `Ein Raum ist mit ${viele} belegt: ${n} Reihen mit je ${n} ${viele}. Wie viele ${viele} sind es?`, richtig: r, dreh: n, hinweise: H_FLIESEN, v: v++,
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
      id: `quadrat-fliesen-3-${n}`, vorlage: 'quadrat-fliesen', schw: 3, themaId, stufe, frage: `Ein Raum hat ${n} Reihen mit je ${n} ${viele}. Alle ${viele} ganz aussen am Rand sind farbig. Wie viele ${viele} sind farbig?`, etikett: 'Farbig:', wert: rand,
      fehler: [{ wert: 4 * n, text: 'Die Ecken wurden doppelt gezählt.' }, { wert: n * n, text: 'Das sind alle, nicht nur die am Rand.' }, { wert: (n - 2) * (n - 2), text: 'Das sind die inneren, nicht die am Rand.' }, { wert: 2 * n - 1, text: 'Das sind nur zwei Seiten. Der Rand geht ganz herum.' }],
      weg: `Alle: ${n} ⋅ ${n} = ${n * n}. Innen: ${n - 2} ⋅ ${n - 2} = ${(n - 2) * (n - 2)}. Am Rand: ${n * n} − ${(n - 2) * (n - 2)} = ${rand}.`, hinweise: H_RAND, erklaerung: erkl(v++),
    }, 3))
  }
  return nichtNull(e)
}
