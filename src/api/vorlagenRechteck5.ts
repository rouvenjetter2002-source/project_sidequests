/* Level 5: Lernziel 5.2 «Ein Produkt als Rechteck zeichnen und daraus eine Summe ablesen».
   Vier Vorlagen, jede mit leicht, mittel und schwer. Bilder: leicht und mittel (das Rechteck ist der Kern); schwer immer als Text. */
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import { schwerZahl, textErklaerung } from './vorlagen'
import { L5, lin5, rechteckBild, waehle5, type Teil } from './rechteck'

const NAMEN = ['Mia', 'Ben', 'Lena', 'Noah']
const rot = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
type S = 1 | 2 | 3
const SCHW: Record<S, Schwierigkeit> = { 1: 1, 2: 2, 3: 3 }
const erkl = (v: number): Aufgabe['erklaerung'] => ({
  ...textErklaerung('Produkt als Rechteck', [{ titel: 'Teilstücke', text: 'Die Fläche eines Rechtecks ist Höhe mal Breite. Teilt man die Breite, teilt sich auch die Fläche.' }], 'Höhe mal Breite. Breite geteilt, Fläche geteilt.'),
  rechteckMitmach: { v },
})
const H_FLAECHE = ['Die Fläche eines Rechtecks ist Höhe mal Breite. Welche Breite hat das ganze Rechteck?', 'Rechne die Teile der Breite zuerst zusammen. Multipliziere dann mit der Höhe.', 'Rechne zuerst die Breite aus, dann Höhe mal Breite.']
const H_SUMME = ['Wie gross ist jedes Teilstück einzeln?', 'Das Teilstück ist Höhe mal seine Breite. Die ganze Fläche ist die Summe der Teilstücke.', 'Rechne die Höhe mal die Breite des linken Teils, dann des rechten Teils.']
const H_RECHNUNG = ['Rechne die Fläche der beiden Teilstücke einzeln aus.', 'Die Höhe gilt für beide Teilstücke. Die Fläche ist die Summe der zwei Flächen.', 'Setze die Höhe mal die Breite des ersten Teils, dann plus Höhe mal Breite des zweiten Teils.']
const H_FEHLER = ['Rechne die Teilstücke selbst aus und vergleiche mit dem Ergebnis.', 'Prüfe jedes Teilstück: Höhe mal Breite.', 'Rechne zuerst die Fläche des linken Teilstücks.']
const falschText = 'Prüfe, ob diese Beschreibung zum Ergebnis passt.'

interface WahlAntwort { text: string; feedback: string }
function auswahl(p: { id: string; vorlage: string; s: S; themaId: string; stufe: Stufe; frage: string; bild?: Aufgabe['bild']; antworten: WahlAntwort[]; richtig: string; dreh: number; hinweise: string[]; v: number }): Aufgabe | null {
  const einmalig = p.antworten.filter((x, i) => p.antworten.findIndex((y) => y.text === x.text) === i)
  if (einmalig.length < 4) return null
  const g = rot(einmalig.slice(0, 4), p.dreh % 4)
  return { id: p.id, vorlage: p.vorlage, schwierigkeit: SCHW[p.s], themaId: p.themaId, stufe: p.stufe, frage: p.frage, bild: p.bild ?? null, antworten: g, richtig: g.findIndex((x) => x.text === p.richtig), mischen: false, hinweise: p.hinweise, erklaerung: erkl(p.v) }
}
function termAufgabe(p: { id: string; vorlage: string; s: S; themaId: string; stufe: Stufe; frage: string; bild?: Aufgabe['bild']; richtig: string; fehler: { term: string; text: string }[]; weg: string; tipp: string; hinweise: string[]; v: number }): Aufgabe {
  return {
    id: p.id, vorlage: p.vorlage, schwierigkeit: SCHW[p.s], themaId: p.themaId, stufe: p.stufe, frage: p.frage, bild: p.bild ?? null,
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
const nichtNull = (l: (Aufgabe | null)[]): Aufgabe[] => l.filter((x): x is Aufgabe => x !== null)
const zahlTeile = (p: number, q: number): Teil[] => [{ text: String(p), art: 'z' }, { text: String(q), art: 'z' }]
const buchTeile = (L: string, c: number): Teil[] => [{ text: L, art: 'l' }, { text: String(c), art: 'z' }]

/* ═══════ Vorlage 1: «Wie gross ist die Fläche?» (Zahlen) ═══════ */
const ORTE = ['Ein Beet', 'Eine Terrasse', 'Ein Spielfeld', 'Ein Teppich']
export function rechteckFlaecheAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 0
  const l1: { h: number; p: number; q: number }[] = []
  for (let h = 2; h <= 9; h++) for (const p of [2, 3, 4, 5]) for (const q of [2, 3, 4, 5]) if (p !== q) l1.push({ h, p, q })
  waehle5(l1, 16).forEach(({ h, p, q }, i) => {
    const richtig = `${h} ⋅ (${p} + ${q})`
    const a = auswahl({
      id: `rechteck-flaeche-1-${i}-${h}-${p}-${q}`, vorlage: 'rechteck-flaeche', s: 1, themaId, stufe, frage: 'Welche Rechnung gibt die ganze Fläche?', bild: rechteckBild(h, zahlTeile(p, q)), richtig, dreh: i, hinweise: H_FLAECHE, v: v++,
      antworten: [{ text: richtig, feedback: 'Höhe mal die ganze Breite.' }, { text: `${h} ⋅ ${p} + ${q}`, feedback: 'Die Höhe gilt auch für das zweite Teilstück.' }, { text: `${h} + ${p} + ${q}`, feedback: 'Die Fläche ist Höhe mal Breite, nicht Höhe plus Breite.' }, { text: `${h} ⋅ ${p} ⋅ ${q}`, feedback: 'Die Breite besteht aus zwei Teilen, die zusammengezählt werden.' }],
    })
    if (a) e.push(a)
  })
  const l2: { h: number; p: number; q: number }[] = []
  for (let h = 3; h <= 9; h++) for (const p of [3, 4, 5, 6]) for (const q of [2, 3, 4, 5]) l2.push({ h, p, q })
  waehle5(l2, 14).forEach(({ h, p, q }, i) => {
    e.push(schwerZahl({
      id: `rechteck-flaeche-2-${i}-${h}-${p}-${q}`, vorlage: 'rechteck-flaeche', schw: 2, themaId, stufe, frage: 'Wie gross ist die ganze Fläche?', etikett: 'Fläche:', wert: h * (p + q),
      fehler: [{ wert: h * p + q, text: 'Die Höhe gilt auch für das zweite Teilstück.' }, { wert: h + p + q, text: 'Die Fläche ist Höhe mal Breite, nicht Höhe plus Breite.' }, { wert: h * p, text: 'Das ist nur das linke Teilstück.' }],
      weg: `Breite: ${p} + ${q} = ${p + q}. Fläche: ${h} ⋅ ${p + q} = ${h * (p + q)}.`, hinweise: H_FLAECHE, erklaerung: erkl(v++),
    }))
    e[e.length - 1].bild = rechteckBild(h, zahlTeile(p, q))
  })
  const l3: { h: number; p: number; q: number }[] = []
  for (let h = 5; h <= 12; h++) for (const p of [6, 7, 8, 9]) for (const q of [4, 5, 6]) l3.push({ h, p, q })
  waehle5(l3, 14).forEach(({ h, p, q }, i) => {
    const o = ORTE[i % 4]
    const einheit = i % 2 === 0 ? 'm' : 'cm'
    e.push(schwerZahl({
      id: `rechteck-flaeche-3-${i}-${h}-${p}-${q}`, vorlage: 'rechteck-flaeche', schw: 3, themaId, stufe, frage: `${o} ist ${h} ${einheit} hoch und ${p}+${q} ${einheit} breit. Wie viele Quadrat${einheit === 'm' ? 'meter' : 'zentimeter'} hat es?`, etikett: 'Fläche:', wert: h * (p + q),
      fehler: [{ wert: h * p + q, text: 'Die Höhe gilt für beide Teile der Breite.' }, { wert: h + p + q, text: 'Die Fläche ist Höhe mal Breite, nicht Höhe plus Breite.' }, { wert: h * p, text: 'Das ist nur ein Teil der Breite.' }],
      weg: `Breite: ${p} + ${q} = ${p + q}. Fläche: ${h} ⋅ ${p + q} = ${h * (p + q)}.`, hinweise: H_FLAECHE, erklaerung: erkl(v++),
    }))
  })
  return e
}

/* ═══════ Vorlage 2: «Fläche als Summe» (Buchstaben) ═══════ */
export function rechteckSummeAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 100
  const l1: { h: number; c: number; links: boolean }[] = []
  for (let h = 2; h <= 6; h++) for (let c = 2; c <= 9; c++) for (const links of [true, false]) if (h !== c) l1.push({ h, c, links })
  waehle5(l1, 16).forEach(({ h, c, links }, i) => {
    const L = L5(i)
    const bild = rechteckBild(h, buchTeile(L, c), links ? 'links' : 'nichts')
    const richtig = links ? lin5(h, 0, L) : String(h * c)
    const antworten = links
      ? [{ text: richtig, feedback: 'Höhe mal Breite des linken Teils.' }, { text: `${L}+${h}`, feedback: 'Die Fläche ist Höhe mal Breite, nicht Höhe plus Breite.' }, { text: lin5(1, 0, L), feedback: 'Die Höhe fehlt.' }, { text: String(h * c), feedback: 'Das ist das rechte Teilstück.' }]
      : [{ text: richtig, feedback: 'Höhe mal Breite des rechten Teils.' }, { text: String(h + c), feedback: 'Die Fläche ist Höhe mal Breite, nicht Höhe plus Breite.' }, { text: String(c), feedback: 'Die Höhe fehlt.' }, { text: lin5(h, 0, L), feedback: 'Das ist das linke Teilstück.' }]
    const a = auswahl({ id: `rechteck-summe-1-${i}-${L}-${h}-${c}-${links ? 'l' : 'r'}`, vorlage: 'rechteck-summe', s: 1, themaId, stufe, frage: links ? 'Wie gross ist das linke Teilstück?' : 'Wie gross ist das rechte Teilstück?', bild, richtig, dreh: i, hinweise: H_SUMME, antworten, v: v++ })
    if (a) e.push(a)
  })
  const l2: { h: number; c: number }[] = []
  for (let h = 2; h <= 6; h++) for (let c = 2; c <= 9; c++) l2.push({ h, c })
  waehle5(l2, 14).forEach(({ h, c }, i) => {
    const L = L5(i + 1)
    const r = lin5(h, h * c, L)
    e.push(termAufgabe({
      id: `rechteck-summe-2-${i}-${L}-${h}-${c}`, vorlage: 'rechteck-summe', s: 2, themaId, stufe, frage: 'Schreibe die ganze Fläche als Summe.', bild: rechteckBild(h, buchTeile(L, c)), richtig: r,
      fehler: [{ term: lin5(h, c, L), text: 'Die Höhe gilt auch für das rechte Teilstück.' }, { term: lin5(1, h * c, L), text: 'Die Höhe gilt auch für das linke Teilstück.' }, { term: lin5(h, h + c, L), text: 'Das rechte Teilstück ist Höhe mal Breite, nicht Höhe plus Breite.' }],
      weg: `Linkes Teilstück: ${h}${L}. Rechtes Teilstück: ${h} ⋅ ${c} = ${h * c}. Zusammen: ${r}.`, tipp: 'Rechne das linke und das rechte Teilstück einzeln aus. Zähle beide zusammen.', hinweise: H_SUMME, v: v++,
    }))
  })
  const l3: { h: number; c: number; minus: boolean }[] = []
  for (let h = 3; h <= 8; h++) for (let c = 2; c <= 6; c++) for (const minus of [false, false, true]) l3.push({ h, c, minus })
  waehle5(l3, 14).forEach(({ h, c, minus }, i) => {
    const L = L5(i + 2)
    const cc = minus ? -c : c
    const r = lin5(h, h * cc, L)
    const breite = `${L}${minus ? '−' : '+'}${c}`
    e.push(termAufgabe({
      id: `rechteck-summe-3-${i}-${L}-${h}-${cc}`, vorlage: 'rechteck-summe', s: 3, themaId, stufe, frage: `Ein Rechteck ist ${h} hoch und ${breite} breit. Schreibe die Fläche als Summe.`, richtig: r,
      fehler: [{ term: lin5(h, cc, L), text: 'Die Höhe gilt auch für die Zahl in der Breite.' }, { term: lin5(1, h * cc, L), text: 'Die Höhe gilt auch für den Buchstaben in der Breite.' }, { term: lin5(h, minus ? h * c : -h * c, L), text: 'Das Zeichen vor der Zahl bleibt, wie es in der Breite steht.' }],
      weg: `Höhe mal jeden Teil der Breite: ${h}${L} und ${h} ⋅ ${c} = ${h * c}. Es ergibt ${r}.`, tipp: 'Die Höhe gilt für jeden Teil der Breite. Achte auf das Zeichen vor der Zahl.', hinweise: H_SUMME, v: v++,
    }))
  })
  return e
}

/* ═══════ Vorlage 3: «Welche Rechnung passt?» ═══════ */
export function rechteckRechnungAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 200
  const l1: { h: number; c: number }[] = []
  for (let h = 2; h <= 6; h++) for (let c = 2; c <= 8; c++) l1.push({ h, c })
  waehle5(l1, 16).forEach(({ h, c }, i) => {
    const L = L5(i)
    const richtig = lin5(h, h * c, L)
    const a = auswahl({
      id: `rechteck-rechnung-1-${i}-${L}-${h}-${c}`, vorlage: 'rechteck-rechnung', s: 1, themaId, stufe, frage: 'Welche Summe gibt die ganze Fläche?', bild: rechteckBild(h, buchTeile(L, c)), richtig, dreh: i, hinweise: H_RECHNUNG, v: v++,
      antworten: [{ text: richtig, feedback: 'Beide Teilstücke sind richtig gerechnet.' }, { text: lin5(h, c, L), feedback: 'Das rechte Teilstück ist Höhe mal Breite.' }, { text: lin5(1, h * c, L), feedback: 'Das linke Teilstück ist Höhe mal Breite.' }, { text: lin5(h, h + c, L), feedback: 'Die Höhe wird mit der Breite malgenommen, nicht dazugezählt.' }],
    })
    if (a) e.push(a)
  })
  const l2: { k: number; c: number }[] = []
  for (let k = 2; k <= 6; k++) for (let c = 2; c <= 8; c++) l2.push({ k, c })
  waehle5(l2, 14).forEach(({ k, c }, i) => {
    const L = L5(i + 1)
    const richtig = `${k}(${L}+${c}) = ${lin5(k, k * c, L)}`
    const a = auswahl({
      id: `rechteck-rechnung-2-${i}-${L}-${k}-${c}`, vorlage: 'rechteck-rechnung', s: 2, themaId, stufe, frage: `Ein Rechteck ist ${k} hoch und ${L}+${c} breit. Welche Gleichung stimmt?`, richtig, dreh: i, hinweise: H_RECHNUNG, v: v++,
      antworten: [{ text: richtig, feedback: 'Die Höhe gilt für beide Teile der Breite.' }, { text: `${k}(${L}+${c}) = ${lin5(k, c, L)}`, feedback: 'Die Höhe gilt auch für die Zahl.' }, { text: `${k}(${L}+${c}) = ${lin5(1, k * c, L)}`, feedback: 'Die Höhe gilt auch für den Buchstaben.' }, { text: `${k}(${L}+${c}) = ${lin5(k, k + c, L)}`, feedback: 'Die Höhe wird mit der Zahl malgenommen, nicht dazugezählt.' }],
    })
    if (a) e.push(a)
  })
  /* schwer: fehlende Zahl ergänzen (Eingabe einer Zahl) */
  const l3: { k: number; c: number; art: 0 | 1 | 2 }[] = []
  for (let k = 2; k <= 6; k++) for (let c = 2; c <= 8; c++) for (const art of [0, 1, 2] as const) l3.push({ k, c, art })
  waehle5(l3, 15).forEach(({ k, c, art }, i) => {
    const L = L5(i + 2)
    const text = art === 0 ? `${k}(${L}+__) = ${lin5(k, k * c, L)}` : art === 1 ? `${k}(${L}+${c}) = __${L}+${k * c}` : `__(${L}+${c}) = ${lin5(k, k * c, L)}`
    const wert = art === 0 ? c : art === 1 ? k : k
    e.push(schwerZahl({
      id: `rechteck-rechnung-3-${i}-${L}-${k}-${c}-${art}`, vorlage: 'rechteck-rechnung', schw: 3, themaId, stufe, frage: `Welche Zahl gehört in die Lücke? ${text}`, etikett: 'Zahl:', wert,
      fehler: [{ wert: art === 0 ? k * c : k * c, text: 'Diese Zahl passt nicht in die Lücke. Prüfe, wo die Lücke steht.' }, { wert: art === 0 ? k : c, text: 'Diese Zahl steht schon an anderer Stelle in der Gleichung.' }, { wert: wert + 1, text: 'Rechne mit dieser Zahl nach: Es stimmt nicht.' }],
      weg: `Die Zahl vor der Klammer gilt für jeden Teil. Die Lücke ist ${wert}.`, hinweise: ['Wie gross ist jedes Teilstück, wenn die Höhe für beide Teile gilt?', 'Die Zahl vor der Klammer wird mit jedem Teil in der Klammer malgenommen.', 'Rechne ein Teilstück nach und vergleiche mit der Summe.'], erklaerung: erkl(v++),
    }))
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 4: «Was ist passiert?» ═══════ */
const RICHTIG = 'Es wurde richtig gerechnet.'
const BES = {
  nurLinks: 'Die Höhe wurde nur mit dem linken Teil malgenommen.',
  nurRechts: 'Die Höhe wurde nur mit dem rechten Teil malgenommen.',
  addiert: 'Die Höhe wurde zur Zahl dazugezählt statt malgenommen.',
  minusZahl: 'Das Minus vor der Zahl wurde nicht beachtet.',
  minusAlles: 'Das Minus wurde auf den Buchstaben bezogen statt auf die Zahl.',
  nurHoehe: 'Die Höhe wurde nur mit der Zahl malgenommen, nicht mit dem Buchstaben.',
}
export function rechteckFehlerAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: Aufgabe[] = []
  let v = 300
  const bauen = (id: string, s: S, frageKopf: string, bild: Aufgabe['bild'] | undefined, richtigTerm: string, fehl: { art: keyof typeof BES; term: string }[], i: number): Aufgabe | null => {
    const ok = i % 4 === 3
    const tat = ok ? null : fehl[i % fehl.length]
    const X = ok ? richtigTerm : tat!.term
    if (!ok && X === richtigTerm) return null
    const richtigText = ok ? RICHTIG : BES[tat!.art]
    const andere = fehl.filter((f) => f !== tat).map((f) => BES[f.art])
    const falsch = [...(ok ? [] : [RICHTIG]), ...andere].filter((t, k, l) => t !== richtigText && l.indexOf(t) === k).slice(0, 3)
    return auswahl({ id: `${id}-${X}`, vorlage: 'rechteck-fehler', s, themaId, stufe, frage: `${frageKopf} ${NAMEN[i % 4]} sagt: «Die Fläche ist ${X}.» Was stimmt?`, bild, antworten: [{ text: richtigText, feedback: 'So ist es.' }, ...falsch.map((t) => ({ text: t, feedback: falschText }))], richtig: richtigText, dreh: i, hinweise: H_FEHLER, v: v++ })
  }
  const push = (a: Aufgabe | null) => { if (a) e.push(a) }
  const l1: { h: number; c: number }[] = []
  for (let h = 2; h <= 6; h++) for (let c = 2; c <= 8; c++) if (h !== c) l1.push({ h, c })
  waehle5(l1, 16).forEach(({ h, c }, i) => {
    const L = L5(i)
    push(bauen(`rechteck-fehler-1-${i}-${L}-${h}-${c}`, 1, 'Das Rechteck ist geteilt.', rechteckBild(h, buchTeile(L, c)), lin5(h, h * c, L), [{ art: 'nurLinks', term: lin5(h, c, L) }, { art: 'nurRechts', term: lin5(1, h * c, L) }, { art: 'addiert', term: lin5(h, h + c, L) }], i))
  })
  const l2: { h: number; c: number }[] = []
  for (let h = 2; h <= 7; h++) for (let c = 2; c <= 6; c++) l2.push({ h, c })
  waehle5(l2, 16).forEach(({ h, c }, i) => {
    const L = L5(i + 1)
    push(bauen(`rechteck-fehler-2-${i}-${L}-${h}-${c}`, 2, `Ein Rechteck ist ${h} hoch und ${L}+${c} breit.`, undefined, lin5(h, h * c, L), [{ art: 'nurLinks', term: lin5(h, c, L) }, { art: 'nurRechts', term: lin5(1, h * c, L) }, { art: 'addiert', term: lin5(h, h + c, L) }], i))
  })
  const l3: { h: number; c: number }[] = []
  for (let h = 2; h <= 7; h++) for (let c = 2; c <= 6; c++) l3.push({ h, c })
  waehle5(l3, 8).forEach(({ h, c }, i) => {
    const L = L5(i + 2)
    push(bauen(`rechteck-fehler-3-${i}-${L}-${h}-${c}`, 3, `Ein Rechteck ist ${h} hoch und ${L}−${c} breit.`, undefined, lin5(h, -h * c, L), [{ art: 'minusZahl', term: lin5(h, h * c, L) }, { art: 'nurHoehe', term: lin5(1, -h * c, L) }, { art: 'minusAlles', term: lin5(-h, h * c, L) }], i))
  })
  const ds: { h: number; c: number; w: number }[] = []
  for (const h of [2, 3, 4, 5, 6]) for (const c of [2, 3, 4, 5]) for (const w of [2, 3, 4]) ds.push({ h, c, w })
  waehle5(ds, 8).forEach(({ h, c, w }, i) => {
    const L = L5(i)
    const A = h * (w + c)
    const B = h * w + c
    e.push(schwerZahl({
      id: `rechteck-fehler-3-diff-${i}-${h}-${c}-${L}-${w}`, vorlage: 'rechteck-fehler', schw: 3, themaId, stufe,
      frage: `Ein Rechteck ist ${h} hoch und ${L}+${c} breit. ${NAMEN[i % 4]} sagt: «Die Fläche ist ${h}${L}+${c}.» Setze ${L} = ${w} ein. Um wie viel ist die wahre Fläche grösser?`, etikett: 'Unterschied:', wert: A - B,
      fehler: [{ wert: A, text: 'Das ist die wahre Fläche. Gesucht ist der Unterschied.' }, { wert: B, text: 'Das ist der Wert der Behauptung. Gesucht ist der Unterschied.' }, { wert: A + B, text: 'Der Unterschied ergibt sich durch Abziehen.' }],
      weg: `Wahre Fläche: ${h} ⋅ ${w + c} = ${A}. Behauptet: ${h} ⋅ ${w} + ${c} = ${B}. Unterschied: ${A - B}.`,
      hinweise: ['Rechne die Fläche des ganzen Rechtecks für die gegebene Zahl aus.', 'Der Unterschied ist die grössere Zahl minus die kleinere.', `Setze ${L} = ${w} in beide Terme ein.`], erklaerung: erkl(v++),
    }))
  })
  return nichtNull(e)
}
