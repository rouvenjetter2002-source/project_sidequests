/* Level 7, Lernziel 7.6 «Eine Formel nach einer Grösse auflösen»: zwei weitere Vorlagen, je leicht, mittel und schwer.
   «umstellen-alltag»: kleine Geschichten mit + und −. «umstellen-rueckwaerts»: Formeln mit zwei Rechenschritten, der letzte wird zuerst rückgängig gemacht. */
import type { Aufgabe, Stufe } from './types'
import { waehle5 } from './klammer'
import { auswahl, erkl, nichtNull, termAufgabe, wahl, zahl } from './vorlagenUmstellen7'

const H_ALLTAG = ['Was passiert in der Geschichte mit x: Kommt etwas dazu oder geht etwas weg?', 'Wie machst du das rückgängig? Rechne auf beiden Seiten das Gegenteil.', 'Beginne mit dem grossen Buchstaben aus der Formel.']
const H_RUECK = ['In welcher Reihenfolge wird in der Formel gerechnet?', 'Mach den letzten Rechenschritt zuerst rückgängig, dann den anderen.', 'Schau zuerst auf die Zahl mit + oder −.']
const PREIS_HILFE = ['Welchen Preis zahlt man nur einmal?', 'Nimm zuerst den festen Preis weg. Was übrig bleibt, teilst du.', 'Ziehe zuerst den festen Preis vom ganzen Preis ab.']

/* ═══════ Vorlage 5: «Umstellen im Alltag» ═══════ */
interface Lage { R: string; minus: boolean; zahlen: number[]; text: (c: number, f: string) => string }
const LAGEN: Lage[] = [
  { R: 'G', minus: false, zahlen: [2, 3, 4, 5], text: (c, f) => `Ein Korb wiegt leer ${c} Kilogramm. Mit x Kilogramm Äpfeln wiegt er ${f} Kilogramm.` },
  { R: 'P', minus: true, zahlen: [5, 8, 10, 12, 15], text: (c, f) => `Ein Pullover kostet x Franken. Mit ${c} Franken Rabatt zahlt man ${f} Franken.` },
  { R: 'K', minus: false, zahlen: [6, 7, 9, 14, 20], text: (c, f) => `In einer Kasse sind x Franken. Dann kommen ${c} Franken dazu. Jetzt sind es ${f} Franken.` },
  { R: 'B', minus: true, zahlen: [4, 7, 9, 11, 16], text: (c, f) => `Von einem x Zentimeter langen Band werden ${c} Zentimeter abgeschnitten. Es bleiben ${f} Zentimeter.` },
  { R: 'S', minus: false, zahlen: [2, 3, 4, 6, 8], text: (c, f) => `Ein Bruder ist x Jahre alt. Seine Schwester ist ${c} Jahre älter, also ${f} Jahre alt.` },
  { R: 'N', minus: true, zahlen: [3, 5, 6, 8, 13], text: (c, f) => `In einem Bus sitzen x Personen. An der Haltestelle steigen ${c} aus. Dann sind es noch ${f} Personen.` },
]
interface Doppelt { R: string; zuerstMinus: boolean; text: (a: number, b: number, f: string) => string }
const DOPPELT: Doppelt[] = [
  { R: 'K', zuerstMinus: false, text: (a, b, f) => `In einer Kasse sind x Franken. Zuerst kommen ${a} Franken dazu, dann werden ${b} Franken ausgegeben. Jetzt sind es ${f} Franken.` },
  { R: 'P', zuerstMinus: true, text: (a, b, f) => `Ein Helm kostet x Franken. Es gibt ${a} Franken Rabatt, dazu kommen ${b} Franken für den Versand. Man zahlt ${f} Franken.` },
  { R: 'N', zuerstMinus: true, text: (a, b, f) => `In einem Bus sitzen x Personen. An der Haltestelle steigen ${a} aus und ${b} ein. Jetzt sind es ${f} Personen.` },
]
export function umstellenAlltagAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: (Aufgabe | null)[] = []
  let v = 400
  const alle = [0, 1, 2, 3, 4].flatMap((k) => LAGEN.flatMap((L, i) => (L.zahlen[k] ? [{ L, i, c: L.zahlen[k] }] : [])))
  const teile = (L: Lage, c: number) => { const zu = L.minus ? '−' : '+', weg = L.minus ? '+' : '−'; return { f: `${L.R} = x${zu}${c}`, richtig: `${L.R}${weg}${c}`, falsch: `${L.R}${zu}${c}`, danach: `Auf beiden Seiten ${weg} ${c}: x = ${L.R}${weg}${c}.`, grund: L.minus ? `In der Geschichte geht ${c} weg. Rückgängig heisst: Es kommt wieder dazu.` : `In der Geschichte kommt ${c} dazu. Rückgängig heisst: Es geht wieder weg.` } }
  alle.slice(0, 14).forEach(({ L, i, c }, k) => {
    const t = teile(L, c)
    e.push(auswahl({ id: `umstellen-alltag-1-${k}-${i}-${c}`, vorlage: 'umstellen-alltag', s: 1, themaId, stufe, frage: `${L.text(c, t.f)} Wie berechnet man x?`, richtig: t.richtig, dreh: k, hinweise: H_ALLTAG, v: v++,
      antworten: wahl([[t.richtig, t.danach], [t.falsch, t.grund], [`${c}−${L.R}`, `Beginne mit ${L.R}. Davon rechnet man weiter.`], [`${L.R}:${c}`, 'In der Formel wird nichts multipliziert. Darum muss man auch nichts teilen.']]) }))
  })
  alle.slice(14).forEach(({ L, i, c }, k) => {
    const t = teile(L, c)
    e.push(termAufgabe({ id: `umstellen-alltag-2-${k}-${i}-${c}`, vorlage: 'umstellen-alltag', s: 2, themaId, stufe, frage: `${L.text(c, t.f)} Stelle die Formel nach x um.`, links: 'x', richtig: t.richtig, weg: t.danach, tipp: t.grund, hinweise: H_ALLTAG, v: v++,
      fehler: [{ term: t.falsch, text: t.grund }, { term: `${c}−${L.R}`, text: `Beginne mit ${L.R}. Davon rechnet man weiter.` }, { term: `${L.R}:${c}`, text: 'In der Formel wird nichts multipliziert. Darum muss man auch nichts teilen.' }] }))
  })
  const l3 = [[20, 8], [15, 6], [12, 5], [30, 9], [25, 7]].flatMap(([a, b]) => DOPPELT.map((D, i) => ({ D, i, a, b })))
  l3.slice(0, 15).forEach(({ D, i, a, b }, k) => {
    const [z1, z2] = D.zuerstMinus ? ['−', '+'] : ['+', '−'], f = `${D.R} = x${z1}${a}${z2}${b}`, richtig = `${D.R}${z2}${a}${z1}${b}`
    e.push(termAufgabe({ id: `umstellen-alltag-3-${k}-${i}-${a}-${b}`, vorlage: 'umstellen-alltag', s: 3, themaId, stufe, frage: `${D.text(a, b, f)} Stelle die Formel nach x um.`, links: 'x', richtig, weg: `Auf beiden Seiten ${z2} ${a} und ${z1} ${b}: x = ${richtig}.`, tipp: `Neben x stehen zwei Zahlen. Mach beide rückgängig.`, hinweise: H_ALLTAG, v: v++,
      fehler: [{ term: `${D.R}${z1}${a}${z2}${b}`, text: 'Das sind noch dieselben Zeichen wie in der Formel. Man braucht zweimal das Gegenteil.' }, { term: `${D.R}${z2}${a}${z2}${b}`, text: `Bei ${a} stimmt es. Wie macht man «${z2} ${b}» rückgängig?` }, { term: `${D.R}${z1}${a}${z1}${b}`, text: `Bei ${b} stimmt es. Wie macht man «${z1} ${a}» rückgängig?` }, { term: `${D.R}${z2}${a}`, text: `Die ${b} fehlt noch.` }, { term: `${D.R}${z1}${b}`, text: `Die ${a} fehlt noch.` }] }))
  })
  return nichtNull(e)
}

/* ═══════ Vorlage 6: «Rückwärts rechnen» ═══════ */
const BUCHSTABEN: [string, string][] = [['y', 'x'], ['u', 'n'], ['w', 'a'], ['k', 'm'], ['h', 't'], ['s', 'b']]
const GELD: { v: string; text: (f: string) => string; frage: (P: number) => string }[] = [
  { v: 'k', text: (f) => `Ein Taxi kostet ${f} Franken. k ist die Zahl der Kilometer.`, frage: (P) => `Eine Fahrt kostet ${P} Franken. Wie viele Kilometer lang ist sie?` },
  { v: 'm', text: (f) => `Ein Abo kostet ${f} Franken. m ist die Zahl der Monate.`, frage: (P) => `Jemand zahlt ${P} Franken. Für wie viele Monate ist das?` },
  { v: 'b', text: (f) => `Eine Kletterhalle kostet ${f} Franken. b ist die Zahl der Besuche.`, frage: (P) => `Jemand zahlt ${P} Franken. Für wie viele Besuche ist das?` },
  { v: 'h', text: (f) => `Ein Mietvelo kostet ${f} Franken. h ist die Zahl der Stunden.`, frage: (P) => `Jemand zahlt ${P} Franken. Für wie viele Stunden ist das?` },
]
export function umstellenRueckwaertsAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const e: (Aufgabe | null)[] = []
  let v = 500
  const l1 = BUCHSTABEN.flatMap((B) => ([[3, 5], [4, 7], [2, 9], [5, 8]] as const).flatMap(([m, c]) => ([0, 1, 2] as const).map((art) => ({ B, m, c, art }))))
  waehle5(l1, 14).forEach(({ B: [R, x], m, c, art }, k) => {
    const durch = art === 2, minus = art === 1, f = `${R} = ${durch ? `${x}:${m}` : `${m}${x}`}${minus ? '−' : '+'}${c}`, richtig = `${minus ? '+' : '−'} ${c}`, punkt = durch ? `⋅ ${m}` : `: ${m}`
    e.push(auswahl({ id: `umstellen-rueckwaerts-1-${k}-${R}${x}-${m}-${c}-${art}`, vorlage: 'umstellen-rueckwaerts', s: 1, themaId, stufe, frage: `Es gilt ${f}. Die Formel wird nach ${x} umgestellt. Welchen Schritt rechnet man zuerst auf beiden Seiten?`, richtig, dreh: k, hinweise: H_RUECK, v: v++,
      antworten: wahl([[richtig, `Zuletzt wird «${minus ? '−' : '+'} ${c}» gerechnet. Das macht man zuerst rückgängig.`], [punkt, 'Dieser Schritt kommt auch vor, aber erst nachher. Was wird in der Formel zuletzt gerechnet?'], [`${minus ? '−' : '+'} ${c}`, 'Dieser Schritt steht schon in der Formel. Was ist das Gegenteil?'], [durch ? `: ${m}` : `⋅ ${m}`, 'Dieser Schritt steckt schon in der Formel. Was ist das Gegenteil, und was kommt zuerst?']]) }))
  })
  const l2 = GELD.flatMap((L, i) => ([[7, 3], [5, 4], [9, 2], [8, 5], [11, 6]] as const).flatMap(([s, j]) => [4, 6, 7, 9].map((n) => ({ L, i, s, j, n }))))
  waehle5(l2, 14).forEach(({ L, i, s, j, n }, k) => {
    const P = s + j * n
    e.push(zahl({ id: `umstellen-rueckwaerts-2-${k}-${i}-${s}-${j}-${n}`, vorlage: 'umstellen-rueckwaerts', schw: 2, themaId, stufe, frage: `${L.text(`P = ${s}+${j}${L.v}`)} ${L.frage(P)}`, etikett: `${L.v} =`, wert: n,
      fehler: [{ wert: P - s, text: `Die ${s} Franken sind schon weg. Jetzt kostet jedes Mal ${j} Franken. Wie oft geht das?` }, ...((P + s) % j === 0 ? [{ wert: (P + s) / j, text: 'Der feste Preis geht zuerst weg. Er kommt nicht dazu.' }] : []), { wert: P - s - j, text: `Nach dem festen Preis wird geteilt, nicht noch einmal abgezogen.` }],
      weg: `${P} − ${s} = ${P - s}. ${P - s} : ${j} = ${n}.`, hinweise: PREIS_HILFE, erklaerung: erkl(v++) }, 2))
  })
  const l3 = BUCHSTABEN.flatMap((B) => ([[3, 5], [4, 7], [2, 9], [5, 6], [6, 8]] as const).flatMap(([m, c]) => ([0, 1, 2] as const).map((art) => ({ B, m, c, art }))))
  waehle5(l3, 15).forEach(({ B: [R, x], m, c, art }, k) => {
    const durch = art > 0, minus = art < 2, zu = minus ? '−' : '+', weg = minus ? '+' : '−', kern = durch ? `${x}:${m}` : `${m}${x}`, innen = `${R}${weg}${c}`, richtig = durch ? `${m}(${innen})` : `(${innen}):${m}`
    e.push(termAufgabe({ id: `umstellen-rueckwaerts-3-${k}-${R}${x}-${m}-${c}-${art}`, vorlage: 'umstellen-rueckwaerts', s: 3, themaId, stufe, frage: `Es gilt ${R} = ${kern}${zu}${c}. Stelle die Formel um. Schreibe auf, wie man ${x} berechnet.`, links: x, richtig, weg: `Auf beiden Seiten ${weg} ${c}: ${innen} = ${kern}. Dann ${durch ? '⋅' : ':'} ${m}: ${x} = ${richtig}.`, tipp: `Mach zuerst «${zu} ${c}» rückgängig, dann «${durch ? ':' : '⋅'} ${m}».`, hinweise: H_RUECK, v: v++,
      fehler: durch ? [{ term: `${m}${innen}`, text: 'Hier wird nur der Buchstabe multipliziert. Was schon dasteht, gehört in eine Klammer.' }, { term: `${m}(${R}${zu}${c})`, text: `Neben ${kern} steht «${zu} ${c}». Was ist das Gegenteil?` }, { term: `(${innen}):${m}`, text: 'In der Formel wird schon geteilt. Was ist das Gegenteil?' }, { term: innen, text: `Das ist erst ${kern}. Ein Schritt fehlt noch.` }]
        : [{ term: `${innen}:${m}`, text: 'So wird nur die letzte Zahl geteilt. Was schon dasteht, gehört in eine Klammer.' }, { term: `(${R}${zu}${c}):${m}`, text: `Neben ${kern} steht «${zu} ${c}». Was ist das Gegenteil?` }, { term: `${R}:${m}${weg}${c}`, text: 'Die Reihenfolge stimmt nicht. Was wird in der Formel zuletzt gerechnet?' }, { term: innen, text: `Das ist erst ${kern}. Ein Schritt fehlt noch.` }] }))
  })
  return nichtNull(e)
}
