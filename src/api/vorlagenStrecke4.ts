/* Level 4: Lernziel 4.3 «Längen auf einer Strecke mit Buchstaben beschreiben und Streckenbilder in Terme übersetzen».
   Vier Vorlagen, jede mit leicht, mittel und schwer. Bild nur bei leicht (und bei mittel in «Wie lang ist die ganze Strecke?»). */
import { beiDiesemFehler, dochFalsch } from './rueckTerm'
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import { schwerZahl, textErklaerung } from './vorlagen'
import { linL, streckeAB, streckeBild, streckeLeicht, streckeMittel, streckeSvg, bandText, fehlerTerme, fehltLeicht, fehltMittel, fehltSchwer, paarGleichLang, umfang, waehle, LETTER, OBJEKT, ART_FEEDBACK, ART_BESCHREIBUNG, RICHTIG_BESCHREIBUNG, SL, SZ } from './strecke'

const NAMEN = ['Mia', 'Ben', 'Lena', 'Noah']
const rot = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])
type S = 1 | 2 | 3
const SCHW: Record<S, Schwierigkeit> = { 1: 1, 2: 2, 3: 3 }
const erkl = (v: number): Aufgabe['erklaerung'] => ({
  ...textErklaerung('Strecken mit Buchstaben', [{ titel: 'Stücke zusammenlegen', text: 'Ein Buchstabe steht für eine Länge. Gleiche Stücke zählt man zusammen. Zahlen ohne Buchstaben zählt man auch zusammen.' }], 'Stücke mit a zählen, Zahlen zusammenzählen, mit Plus verbinden.'),
  streckeMitmach: { v },
})
const H_GANZ = ['Welche Stücke tragen den Buchstaben, und welche eine Zahl?', 'Zähle die Stücke mit dem Buchstaben. Rechne die Zahlen für sich zusammen. Verbinde beides mit Plus.', 'Schreibe zuerst die Stücke mit dem Buchstaben, dann die Zahlen.']
const H_FEHLT = ['Was ist schon da, und was fehlt noch bis zur ganzen Strecke?', 'Nimm das bekannte Stück von der ganzen Strecke weg. Buchstaben-Stücke und Zahlen nimmst du getrennt weg.', 'Ziehe zuerst die Stücke mit dem Buchstaben ab.']
const H_WERT = ['Ersetze den Buchstaben durch die Zahl, die in der Aufgabe steht.', 'Rechne zuerst Malaufgaben, dann Plus und Minus.', 'Setze die Zahl für den Buchstaben ein und rechne Schritt für Schritt.']
const H_FEHLER = ['Schreibe den Term für die Strecke selbst auf und vergleiche.', 'Prüfe die Stücke mit dem Buchstaben und die Zahlen einzeln.', 'Zähle zuerst, wie viele Stücke den Buchstaben tragen.']

interface WahlAntwort { text: string; feedback: string }
function auswahl(p: { id: string; vorlage: string; s: S; themaId: string; stufe: Stufe; frage: string; bild?: Aufgabe['bild']; antworten: WahlAntwort[]; richtig: string; dreh: number; hinweise: string[]; v: number }): Aufgabe {
  const g = rot(p.antworten, p.dreh % p.antworten.length)
  return {
    id: p.id, vorlage: p.vorlage, schwierigkeit: SCHW[p.s], themaId: p.themaId, stufe: p.stufe, frage: p.frage, bild: p.bild ?? null,
    antworten: g, richtig: g.findIndex((x) => x.text === p.richtig), mischen: false, hinweise: p.hinweise, erklaerung: erkl(p.v),
  }
}
function termAufgabe(p: { id: string; vorlage: string; s: S; themaId: string; stufe: Stufe; frage: string; bild?: Aufgabe['bild']; richtig: string; fehler: { term: string; text: string }[]; weg: string; tipp: string; hinweise: string[]; v: number }): Aufgabe {
  return {
    id: p.id, vorlage: p.vorlage, schwierigkeit: SCHW[p.s], themaId: p.themaId, stufe: p.stufe, frage: p.frage, bild: p.bild ?? null,
    antworten: [{ text: p.richtig, feedback: p.weg }], richtig: 0, mischen: false,
    zahl: {
      wert: 0, gesamt: -1, nenner: -1, restZahl: -1, stellen: 10, etikett: 'Term:', weg: p.weg,
      rueck: { gesamt: '', nenner: '', rest: '', sonst: '' },
      fehler: [],
      term: { richtig: p.richtig, fehler: p.fehler, tipp: p.tipp },
    },
    hinweise: p.hinweise, erklaerung: erkl(p.v),
  }
}
const fehlerListe = (a: number, b: number, L: string) => fehlerTerme(a, b, L).map((f) => ({ term: f.term, text: ART_FEEDBACK[f.art] }))

/* ═══════ Vorlage 1: «Wie lang ist die ganze Strecke?» ═══════ */
export function streckeGanzeAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  let v = 0
  /* leicht: Bild, Auswahl */
  const leicht = Array.from({ length: 16 }, (_, i) => i)
  for (const i of leicht) {
    const { st, L } = streckeLeicht(i)
    const { a, b } = streckeAB(st)
    const richtig = linL(a, b, L)
    const falsch = rot(fehlerTerme(a, b, L), i).slice(0, 3)
    const antworten = [{ text: richtig, feedback: `Die Stücke werden aneinandergelegt: ${st.map((s) => (s.l ? L : s.k)).join(' + ')}.` }, ...falsch.map((f) => ({ text: f.term, feedback: ART_FEEDBACK[f.art] }))]
    ergebnis.push(auswahl({ id: `strecke-ganze-1-${i}-${L}-${st.map((s) => (s.l ? 'L' : s.k)).join('')}`, vorlage: 'strecke-ganze', s: 1, themaId, stufe, frage: 'Wie lang ist die ganze Strecke?', bild: streckeBild(st, L), antworten, richtig, dreh: i, hinweise: H_GANZ, v: v++ }))
  }
  /* mittel: Bild mit 3 oder 4 Stücken, Eingabe eines Terms */
  const mittel = waehle(Array.from({ length: 30 }, (_, i) => i), 14)
  for (const i of mittel) {
    const { st, L } = streckeMittel(i)
    const { a, b } = streckeAB(st)
    const richtig = linL(a, b, L)
    ergebnis.push(termAufgabe({
      id: `strecke-ganze-2-${i}-${L}-${st.map((s) => (s.l ? 'L' : s.k)).join('')}`, vorlage: 'strecke-ganze', s: 2, themaId, stufe, frage: 'Wie lang ist die ganze Strecke? Schreibe als Term.', bild: streckeBild(st, L),
      richtig, fehler: fehlerListe(a, b, L), weg: `${a} Stücke mit ${L} und die Zahlen zusammen ergeben ${richtig}.`,
      tipp: `Zähle die Stücke mit ${L}. Rechne die Zahlen für sich zusammen.`, hinweise: H_GANZ, v: v++,
    }))
  }
  /* schwer: Text, Eingabe */
  const gesehen = new Set<string>()
  for (let i = 0; ergebnis.filter((x) => x.schwierigkeit === 3).length < 14 && i < 60; i++) {
    const t = bandText(i)
    if (gesehen.has(t.text)) continue
    gesehen.add(t.text)
    const richtig = linL(t.a, t.b, t.L)
    ergebnis.push(termAufgabe({
      id: `strecke-ganze-3-${i}-${t.L}-${t.a}-${t.b}`, vorlage: 'strecke-ganze', s: 3, themaId, stufe, frage: `${t.text} Wie lang ist die ganze Strecke? Schreibe als Term.`,
      richtig, fehler: fehlerListe(t.a, t.b, t.L), weg: `${t.a} Stücke mit ${t.L} und die Zahlen ergeben zusammen ${richtig}.`,
      tipp: `Zähle alle Stücke mit ${t.L}. Rechne die Zahlen für sich zusammen.`, hinweise: H_GANZ, v: v++,
    }))
  }
  return ergebnis
}

/* ═══════ Vorlage 2: «Wie lang ist das fehlende Stück?» ═══════ */
export function streckeFehltAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  let v = 100
  for (let i = 0; i < 16; i++) {
    const { L, c, bekanntIstZahl } = fehltLeicht(i)
    const total = linL(1, c, L)
    const richtig = bekanntIstZahl ? L : String(c)
    const bekannt = bekanntIstZahl ? String(c) : L
    const bild = {
      svg: streckeSvg(bekanntIstZahl ? [{ text: bekannt, art: 'z' }, { text: '?', art: 'frage' }] : [{ text: bekannt, art: 'l' }, { text: '?', art: 'frage' }], total),
      alt: `Ganze Strecke ${total}. Ein Stück ist ${bekannt}. Das andere Stück ist gesucht.`,
    }
    const falsch = bekanntIstZahl
      ? [{ text: String(c), feedback: 'Das ist das Stück, das schon bekannt ist.' }, { text: total, feedback: 'Das ist die ganze Strecke.' }, { text: `${c}${L}`, feedback: 'Die Stücke liegen nebeneinander. Es wird nicht malgenommen.' }]
      : [{ text: L, feedback: 'Das ist das Stück, das schon bekannt ist.' }, { text: total, feedback: 'Das ist die ganze Strecke.' }, { text: `${L}−${c}`, feedback: 'Es wird nicht abgezogen, das fehlende Stück ist ein einzelnes Stück.' }]
    ergebnis.push(auswahl({
      id: `strecke-fehlt-1-${i}-${L}-${c}-${bekanntIstZahl ? 'z' : 'l'}`, vorlage: 'strecke-fehlt', s: 1, themaId, stufe,
      frage: `Die ganze Strecke ist ${total} lang. Ein Stück ist ${bekannt} lang. Wie lang ist das andere Stück?`, bild,
      antworten: [{ text: richtig, feedback: `${total} ohne ${bekannt} bleibt ${richtig}.` }, ...falsch], richtig, dreh: i, hinweise: H_FEHLT, v: v++,
    }))
  }
  const mittelListe = waehle(Array.from({ length: 60 }, (_, i) => i), 14)
  for (const i of mittelListe) {
    const f = fehltMittel(i)
    const falsch: { term: string; text: string }[] = [
      { term: linL(f.a, f.b, f.L), text: 'Das ist die ganze Strecke.' },
      { term: linL(f.a + 1, f.b, f.L), text: 'Es wird weggenommen, nicht dazugegeben.' },
      { term: linL(f.ra, 0, f.L), text: 'Die Zahl ohne Buchstaben fehlt.' },
    ].filter((x) => x.term !== f.rest)
    ergebnis.push(termAufgabe({
      id: `strecke-fehlt-2-${i}-${f.L}-${f.a}-${f.b}-${f.ra}`, vorlage: 'strecke-fehlt', s: 2, themaId, stufe,
      frage: `Die ganze Strecke ist ${f.total} lang. Ein Stück ist ${f.bekannt} lang. Wie lang ist der Rest? Schreibe als Term.`,
      richtig: f.rest, fehler: falsch, weg: `${f.total} ohne ${f.bekannt} bleibt ${f.rest}.`, tipp: `Nimm von den Stücken mit ${f.L} das bekannte Stück weg. Die Zahl bleibt.`, hinweise: H_FEHLT, v: v++,
    }))
  }
  const schwerListe = waehle(Array.from({ length: 60 }, (_, i) => i), 14)
  for (const i of schwerListe) {
    const f = fehltSchwer(i)
    const falsch: { term: string; text: string }[] = [
      { term: linL(f.a, f.b, f.L), text: 'Das ist die ganze Strecke.' },
      { term: linL(f.ra, f.b, f.L), text: 'Die bekannte Zahl wurde nicht weggenommen.' },
      { term: linL(f.a, f.rb, f.L), text: 'Die bekannten Stücke mit dem Buchstaben wurden nicht weggenommen.' },
      { term: linL(f.ra + 1, f.rb, f.L), text: 'Es wird weggenommen, nicht dazugegeben.' },
    ].filter((x) => x.term !== f.rest)
    ergebnis.push(termAufgabe({
      id: `strecke-fehlt-3-${i}-${f.L}-${f.a}-${f.b}-${f.a1}-${f.b1}`, vorlage: 'strecke-fehlt', s: 3, themaId, stufe,
      frage: `Eine Strecke ist ${f.total} lang. Sie besteht aus drei Stücken. Zwei Stücke sind ${f.bekannt} lang. Wie lang ist das dritte Stück? Schreibe als Term.`,
      richtig: f.rest, fehler: falsch, weg: `${f.total} ohne ${f.bekannt.replace(' und ', ' und ohne ')} bleibt ${f.rest}.`, tipp: 'Nimm bei den Stücken mit dem Buchstaben und bei den Zahlen je das Bekannte weg.', hinweise: H_FEHLT, v: v++,
    }))
  }
  return ergebnis
}

/* ═══════ Vorlage 3: «Wie lang in Zentimetern?» ═══════ */
export function streckeWertAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  let v = 200
  /* leicht: Bild, Zahl */
  for (let i = 0; i < 16; i++) {
    const L = LETTER(i)
    const c = 2 + (i % 8)
    const w = 2 + ((i * 3) % 7)
    const wert = w + c
    const bild = streckeBild([SL, SZ(c)], L)
    ergebnis.push(schwerZahl({
      id: `strecke-wert-1-${i}-${L}-${c}-${w}`, vorlage: 'strecke-wert', schw: 1, themaId, stufe,
      frage: `Das Stück ${L} ist ${w} cm lang. Wie lang ist die ganze Strecke in cm?`, etikett: 'Länge in cm:', wert,
      fehler: [
        { wert: w * c, text: 'Die Stücke liegen nebeneinander. Man rechnet plus, nicht mal.' },
        { wert: w, text: 'Das ist nur ein Stück. Es gibt noch ein zweites.' },
        { wert: c, text: 'Das ist nur ein Stück. Es gibt noch ein zweites.' },
      ],
      weg: `Das Stück ${L} ist ${w} cm lang, dazu kommen ${c} cm. Zusammen sind es ${w} + ${c} = ${wert} cm.`,
      hinweise: H_WERT, erklaerung: erkl(v++),
    }))
    ergebnis[ergebnis.length - 1].bild = bild
  }
  /* mittel: Text, Zahl */
  const mi = waehle(Array.from({ length: 60 }, (_, i) => i), 14)
  for (const i of mi) {
    const L = LETTER(i + 1)
    const k = 2 + (i % 4)
    const b = 1 + ((i * 2 + 1) % 9)
    const w = 2 + ((i * 3) % 5)
    const ob = OBJEKT[i % 4]
    const wert = k * w + b
    ergebnis.push(schwerZahl({
      id: `strecke-wert-2-${i}-${L}-${k}-${b}-${w}`, vorlage: 'strecke-wert', schw: 2, themaId, stufe,
      frage: `${ob.name} ist ${linL(k, b, L)} ${ob.einheit} lang. Wie lang ist das bei ${L} = ${w}?`, etikett: `Länge in ${ob.einheit}:`, wert,
      fehler: [
        { wert: k + w + b, text: `Die ${k} und das ${L} stehen zusammen. Das heisst mal.` },
        { wert: k * w, text: 'Die Zahl ohne Buchstaben fehlt.' },
        { wert: k * (w + b), text: 'Die Zahl ohne Buchstaben wird nur einmal dazugezählt.' },
      ],
      weg: `${linL(k, b, L)} bei ${L} = ${w}: ${k} ⋅ ${w} + ${b} = ${wert}.`, hinweise: H_WERT, erklaerung: erkl(v++),
    }))
  }
  /* schwer: Text, Zahl */
  let n = 0
  for (let i = 0; n < 14 && i < 80; i++) {
    const p = paarGleichLang(i)
    if (!p) continue
    if (n % 2 === 0) {
      ergebnis.push(schwerZahl({
        id: `strecke-wert-3-${i}-gleich-${p.l}-${p.r}`, vorlage: 'strecke-wert', schw: 3, themaId, stufe,
        frage: `Strecke A ist ${p.l} cm lang, Strecke B ist ${p.r} cm lang. Bei welchem ${p.L} sind beide gleich lang?`, etikett: `${p.L} =`, wert: p.t,
        fehler: [
          { wert: p.t + 1, text: 'Bei dieser Zahl sind die Strecken verschieden lang.' },
          { wert: p.t > 1 ? p.t - 1 : p.t + 2, text: 'Bei dieser Zahl sind die Strecken verschieden lang.' },
        ],
        weg: `Bei ${p.L} = ${p.t} sind beide ${p.a * p.t + p.b} cm lang.`,
        hinweise: ['Setze verschiedene Zahlen ein und vergleiche beide Längen.', 'Rechne beide Längen für kleine Zahlen aus. Suche die Zahl, bei der beide gleich sind.', 'Rechne zuerst beide Längen für die kleinste Zahl.'], erklaerung: erkl(v++),
      }))
    } else {
      const w = p.t + 2
      const A = p.a * w + p.b
      const B = p.c * w + p.d
      if (A === B) continue
      const grosse = A > B ? 'A' : 'B'
      const klein = A > B ? 'B' : 'A'
      ergebnis.push(schwerZahl({
        id: `strecke-wert-3-${i}-diff-${p.l}-${p.r}-${w}`, vorlage: 'strecke-wert', schw: 3, themaId, stufe,
        frage: `Strecke A ist ${p.l} cm lang, Strecke B ist ${p.r} cm lang. Bei ${p.L} = ${w}: Um wie viele cm ist Strecke ${grosse} länger als Strecke ${klein}?`, etikett: 'Unterschied in cm:', wert: Math.abs(A - B),
        fehler: [
          { wert: A, text: 'Das ist die Länge einer Strecke. Gesucht ist der Unterschied.' },
          { wert: B, text: 'Das ist die Länge einer Strecke. Gesucht ist der Unterschied.' },
          { wert: A + B, text: 'Das ist die Summe. Für den Unterschied ziehst du ab.' },
        ],
        weg: `Strecke A: ${A} cm, Strecke B: ${B} cm. Unterschied: ${Math.abs(A - B)} cm.`,
        hinweise: ['Rechne zuerst die Länge jeder Strecke aus.', 'Der Unterschied ist die grössere Länge minus die kleinere.', `Setze ${p.L} = ${w} in beide Terme ein.`], erklaerung: erkl(v++),
      }))
    }
    n++
  }
  return ergebnis
}

/* ═══════ Vorlage 4: «Was stimmt hier?» und Umfang ═══════ */
export function streckeFehlerAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const ergebnis: Aufgabe[] = []
  let v = 300
  const frageAuswahl = (id: string, s: S, frage: string, bild: Aufgabe['bild'] | undefined, a: number, b: number, L: string, i: number) => {
    const fe = fehlerTerme(a, b, L)
    const ok = i % 4 === 3
    const tat = ok ? null : fe[i % fe.length]
    const X = ok ? linL(a, b, L) : tat!.term
    const richtigText = ok ? RICHTIG_BESCHREIBUNG : ART_BESCHREIBUNG[tat!.art]
    const andere = fe.filter((f) => f !== tat).map((f) => ART_BESCHREIBUNG[f.art])
    const falsch = [...(ok ? [] : [RICHTIG_BESCHREIBUNG]), ...andere].filter((t, k, l) => t !== richtigText && l.indexOf(t) === k).slice(0, 3)
    const wahl = [{ text: richtigText, feedback: 'So ist es.' }, ...falsch.map((t) => ({ text: t, feedback: t === RICHTIG_BESCHREIBUNG ? dochFalsch(linL(a, b, L), X) : beiDiesemFehler(fe.find((f) => ART_BESCHREIBUNG[f.art] === t)!.term, X) }))]
    return auswahl({ id: `${id}-${X}`, vorlage: 'strecke-fehler', s, themaId, stufe, frage: frage.replace('XX', X), bild, antworten: wahl, richtig: richtigText, dreh: i, hinweise: H_FEHLER, v: v++ })
  }
  /* leicht: Bild */
  for (let i = 0; i < 14; i++) {
    const { st, L } = streckeLeicht(i + 3)
    const { a, b } = streckeAB(st)
    ergebnis.push(frageAuswahl(`strecke-fehler-1-${i}-${L}-${b}`, 1, `${NAMEN[i % 4]} sagt: «Die ganze Strecke ist XX lang.» Was stimmt?`, streckeBild(st, L), a, b, L, i))
  }
  /* mittel: Streckentext (Auswahl) und Umfang des Rechtecks (Auswahl) */
  for (let i = 0; i < 8; i++) {
    const { st, L } = streckeMittel(i + 2)
    const { a, b } = streckeAB(st)
    const stuecke = st.map((s) => `${s.l ? L : s.k} cm`)
    const aufzaehlung = `${stuecke.slice(0, -1).join(', ')} und ${stuecke[stuecke.length - 1]}`
    ergebnis.push(frageAuswahl(`strecke-fehler-2-${i}-${L}-${b}-${a}`, 2, `Ein Band besteht aus ${st.length} Stücken: ${aufzaehlung}. ${NAMEN[i % 4]} sagt: «Das Band ist XX cm lang.» Was stimmt?`, undefined, a, b, L, i))
  }
  const UMF: Record<string, string> = { zwei: 'Es fehlen zwei Seiten.', zahl1: 'Die Seite mit der Zahl ist nur einmal gezählt.', buch1: 'Die Seite mit dem Buchstaben ist nur einmal gezählt.', alles: 'Zahl und Buchstabe wurden zusammengezählt.' }
  for (let i = 0; i < 8; i++) {
    const L = LETTER(i)
    const c = 2 + ((i * 3) % 8)
    const arten = ['zwei', 'zahl1', 'buch1', 'alles'] as const
    const ok = i % 4 === 3
    const art = arten[i % 4]
    const gaebe = { zwei: linL(1, c, L), zahl1: linL(2, c, L), buch1: linL(1, 2 * c, L), alles: linL(2 + 2 * c, 0, L) }
    const X = ok ? linL(2, 2 * c, L) : gaebe[art]
    const richtigText = ok ? RICHTIG_BESCHREIBUNG : UMF[art]
    const andere = arten.filter((x) => x !== art).map((x) => UMF[x])
    const wahl = [{ text: richtigText, feedback: 'So ist es.' }, ...[...(ok ? [] : [RICHTIG_BESCHREIBUNG]), ...andere].slice(0, 3).map((t) => ({ text: t, feedback: t === RICHTIG_BESCHREIBUNG ? dochFalsch(linL(2, 2 * c, L), X) : beiDiesemFehler(gaebe[arten.find((x) => UMF[x] === t)!], X) }))]
    ergebnis.push(auswahl({
      id: `strecke-fehler-2-umfang-${i}-${L}-${c}-${X}`, vorlage: 'strecke-fehler', s: 2, themaId, stufe,
      frage: `Ein Rechteck hat die Seiten ${L} und ${c} (in cm). ${NAMEN[i % 4]} sagt: «Der Umfang ist ${X} cm.» Was stimmt?`, antworten: wahl, richtig: richtigText, dreh: i, hinweise: ['Wie viele Seiten hat ein Rechteck, und wie lang ist jede?', 'Gegenüberliegende Seiten sind gleich lang. Der Umfang ist die Summe aller vier Seiten.', 'Zähle, wie oft jede Seitenlänge vorkommt.'], v: v++,
    }))
  }
  /* schwer: Umfang eintippen und Streckentext mit Fehler */
  for (let i = 0; i < 12; i++) {
    const u = umfang(i + 1)
    const a = 2
    ergebnis.push(termAufgabe({
      id: `strecke-fehler-3-umfang-${i}-${u.form}-${u.L}-${u.c}`, vorlage: 'strecke-fehler', s: 3, themaId, stufe, frage: `${u.text} Schreibe als Term.`,
      richtig: u.richtig, fehler: [
        { term: linL(1, u.c, u.L), text: 'Es fehlen Seiten. Zähle alle Seiten.' },
        { term: linL(a + 2, 0, u.L), text: 'Zahl und Buchstabe gehören nicht zusammen.' },
        ...(u.form === 'Rechteck' ? [{ term: linL(2, u.c, u.L), text: 'Die Seite mit der Zahl kommt auch zweimal vor.' }] : [{ term: linL(1, 2 * u.c, u.L), text: 'Die Seite mit dem Buchstaben kommt zweimal vor.' }]),
      ].filter((f) => f.term !== u.richtig),
      weg: `Alle Seiten zusammen: ${u.richtig}.`, tipp: 'Zähle, wie oft jede Seitenlänge vorkommt. Rechne alle Seiten zusammen.',
      hinweise: ['Wie viele Seiten hat die Figur, und wie lang ist jede?', 'Gleich lange Seiten fasst du zusammen. Der Umfang ist die Summe aller Seiten.', 'Schreibe alle Seiten mit Plus auf.'], v: v++,
    }))
  }
  for (let i = 0; i < 6; i++) {
    const t = bandText(i + 5)
    const fe = fehlerTerme(t.a, t.b, t.L)
    const tat = fe[i % fe.length]
    const ok = i % 3 === 2
    const X = ok ? linL(t.a, t.b, t.L) : tat.term
    const richtigText = ok ? RICHTIG_BESCHREIBUNG : ART_BESCHREIBUNG[tat.art]
    const andere = fe.filter((f) => f !== tat).map((f) => ART_BESCHREIBUNG[f.art])
    const falsch = [...(ok ? [] : [RICHTIG_BESCHREIBUNG]), ...andere].filter((x, k, l) => x !== richtigText && l.indexOf(x) === k).slice(0, 3)
    ergebnis.push(auswahl({
      id: `strecke-fehler-3-${i}-${t.L}-${t.a}-${t.b}-${X}`, vorlage: 'strecke-fehler', s: 3, themaId, stufe, frage: `${t.text} ${NAMEN[i % 4]} sagt: «Die ganze Strecke ist ${X} cm lang.» Was stimmt?`,
      antworten: [{ text: richtigText, feedback: 'So ist es.' }, ...falsch.map((x) => ({ text: x, feedback: x === RICHTIG_BESCHREIBUNG ? dochFalsch(linL(t.a, t.b, t.L), X) : beiDiesemFehler(fe.find((f) => ART_BESCHREIBUNG[f.art] === x)!.term, X) }))], richtig: richtigText, dreh: i, hinweise: H_FEHLER, v: v++,
    }))
  }
  return ergebnis
}
