/* «Negative Zahlen», Level 7: Knobeln und begründen (docs/STUFENPLAN-NEGATIVE-ZAHLEN.md). */
import { mischen } from './arten'
import type { ErkKarte } from './erklaerungKarte'
import { von } from './grundStufe1'
import { sammle, waehle, wk, zk, type NBild, type NErzeuger, type Zufall } from './negativBau'
import { ergebnisAus, FELDNAMEN, LINIEN, klammer, moeglich, mz, rechnungAus, regelRechnung, regelStimmt, regelTerm, regelWert, rund, spurText, type NRegel, type NSpur } from './negativSpiel'
import { fest, nennt } from './negativStufe4'
import { tausender } from './zahlAnzeige'

const plus = (a: number, b: number) => fest(`${mz(a)} + ${klammer(b)}`)

/* ═══════ 1. Magisches Quadrat ═══════ */
/** Mitte m, zwei Ecken um a und b daneben: So entsteht jedes magische Quadrat */
const magisch = (m: number, a: number, b: number) => [m + a, m - a - b, m + b, m - a + b, m, m + a - b, m - b, m + a + b, m - a]
const DREH = [6, 3, 0, 7, 4, 1, 8, 5, 2]
/** Linien, in denen nur dieses eine Feld noch fehlt */
const bereit = (leer: number[], feld: number) => LINIEN.filter((l) => l.felder.includes(feld) && l.felder.filter((f) => leer.includes(f)).length === 1)
const quadrat: NErzeuger = (s) => sammle(11100 + s, (z, i) => {
  const m = s === 1 ? von(z, -2, 2) : s === 2 ? waehle(z, [-6, -5, -4, -3, -2, -1, 1, 2, 3]) : i % 4 === 3 ? von(z, 2, 6) : -von(z, 2, 9), a = von(z, 1, 7) * (z() < 0.5 ? -1 : 1), b = von(z, 1, 7) * (z() < 0.5 ? -1 : 1)
  let q = magisch(m, a, b)
  for (let k = von(z, 0, 3); k > 0; k--) q = DREH.map((x) => q[x])
  if (new Set(q).size < 9 || q.filter((x) => x < 0).length < 3 || !q.some((x) => x > 0) || q.some((x) => Math.abs(x) > 15)) return null
  const S = 3 * m
  if (s === 3) {
    /* Eine Linie am Rand mit einer Lücke, dazu nur die Mitte */
    const linie = waehle(z, [0, 2, 3, 5]), feld = waehle(z, LINIEN[linie].felder), da = LINIEN[linie].felder.filter((f) => f !== feld), [x, y] = da.map((f) => q[f]), zu = x + y, wert = q[feld], leer = q.map((_, f) => f).filter((f) => f !== 4 && !LINIEN[linie].felder.includes(f))
    if (!x || !y || [3, -3, m, S].includes(wert) || Math.abs(S) === Math.abs(m)) return null
    /* Ein anderes, fertiges Quadrat zeigt die Regel */
    const bsp = [5, 0, 1, -2, 2, 6, 3, 4, -1]
    return {
      schluessel: `${[...q].sort((c, d) => c - d).join()}`, sorte: 'summe', frage: `In diesem Quadrat hat jede Zeile, Spalte und Diagonale die gleiche Summe. Die Summe ist nicht bekannt. Finde zuerst die Summe. Fülle dann das Feld ${FELDNAMEN[feld]}.`,
      spiel: { art: 'nQuadrat', zahlen: q, offen: [feld], leer, summe: S, fragtSumme: true }, weg: `Die Summe ist dreimal die Mitte: ${fest(`3 ⋅ ${klammer(m)}`)} = ${mz(S)}. In der Zeile oder Spalte steht schon ${plus(x, y)} = ${mz(zu)}. Bis ${mz(S)} fehlt noch ${mz(wert)}.`,
      hinweise: ['Welches Feld gehört zu den meisten Zeilen, Spalten und Diagonalen?', 'Die Summe ist immer dreimal so gross wie die Zahl in der Mitte.', `Rechne ${fest(`3 ⋅ ${klammer(m)}`)}.`],
      schritte: () => [
        zk('Gegenüber', `Dieses Quadrat ist schon fertig. In der Mitte steht 2. Zwei Zahlen liegen sich gegenüber: 5 und −1. Wie gross ist ihre Summe?`, 'Summe:', 4, 'Von 5 aus geht es einen Schritt nach links.', `${plus(5, -1)} = 4. Das ist doppelt so gross wie die Mitte. So ist es bei allen Zahlen, die sich gegenüberliegen.`, { art: 'quadrat', zahlen: bsp, dabei: [0, 8] }),
        zk('Mit der Mitte', 'Jetzt kommt die Mitte dazu. Wie viel mal so gross wie die Mitte ist die Summe der ganzen Diagonale?', 'Mal:', 3, 'Zwei gegenüberliegende Zahlen sind doppelt so gross wie die Mitte. Dazu kommt die Mitte selbst.', 'Die Summe ist dreimal so gross wie die Mitte: 3 ⋅ 2 = 6. Das gilt für jede Zeile, Spalte und Diagonale.', { art: 'quadrat', zahlen: bsp, dabei: [0, 4, 8] }),
        zk('Deine Summe', `In deinem Quadrat steht ${mz(m)} in der Mitte. Wie gross ist die Summe?`, 'Summe:', S, `Rechne ${fest(`3 ⋅ ${klammer(m)}`)}.`, `${fest(`3 ⋅ ${klammer(m)}`)} = ${mz(S)}.`, { art: 'quadrat', zahlen: q.map((w, f) => (leer.includes(f) || f === feld ? null : w)), dabei: [4] }),
        zk('Die bekannten Zahlen', `Addiere die zwei bekannten Zahlen in der gleichen Zeile oder Spalte wie das gesuchte Feld: Wie viel ist ${plus(x, y)}?`, 'Zahl:', zu, 'Plus eine positive Zahl geht nach rechts, plus eine negative Zahl geht nach links.', `${plus(x, y)} = ${mz(zu)}. Überlege jetzt, was bis ${mz(S)} noch fehlt.`, { art: 'quadrat', zahlen: q.map((w, f) => (leer.includes(f) || f === feld ? null : w)), dabei: da }),
      ],
    }
  }
  const offen = mischen([0, 1, 2, 3, 5, 6, 7, 8], z).slice(0, s === 1 ? 2 : 4).sort((x, y) => x - y)
  /* Nacheinander lösbar, bei «mittel» erst nach einem Zwischenschritt */
  let rest = offen, runden = 0
  while (rest.length && runden < 5) { const jetzt = rest; rest = jetzt.filter((f) => !bereit(jetzt, f).length); if (rest.length === jetzt.length) return null; runden++ }
  if (rest.length || (s === 2 && runden < 2)) return null
  /* Das erste Feld, dessen Probe in einer zweiten Linie aufgeht */
  const erst = offen.flatMap((f) => { const l = bereit(offen, f); return l.length ? l.flatMap((x) => LINIEN.filter((p) => p !== x && p.felder.includes(f) && p.felder.every((k) => k === f || !offen.includes(k))).map((p) => ({ f, l: x, p }))) : [] })[0]
  if (!erst) return null
  const { f, l, p } = erst, [x, y] = l.felder.filter((k) => k !== f).map((k) => q[k]), zu = x + y, [u, v] = p.felder.filter((k) => k !== f).map((k) => q[k]), H3 = `${plus(x, y)} = ${mz(zu)}`
  if (!x || !y || offen.some((k) => nennt(H3, q[k])) || (!u && !v)) return null
  const zahlen = q.map((w, k) => (offen.includes(k) ? null : w)), nachher = zahlen.map((w, k) => (k === f ? q[f] : w)), der = l.name.replace('Die ', 'In der ').replace('oberste', 'obersten').replace('mittlere ', 'mittleren ').replace('unterste', 'untersten').replace('linke', 'linken').replace('rechte ', 'rechten ')
  return {
    schluessel: [...q].sort((c, d) => c - d).join(), frage: `Jede Zeile, Spalte und Diagonale hat die Summe ${mz(S)}. Fülle die leeren Felder.`,
    spiel: { art: 'nQuadrat', zahlen: q, offen, summe: S }, weg: `${der} fehlt nur eine Zahl: ${plus(x, y)} = ${mz(zu)}, bis ${mz(S)} fehlt noch ${mz(q[f])}. So geht es weiter: ${offen.filter((k) => k !== f).map((k) => `${FELDNAMEN[k]} ${mz(q[k])}`).join(', ')}.`,
    hinweise: ['Wo fehlt in einer Zeile, Spalte oder Diagonale nur eine Zahl?', 'Addiere die bekannten Zahlen der Zeile. Was fehlt noch bis zur Summe?', H3],
    schritte: () => [
      zk('Eine Lücke', `${der} fehlt nur eine Zahl. Addiere die zwei anderen: Wie viel ist ${plus(x, y)}?`, 'Zahl:', zu, 'Plus eine positive Zahl geht nach rechts, plus eine negative Zahl geht nach links.', `${plus(x, y)} = ${mz(zu)}.`, { art: 'quadrat', zahlen, dabei: l.felder.filter((k) => k !== f) }),
      zk('Bis zur Summe', `Die Summe soll ${mz(S)} sein. Bis jetzt sind es ${mz(zu)}. Welche Zahl fehlt noch?`, 'Zahl:', q[f], `Geh auf dem Zahlenstrahl von ${mz(zu)} bis ${mz(S)}. Gehst du nach links oder nach rechts?`, `${plus(zu, q[f])} = ${mz(S)}. Die Zahl kommt in das leere Feld.`, { art: 'quadrat', zahlen, dabei: l.felder.filter((k) => k !== f), neu: f, wert: q[f], ganz: true }),
      zk('Die Probe', `Die neue Zahl gehört auch zu einer anderen Linie. Sie leuchtet im Quadrat. Wie viel ist ${fest(`${mz(u)} + ${klammer(v)} + ${klammer(q[f])}`)}?`, 'Summe:', S, 'Rechne Schritt für Schritt von links nach rechts.', `Auch hier ist die Summe ${mz(S)}. Die Zahl stimmt.`, { art: 'quadrat', zahlen: nachher, dabei: p.felder, ganz: true }),
    ],
  }
})

/* ═══════ 2. Das beste Ergebnis ═══════ */
const VON = -10, BIS = 10
const beste: NErzeuger = (s) => sammle(11200 + s, (z, i) => {
  const [a, b, c, d] = mischen([2, 3, 4, 5, 6, 7, 8, 9], z), minus = [-Math.max(a, b), -Math.min(a, b)], pos = [Math.min(c, d), Math.max(c, d)], karten = mischen([...minus, ...pos], z), op = s === 2 ? '−' as const : '⋅' as const, ziel = s === 2 || (s === 3 && i % 2) ? 'klein' as const : 'gross' as const
  const wahl = s === 1 ? [minus, pos] : s === 2 ? [[minus[0], pos[1]]] : ziel === 'gross' ? [[...minus, pos[1]]] : [[minus[0], ...pos]], best = [...wahl].sort((x, y) => ergebnisAus(y, op) - ergebnisAus(x, op))[0], wert = ergebnisAus(best, op)
  if (minus[0] * minus[1] === pos[0] * pos[1] || Math.abs(wert) > 300) return null
  /* Bei «leicht» gewinnen abwechselnd die negativen und die positiven Karten */
  if (s === 1 && (best === minus) !== (i % 2 === 0)) return null
  const felder = best.map(() => '□').join(` ${op} `), punkte = (neu: number): NBild => ({ art: 'punkte', von: VON, bis: BIS, strich: 1, schrift: [VON, 0, BIS], da: karten.filter((k) => k !== neu).map((k) => [mz(k), k]), neu: [[mz(neu), neu]] })
  const frage = `Lege ${s === 3 ? 'drei' : 'zwei'} Karten: ${fest(felder)}. Das Ergebnis soll so ${ziel === 'gross' ? 'gross' : 'klein'} wie möglich sein.${s > 1 ? ' Rechne es aus.' : ''}`, t = (l: number[]) => rechnungAus(l, op), er = (l: number[]) => mz(ergebnisAus(l, op))
  const spiel = { art: 'nBeste' as const, karten, op, ziel, beste: best, rechnen: s > 1 }, schluessel = `${ziel}|${[...karten].sort((x, y) => x - y).join()}`
  const VORZ: [string, string][] = [['ein Minus', 'negativ'], ['zwei Minus', 'positiv'], ['drei Minus', 'negativ']]
  if (s === 1) {
    const anders = best === minus ? pos : minus
    return {
      schluessel, frage, spiel, weg: `Zwei Zahlen mit gleichem Vorzeichen haben ein positives Produkt: ${t(minus)} = ${er(minus)} und ${t(pos)} = ${er(pos)}. ${er(best)} ist am grössten.`,
      hinweise: ['Wann ist ein Produkt positiv, wann negativ?', 'Zwei Zahlen mit gleichem Vorzeichen haben ein positives Produkt.', `Vergleiche alle Paare mit gleichem Vorzeichen. Ein Paar ergibt ${t(anders)} = ${er(anders)}.`],
      schritte: () => [
        wk('Das Vorzeichen', 'Das Ergebnis soll so gross wie möglich sein. Welche Karten passen zusammen?', ['zwei mit gleichem Vorzeichen', 'zwei mit verschiedenen Vorzeichen'], 'zwei mit gleichem Vorzeichen', 'Positive Zahlen sind grösser als negative. Wann ist ein Produkt positiv?', 'Bei gleichem Vorzeichen ist das Produkt positiv. Davon gibt es hier zwei Paare.', { art: 'tafel', zeilen: [['plus mal plus', 'positiv'], ['plus mal minus', 'negativ'], ['minus mal minus', 'positiv']], zu: true }),
        zk('Zwei positive Karten', `Wie viel ist ${t(pos)}?`, 'Zahl:', ergebnisAus(pos, op), `Rechne ${pos[0]} Reihen mit je ${pos[1]}.`, `${t(pos)} = ${er(pos)}.`, { art: 'tafel', zeilen: [[t(pos), er(pos)]], zu: true }),
        zk('Zwei negative Karten', `Wie viel ist ${t(minus)}?`, 'Zahl:', ergebnisAus(minus, op), 'Rechne zuerst ohne Vorzeichen. Minus mal minus gibt plus.', `${t(minus)} = ${er(minus)}. Vergleiche jetzt die beiden Ergebnisse.`, { art: 'tafel', zeilen: [[t(pos), er(pos)], [t(minus), er(minus)]], ab: 1 }),
      ],
    }
  }
  if (s === 2) {
    const weit = -wert
    return {
      schluessel, frage, spiel, weg: `Beginne mit der kleinsten Karte und nimm die grösste weg: ${t(best)} = ${mz(wert)}.`,
      hinweise: ['Soll die erste Zahl gross oder klein sein?', 'Beginne möglichst klein und nimm möglichst viel weg.', `Die kleinste Karte ist ${mz(best[0])}. Lege sie zuerst.`],
      schritte: () => [
        wk('Die erste Karte', 'Das Ergebnis soll möglichst klein sein. Mit welcher Karte beginnst du?', karten.map(mz), mz(best[0]), 'Welche Zahl liegt auf dem Zahlenstrahl am weitesten links?', `${mz(best[0])} ist die kleinste Karte. Dort beginnst du.`, punkte(best[0])),
        wk('Die zweite Karte', 'Welche Karte nimmst du weg, damit es möglichst weit nach links geht?', karten.filter((k) => k !== best[0]).map(mz), mz(best[1]), 'Minus eine positive Zahl geht nach links, minus eine negative Zahl geht nach rechts.', `Minus ${best[1]} geht am weitesten nach links.`, punkte(best[1])),
        zk('Ausrechnen', `Von ${mz(best[0])} aus geht es ${best[1]} Schritte nach links. Wie weit von der Null bist du dann weg?`, 'Schritte:', weit, `Bis zur Null sind es schon ${-best[0]} Schritte. Dazu kommen ${best[1]}.`, `Du bist ${weit} Schritte links der Null: ${t(best)} = ${mz(wert)}.`, { art: 'satz', von: -20, bis: 4, schrift: [-20, -10, 0], start: best[0], ziel: wert }),
      ],
    }
  }
  const gross = ziel === 'gross', letzte = gross ? pos[1] : minus[0], zwei = gross ? minus : pos, erstes = ergebnisAus(zwei, op), H3 = `${t(zwei)} = ${mz(erstes)}`
  if (nennt(H3, wert)) return null
  return {
    schluessel, sorte: ziel, frage, spiel, weg: `Mit ${gross ? 'zwei negativen Karten' : 'einer negativen Karte'} ist das Produkt ${gross ? 'positiv' : 'negativ'}. ${gross ? 'Dazu kommt die grösste positive Karte' : 'Die Zahlen sollen möglichst weit von der Null weg sein'}: ${t(best)} = ${tausender(wert)}.`,
    hinweise: ['Welches Vorzeichen soll das Ergebnis haben?', 'Mit zwei negativen Karten ist das Produkt positiv. Mit einer negativen Karte ist es negativ.', H3],
    schritte: () => [
      wk('Das Vorzeichen', `Das Ergebnis soll möglichst ${gross ? 'gross' : 'klein'} sein. Wie viele negative Karten nimmst du?`, ['eine', 'zwei'], gross ? 'zwei' : 'eine', `Soll das Ergebnis positiv oder negativ sein? Zähle dann die Minus.`, `Mit ${gross ? 'zwei negativen Karten ist das Produkt positiv' : 'einer negativen Karte ist das Produkt negativ'}.`, { art: 'tafel', zeilen: VORZ, zu: true, gut: gross ? 1 : 0 }),
      wk(gross ? 'Die positive Karte' : 'Die negative Karte', gross ? 'Beide negativen Karten sind dabei. Welche positive Karte nimmst du dazu?' : 'Beide positiven Karten sind dabei. Welche negative Karte nimmst du dazu?', (gross ? pos : minus).map(mz), mz(letzte), 'Welche der beiden Zahlen ist weiter weg von der Null?', `${mz(letzte)} ist weiter weg von der Null. So wird das Ergebnis ${gross ? 'grösser' : 'kleiner'}.`, punkte(letzte)),
      zk('Zuerst zwei Karten', `Wie viel ist ${t(zwei)}?`, 'Zahl:', erstes, gross ? 'Rechne zuerst ohne Vorzeichen. Minus mal minus gibt plus.' : `Rechne ${zwei[0]} Reihen mit je ${zwei[1]}.`, `${H3}. Jetzt fehlt noch mal ${klammer(letzte)}.`, { art: 'tafel', zeilen: [[t(zwei), mz(erstes)]], zu: true }),
    ],
  }
})

/* ═══════ 3. Immer, manchmal, nie ═══════ */
/** Ein Beispiel zu einer Behauptung: Was das Kind tut («tu»), was in der Spalte steht («t»), und ob die Behauptung dort stimmt */
interface Beispiel { tu: string; t: string; ok: boolean; karte: (titel: string, davor: string, b: NBild) => ErkKarte }
const URTEIL = (ok: boolean) => (ok ? 'Hier stimmt die Behauptung.' : 'Hier stimmt die Behauptung nicht.')
/** Rechnung: r(false, −5, '−', −2) */
function r(ok: boolean, a: number, op: '+' | '−' | '⋅' | '÷', ...l: number[]): Beispiel {
  const t = rechnungAus([a, ...l], op), w = l.reduce((x, y) => (op === '+' ? x + y : op === '−' ? x - y : op === '⋅' ? x * y : x / y), a)
  const tipp = op === '⋅' || op === '÷' ? 'Rechne zuerst ohne Vorzeichen. Zähle dann die Minus.' : op === '+' ? 'Plus eine positive Zahl geht nach rechts, plus eine negative Zahl geht nach links.' : 'Minus eine positive Zahl geht nach links, minus eine negative Zahl geht nach rechts.'
  return { tu: `Rechne ${t}.`, t: `${t} = ${mz(w)}`, ok, karte: (titel, davor, b) => zk(titel, `${davor}Wie viel ist ${t}?`, 'Zahl:', w, tipp, `${t} = ${mz(w)}. ${URTEIL(ok)}`, b) }
}
/** Zwei Zahlen vergleichen, die kleinere zuerst */
const g = (ok: boolean, klein: number, gross: number): Beispiel => ({ tu: `Vergleiche ${mz(klein)} und ${mz(gross)}.`, t: fest(`${mz(klein)} < ${mz(gross)}`), ok, karte: (titel, davor, b) => wk(titel, `${davor}Welche Zahl ist kleiner: ${mz(klein)} oder ${mz(gross)}?`, [mz(gross), mz(klein)], mz(klein), 'Die kleinere Zahl liegt auf dem Zahlenstrahl weiter links.', `${mz(klein)} ist kleiner als ${mz(gross)}. ${URTEIL(ok)}`, b) })
/** Die Gegenzahl bestimmen */
const gegen = (ok: boolean, n: number): Beispiel => ({ tu: `Suche die Gegenzahl von ${mz(n)}.`, t: `${mz(n)} und ${mz(-n)}`, ok, karte: (titel, davor, b) => zk(titel, `${davor}Wie heisst die Gegenzahl von ${mz(n)}?`, 'Zahl:', -n, 'Sie liegt auf der anderen Seite der Null, gleich weit weg.', `Die Gegenzahl von ${mz(n)} ist ${mz(-n)}. ${URTEIL(ok)}`, b) })
type Korb = 'immer' | 'manchmal' | 'nie'
export interface Behauptung { text: string; korb: Korb; grund: string; b: [Beispiel, Beispiel] }
export const NEGATIV_BEHAUPTUNGEN: Record<1 | 2, Behauptung[]> = {
  1: [
    { text: 'Die Summe von zwei negativen Zahlen ist negativ.', korb: 'immer', grund: 'Beide Zahlen gehen nach links. Zusammen geht es noch weiter nach links.', b: [r(true, -3, '+', -4), r(true, -1, '+', -8)] },
    { text: 'Eine negative Zahl ist kleiner als null.', korb: 'immer', grund: 'Alle negativen Zahlen liegen links der Null.', b: [g(true, -3, 0), g(true, -20, 0)] },
    { text: 'Die Gegenzahl einer negativen Zahl ist positiv.', korb: 'immer', grund: 'Die Gegenzahl liegt immer auf der anderen Seite der Null.', b: [gegen(true, -4), gegen(true, -15)] },
    { text: 'Eine negative Zahl mal eine positive Zahl ist negativ.', korb: 'immer', grund: 'Bei verschiedenen Vorzeichen ist das Produkt negativ.', b: [r(true, -3, '⋅', 5), r(true, -8, '⋅', 2)] },
    { text: 'Eine Zahl und ihre Gegenzahl haben zusammen die Summe null.', korb: 'immer', grund: 'Beide sind gleich weit von der Null weg, auf verschiedenen Seiten. Sie heben sich auf.', b: [r(true, -6, '+', 6), r(true, 9, '+', -9)] },
    { text: 'Die Summe von einer negativen und einer positiven Zahl ist negativ.', korb: 'manchmal', grund: `Es kommt darauf an, welche Zahl weiter von der Null weg ist: ${fest('−7 + 2 = −5')}, aber ${fest('−2 + 7 = 5')}.`, b: [r(true, -7, '+', 2), r(false, -2, '+', 7)] },
    { text: 'Die Summe von einer negativen und einer positiven Zahl ist null.', korb: 'manchmal', grund: `Es stimmt nur bei einer Zahl und ihrer Gegenzahl: ${fest('−4 + 4 = 0')}, aber ${fest('−4 + 6 = 2')}.`, b: [r(true, -4, '+', 4), r(false, -4, '+', 6)] },
    { text: 'Eine Zahl ist grösser als ihre Gegenzahl.', korb: 'manchmal', grund: 'Bei 3 stimmt es, denn 3 ist grösser als −3. Bei −3 stimmt es nicht, denn −3 ist kleiner als 3.', b: [{ ...g(true, -3, 3), tu: 'Vergleiche 3 mit der Gegenzahl von 3.', t: 'bei 3' }, { ...g(false, -5, 5), tu: 'Vergleiche −5 mit der Gegenzahl von −5.', t: 'bei −5' }] },
    { text: 'Die Summe von zwei positiven Zahlen ist negativ.', korb: 'nie', grund: 'Beide Zahlen gehen nach rechts. So kommt man nie links der Null an.', b: [r(false, 2, '+', 3), r(false, 1, '+', 8)] },
    { text: 'Eine negative Zahl ist grösser als eine positive Zahl.', korb: 'nie', grund: 'Negative Zahlen liegen links der Null, positive rechts.', b: [g(false, -8, 1), g(false, -1, 6)] },
    { text: 'Eine negative Zahl mal eine negative Zahl ist negativ.', korb: 'nie', grund: 'Minus mal minus gibt plus.', b: [r(false, -3, '⋅', -4), r(false, -1, '⋅', -7)] },
    { text: 'Die Summe von zwei negativen Zahlen ist null.', korb: 'nie', grund: 'Beide Zahlen gehen nach links. So kommt man nie bei der Null an.', b: [r(false, -5, '+', -5), r(false, -1, '+', -3)] },
  ],
  2: [
    { text: 'Wenn ich eine negative Zahl subtrahiere, ist das Ergebnis grösser als die erste Zahl.', korb: 'immer', grund: 'Minus eine negative Zahl geht nach rechts. Rechts sind die grösseren Zahlen.', b: [r(true, 5, '−', -3), r(true, -8, '−', -2)] },
    { text: 'Eine negative Zahl minus eine positive Zahl ist negativ.', korb: 'immer', grund: 'Man beginnt links der Null und geht noch weiter nach links.', b: [r(true, -2, '−', 5), r(true, -9, '−', 1)] },
    { text: 'Eine negative Zahl geteilt durch eine negative Zahl ist positiv.', korb: 'immer', grund: 'Bei gleichem Vorzeichen ist das Ergebnis positiv.', b: [r(true, -12, '÷', -3), r(true, -20, '÷', -5)] },
    { text: 'Eine positive Zahl minus eine grössere positive Zahl ist negativ.', korb: 'immer', grund: 'Man nimmt mehr weg, als da ist. So kommt man links der Null an.', b: [r(true, 3, '−', 8), r(true, 10, '−', 11)] },
    { text: 'Die Differenz von zwei negativen Zahlen ist negativ.', korb: 'manchmal', grund: `Es kommt darauf an, welche Zahl zuerst steht: ${fest('−5 − (−2) = −3')}, aber ${fest('−2 − (−5) = 3')}.`, b: [r(true, -5, '−', -2), r(false, -2, '−', -5)] },
    { text: 'Das Produkt von zwei Zahlen ist grösser als jede der beiden Zahlen.', korb: 'manchmal', grund: `Bei ${fest('2 ⋅ 3 = 6')} stimmt es, bei ${fest('2 ⋅ (−3) = −6')} nicht.`, b: [r(true, 2, '⋅', 3), r(false, 2, '⋅', -3)] },
    { text: 'Die Summe von zwei Zahlen ist kleiner als jede der beiden Zahlen.', korb: 'manchmal', grund: `Es stimmt nur, wenn beide Zahlen negativ sind: ${fest('−2 + (−3) = −5')}, aber ${fest('2 + 3 = 5')}.`, b: [r(true, -2, '+', -3), r(false, 2, '+', 3)] },
    { text: 'Die Summe von zwei negativen Zahlen und einer positiven Zahl ist negativ.', korb: 'manchmal', grund: `Es kommt darauf an, wie gross die positive Zahl ist: ${fest('−4 + (−3) + 2 = −5')}, aber ${fest('−1 + (−2) + 9 = 6')}.`, b: [r(true, -4, '+', -3, 2), r(false, -1, '+', -2, 9)] },
    { text: 'Wenn ich eine negative Zahl addiere, ist das Ergebnis grösser als die erste Zahl.', korb: 'nie', grund: 'Plus eine negative Zahl geht nach links. Links sind die kleineren Zahlen.', b: [r(false, 5, '+', -3), r(false, -4, '+', -2)] },
    { text: 'Das Produkt von drei negativen Zahlen ist positiv.', korb: 'nie', grund: 'Zwei negative Zahlen geben ein positives Produkt. Mit der dritten wird es wieder negativ.', b: [r(false, -2, '⋅', -3, -1), r(false, -1, '⋅', -4, -2)] },
    { text: 'Eine positive Zahl minus eine negative Zahl ist negativ.', korb: 'nie', grund: 'Man beginnt rechts der Null und geht noch weiter nach rechts.', b: [r(false, 4, '−', -3), r(false, 1, '−', -9)] },
    { text: 'Eine Zahl mal ihre Gegenzahl ist positiv.', korb: 'nie', grund: 'Die Vorzeichen sind verschieden, also ist das Produkt negativ. Bei 0 ist es null.', b: [r(false, 3, '⋅', -3), r(false, -5, '⋅', 5)] },
    { text: 'Eine Zahl mal sich selbst ist negativ.', korb: 'nie', grund: 'Beide Zahlen haben das gleiche Vorzeichen, also ist das Produkt positiv. Bei 0 ist es null.', b: [r(false, 4, '⋅', 4), r(false, -6, '⋅', -6)] },
  ],
}
const KOERBE: Korb[] = ['immer', 'manchmal', 'nie']
const SUCHE = { immer: 'Suche ein Beispiel, bei dem es nicht stimmt. Findest du eines?', nie: 'Suche ein Beispiel, bei dem es stimmt. Findest du eines?' }
const gross = (t: string) => t[0].toUpperCase() + t.slice(1)
/** Behauptungen über eine Zahl, mit Beispielen für die Lösung */
function regel(z: Zufall, i: number): NRegel | null {
  const m = i % 8, dann = waehle(z, ['groesser', 'kleiner'] as const), vorz = waehle(z, ['positiv', 'negativ'] as const)
  if (i === 0) return { tut: 'mal', n: 2, dann }
  if (i === 12) return { tut: 'quadrat', n: 0, dann: 'groesser' }
  if (i === 20) return { tut: 'gegen', n: 0, dann }
  if (m === 7) return { tut: 'geteilt', n: waehle(z, [2, 4, 5, 10]), dann }
  if (m < 3) return { tut: 'mal', n: waehle(z, [2, 3, 4, 5, 10, -2, -3, -4, -5]), dann }
  return { tut: m < 5 ? 'plus' : 'minus', n: von(z, 2, 9), dann: vorz }
}
const regelText = ({ tut, n, dann }: NRegel): string => {
  const d = dann === 'groesser' ? 'grösser' : dann
  if (tut === 'gegen') return `Die Gegenzahl einer Zahl ist ${d} als die Zahl selbst.`
  if (tut === 'quadrat') return `Wenn ich eine Zahl mit sich selbst multipliziere, ist das Ergebnis ${d} als die Zahl.`
  if (tut === 'plus' || tut === 'minus') return tut === 'plus' ? `Wenn ich zu einer Zahl ${n} addiere, ist das Ergebnis ${d}.` : `Wenn ich von einer Zahl ${n} subtrahiere, ist das Ergebnis ${d}.`
  return `Wenn ich eine Zahl ${tut === 'mal' ? (n === 2 ? 'verdopple' : `mit ${mz(n)} multipliziere`) : `durch ${n} teile`}, wird sie ${d}.`
}
const immer: NErzeuger = (s) => sammle(11300 + s, (z, i) => {
  if (s < 3) {
    const x = NEGATIV_BEHAUPTUNGEN[s as 1 | 2][i]
    if (!x) return null
    const [e, f] = x.b, spalten = (neu: number): NBild => ({ art: 'spalten', l: x.b, neu }), tut = (b: Beispiel) => `${b.tu} Was fällt dir auf?`
    const feedback = (k: Korb) => (x.korb === 'manchmal' ? tut(k === 'immer' ? f : e) : k === 'manchmal' ? SUCHE[x.korb] : `${e.tu} Stimmt die Behauptung dort?`), weg = `${gross(x.korb)}: ${x.grund}`
    return {
      schluessel: x.text, frage: `Stimmt das immer, manchmal oder nie? «${x.text}»`, weg,
      wahl: { richtig: KOERBE.indexOf(x.korb), tipp: 'Probiere zwei ganz verschiedene Beispiele aus.', antworten: KOERBE.map((k) => ({ text: k, feedback: k === x.korb ? weg : feedback(k) })) },
      hinweise: ['Probiere die Behauptung mit eigenen Zahlen aus.', 'Probiere mehrere Beispiele: Zahlen nahe bei null und Zahlen weit weg von null.', s === 1 ? e.tu : `${e.tu} ${f.tu.replace('Rechne', 'Rechne dann')}`],
      schritte: () => [
        e.karte('Ausprobieren', `Behauptung: «${x.text}» Hier ist ein Beispiel. `, spalten(0)), f.karte('Noch ein Beispiel', '', spalten(1)),
        wk('Entscheiden', `Behauptung: «${x.text}» Schau beide Beispiele an. Wann stimmt sie?`, [...KOERBE], x.korb, x.korb === 'manchmal' ? 'Ein Beispiel passt, das andere nicht.' : `Beide Beispiele liegen in der gleichen Spalte. Überlege, ob es auch anders sein kann.`, weg, spalten(2)),
      ],
    }
  }
  const re = regel(z, i)
  if (!re) return null
  const text = regelText(re), probe = [3, -3, 1, -1, 2, -2, 4, -4, 6, -6, 8, -8, 12, -12, 14, -14], ja = probe.find((x) => regelStimmt(re, x)), nein = probe.find((x) => !regelStimmt(re, x))
  if (ja === undefined || nein === undefined) return null
  const [p, q] = re.tut === 'quadrat' ? [10, 0] : [10, -10], ok = [p, q].map((x) => regelStimmt(re, x)), l = [p, q].map((x, k) => ({ t: re.tut === 'gegen' ? `bei ${mz(x)}` : regelRechnung(re, x).slice(0, -1), ok: ok[k] }))
  if (ok[0] === ok[1]) return null
  const probiere = (x: number, k: number): ErkKarte => zk(k ? 'Noch ein Beispiel' : 'Ausprobieren', `${k ? '' : `Behauptung: «${text}» Nimm die Zahl 10. `}${re.tut === 'gegen' ? `Wie heisst die Gegenzahl von ${mz(x)}?` : `${k ? `Nimm jetzt ${mz(x)}. ` : ''}Wie viel ist ${regelTerm(re, x)}?`}`, 'Zahl:', rund(regelWert(re, x)), re.tut === 'gegen' ? 'Sie liegt auf der anderen Seite der Null, gleich weit weg.' : re.tut === 'plus' ? 'Plus geht nach rechts.' : re.tut === 'minus' ? 'Minus geht nach links.' : 'Rechne zuerst ohne Vorzeichen. Zähle dann die Minus.', `${regelRechnung(re, x)} ${URTEIL(ok[k])}`, { art: 'spalten', l, neu: k })
  return {
    schluessel: text, sorte: re.tut === 'plus' || re.tut === 'minus' ? 'strich' : 'punkt', frage: `«${text}» Finde eine Zahl, bei der das stimmt, und eine, bei der es nicht stimmt.`,
    spiel: { art: 'nBeispiel', regel: re, ja, nein }, weg: `Zum Beispiel stimmt es bei ${mz(ja)}: ${regelRechnung(re, ja)} Bei ${mz(nein)} stimmt es nicht: ${regelRechnung(re, nein)}`,
    hinweise: ['Probiere verschiedene Arten von Zahlen aus.', 'Denk an positive Zahlen, an negative Zahlen und an die Null.', re.tut === 'gegen' ? 'Vergleiche zuerst 10 mit der Gegenzahl. Vergleiche dann −10 mit der Gegenzahl.' : `Rechne zuerst ${regelTerm(re, p)} und dann ${regelTerm(re, q)}.`],
    schritte: () => [probiere(p, 0), probiere(q, 1), wk('Entscheiden', 'Bei welcher Zahl stimmt die Behauptung?', [mz(p), mz(q)], mz(ok[0] ? p : q), 'Schau, welches Beispiel in der Spalte «stimmt» liegt.', `Bei ${mz(ok[0] ? p : q)} stimmt sie, bei ${mz(ok[0] ? q : p)} nicht. Du darfst in deiner Aufgabe auch andere Zahlen nehmen.`, { art: 'spalten', l, neu: 2 })],
  }
})

/* ═══════ 4. Vorzeichen-Krimi ═══════ */
const FARBEN = ['Rot', 'Blau', 'Grün', 'Gelb']
const mal = (ist: -1 | 1, ...k: number[]): NSpur => ({ art: 'mal', k, ist })
const zusammen = (ist: -1 | 0 | 1, ...k: number[]): NSpur => ({ art: 'plus', k, ist })
const mehr = (a: number, b: number): NSpur => ({ art: 'groesser', k: [a, b] })
const VERSCHIEDEN = 'Ist ein Produkt negativ, dann haben die beiden Zahlen verschiedene Vorzeichen.', GLEICH = 'Ist ein Produkt positiv, dann haben die beiden Zahlen das gleiche Vorzeichen.', NULL = 'Ist die Summe von zwei Zahlen 0, dann sind es Gegenzahlen.'
const spurTipp = (s: NSpur, f: string[]) => {
  const n = s.k.map((i) => f[i])
  if (s.art === 'groesser') return `${n[0]} darf nicht negativ sein, wenn ${n[1]} positiv ist.`
  if (s.art === 'plus') return s.ist === 0 ? NULL : `Zwei ${s.ist! > 0 ? 'negative' : 'positive'} Zahlen passen hier nicht.`
  return s.k.length === 3 ? `Das Produkt ist ${s.ist! > 0 ? 'positiv, wenn kein Minus oder zwei Minus da sind' : 'negativ, wenn ein Minus oder drei Minus da sind'}.` : s.ist! > 0 ? GLEICH : VERSCHIEDEN
}
const krimi: NErzeuger = (s) => sammle(11400 + s, (z, i) => {
  const f = mischen(FARBEN, z).slice(0, s === 1 ? 2 : 3), v = waehle(z, [1, -1] as const), w = waehle(z, [1, -1] as const), x = waehle(z, [0, 1])
  let spuren: NSpur[], tipp = 'Prüfe jede Spur noch einmal mit deinen Vorzeichen.'
  if (s === 1) spuren = i % 2 ? [mal(1, 0, 1), zusammen(v, 0, 1)] : [mal(-1, 0, 1), v > 0 ? mehr(0, 1) : mehr(1, 0)]
  else if (s === 2) spuren = i % 3 ? [mal(1, 0, 1), zusammen(v, 0, 1), mal(w, x, 2)] : [mal(-1, 0, 1), v > 0 ? mehr(0, 1) : mehr(1, 0), mal(w, x, 2)]
  else if (i % 6 === 4) { spuren = [mal(-1, 0, 1), v > 0 ? mehr(0, 1) : mehr(1, 0), mal(w, x, 2)]; tipp = 'Hier ist mehr sicher, als du denkst. Verbinde Spur 1 und Spur 2.' }
  else if (i % 6 === 5) { spuren = v < 0 ? [mal(1, 0, 1), zusammen(-1, 0, 1), mehr(2, x)] : [mal(1, 0, 1), zusammen(1, 0, 1), mehr(x, 2)]; tipp = 'Hier ist mehr sicher, als du denkst. Verbinde Spur 1 und Spur 2.' }
  else { spuren = [i % 3 === 0 ? zusammen(0, 0, 1) : mal(i % 3 === 1 ? 1 : -1, 0, 1), mal(w, 0, 1, 2)]; tipp = `Überlege zuerst, welches Vorzeichen ${f[0]} mal ${f[1]} hat. Lies dann Spur 2 nochmals.` }
  const n = f.length, alle = Array.from({ length: 2 ** n }, (_, k) => Array.from({ length: n }, (__, j) => ((k >> (n - 1 - j)) & 1 ? '−' : '+')).join('')), bleibt = moeglich(spuren, n), sicher = f.map((_, k) => (bleibt.every((m) => m[k] === bleibt[0][k]) ? bleibt[0][k] : '?')), wort = { '+': 'positiv', '−': 'negativ', '?': 'nicht sicher' } as Record<string, string>
  const erste = spuren[0], P = `${f[0]} mal ${f[1]}`, H2 = erste.art === 'plus' ? NULL : erste.ist! > 0 ? GLEICH : VERSCHIEDEN
  const H3 = spuren[1].k.length === 3 ? (erste.art === 'plus' ? `${f[0]} und ${f[1]} sind Gegenzahlen. Also ist ${P} negativ.` : `Setze in Spur 2 für ${P} zuerst «${erste.ist! > 0 ? 'positiv' : 'negativ'}» ein.`)
    : erste.ist! > 0 ? `${f[0]} und ${f[1]} sind beide positiv oder beide negativ. Prüfe das mit Spur 2.` : `Von ${f[0]} und ${f[1]} ist eine Zahl positiv, die andere negativ. Welche ist grösser?`
  return {
    schluessel: JSON.stringify([[...f.slice(0, 2)].sort(), f[2], spuren.map((y) => spurText(y, f))]), sorte: String(spuren.length),
    frage: `Unter jeder Karte liegt eine Zahl. Keine ist null. ${s === 3 ? 'Was weisst du sicher über die Vorzeichen?' : 'Welches Vorzeichen haben die Zahlen?'}`,
    spiel: { art: 'nKrimi', farben: f, spuren, ...(s === 3 ? { unsicher: true as const } : {}), tipp },
    weg: `${H2} Mit allen Spuren zusammen: ${f.map((c, k) => `${c} ist ${wort[sicher[k]]}`).join(', ')}.${sicher.includes('?') ? ' «Nicht sicher» heisst: Es passen positive und negative Zahlen.' : ''}`,
    hinweise: ['Was sagt die erste Spur über die beiden Vorzeichen?', H2, H3],
    schritte: () => {
      let da = alle
      const l = spuren.map((y, k) => {
        /* Nur was mit allen bisherigen Spuren zusammen noch geht */
        const jetzt = moeglich(spuren.slice(0, k + 1), n), weg = alle.flatMap((m, j) => (da.includes(m) ? [] : [j])), neu = alle.flatMap((m, j) => (da.includes(m) && !jetzt.includes(m) ? [j] : [])), vorher = da.length
        da = jetzt
        return zk(`Spur ${k + 1}`, `${k ? '' : 'Hier stehen alle Möglichkeiten. '}Spur ${k + 1} sagt: ${spurText(y, f)} Wie viele von den ${vorher} Möglichkeiten passen noch?`, 'Anzahl:', jetzt.length, spurTipp(y, f), neu.length ? `Es ${jetzt.length === 1 ? 'bleibt 1 Möglichkeit' : `bleiben ${jetzt.length} Möglichkeiten`}. Die anderen sind durchgestrichen.` : `Es passen immer noch ${jetzt.length} Möglichkeiten. Diese Spur streicht nichts durch.`, { art: 'zeichen', farben: f, reihen: alle, weg, neu })
      })
      const letzte = n - 1
      return [...l, wk('Ablesen', `Schau, was nicht durchgestrichen ist. Was weisst du über ${f[letzte]}?`, ['positiv', 'negativ', ...(s === 3 ? ['nicht sicher'] : [])], wort[sicher[letzte]], `Schau nur auf die Spalte ${f[letzte]}. Steht überall das gleiche Zeichen?`, `${f[letzte]} ist ${wort[sicher[letzte]]}. Lies die anderen Karten gleich ab.`, { art: 'zeichen', farben: f, reihen: alle, weg: alle.flatMap((m, j) => (bleibt.includes(m) ? [] : [j])), neu: [], hell: letzte })]
    },
  }
})

export const NEGATIV7: Record<string, NErzeuger> = { 'negativ7-quadrat': quadrat, 'negativ7-beste': beste, 'negativ7-immer': immer, 'negativ7-krimi': krimi }
