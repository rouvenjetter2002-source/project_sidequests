/* Level 6: Lernziel 6.2 «Binomische Formeln mit Flächen erklären und beim Rechnen nutzen».
   Vier Vorlagen, jede mit leicht, mittel und schwer. Bild: nur leicht bei «Quadrat aus Teilen». */
import { beiDiesemFehler, dochFalsch } from './rueckTerm'
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import { schwerZahl, textErklaerung } from './vorlagen'
import { L5, dritte, minusQuadrat, plusQuadrat, poly, teileBild, waehle5, type Bild } from './binom'

const rot = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
const NAMEN = ['Mia', 'Ben', 'Lena', 'Noah']
type S = 1 | 2 | 3
const SCHW: Record<S, Schwierigkeit> = { 1: 1, 2: 2, 3: 3 }
const erkl = (v: number): Aufgabe['erklaerung'] => ({
  ...textErklaerung('Quadrat zerlegen', [{ titel: 'Vier Teile', text: 'Ein Quadrat mit der Seite n+3 besteht aus n², zwei Rechtecken mit je 3n und 9. Darum ist (n+3)² nicht n²+9.' }], 'Das Quadrat hat vier Teile. In der Mitte stehen zwei Rechtecke.'),
  binomMitmach: { v },
})
const H_TEILE = ['Zeichne das Quadrat in vier Teile. Welche Teile gibt es?', 'Fläche eines Rechtecks: Länge mal Breite. Das kleine Quadrat hat zwei gleich lange Seiten.', 'Schreibe zuerst die Seitenlängen des Teils auf.']
const H_MULT = ['Multipliziere jeden Teil der ersten Klammer mit jedem Teil der zweiten Klammer.', 'Es entstehen vier Teile. Die beiden Teile in der Mitte werden zusammengefasst.', 'Schreibe zuerst das Quadrat des ersten Teils auf.']
const H_PRUEFEN = ['Schreibe die Klammer zweimal auf und multipliziere sie Teil für Teil.', 'Wenn die Klammer ausmultipliziert wird, entstehen vier Teile. Zwei davon liegen in der Mitte.', 'Rechne zuerst das Quadrat des ersten Teils und das Quadrat des zweiten Teils.']
const H_RECHNEN = ['Zerlege die Zahl in einen runden Teil und einen kleinen Teil.', 'Schreibe das Quadrat der Summe mit den vier Teilen auf: erster Teil im Quadrat, zweimal beide, zweiter Teil im Quadrat.', 'Rechne zuerst das Quadrat des runden Teils.']
const H_ZAHL = ['Setze zuerst die Zahl für den Buchstaben ein.', 'Rechne die beiden Seiten einzeln aus und vergleiche.', 'Rechne zuerst die Klammer aus.']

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
  const z = schwerZahl(p)
  return { ...z, zahl: { ...z.zahl!, stellen } }
}
const wahl = (z: [string, string][]): Wahl[] => z.map(([text, feedback]) => ({ text, feedback }))
const nichtNull = (l: (Aufgabe | null)[]): Aufgabe[] => l.filter((x): x is Aufgabe => x !== null)
const BS = [2, 3, 4, 5, 6, 7, 8, 9]

/* ═══════ Vorlage 1: «Quadrat aus Teilen» ═══════ */
export function binomFlaecheAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 0
  for (const b of BS) {
    const L = L5(b)
    const bild = teileBild(L, b)
    e.push(zahl({
      id: `binom-flaeche-1-${b}-quadrat`, vorlage: 'binom-flaeche', schw: 1, themaId, stufe, frage: 'Wie gross ist das kleine Quadrat unten rechts?', etikett: 'Fläche:', wert: b * b,
      fehler: [{ wert: 2 * b, text: `Das ist ${b} plus ${b}. Die Fläche eines Quadrats ist Seite mal Seite.` }, { wert: b, text: 'Das ist nur die Seite. Gesucht ist die Fläche.' }, { wert: 4 * b, text: 'Das ist der Umfang, nicht die Fläche.' }],
      weg: `Die Seite ist ${b}. Fläche: ${b} ⋅ ${b} = ${b * b}.`, hinweise: H_TEILE, erklaerung: erkl(v++),
    }, 3))
    e[e.length - 1].bild = bild
    e.push(termAufgabe({
      id: `binom-flaeche-1-${b}-rechteck`, vorlage: 'binom-flaeche', s: 1, themaId, stufe, frage: 'Wie gross ist das Rechteck oben rechts?', bild, richtig: `${b}${L}`,
      fehler: [{ term: `${L}+${b}`, text: 'Die Fläche eines Rechtecks ist Länge mal Breite, nicht plus.' }, { term: `${b}${L}²`, text: 'Die Seiten sind einmal der Buchstabe und einmal die Zahl.' }, { term: String(b * b), text: 'Das ist das kleine Quadrat. Dieses Rechteck hat eine längere Seite.' }],
      weg: `Länge ${L}, Breite ${b}: Fläche ${b}${L}.`, tipp: `Die Seiten sind ${L} und ${b}. Fläche = Länge mal Breite.`, hinweise: H_TEILE, v: v++,
    }))
  }
  waehle5(BS.flatMap((b) => [0, 1, 2].map((j) => ({ b, L: L5(j) }))), 14).forEach(({ b, L }, i) => {
    const r = `${L}², zwei Rechtecke mit je ${b}${L} und ${b * b}`
    const x = auswahl({
      id: `binom-flaeche-2-${i}-${L}-${b}`, vorlage: 'binom-flaeche', s: 2, themaId, stufe, frage: `Ein Quadrat hat die Seite ${L}+${b}. Aus welchen Flächen besteht es?`, richtig: r, dreh: i, hinweise: H_TEILE, v: v++,
      antworten: wahl([[r, 'Das Quadrat besteht aus vier Teilen.'], [`${L}² und ${b * b}`, 'Die beiden Rechtecke in der Mitte fehlen.'], [`${L}², ein Rechteck mit ${b}${L} und ${b * b}`, 'Es gibt zwei gleiche Rechtecke.'], [`${L}², zwei Rechtecke mit je ${b}${L} und ${b}`, 'Das kleine Quadrat hat die Fläche Seite mal Seite.']]),
    })
    if (x) e.push(x)
  })
  waehle5(BS.flatMap((b) => [0, 1, 2].map((j) => ({ b, L: L5(j + 1) }))), 14).forEach(({ b, L }, i) => {
    e.push(termAufgabe({
      id: `binom-flaeche-3-${i}-${L}-${b}`, vorlage: 'binom-flaeche', s: 3, themaId, stufe, frage: `Ein Quadrat hat die Seite ${L}+${b}. Wie gross sind die beiden Rechtecke in der Mitte zusammen?`, richtig: `${2 * b}${L}`,
      fehler: [{ term: `${b}${L}`, text: 'Das ist nur ein Rechteck. Es gibt zwei.' }, { term: `${b * b}`, text: 'Das ist das kleine Quadrat.' }, { term: `${2 * b}${L}²`, text: 'Die Seiten sind einmal der Buchstabe und einmal die Zahl.' }],
      weg: `Ein Rechteck hat die Fläche ${b}${L}. Zwei Rechtecke: 2 ⋅ ${b} = ${2 * b}, also ${2 * b}${L}.`, tipp: `Ein Rechteck hat die Fläche ${b}${L}. Wie viele Rechtecke sind es?`, hinweise: H_TEILE, v: v++,
    }))
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 2: «Ausmultiplizieren» ═══════ */
export function binomAusmultAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 100
  waehle5([2, 3, 4, 5, 6].flatMap((b) => [0, 1, 2].map((j) => ({ b, L: L5(j) }))), 12).forEach(({ b, L }, i) => {
    const r = plusQuadrat(L, b)
    const x = auswahl({
      id: `binom-ausmult-1-${i}-${L}-${b}`, vorlage: 'binom-ausmult', s: 1, themaId, stufe, frage: `Was ist (${L}+${b})² ausmultipliziert?`, richtig: r, dreh: i, hinweise: H_MULT, v: v++,
      antworten: wahl([[r, 'Alle vier Teile sind da.'], [poly(L, 0, b * b), 'In der Mitte fehlt ein Teil. Dort gehören zwei gleiche Teile hin.'], [poly(L, b, b * b), 'In der Mitte stehen zwei gleiche Teile.'], [poly(L, 2 * b, b), 'Auch die Zahl hinter dem Plus wird quadriert.']]),
    })
    if (x) e.push(x)
  })
  const mit = (L: string, b: number, minus: boolean) => (minus ? minusQuadrat(L, b) : plusQuadrat(L, b))
  const fehlerQ = (L: string, b: number, minus: boolean) => [
    { term: poly(L, 0, b * b), text: 'In der Mitte fehlt ein Teil. Dort gehören zwei gleiche Teile hin.' },
    { term: poly(L, minus ? -b : b, b * b), text: 'In der Mitte stehen zwei gleiche Teile.' },
    { term: poly(L, minus ? 2 * b : -2 * b, b * b), text: 'Das Zeichen in der Mitte stimmt nicht. Es ist gleich wie in der Klammer.' },
    { term: poly(L, minus ? -2 * b : 2 * b, -b * b), text: 'Das Quadrat der Zahl ist immer plus.' },
  ]
  waehle5([2, 3, 4, 5, 6].flatMap((b) => [0, 1, 2].flatMap((j) => [false, true].map((m) => ({ b, L: L5(j + 1), m })))), 14).forEach(({ b, L, m }, i) => {
    e.push(termAufgabe({
      id: `binom-ausmult-2-${i}-${L}-${b}-${m ? 'minus' : 'plus'}`, vorlage: 'binom-ausmult', s: 2, themaId, stufe, frage: `Multipliziere aus: (${L}${m ? '−' : '+'}${b})²`, richtig: mit(L, b, m), fehler: fehlerQ(L, b, m),
      weg: `Quadrat des ersten Teils: ${L}². Mitte: 2 ⋅ ${b} = ${2 * b}, also ${m ? '−' : '+'}${2 * b}${L}. Quadrat des zweiten Teils: ${b * b}.`, tipp: `Die Mitte ist zweimal ${L} mal ${b}. Das zweite Quadrat ist ${b} mal ${b}.`, hinweise: H_MULT, v: v++,
    }))
  })
  waehle5([3, 4, 5, 6, 7, 8, 9].flatMap((b) => [0, 1, 2].map((j) => ({ b, L: L5(j + 2) }))), 14).forEach(({ b, L }, i) => {
    e.push(termAufgabe({
      id: `binom-ausmult-3-${i}-${L}-${b}`, vorlage: 'binom-ausmult', s: 3, themaId, stufe, frage: `Multipliziere aus: (${L}+${b})(${L}−${b})`, richtig: dritte(L, b),
      fehler: [{ term: poly(L, 0, b * b), text: 'Die Zahl wird mit sich selbst malgenommen, aber mit Minus.' }, { term: plusQuadrat(L, b), text: 'Das ist (Plus)². Hier steht in der zweiten Klammer ein Minus.' }, { term: poly(L, 0, -b), text: 'Die Zahl hinter dem Minus wird mit sich selbst malgenommen.' }, { term: minusQuadrat(L, b), text: 'In der Mitte heben sich die beiden Teile auf.' }],
      weg: `${L}² − ${b}${L} + ${b}${L} − ${b * b}. Die Mitte hebt sich auf: ${dritte(L, b)}.`, tipp: `Multipliziere jeden Teil mit jedem. Die beiden Teile in der Mitte heben sich auf.`, hinweise: H_MULT, v: v++,
    }))
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 3: «Stimmt das?» ═══════ */
export function binomPruefenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 200
  const JA = 'Ja, das stimmt.'
  const stufeAuswahl = (s: 1 | 2, anzahl: number) => {
    const m = s === 2
    const l: { b: number; art: number }[] = []
    for (const b of BS) for (const art of [0, 1, 2, 3]) l.push({ b, art })
    waehle5(l, anzahl).forEach(({ b, art }, i) => {
      const L = L5(i + s)
      const z = m ? '−' : '+'
      const texte = [JA, 'Nein, in der Mitte fehlt ein Teil.', `Nein, die Zahl hinter dem ${m ? 'Minus' : 'Plus'} wurde nicht quadriert.`, 'Nein, das Vorzeichen in der Mitte ist falsch.']
      /* Was bei jeder Antwort dastehen müsste */
      const gaebe = [m ? minusQuadrat(L, b) : plusQuadrat(L, b), poly(L, 0, m ? -b * b : b * b), poly(L, m ? -2 * b : 2 * b, b), m ? plusQuadrat(L, b) : minusQuadrat(L, b)]
      const behauptung = gaebe[art]
      const richtig = texte[art]
      const x = auswahl({
        id: `binom-pruefen-${s}-${i}-${L}-${b}-${art}`, vorlage: 'binom-pruefen', s, themaId, stufe, frage: `${NAMEN[i % 4]} sagt: «(${L}${z}${b})² = ${behauptung}». Stimmt das?`, richtig, dreh: i, hinweise: H_PRUEFEN, v: v++,
        antworten: texte.map((t, k) => ({ text: t, feedback: k === art ? 'So ist es.' : k === 0 ? dochFalsch(gaebe[0], behauptung) : beiDiesemFehler(gaebe[k], behauptung) })),
      })
      if (x) e.push(x)
    })
  }
  stufeAuswahl(1, 16)
  stufeAuswahl(2, 16)
  const l3: { b: number; n: number }[] = []
  for (const b of [2, 3, 4, 5, 6]) for (const n of [3, 4, 5, 6, 7, 8]) l3.push({ b, n })
  waehle5(l3, 15).forEach(({ b, n }, i) => {
    e.push(zahl({
      id: `binom-pruefen-3-${i}-${b}-${n}`, vorlage: 'binom-pruefen', schw: 3, themaId, stufe, frage: `Wir setzen n = ${n} ein. Wie viel grösser ist (n+${b})² als n²+${b * b}?`, etikett: 'Unterschied:', wert: 2 * b * n,
      fehler: [{ wert: (n + b) * (n + b), text: 'Das ist der Wert von (n+' + b + ')². Gesucht ist der Unterschied zu n²+' + b * b + '.' }, { wert: n * n + b * b, text: 'Das ist der Wert von n²+' + b * b + '. Gesucht ist der Unterschied.' }, { wert: b * n, text: 'Es fehlt ein zweites Rechteck.' }],
      weg: `(${n}+${b})² = ${(n + b) ** 2}. ${n}²+${b * b} = ${n * n + b * b}. Unterschied: ${(n + b) ** 2} − ${n * n + b * b} = ${2 * b * n}.`, hinweise: H_ZAHL, erklaerung: erkl(v++),
    }, 3))
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 4: «Geschickt rechnen» ═══════ */
export function binomRechnenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 300
  const l1: { t: number; u: number }[] = []
  for (let t = 2; t <= 9; t++) for (const u of [1, 2]) l1.push({ t, u })
  waehle5(l1, 14).forEach(({ t, u }, i) => {
    const z = 10 * t + u
    const r = `${100 * t * t}+${20 * t * u}+${u * u}`
    const x = auswahl({
      id: `binom-rechnen-1-${i}-${z}`, vorlage: 'binom-rechnen', s: 1, themaId, stufe, frage: `${z}² = (${10 * t}+${u})². Welche Rechnung ist richtig?`, richtig: r, dreh: i, hinweise: H_RECHNEN, v: v++,
      antworten: wahl([[r, 'Alle drei Teile sind dabei.'], [`${100 * t * t}+${u * u}`, 'In der Mitte fehlt ein Teil. Dort gehören zwei gleiche Teile hin.'], [`${100 * t * t}+${10 * t * u}+${u * u}`, 'Die Mitte ist zweimal beide Zahlen.'], [`${100 * t * t}+${2 * u}+${u * u}`, 'Die Mitte rechnet mit der ganzen Zahl, nicht mit der kleinen.']]),
    })
    if (x) e.push(x)
  })
  const l2: { t: number; u: number; minus: boolean }[] = []
  for (let t = 2; t <= 9; t++) for (const u of [1, 2, 3]) for (const minus of [false, true]) l2.push({ t, u, minus })
  waehle5(l2, 14).forEach(({ t, u, minus }, i) => {
    const z = minus ? 10 * (t + 1) - u : 10 * t + u
    const r0 = minus ? 10 * (t + 1) : 10 * t
    const w = z * z
    e.push(zahl({
      id: `binom-rechnen-2-${i}-${z}`, vorlage: 'binom-rechnen', schw: 2, themaId, stufe, frage: `Rechne ${z}² mit (${r0}${minus ? '−' : '+'}${u})². Wie gross ist ${z}²?`, etikett: 'Ergebnis:', wert: w,
      fehler: [{ wert: r0 * r0 + u * u, text: 'In der Mitte fehlt ein Teil. Dort gehören zwei gleiche Teile hin.' }, { wert: minus ? r0 * r0 + 2 * r0 * u + u * u : r0 * r0 - 2 * r0 * u + u * u, text: 'Das Zeichen in der Mitte stimmt nicht. Es ist gleich wie in der Klammer.' }, { wert: r0 * r0 + (minus ? -1 : 1) * r0 * u + u * u, text: 'In der Mitte fehlt der Faktor 2.' }],
      weg: `${r0 * r0} ${minus ? '−' : '+'} ${2 * r0 * u} + ${u * u} = ${w}.`, hinweise: H_RECHNEN, erklaerung: erkl(v++),
    }))
  })
  const l3: { m: number; u: number }[] = []
  for (const m of [20, 30, 40, 50, 60, 70, 80, 90]) for (const u of [1, 2, 3, 4, 5]) l3.push({ m, u })
  waehle5(l3, 14).forEach(({ m, u }, i) => {
    e.push(zahl({
      id: `binom-rechnen-3-${i}-${m}-${u}`, vorlage: 'binom-rechnen', schw: 3, themaId, stufe, frage: `Rechne geschickt: ${m - u} ⋅ ${m + u}`, etikett: 'Ergebnis:', wert: m * m - u * u,
      fehler: [{ wert: m * m, text: 'Es fehlt noch der Abzug.' }, { wert: m * m + u * u, text: 'Das Quadrat der kleinen Zahl wird abgezogen.' }, { wert: m * m - u, text: 'Die kleine Zahl wird mit sich selbst malgenommen.' }],
      weg: `${m - u} ⋅ ${m + u} = (${m}−${u})(${m}+${u}) = ${m * m} − ${u * u} = ${m * m - u * u}.`, hinweise: H_RECHNEN, erklaerung: erkl(v++),
    }))
  })
  return nichtNull(e)
}
