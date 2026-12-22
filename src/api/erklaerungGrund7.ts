/* Der Weg für die Erklärungen zu Grundoperationen, Level 7 (siehe docs/GRUNDOPERATIONEN-ERKLAERUNGEN-7.md).
   Vier Bilder tragen das Level: das Rechteck, die Tore, volle Gruppen mit Rest und die Paare. */
import type { Aufgabe, Eigenschaft, GrundSpiel7 } from './types'
import type { ErkBild, ErkKarte } from './erklaerungKarte'
import type { Wechsel } from './erklaerungGrund3'
import { auswahl, wahl, zahl } from './erklaerungGrund1'
import { ruhig } from './erklaerungGrund4'
import { satz, tippZu, type Schritt } from './erklaerungGrund5'
import { aenderung, behauptung, bestaetigung, endziffern, gegenbeispiel, GRUND7_VORLAGEN, immerText, letzte, lueckeText, lueckeZahl, passtZumTeil, quersumme, richtung, spielLoesung7, stimmtBei, summenWert, urteil, wertBei, widerlegtText } from './grundStufe7'
import { tausender as z } from './zahlAnzeige'

/** Ein Streifen am Rechteck. plus: kommt dazu, sonst fällt er weg. gross: Der Streifen ist ein ganzer Teil der Rechnung */
export interface Rand7 { t: Wechsel; plus: boolean; gross?: boolean }
export type GrundBild7 =
  /** Vorher, zwei Änderungen, nachher. bis: So viele Änderungen sind schon bekannt. frage: Diese Zeile erscheint nach der Antwort (2 = nachher) */
  | { art: 'wirkung'; kopf: string; d: [number, number]; bis: number; frage: number }
  /** links: Anzahl Reihen, oben: Felder pro Reihe. reihe: Streifen unten, spalte: Streifen rechts */
  | { art: 'rechteck'; kopf: string; links: Wechsel; oben: Wechsel; mitte?: Wechsel; reihe?: Rand7; spalte?: Rand7 }
  /** Was dazukommt und was wegfällt, übereinander. laenge: dazu und weg, vorher und nachher (Prozent) */
  | { art: 'vergleich'; kopf: string; plus: Wechsel; weg: Wechsel; laenge: [number, number][]; unterschied: Wechsel }
  /** Vier letzte Ziffern im Kreis. lauf: So viele Felder hüpft der Punkt nach der Antwort. ziel: Hier bleibt er stehen */
  | { art: 'kreis'; ziffern: Wechsel[]; mitte: Wechsel; lauf: number; ziel?: number }
  /** satz: Die Behauptung steht immer dabei. Zahlen zum Antippen. bleibt: Diese passen */
  | { art: 'zahlen'; satz: string; schild: string; zahlen: number[]; bleibt: number[]; tippbar: boolean }
  /** Eine Zahl läuft durch zwei Tore. wo: vorher und nachher (0 = vor Tor 1, 1 = dazwischen, 2 = hinter Tor 2) */
  | { art: 'tore'; satz: string; tore: [string, string]; zahl: Wechsel; wo: [number, number]; schluss?: string; rechnung?: Wechsel }
  /** n Punkte in Gruppen zu m, dazu kommen neue. neu: erscheinen nach der Antwort oder sind schon da */
  | { art: 'gruppen'; satz: string; n: number; m: number; dazu?: number; schonDa?: boolean; schild: Wechsel }
  /** Paare übereinander. an: Dieses Paar leuchtet. null: Punkte */
  | { art: 'paare'; spalten: ([number, number] | null)[]; an: number[]; summen: Wechsel[]; schild: Wechsel }
  | { art: 'schritte'; zahlen: number[]; schritt: number; ende: number; schild: Wechsel; punkte: boolean }
  | { art: 'versuche'; kopf: string; zeilen: { paare: Wechsel; bis: Wechsel; summe: Wechsel; ziel?: boolean }[] }

type Art<A extends GrundSpiel7['art']> = Extract<GrundSpiel7, { art: A }>
const g = (x: GrundBild7): ErkBild => ({ art: 'grund7', g: x })
const w = (t: string | number, d?: string | number, an?: boolean): Wechsel => ({ t: String(t), ...(d === undefined ? {} : { d: String(d) }), ...(an ? { an } : {}) })
const frage = (d: string | number, vor = '', nach = '') => w(`${vor}?${nach}`, `${vor}${d}${nach}`, true)
const schritt = (a: number, op: string, b: number): Schritt => ({ a, op, b, r: op === '+' ? a + b : op === '−' ? a - b : op === '·' ? a * b : a / b, stueck: `${a} ${op} ${b}` })
const reihung = (l: (string | number)[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} und ${l[l.length - 1]}`)
const gross = (t: string) => t[0].toUpperCase() + t.slice(1)
const drehe = <T,>(l: T[], n: number) => [...l.slice(n % l.length), ...l.slice(0, n % l.length)]
const reihen = (n: number) => (n === 1 ? 'Eine Reihe' : `${n} Reihen`)
const kommt = (n: number, plus: boolean) => (n === 1 ? (plus ? 'kommt dazu' : 'fällt weg') : plus ? 'kommen dazu' : 'fallen weg')
const restTipp = (n: number, t: number) => ruhig(`Zähle in der ${t}er-Reihe so weit, bis du bei ${n} oder knapp darunter bist.`, n % t, `Wie oft passt ${t} ganz hinein?`)
const geteilt = (n: number, t: number) => `${n} geteilt durch ${t} gibt ${Math.floor(n / t)}${n % t ? `, Rest\u00a0${n % t}` : ' ohne Rest'}.`

/* ---------- Was passiert, wenn …? ---------- */
const wieViel = (n: number) => (n ? `${Math.abs(n)} ${richtung(n)}` : 'gleich')
function strichKarten(s: Art<'wenn'>): ErkKarte[] {
  const [d1, d2] = [s.da, s.op === '+' ? s.db : -s.db]
  const soll = d1 + d2
  const kopf = `${s.a} ${s.op} ${s.b} → ${s.a + s.da} ${s.op} ${s.b + s.db}`
  const bild = (bis: number) => g({ art: 'wirkung', kopf, d: [d1, d2], bis, frage: bis })
  const zwei = (n: number, dreh: number) => drehe([wieViel(n), wieViel(-n)], dreh)
  const [alt, neu] = [s.b, s.b + s.db]
  const zusammen = soll ? [wieViel(soll), wieViel(-soll), Math.sign(d1) === Math.sign(d2) ? (d1 === d2 ? 'gleich' : wieViel(Math.abs(d1 - d2) * Math.sign(soll))) : wieViel((Math.abs(d1) + Math.abs(d2)) * Math.sign(soll))] : ['gleich', wieViel(2 * d1), wieViel(-2 * d1)]
  const [x, y] = [s.a + s.da, s.b + s.db]
  const r = (a: number, b: number) => schritt(a, s.op, b)
  return [
    wahl({ titel: 'Zuerst nur die erste Zahl', auftrag: `Aus ${s.a} wird ${x}. Was macht das mit dem Ergebnis?`, bild: bild(0), tipp: `Du beginnst mit ${d1 > 0 ? 'mehr' : 'weniger'}. Was heisst das für das Ergebnis?` }, zwei(d1, s.a), wieViel(d1), `Die erste Zahl wird um ${Math.abs(d1)} ${richtung(d1)}, das Ergebnis auch.`),
    wahl({
      titel: 'Jetzt die zweite Zahl', bild: bild(1),
      auftrag: s.op === '+' ? `Vorher kamen ${alt} dazu, jetzt sind es ${neu}. Was macht das mit dem Ergebnis?` : `Vorher gingen ${alt} weg, jetzt sind es ${neu}. Was macht das mit dem Ergebnis?`,
      tipp: s.op === '+' ? `Es kommt ${s.db > 0 ? 'mehr' : 'weniger'} dazu. Was heisst das für das Ergebnis?` : `Du nimmst ${s.db > 0 ? 'mehr' : 'weniger'} weg. Bleibt dann mehr oder weniger übrig?`,
    }, zwei(d2, s.b), wieViel(d2), s.op === '+' ? `Es ${s.db > 0 ? 'kommen' : 'kommen nur noch'} ${neu} dazu: Das sind ${Math.abs(d2)} ${d2 > 0 ? 'mehr' : 'weniger'}.` : `Du nimmst ${Math.abs(d2)} ${s.db > 0 ? 'mehr' : 'weniger'} weg. Es bleiben ${Math.abs(d2)} ${d2 > 0 ? 'mehr' : 'weniger'} übrig.`),
    wahl({ titel: 'Beide zusammen', auftrag: `${gross(wieViel(d1))} und ${wieViel(d2)}: Wie ändert sich das Ergebnis insgesamt?`, bild: bild(2), tipp: `Die beiden Änderungen gehen in ${Math.sign(d1) === Math.sign(d2) ? 'die gleiche Richtung' : 'verschiedene Richtungen'}.` }, drehe(zusammen, s.a + s.b), wieViel(soll), `${soll ? `Das Ergebnis wird um ${Math.abs(soll)} ${richtung(soll)}` : 'Das Ergebnis bleibt gleich'}. Probe: ${r(s.a, s.b).stueck} = ${r(s.a, s.b).r} und ${r(x, y).stueck} = ${r(x, y).r}.`),
  ]
}
/** Eine oder mehrere Reihen kommen dazu oder fallen weg */
function reihenKarten(s: Art<'wenn'>): ErkKarte[] {
  const n = Math.abs(s.da)
  const plus = s.da > 0
  const kopf = `${s.a} · ${s.b} → ${s.a + s.da} · ${s.b}`
  const [ja, nein] = ['Es kommt etwas dazu', 'Es fällt etwas weg']
  const bild = (reihe: Rand7) => g({ art: 'rechteck', kopf, links: w(s.a), oben: w(s.b), reihe })
  const [alt, neu] = [schritt(s.a, '·', s.b), schritt(s.a + s.da, '·', s.b)]
  return [
    wahl({ titel: 'Was ändert sich?', auftrag: `Aus ${s.a} Reihen mit je ${s.b} Feldern werden ${s.a + s.da} Reihen. Was geschieht?`, bild: g({ art: 'rechteck', kopf, links: w(s.a, s.a + s.da, true), oben: w(s.b) }), tipp: `Sind ${s.a + s.da} Reihen mehr oder weniger als ${s.a} Reihen?` }, s.b % 2 ? [ja, nein] : [nein, ja], plus ? ja : nein, `${reihen(n)} ${kommt(n, plus)}.`),
    zahl({ titel: 'Wie viele Felder?', auftrag: `${reihen(n)} ${kommt(n, plus)}. In jeder Reihe sind ${s.b} Felder. Wie viele Felder ${plus ? 'kommen dazu' : 'fallen weg'}?`, bild: bild({ t: frage(n * s.b, plus ? '+ ' : '− '), plus }), tipp: n === 1 ? 'Es geht um eine ganze Reihe. Schau, wie lang sie ist.' : `Zähle beide Reihen zusammen.` }, 'Felder:', n * s.b, `Das Ergebnis wird um ${n * s.b} ${richtung(s.da)}. Probe: ${alt.stueck} = ${alt.r} und ${neu.stueck} = ${neu.r}.`),
  ]
}
const LANG = 88
function rechteckKarten(s: Art<'wenn'>): ErkKarte[] {
  const n = Math.abs(s.da)
  const plus = s.da > 0
  const a2 = s.a + s.da
  const [r, sp] = [n * s.b, n * a2]
  const [dazu, weg] = plus ? [r, sp] : [sp, r]
  const soll = aenderung(s)
  const kopf = `${s.a} · ${s.b} → ${a2} · ${s.b + s.db}`
  const m = Math.max(dazu, weg)
  const laenge = [dazu, weg].map((x) => [(LANG * x) / m, (LANG * x) / m] as [number, number])
  const felder = n === 1 ? 'ein Feld' : `${n} Felder`
  const [p1, p2] = [schritt(s.a, '·', s.b), schritt(a2, '·', s.b + s.db)]
  const vergleich = (unterschied: Wechsel) => g({ art: 'vergleich', kopf, plus: w(dazu), weg: w(weg), laenge, unterschied })
  return [
    zahl({ titel: plus ? 'Neue Reihen' : 'Weniger Reihen', auftrag: `Das sind ${s.a} Reihen mit je ${s.b} Feldern. ${reihen(n)} ${kommt(n, plus)}. Wie viele Felder sind das?`, bild: g({ art: 'rechteck', kopf, links: w(s.a), oben: w(s.b), reihe: { t: frage(r, plus ? '+ ' : '− '), plus } }), tipp: n === 1 ? 'Diese Reihe ist so lang wie alle anderen.' : `Jede dieser ${n} Reihen hat ${s.b} Felder.` }, 'Felder:', r, n === 1 ? `Eine Reihe hat ${s.b} Felder.` : `${n} · ${s.b} = ${r}.`),
    zahl({ titel: plus ? 'In jeder Reihe weniger' : 'In jeder Reihe mehr', auftrag: `Jetzt sind es ${a2} Reihen. In jeder Reihe ${n === 1 ? (plus ? 'fällt' : 'kommt') : plus ? 'fallen' : 'kommen'} ${felder} ${plus ? 'weg' : 'dazu'}. Wie viele Felder sind das?`, bild: g({ art: 'rechteck', kopf, links: w(a2, undefined, true), oben: w(s.b, s.b + s.db), spalte: { t: frage(sp, plus ? '− ' : '+ '), plus: !plus } }), tipp: n === 1 ? 'Wie viele Reihen sind es? In jeder ist es ein Feld.' : `In jeder der ${a2} Reihen sind es ${n} Felder.` }, 'Felder:', sp, n === 1 ? `${a2} Reihen, in jeder ein Feld: ${sp} Felder.` : `${a2} · ${n} = ${sp}.`),
    wahl({ titel: 'Vergleichen', auftrag: `${dazu} Felder kommen dazu, ${weg} fallen weg. Wie wird das Ergebnis?`, bild: vergleich(w('')), tipp: 'Kommt mehr dazu, oder fällt mehr weg?' }, s.b % 2 ? ['grösser', 'kleiner'] : ['kleiner', 'grösser'], richtung(soll), `Es ${soll > 0 ? 'kommt mehr dazu, als wegfällt' : 'fällt mehr weg, als dazukommt'}.`),
    zahl({ titel: 'Der Unterschied', auftrag: `Um wie viel wird das Ergebnis ${richtung(soll)}?`, bild: vergleich(frage(Math.abs(soll))), tipp: ruhig(`Wie weit ist es von ${Math.min(dazu, weg)} bis ${m}?`, Math.abs(soll), `Ziehe die kleinere Zahl von ${m} ab.`) }, `${gross(richtung(soll))} um:`, Math.abs(soll), `${m} − ${Math.min(dazu, weg)} = ${Math.abs(soll)}. Probe: ${p1.stueck} = ${p1.r} und ${p2.stueck} = ${p2.r}.`),
  ]
}
function lueckeKarten(s: Art<'wennLuecke'>): ErkKarte[] {
  const x = lueckeZahl(s)
  const a2 = s.a + s.d
  const plus = s.d > 0
  const kopf = lueckeText(s).join(' → ')
  const mehr = x > a2
  const um = Math.abs(s.um)
  const auf = (n: number) => (LANG * n) / Math.max(x, a2)
  /* Bis zur Antwort sind beide Balken gleich lang: Was länger ist, ist die Frage */
  const [vomX, vonA]: [number, number][] = [[60, auf(x)], [60, auf(a2)]]
  const laenge = plus ? [vomX, vonA] : [vonA, vomX]
  const leisten = (offen: boolean) => (offen ? laenge : laenge.map(([, y]) => [y, y] as [number, number]))
  const vergleich = (offen: boolean, unterschied: Wechsel, kasten: Wechsel) => g({ art: 'vergleich', kopf, plus: plus ? kasten : w(a2), weg: plus ? w(a2) : kasten, laenge: leisten(offen), unterschied })
  const [p1, p2] = [schritt(s.a, '·', x), schritt(a2, '·', x - s.d)]
  return [
    wahl({ titel: plus ? 'Eine neue Reihe' : 'Eine Reihe weniger', auftrag: `Zuerst sind es ${s.a} Reihen mit je □ Feldern. Eine Reihe ${kommt(1, plus)}. Wie viele Felder sind das?`, bild: g({ art: 'rechteck', kopf, links: w(s.a), oben: w('□'), reihe: { t: frage('□', plus ? '+ ' : '− '), plus } }), tipp: 'Diese Reihe ist so lang wie alle anderen.' }, s.a % 2 ? ['□', String(s.a)] : [String(s.a), '□'], '□', 'Eine Reihe hat □ Felder.'),
    zahl({ titel: plus ? 'In jeder Reihe weniger' : 'In jeder Reihe mehr', auftrag: `Jetzt sind es ${a2} Reihen. In jeder Reihe ${plus ? 'fällt ein Feld weg' : 'kommt ein Feld dazu'}. Wie viele Felder sind das?`, bild: g({ art: 'rechteck', kopf, links: w(a2, undefined, true), oben: w('□', plus ? '□ − 1' : '□ + 1'), spalte: { t: frage(a2, plus ? '− ' : '+ '), plus: !plus } }), tipp: 'Wie viele Reihen sind es? In jeder ist es ein Feld.' }, 'Felder:', a2, `${a2} Reihen, in jeder ein Feld: ${a2} Felder.`),
    wahl({ titel: 'Vergleichen', auftrag: `${plus ? `□ kommt dazu, ${a2} fallen weg` : `${a2} kommen dazu, □ fällt weg`}. Das Ergebnis wird ${richtung(s.um)}. Was ist also mehr?`, bild: vergleich(true, w(''), w('□')), tipp: s.um > 0 ? 'Das Ergebnis wächst nur, wenn mehr dazukommt, als wegfällt.' : 'Das Ergebnis wird nur kleiner, wenn mehr wegfällt, als dazukommt.' }, um % 2 ? ['□', String(a2)] : [String(a2), '□'], mehr ? '□' : String(a2), mehr ? `□ ist grösser als ${a2}.` : `□ ist kleiner als ${a2}.`),
    zahl({ titel: 'Die Zahl □', auftrag: `Das Ergebnis ändert sich um ${um}. Also ist □ um ${um} ${mehr ? 'grösser' : 'kleiner'} als ${a2}. Welche Zahl ist □?`, bild: vergleich(false, w(um, undefined, true), w('□', x)), tipp: ruhig(`Gehe von ${a2} aus ${um} ${mehr ? 'weiter' : 'zurück'}.`, x, mehr ? 'Zähle den Unterschied dazu.' : 'Ziehe den Unterschied ab.') }, '□ =', x, `${a2} ${mehr ? '+' : '−'} ${um} = ${x}. Probe: ${p1.stueck} = ${z(p1.r)} und ${p2.stueck} = ${z(p2.r)}.`),
  ]
}

/* ---------- Ohne langes Rechnen ---------- */
function nachbarKarten(s: Art<'nachbar'>): ErkKarte[] {
  const n = Math.abs(s.d)
  const plus = s.d > 0
  const [bekannt, r] = [s.a * s.b, n * s.b]
  const kopf = `${s.a} · ${s.b} = ${z(bekannt)}`
  const soll = bekannt + s.d * s.b
  return [
    wahl({ titel: 'Was ändert sich?', auftrag: `${s.a} Reihen mit je ${s.b} Feldern kennst du. Jetzt sind es ${s.a + s.d} Reihen. Wie viele Felder ${plus ? 'kommen dazu' : 'fallen weg'}?`, bild: g({ art: 'rechteck', kopf, links: w(s.a, s.a + s.d), oben: w(s.b), mitte: w(z(bekannt)), reihe: { t: frage(r, plus ? '+ ' : '− '), plus } }), tipp: n === 1 ? 'Es geht um eine ganze Reihe, nicht nur um ein Feld.' : 'Es geht um ganze Reihen, nicht um einzelne Felder.' }, drehe([String(r), String(n)], s.b + s.a / 10), String(r), n === 1 ? `Eine Reihe hat ${s.b} Felder.` : `${n} · ${s.b} = ${r}.`),
    zahl({ titel: 'Vom Bekannten aus', auftrag: `${z(bekannt)} Felder kennst du. ${r} ${plus ? 'kommen dazu' : 'fallen weg'}. Wie viel ist ${s.a + s.d} · ${s.b}?`, bild: g({ art: 'rechteck', kopf, links: w(s.a + s.d), oben: w(s.b), mitte: frage(z(soll)), reihe: { t: w(`${plus ? '+' : '−'} ${r}`), plus } }), tipp: `Beginne bei ${z(bekannt)}. Du musst nicht neu malrechnen.` }, `${s.a + s.d} · ${s.b} =`, soll, `${z(bekannt)} ${plus ? '+' : '−'} ${r} = ${z(soll)}.`),
  ]
}
function zusammenKarten(s: Art<'zusammen'>): ErkKarte[] {
  const plus = s.op === '+'
  const r = plus ? s.x + s.y : s.x - s.y
  const kopf = `${s.x} · ${s.n} ${s.op} ${s.y} · ${s.n}`
  const bild = (oben: Wechsel, mitte: Wechsel, streifen: Wechsel) => g({ art: 'rechteck', kopf, links: w(''), oben, mitte, reihe: { t: streifen, plus, gross: true } })
  const unten = w(`${s.y} Reihen${plus ? '' : ' weg'}`)
  return [
    zahl({ titel: 'Was ist gleich?', auftrag: 'Welche Zahl kommt in beiden Teilen der Rechnung vor?', bild: bild(frage(s.n), w(plus ? `${s.x} Reihen` : ''), unten), tipp: 'Schau hinter die beiden Malzeichen.' }, 'Zahl:', s.n, `In beiden Teilen hat jede Reihe ${s.n} Felder.`),
    zahl({ titel: 'Wie viele Reihen?', auftrag: `Du hast ${s.x} Reihen mit je ${s.n} Feldern. ${s.y} Reihen ${plus ? 'kommen dazu' : 'fallen weg'}. Wie viele Reihen ${plus ? 'sind es zusammen' : 'bleiben'}?`, bild: bild(w(s.n), plus ? w(`${s.x} Reihen`) : frage(r, '', ' Reihen'), unten), tipp: plus ? tippZu(schritt(s.x, '+', s.y)) : `Zähle von ${s.y} weiter bis ${s.x}.` }, 'Reihen:', r, `${s.x} ${s.op} ${s.y} = ${r}.`),
    zahl({ titel: 'Nur noch eine Malrechnung', auftrag: `${r} Reihen haben je ${s.n} Felder. Wie viele Felder sind das?`, bild: plus ? g({ art: 'rechteck', kopf, links: w(''), oben: w(s.n), mitte: frage(z(r * s.n), `${r} · ${s.n} = `) }) : bild(w(s.n), frage(z(r * s.n), `${r} · ${s.n} = `), unten), tipp: r % 10 ? ruhig(tippZu(schritt(r, '·', s.n)), r * s.n, `Nimm die ${s.n} ${r}-mal.`) : `Hänge an die ${s.n} ${r === 100 ? 'zwei Nullen' : 'eine Null'} an.` }, 'Felder:', r * s.n, `${r} · ${s.n} = ${z(r * s.n)}.`),
  ]
}
function zifferKarten(s: Art<'endziffer'>): ErkKarte[] {
  const l = endziffern(s.basis)
  const rest = s.anzahl % 4
  const soll = l[(s.anzahl + 3) % 4]
  const erst = s.basis * s.basis
  const nur = (n: number) => (n > 9 ? `Nur die ${n % 10} zählt` : `Rechne mit der ${n} weiter`)
  const kreis = (bekannt: number, offen: number, mitte: Wechsel, lauf = 0, ziel?: number) => g({ art: 'kreis', ziffern: l.map((x, i) => (i === offen ? w('?', x, true) : w(i < bekannt ? x : ''))), mitte, lauf, ziel })
  const eins = (i: number, auftrag: string): ErkKarte => zahl({ titel: `Die ${i + 1}. Ziffer`, auftrag, bild: kreis(i, i, w(`· ${s.basis}`)), tipp: `Rechne ${l[i - 1]} · ${s.basis}. Welche Ziffer steht ganz rechts?` }, 'Ziffer:', l[i], `${l[i - 1]} · ${s.basis} = ${l[i - 1] * s.basis}. Am Schluss steht die ${l[i]}.`)
  return [
    eins(2, `${s.basis} · ${s.basis} = ${erst}. ${nur(erst)}: Was ist die letzte Ziffer von ${l[1]} · ${s.basis}?`),
    eins(3, `Rechne nur mit der ${l[2]} weiter: Was ist die letzte Ziffer von ${l[2]} · ${s.basis}?`),
    zahl({ titel: 'Und dann?', auftrag: `Rechne nur mit der ${l[3]} weiter: Was ist die letzte Ziffer von ${l[3]} · ${s.basis}?`, bild: kreis(4, -1, w('?', 'von vorn', true), 1, 0), tipp: `Rechne ${l[3]} · ${s.basis}. Welche Ziffer steht ganz rechts?` }, 'Ziffer:', l[0], `${l[3]} · ${s.basis} = ${l[3] * s.basis}. Es beginnt wieder mit der ${l[0]}.`),
    zahl({ titel: 'Volle Runden', auftrag: `Nach vier Ziffern beginnt der Kreis von vorn. Teile ${s.anzahl} durch 4. Welcher Rest bleibt?`, bild: kreis(4, -1, frage(rest, 'Rest\u00a0'), 8), tipp: restTipp(s.anzahl, 4) }, 'Rest:', rest, geteilt(s.anzahl, 4)),
    zahl({
      titel: 'Die letzte Ziffer', auftrag: rest ? `Nach den vollen Runden kommen noch ${rest === 1 ? 'eine Ziffer' : `${rest} Ziffern`}. Auf welcher Ziffer endet es?`.replace('kommen noch eine', 'kommt noch eine') : 'Die letzte Runde ist gerade voll. Auf welcher Ziffer endet sie?',
      bild: kreis(4, -1, w(`Rest\u00a0${rest}`), rest || 4, (rest + 3) % 4), tipp: rest ? 'Beginne beim Feld mit der Nummer 1.' : 'Welches Feld kommt in jeder Runde als letztes?',
    }, 'Ziffer:', soll, `${rest ? `Es ist die ${rest}. Ziffer im Kreis` : 'Es ist die 4. Ziffer im Kreis'}: ${soll}.`),
  ]
}

/* ---------- Widerlege es! ---------- */
function schild(e: Eigenschaft): string {
  switch (e.art) {
    case 'teilbar': return `durch ${e.n} teilbar`
    case 'endet': return `endet auf ${e.n}`
    case 'quersumme': return `Quersumme durch ${e.n} teilbar`
    case 'gerade': return 'gerade'
    case 'zweistellig': return 'zweistellig'
    case 'malDreistellig': return `mal ${e.n} dreistellig`
    case 'plusUnter100': return `plus ${e.n} kleiner als 100`
  }
}
const FALSCH = 'Die Behauptung ist falsch'
const stimmt = (n: number) => `Bei ${n} stimmt die Behauptung`
/** Drei Zahlen, die durch Tor 1 kommen, und drei, die fast passen */
function sechs(s: Art<'widerlege'>): number[] {
  const [gegen, gut] = [gegenbeispiel(s)!, bestaetigung(s)!]
  const alle = Array.from({ length: 390 }, (_, i) => i + 10)
  const gute = [gegen, gut, alle.find((x) => passtZumTeil(s, x) && x !== gegen && x !== gut)!]
  const hoch = Math.max(...gute) + 9
  const fast = (x: number) => {
    const [e, e2] = s.wenn
    if (e2) return (x % e.n === 0) !== (e2.art === 'endet' ? x % 10 === e2.n : x % e2.n === 0)
    return e.art === 'endet' ? x < 100 && Math.floor(x / 10) === (e.n || 4) : e.art === 'teilbar' ? x % 10 === e.n : x % e.n === 0
  }
  const falsche = alle.filter((x) => x <= hoch && !passtZumTeil(s, x))
  const nah = falsche.filter(fast)
  const vorrat = nah.length > 2 ? nah : [...nah, ...falsche.filter((x) => !nah.includes(x))]
  return [...gute, ...[0, 1, 2].map((i) => vorrat[Math.floor(((i + 0.5) * Math.min(vorrat.length, 12)) / 3)])].sort((a, b) => a - b)
}
const nenne = (s: Art<'widerlege'>) => {
  const [e, e2] = s.wenn
  if (e2) return e2.art === 'endet' ? `die durch ${e.n} teilbar sind und auf ${e2.n} enden` : `die durch ${e.n} und durch ${e2.n} teilbar sind`
  return e.art === 'endet' ? `die auf ${e.n} enden` : e.art === 'quersumme' ? `deren Quersumme durch ${e.n} teilbar ist` : `die durch ${e.n} teilbar sind`
}
function torTipp(s: Art<'widerlege'>): string {
  const [e, e2] = s.wenn
  if (e2) return e2.art === 'endet' ? `Suche zuerst alle Zahlen, die auf ${e2.n} enden. Prüfe dann, ob sie durch ${e.n} teilbar sind.` : `Suche zuerst alle Zahlen, die durch ${Math.max(e.n, e2.n)} teilbar sind. Prüfe dann die ${Math.min(e.n, e2.n)}.`
  return e.art === 'endet' ? 'Schau bei jeder Zahl nur auf die Ziffer ganz rechts.' : e.art === 'quersumme' ? 'Zähle bei jeder Zahl die Ziffern zusammen.' : `Suche die Zahlen aus der ${e.n}er-Reihe.`
}
function torKarten(s: Art<'widerlege'>): ErkKarte[] {
  const satz = `«${behauptung(s)}»`
  const [gegen, gut] = [gegenbeispiel(s)!, bestaetigung(s)!]
  const t = s.dann.n
  const zwei = s.wenn.length > 1
  const tor1 = s.wenn.map(schild).join(' und ').replace(/^durch (\d+) teilbar und durch (\d+) teilbar$/, 'durch $1 und $2 teilbar')
  const tore: [string, string] = [tor1, schild(s.dann)]
  const zahlen = sechs(s)
  const passend = zahlen.filter((x) => passtZumTeil(s, x))
  const gerade = s.dann.art === 'gerade'
  const bild = g({ art: 'tore', satz, tore, zahl: w(gegen), wo: [0, 1] })
  const kern = { titel: 'Eine andere Zahl prüfen', bild }
  const q = s.wenn[0].art === 'quersumme'
  return [
    auswahl({ titel: 'Das erste Tor', auftrag: `Tor 1 lässt nur Zahlen durch, ${nenne(s)}. Tippe sie an.`, bild: g({ art: 'zahlen', satz, schild: `Tor 1: ${tor1}`, zahlen, bleibt: passend, tippbar: true }), tipp: torTipp(s) }, passend, `Durch Tor 1 kommen ${reihung(passend)}.${q ? ` ${gegen} hat zum Beispiel die Quersumme ${quersumme(gegen)}.` : ''}`),
    wahl({ titel: 'Das zweite Tor', auftrag: `${gut} ist auch ${gerade ? 'gerade' : `durch ${t} teilbar`}. Die Zahl kommt durch beide Tore. Was zeigt das?`, bild: g({ art: 'tore', satz, tore, zahl: w(gut), wo: [0, 2] }), tipp: `Bei ${gut} ist es genau so, wie behauptet wird.` }, gut % 2 ? [FALSCH, stimmt(gut)] : [stimmt(gut), FALSCH], stimmt(gut), 'Ein passendes Beispiel beweist aber noch nicht, dass es immer so ist.'),
    gerade
      ? wahl({ ...kern, auftrag: `${gegen} kommt durch Tor 1. Ist ${gegen} gerade oder ungerade?`, tipp: 'Kannst du die Zahl in zwei gleiche Teile teilen?' }, ['gerade', 'ungerade'], 'ungerade', `${gegen} : 2 geht nicht ohne Rest.`)
      : gegen < t
        ? wahl({ ...kern, auftrag: `${gegen} kommt durch Tor 1. Ist ${gegen} auch durch ${t} teilbar?`, tipp: `Passt ${t} überhaupt in ${gegen} hinein?` }, ['ja', 'nein'], 'nein', `${gegen} ist kleiner als ${t}. Die ${t} passt nicht hinein.`)
        : zahl({ ...kern, auftrag: `${gegen} kommt durch Tor 1. Teile ${gegen} durch ${t}. Welcher Rest bleibt?`, tipp: restTipp(gegen, t) }, 'Rest:', gegen % t, geteilt(gegen, t)),
    wahl({ titel: 'Das Gegenbeispiel', auftrag: `${gegen} kommt durch Tor 1, aber nicht durch Tor 2. Was zeigt das?`, bild: g({ art: 'tore', satz, tore, zahl: w(gegen), wo: [1, 1], schluss: 'Gegenbeispiel' }), tipp: 'Behauptet wird: Jede Zahl, die durch Tor 1 kommt, kommt auch durch Tor 2.' }, zwei === (gegen % 2 === 0) ? [stimmt(gegen), FALSCH] : [FALSCH, stimmt(gegen)], FALSCH, `${widerlegtText(s, gegen)} Ein einziges Gegenbeispiel genügt.`),
  ]
}
/** Bei zweistelligen Zahlen hilft der Rand: die kleinste oder die grösste */
function randKarten(s: Art<'widerlege'>): ErkKarte[] {
  const satz = `«${behauptung(s)}»`
  const mal = s.dann.art === 'malDreistellig'
  const t = s.dann.n
  const n = mal ? 10 : 99
  const r = schritt(n, mal ? '·' : '+', t)
  const tore: [string, string] = ['zweistellig', schild(s.dann)]
  return [
    wahl({ titel: 'Welche Zahl prüfen?', auftrag: mal ? 'Suche ein Ergebnis, das zu klein ist. Welche zweistellige Zahl prüfst du zuerst?' : 'Suche ein Ergebnis, das zu gross ist. Welche zweistellige Zahl prüfst du zuerst?', bild: g({ art: 'tore', satz, tore, zahl: w('?', n, true), wo: [0, 1] }), tipp: `Mit welcher Zahl wird das Ergebnis ${mal ? 'kleiner' : 'grösser'}?` }, t % 2 ? ['10', '99'] : ['99', '10'], String(n), `${n} ist die ${mal ? 'kleinste' : 'grösste'} zweistellige Zahl.`),
    zahl({ titel: 'Nachrechnen', auftrag: `Prüfe die ${n}. Wie viel ist ${r.stueck}?`, bild: g({ art: 'tore', satz, tore, zahl: w(n), wo: [1, 1], rechnung: frage(r.r, `${r.stueck} = `) }), tipp: mal ? `Wie viel sind ${t} Zehner?` : `Rechne zuerst 100 + ${t}. Das ist 1 zu viel.` }, `${r.stueck} =`, r.r, `${r.stueck} = ${r.r}.`),
    wahl({ titel: 'Das Gegenbeispiel', auftrag: `Das Ergebnis ist ${r.r}. Es soll ${mal ? 'dreistellig' : 'kleiner als 100'} sein. Was zeigt das?`, bild: g({ art: 'tore', satz, tore, zahl: w(n), wo: [1, 1], rechnung: w(`${r.stueck} = ${r.r}`), schluss: 'Gegenbeispiel' }), tipp: mal ? `Wie viele Ziffern hat ${r.r}?` : `Vergleiche ${r.r} mit 100.` }, t % 2 ? [FALSCH, stimmt(n)] : [stimmt(n), FALSCH], FALSCH, `${widerlegtText(s, n)} Ein einziges Gegenbeispiel genügt.`),
  ]
}

/* ---------- Immer, manchmal oder nie? ---------- */
const GRUPPE = ['', '', 'Zweiergruppen', 'Dreiergruppen', 'Vierergruppen', 'Fünfergruppen', 'Sechsergruppen', 'Siebenergruppen', 'Achtergruppen', 'Neunergruppen']
function immerKarten(s: Art<'immer'>): ErkKarte[] {
  const satz = `«${immerText(s)}»`
  const [e1, u] = [wertBei(s, 1), urteil(s)]
  const rest = e1 % s.m
  const folge = (x: number) => Array.from({ length: s.k }, (_, i) => x + i).join(' + ')
  const rechnung = (x: number) => (s.k ? folge(x) : `${x} · ${s.a} + ${s.b}`)
  const ueber = s.a % s.m
  const gleich = !ueber
  const anzahl = Math.max(6, s.m)
  const werte = Array.from({ length: anzahl }, (_, i) => wertBei(s, i + 1))
  const passend = werte.filter((x) => x % s.m === 0)
  const [ja, nein] = [1, 2, 3, 4, 5, 6, 7, 8, 9].reduce<[number, number]>(([p, q], x) => (stimmtBei(s, x) ? [p || x, q] : [p, q || x]), [0, 0])
  const [BLEIBT, AENDERT] = ['Er bleibt gleich', 'Er ändert sich']
  const teilbar = `durch ${s.m} teilbar`
  const karten = [
    zahl({ titel: 'Ein Beispiel', auftrag: `${s.k ? 'Beginne mit 1' : 'Rechne mit 1'}: ${rechnung(1)} = ${e1}. Welcher Rest bleibt beim Teilen durch ${s.m}?`, bild: g({ art: 'gruppen', satz, n: e1, m: s.m, schild: frage(rest, 'Rest\u00a0') }), tipp: `Bilde aus ${e1} Punkten ${GRUPPE[s.m]}. Wie viele Punkte bleiben übrig?` }, 'Rest:', rest, geteilt(e1, s.m)),
    zahl({ titel: 'Die nächste Zahl', auftrag: `${s.k ? 'Beginne jetzt mit 2' : 'Rechne jetzt mit 2'}: ${rechnung(2)}. Um wie viel wächst das Ergebnis?`, bild: g({ art: 'gruppen', satz, n: e1, m: s.m, dazu: s.a, schild: frage(s.a, '+ ') }), tipp: s.k ? 'Jede Zahl wird um 1 grösser. Zähle, wie viele Zahlen es sind.' : `Vergleiche 1 · ${s.a} und 2 · ${s.a}.` }, 'Mehr:', s.a, `${rechnung(2)} = ${e1 + s.a}. Das sind ${s.a} mehr.`),
    wahl({ titel: 'Was macht der Rest?', auftrag: `Bei jeder weiteren Zahl kommen ${s.a} Punkte dazu. Was macht der Rest beim Teilen durch ${s.m}?`, bild: g({ art: 'gruppen', satz, n: e1, m: s.m, dazu: s.a, schonDa: true, schild: w('') }), tipp: `Geben ${s.a} Punkte lauter volle ${GRUPPE[s.m]}, oder bleiben Punkte übrig?` }, s.b % 2 ? [BLEIBT, AENDERT] : [AENDERT, BLEIBT], gleich ? BLEIBT : AENDERT, gleich ? `${s.a} Punkte geben nur volle ${GRUPPE[s.m]}. Der Rest bleibt ${rest}.` : ueber === s.a ? `${s.a} Punkte geben keine volle Gruppe. Darum ändert sich der Rest.` : `Von ${s.a} Punkten ${ueber === 1 ? 'bleibt 1' : `bleiben ${ueber}`} übrig. Darum ändert sich der Rest.`),
  ]
  const urteilen = (auftrag: string, bleibt: number[], tipp: string, weg: string) => wahl({ titel: 'Das Urteil', auftrag, bild: g({ art: 'zahlen', satz, schild: teilbar, zahlen: werte, bleibt, tippbar: false }), tipp }, ['immer', 'manchmal', 'nie'], u, weg)
  if (gleich) return [...karten, urteilen(`Der Rest ist jedes Mal ${rest}. Wie oft ist das Ergebnis ${teilbar}?`, passend, 'Welcher Rest muss bleiben, damit eine Zahl teilbar ist?', `${gross(u)}. ${s.gruende[s.grund]}`)]
  return [...karten,
    auswahl({ titel: 'Mehrere Ergebnisse', auftrag: `Das sind die Ergebnisse für 1 bis ${anzahl}. Tippe alle an, die ${teilbar} sind.`, bild: g({ art: 'zahlen', satz, schild: teilbar, zahlen: werte, bleibt: passend, tippbar: true }), tipp: `Suche die Zahlen aus der ${s.m}er-Reihe.` }, passend, `${gross(teilbar)} ${passend.length > 1 ? 'sind' : 'ist nur'} ${reihung(passend)}.`),
    urteilen(`${gross(reihung(passend))} ${passend.length > 1 ? 'sind' : 'ist'} ${teilbar}, die anderen nicht. Wie oft stimmt die Behauptung?`, passend, 'Gibt es Zahlen, bei denen es stimmt, und andere, bei denen es nicht stimmt?', `Manchmal. Mit ${ja} stimmt es, mit ${nein} stimmt es nicht.`),
  ]
}

/* ---------- Lange Summen ---------- */
const ORDNUNG: Record<number, string> = { 10: 'zehnte', 20: 'zwanzigste' }
const paarTipp = (n: number) => ruhig(`Ein Paar braucht zwei Zahlen. Teile ${n} durch 2.`, n / 2, 'Immer zwei Zahlen sind ein Paar.')
function summenKarten(s: Art<'summe'>): ErkKarte[] {
  const ende = letzte(s)
  const n = s.anzahl
  const [paar, k, summe] = [s.start + ende, n / 2, summenWert(s)]
  const am = (i: number): [number, number] => [s.start + i * s.schritt, ende - i * s.schritt]
  if (s.frage === 'bis') return suchKarten(s)
  const leicht = s.frage === 'paare'
  const spalten = leicht || k < 6 ? Array.from({ length: k }, (_, i) => am(i)) : [am(0), am(1), am(2), null, am(k - 1)]
  const bild = (an: number[], bekannt: number, schildchen: Wechsel, offen = -1) => g({ art: 'paare', spalten, an, summen: spalten.map((x, i) => (i === offen ? w('?', paar, true) : w(x && i < bekannt ? paar : ''))), schild: schildchen })
  const alles = Array.from({ length: spalten.length }, (_, i) => i)
  const erste = zahl({ titel: 'Das erste Paar', auftrag: 'Die erste und die letzte Zahl sind ein Paar. Wie viel geben sie zusammen?', bild: bild([0], 0, w(''), 0), tipp: `Rechne ${s.start} + ${ende}.` }, 'Ein Paar:', paar, `${s.start} + ${ende} = ${paar}.`)
  const wieViele = zahl({ titel: 'Wie viele Paare?', auftrag: `${leicht ? 'Jedes Paar gibt gleich viel. ' : ''}Es sind ${n} Zahlen. Wie viele Paare sind das?`, bild: bild(alles, 99, frage(k, '', ' Paare')), tipp: paarTipp(n) }, 'Paare:', k, `${n} : 2 = ${k}.`)
  const schluss = zahl({ titel: 'Die ganze Summe', auftrag: `${k} Paare geben je ${paar}. Wie viel gibt die ganze Summe?`, bild: bild(alles, 99, frage(z(summe), `${k} · ${paar} = `)), tipp: ruhig(tippZu(schritt(k, '·', paar)), summe, 'Rechne die Anzahl Paare mal ein Paar.') }, 'Summe:', summe, `${k} · ${paar} = ${z(summe)}.`)
  if (leicht) {
    const [x, y] = am(1)
    return [erste, zahl({ titel: 'Das zweite Paar', auftrag: 'Nimm jetzt die zweite und die zweitletzte Zahl. Wie viel geben sie zusammen?', bild: bild([1], 1, w(''), 1), tipp: `Rechne ${x} + ${y}.` }, 'Ein Paar:', paar, `${x} + ${y} = ${paar}. Oben kommt 1 dazu, unten geht 1 weg.`), wieViele, schluss]
  }
  const reihe = [0, 1, 2].map((i) => s.start + i * s.schritt)
  const strahl = (schildchen: Wechsel, punkte: boolean) => g({ art: 'schritte', zahlen: reihe, schritt: s.schritt, ende, schild: schildchen, punkte })
  const weit = ende - s.start
  return [
    zahl({ titel: 'Schritte zählen', auftrag: `Von ${s.start} bis ${ende} geht es immer um ${s.schritt} weiter. Wie viele Schritte sind das?`, bild: strahl(frage(n - 1, '', ' Schritte'), false), tipp: s.schritt === 1 ? `Wie weit ist es von ${s.start} bis ${ende}?` : `Von ${s.start} bis ${ende} sind es ${weit}. Teile durch ${s.schritt}.` }, 'Schritte:', n - 1, s.schritt === 1 ? `${ende} − ${s.start} = ${n - 1}.` : `${weit} : ${s.schritt} = ${n - 1}.`),
    zahl({ titel: 'Zahlen zählen', auftrag: `Es sind ${n - 1} Schritte. Wie viele Zahlen sind es?`, bild: strahl(frage(n, '', ' Zahlen'), true), tipp: 'Bei einem Schritt sind es zwei Zahlen. Und bei zwei Schritten?' }, 'Zahlen:', n, `Es ist immer eine Zahl mehr als Schritte: ${n - 1} + 1 = ${n}.`),
    erste, wieViele, schluss,
  ]
}
function suchKarten(s: Art<'summe'>): ErkKarte[] {
  const n = s.anzahl
  /* Die Probe trifft nie zufällig genau */
  const p = [10, 16, 18].includes(n) ? 20 : 10
  const bis = (m: number) => s.start + (m - 1) * s.schritt
  const wert = (m: number) => ((s.start + bis(m)) * m) / 2
  const ziel = wert(n)
  const mehr = n > p
  const alle = [6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26].filter((m) => (mehr ? m > p : m < p))
  const i = alle.indexOf(n)
  const ab = Math.min(Math.max(i - ((n / 2 + s.schritt) % 3), 0), alle.length - 3)
  const drei = alle.slice(ab, ab + 3)
  const kopf = `Ziel: ${z(ziel)}`
  const paar = s.start + bis(p)
  const probe = (b: Wechsel, e: Wechsel) => g({ art: 'versuche', kopf, zeilen: [{ paare: w(p / 2), bis: b, summe: e }] })
  return [
    zahl({ titel: 'Zuerst probieren', auftrag: `Probiere mit ${p} Zahlen. Es geht immer um ${s.schritt} weiter. Wie heisst die ${ORDNUNG[p]} Zahl?`, bild: probe(frage(bis(p)), w('')), tipp: `Von der ersten bis zur ${ORDNUNG[p]}n Zahl sind es ${p - 1} Schritte.` }, 'Zahl:', bis(p), `${s.start} + ${p - 1} · ${s.schritt} = ${bis(p)}.`),
    zahl({ titel: 'Die Summe dazu', auftrag: `${p} Zahlen sind ${p / 2} Paare. Jedes Paar gibt ${s.start} + ${bis(p)}. Wie viel gibt die Summe?`, bild: probe(w(bis(p)), frage(z(wert(p)))), tipp: 'Rechne zuerst, wie viel ein Paar gibt. Rechne dann mal die Anzahl Paare.' }, 'Summe:', wert(p), `${p / 2} · ${paar} = ${z(wert(p))}.`),
    wahl({ titel: 'Zu viel oder zu wenig?', auftrag: `Die Summe soll ${z(ziel)} sein. Braucht es mehr oder weniger als ${p} Zahlen?`, bild: probe(w(bis(p)), w(z(wert(p)), undefined, true)), tipp: `Vergleiche ${z(wert(p))} und ${z(ziel)}.` }, s.start % 2 ? ['mehr', 'weniger'] : ['weniger', 'mehr'], mehr ? 'mehr' : 'weniger', `${z(wert(p))} ist zu ${mehr ? 'klein' : 'gross'}.`),
    wahl({
      titel: 'Die letzte Zahl', auftrag: `Welche letzte Zahl gibt die Summe ${z(ziel)}?`, bild: g({ art: 'versuche', kopf, zeilen: drei.map((m) => ({ paare: w(m / 2), bis: w(bis(m)), summe: w('?', z(wert(m)), true), ziel: m === n })) }), tipp: 'Rechne bei jeder: erste Zahl plus letzte Zahl, dann mal die Anzahl Paare.',
      tippZu: (x) => { const m = drei.find((y) => String(bis(y)) === x); return m ? `Bis ${x} gibt die Summe ${z(wert(m))}. Das ist zu ${wert(m) > ziel ? 'viel' : 'wenig'}.` : '' },
    }, drei.map((m) => String(bis(m))), String(bis(n)), `${s.start} + ${bis(n)} = ${s.start + bis(n)}, dann ${n / 2} · ${s.start + bis(n)} = ${z(ziel)}.`),
  ]
}

/* ---------- Anschluss ---------- */
export const hatGrund7 = (a: Aufgabe) => !!a.spiel && (GRUND7_VORLAGEN as readonly string[]).includes(a.vorlage ?? '')
function weg(s: GrundSpiel7): ErkKarte[] {
  switch (s.art) {
    case 'wenn': return s.op !== '·' ? strichKarten(s) : s.db ? rechteckKarten(s) : reihenKarten(s)
    case 'wennLuecke': return lueckeKarten(s)
    case 'nachbar': return nachbarKarten(s)
    case 'zusammen': return zusammenKarten(s)
    case 'endziffer': return zifferKarten(s)
    case 'widerlege': return s.wenn[0].art === 'zweistellig' ? randKarten(s) : torKarten(s)
    case 'immer': return immerKarten(s)
    case 'summe': return summenKarten(s)
  }
}
const fest = (t: string) => satz(t).replace(/\bRest (?=\d)/g, 'Rest\u00a0')
export const grundWeg7 = (a: Aufgabe): ErkKarte[] => weg(a.spiel as GrundSpiel7).map((k) => ({ ...k, auftrag: fest(k.auftrag), tipp: fest(k.tipp), lob: fest(k.lob), loesung: fest(k.loesung) }))
/** «Jetzt du» braucht den gleichen Weg */
export function grundBauart7(a: Aufgabe): string {
  const s = a.spiel as GrundSpiel7
  const teile = [a.vorlage, a.schwierigkeit, s.art]
  if (s.art === 'wenn' || s.art === 'zusammen') teile.push(s.op)
  if (s.art === 'widerlege') teile.push(s.wenn[0].art === 'zweistellig' ? s.dann.art : 'tore')
  if (s.art === 'immer') teile.push(spielLoesung7(s)[0] === 'manchmal' ? 'manchmal' : 'fest')
  return teile.join('|')
}
