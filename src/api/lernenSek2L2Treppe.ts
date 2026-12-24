/* 2. Sek, Lektion 2 «Besondere Folgen», Schritt 2: Treppen aus Kästchen. Zwei gleiche Treppen ergeben ein Rechteck.
   Eine Treppe mit n Reihen hat 1 + 2 + … + n Kästchen. Alle Zahlen hängen vom Kind ab. */
import type { Folge, FolgeAufgabe, Plan } from './lernenSek2L2'
import type { KontrollAufgabe } from './lernenL1'
import type { AufgabeTeil } from './types'
import { hash, zufall } from './plaettchen'
import { bis, fallen, ohne, VON, type Niveau, type Zufall } from './lernenSek2Basis'
import { wertVon } from './termRechner'
import { tausender } from './zahlAnzeige'

/** Treppe aus Kästchen: Reihe 1 hat 1 Kästchen, jede weitere hat 1 mehr. platz: für so viele Reihen ist Platz (die Zeichnung springt nicht) */
export interface StufenBild {
  art: 'stufen'
  reihen: number
  platz: number
  /** Die letzten so vielen Reihen sind neu (andere Farbe) */
  neu?: number
  /** So viele Reihen kommen noch dazu (nur der Umriss) */
  geplant?: number
  /** Unter der Treppe liegt eine leere Reihe mit so vielen Feldern */
  leer?: number
  /** Am Ende jeder Reihe steht, wie viele Kästchen sie hat */
  zahlen?: boolean
  /** Zweite, gleiche Treppe: liegt daneben oder ist angelegt */
  zweite?: 'neben' | 'daran'
  /** Neben der Treppe ist Platz für die zweite */
  breit?: boolean
  /** Seiten des Rechtecks: Anzahl Reihen, Kästchen pro Reihe */
  seiten?: [string | number, string | number]
  /** Ohne einzelne Kästchen: Das Bild steht für irgendeine Treppe */
  schema?: boolean
}

export const ZIEL_TREPPEN = 'tv-6-5-treppen'
/** So viele Kästchen hat eine Treppe mit n Reihen */
export const dreieck = (n: number) => (n * (n + 1)) / 2
/** Die zweite Treppe passt nur halb gedreht */
export const passtGedreht = (viertel: number) => ((viertel % 4) + 4) % 4 === 2
/** Terme mit ÷ (auch : oder /) vergleichen: gleicher Wert für mehrere n */
export function treppenTermGleich(eingabe: string, richtig: string): boolean {
  const wert = (t: string, n: number) => wertVon(t.toLowerCase().replace(/÷/g, ':').replace(/\^2/g, '²').replace(/\^3/g, '³'), { n })
  return eingabe.toLowerCase().includes('n') && [1, 2, 3, 5, 8].every((n) => Math.abs(wert(eingabe, n) - wert(richtig, n)) < 1e-9)
}

const T = tausender
const GANZ = 'Das ist das ganze Rechteck. Wie viele Treppen liegen darin?'
const QUADRAT = 'Schau dir das Rechteck an. Ist es wirklich gleich breit wie hoch?'
const mal = (n: number) => `${n} ⋅ ${n + 1} = ${T(n * (n + 1))}`
const haelfte = (n: number) => `${T(n * (n + 1))} ÷ 2 = ${T(dreieck(n))}`
/** Falsche Anzahlen für eine Treppe mit n Reihen */
const treppenFallen = (n: number): [number, string][] => [[n * (n + 1), GANZ], [n * n, QUADRAT], [Math.floor((n * n) / 2), QUADRAT], [dreieck(n - 1), 'Das Rechteck ist um 1 breiter als die Treppe, nicht schmaler.'], [2 * n + 1, 'Rechne das Rechteck mit ⋅ aus, nicht mit +.']]
const S = (reihen: number, mehr: Partial<StufenBild> = {}): StufenBild => ({ art: 'stufen', reihen, platz: reihen, ...mehr })
const daran = (n: number): StufenBild => S(n, { breit: true, zweite: 'daran', seiten: [n, n + 1] })

/* ═══════ Station 1: Die Treppe wächst (gleiche Treppe wie die Theorie) ═══════ */
function waechst(r: Zufall, niveau: Niveau): Folge {
  const v = VON[niveau], n = r.int(...([[4, 5], [4, 6], [5, 6]][v] as [number, number]))
  const p = r.int(...([[6, 9], [9, 16], [14, 28]][v] as [number, number])), q = r.wahl(ohne(bis([10, 18, 30][v]).slice([5, 8, 13][v]), [p, p + 1]))
  const legen = (k: number): FolgeAufgabe => ({ art: 'legen', felder: k + 4, richtig: k + 1, bild: S(k, { platz: n + 2, leer: k + 4 }), geloest: S(k + 1, { platz: n + 2, neu: 1 }), text: k === n ? 'Lege die nächste Reihe. Ziehe oder tippe in der leeren Reihe.' : 'Lege noch eine Reihe.', tipp: 'Diese Reihe passt nicht. Um wie viel wird die Treppe von Reihe zu Reihe breiter?', hinweise: ['Wie viele Kästchen hat die letzte Reihe?', 'Jede Reihe ist um 1 Kästchen länger als die Reihe davor.'], danach: `Die neue Reihe hat ${k + 1} Kästchen.` })
  const antworten = r.mischen([
    ['Der Zuwachs wird jedes Mal um 1 grösser.', ''], ['Der Zuwachs ist immer gleich gross.', 'Vergleiche deine zwei neuen Reihen. Waren sie gleich lang?'],
    ['Der Zuwachs wird jedes Mal doppelt so gross.', 'Vergleiche deine zwei neuen Reihen. War die zweite doppelt so lang?'], ['Der Zuwachs wird jedes Mal um 1 kleiner.', 'Vergleiche deine zwei neuen Reihen. Welche war länger?']])
  const aufgaben: FolgeAufgabe[] = [
    legen(n),
    { art: 'zahl', bild: S(n + 1, { platz: n + 2, neu: 1 }), vor: 'Jetzt sind es ', nach: ' Kästchen.', richtig: dreieck(n + 1), fallen: fallen(dreieck(n + 1), [[n + 1, 'Das ist nur die neue Reihe. Zähle die anderen Kästchen dazu.'], [dreieck(n) + n, 'Die neue Reihe hat mehr Kästchen als die Reihe davor.'], [dreieck(n) + 1, 'Es kommt nicht nur 1 Kästchen dazu, sondern eine ganze Reihe.']]), text: `Vorher waren es ${dreieck(n)} Kästchen. Wie viele sind es jetzt?`, tipp: 'Zähle nur die neue Reihe zu den Kästchen von vorher dazu.', hinweise: ['Musst du alle Kästchen noch einmal zählen?', 'Zähle die Kästchen der neuen Reihe dazu.'], danach: `${dreieck(n)} + ${n + 1} = ${dreieck(n + 1)}.` },
    legen(n + 1),
    { art: 'wahl', bild: S(n + 2, { zahlen: true }), text: 'Wie ändert sich der Zuwachs von Reihe zu Reihe?', antworten: antworten.map((x) => x[0]), richtig: antworten.findIndex((x) => !x[1]), tipps: antworten.map((x) => x[1]), tipp: '', hinweise: ['Der Zuwachs sagt, wie viele Kästchen neu dazukommen.', 'Vergleiche die Zahlen neben den Reihen.'], danach: 'Der Zuwachs wird jedes Mal um 1 grösser.' },
    { art: 'zahl', rede: `Das ist eine andere Treppe. Sie hat ${p} Reihen und ${dreieck(p)} Kästchen.`, bild: S(p, { platz: p + 1, geplant: 1 }), geloest: S(p + 1, { neu: 1 }), vor: 'Dann sind es ', nach: ' Kästchen.', richtig: dreieck(p + 1), fallen: fallen(dreieck(p + 1), [[p + 1, 'Das ist nur die neue Reihe. Zähle die anderen Kästchen dazu.'], [dreieck(p) + p, 'Die neue Reihe hat mehr Kästchen als die Reihe davor.'], [dreieck(p) + 1, 'Es kommt nicht nur 1 Kästchen dazu, sondern eine ganze Reihe.']]), text: 'Eine Reihe kommt dazu. Wie viele Kästchen hat die Treppe dann?', tipp: 'Überlege zuerst, wie viele Kästchen die neue Reihe hat.', hinweise: ['Wie viele Kästchen hat die neue Reihe?', 'In Reihe 5 liegen 5 Kästchen. So ist es bei jeder Reihe.'], danach: `${dreieck(p)} + ${p + 1} = ${dreieck(p + 1)}.` },
    { art: 'zahl', rede: `Diese Treppe hat ${q} Reihen und ${dreieck(q)} Kästchen.`, bild: S(q), geloest: S(q - 1, { platz: q, geplant: 1 }), vor: 'Es bleiben ', nach: ' Kästchen.', richtig: dreieck(q - 1), fallen: fallen(dreieck(q - 1), [[dreieck(q) - 1, 'Du nimmst nicht nur 1 Kästchen weg, sondern eine ganze Reihe.'], [dreieck(q) - q + 1, 'Die letzte Reihe hat mehr Kästchen.'], [dreieck(q) + q, 'Die Treppe wird kleiner. Rechne mit −.'], [q, 'So viele Kästchen nimmst du weg. Wie viele bleiben?']]), text: 'Du nimmst die letzte Reihe weg. Wie viele Kästchen bleiben?', tipp: 'Überlege zuerst, wie viele Kästchen die letzte Reihe hat.', hinweise: ['Wie viele Kästchen hat die letzte Reihe?', 'Ziehe die letzte Reihe von allen Kästchen ab.'], danach: `${dreieck(q)} − ${q} = ${dreieck(q - 1)}.` },
  ]
  if (niveau === 'schwer') aufgaben.push({ art: 'satz', bild: S(n + 2, { zahlen: true }), rede: 'Das ist noch einmal deine erste Treppe.', text: 'Warum kommen nicht immer gleich viele Kästchen dazu? Erkläre es in einem Satz.', tipp: '', hinweise: [], danach: '', muster: 'Jede neue Reihe ist um 1 Kästchen länger als die Reihe davor, darum wird der Zuwachs immer grösser.' })
  return { rede: `Das ist die Treppe aus der Theorie. Sie hat ${n} Reihen und soll weiterwachsen.`, bildText: 'Eine Treppe aus Kästchen', aufgaben, lob: 'Merke dir: Der Zuwachs wird jedes Mal um 1 grösser.' }
}

/* ═══════ Station 2: Zwei Treppen, ein Rechteck ═══════ */
function rechteck(r: Zufall, niveau: Niveau): Folge {
  const v = VON[niveau], [von, bisN] = [[4, 8], [5, 9], [6, 10]][v], n = r.int(von, bisN)
  const m = r.wahl(ohne(bis([10, 16, 20][v]).slice([4, 9, 12][v]), [n])), k = r.wahl(ohne(bis([10, 20, 30][v]).slice([5, 9, 19][v]), [n, m]))
  const antworten = r.mischen([
    [`${k} Reihen mit je ${k + 1} Kästchen`, ''], [`${k} Reihen mit je ${k} Kästchen`, 'Das wäre ein Quadrat. Zur längsten Reihe kommt noch 1 Kästchen dazu.'],
    [`${k} Reihen mit je ${2 * k} Kästchen`, 'So breit wird es nicht. Zur längsten Reihe kommt nur 1 Kästchen dazu.'], [`${2 * k} Reihen mit je ${k} Kästchen`, 'Die zweite Treppe liegt daneben. Es gibt nicht mehr Reihen als vorher.']])
  const aufgaben: FolgeAufgabe[] = [
    { art: 'anlegen', bild: S(n, { breit: true, zweite: 'neben' }), geloest: S(n, { breit: true, zweite: 'daran' }), text: 'Mache aus den zwei Treppen ein Rechteck. Drehe die zweite Treppe und ziehe sie auf den leeren Platz.', tipp: 'So passt es nicht: Einige Kästchen liegen aufeinander, andere Plätze bleiben leer. Drehe die Treppe weiter.', hinweise: ['Wo muss die längste Reihe der zweiten Treppe liegen?', 'Die längste Reihe der einen Treppe liegt neben der kürzesten Reihe der anderen.'], danach: 'Die zwei Treppen passen genau zusammen.' },
    { art: 'zahlen', bild: S(n, { breit: true, zweite: 'daran', seiten: ['?', '?'] }), geloest: daran(n), teile: ['Das Rechteck hat ', ' Reihen mit je ', ' Kästchen.'], richtig: [n, n + 1], fallen: [{ [n + 1]: 'Das Rechteck hat so viele Reihen wie eine Treppe.', [2 * n]: 'Die zweite Treppe liegt daneben. Es gibt nicht mehr Reihen als vorher.' }, { [n]: 'Zähle eine ganze Reihe, mit den Kästchen von beiden Treppen.', [2 * n]: 'Zähle eine ganze Reihe, mit den Kästchen von beiden Treppen.' }], text: 'Wie gross ist das Rechteck?', tipp: 'Zähle zuerst die Reihen. Zähle dann die Kästchen in einer Reihe.', hinweise: ['Zähle eine Reihe, in der beide Farben vorkommen.', 'Bei der längsten Reihe kommt noch 1 Kästchen dazu.'], danach: `Das Rechteck hat ${n} Reihen mit je ${n + 1} Kästchen.` },
    { art: 'zahl', bild: daran(n), vor: 'Es hat ', nach: ' Kästchen.', richtig: n * (n + 1), fallen: fallen(n * (n + 1), [[2 * n + 1, 'Rechne mit ⋅, nicht mit +.'], [n * n, QUADRAT], [dreieck(n), 'So viele hat eine Treppe. Gefragt ist das ganze Rechteck.']]), text: 'Wie viele Kästchen hat das ganze Rechteck?', tipp: 'Rechne die Anzahl Reihen ⋅ die Kästchen pro Reihe.', hinweise: ['Musst du jedes Kästchen einzeln zählen?', 'Rechne mit den zwei Zahlen am Rand.'], danach: `${mal(n)}.` },
    { art: 'zahl', bild: daran(n), vor: 'Eine Treppe hat ', nach: ' Kästchen.', richtig: dreieck(n), fallen: fallen(dreieck(n), treppenFallen(n)), text: `Das Rechteck hat ${n * (n + 1)} Kästchen. Wie viele hat eine Treppe?`, tipp: 'Im Rechteck liegen zwei gleiche Treppen.', hinweise: ['Wie viele gleiche Treppen liegen im Rechteck?', 'Eine Treppe ist die Hälfte des Rechtecks.'], danach: `${haelfte(n)}.` },
    { art: 'zahl', rede: `Das ist eine neue Treppe mit ${m} Reihen. Die zweite Treppe stellst du dir jetzt selbst vor.`, bild: S(m, { breit: true }), geloest: daran(m), vor: 'Diese Treppe hat ', nach: ' Kästchen.', richtig: dreieck(m), fallen: fallen(dreieck(m), treppenFallen(m)), text: 'Wie viele Kästchen hat sie?', tipp: 'Stelle dir das Rechteck aus zwei Treppen vor. Rechne es aus und nimm die Hälfte.', hinweise: ['Wie gross ist das Rechteck aus zwei solchen Treppen?', `Das Rechteck hat ${m} Reihen mit je ${m + 1} Kästchen.`], danach: `${mal(m)}. ${haelfte(m)}.` },
    { art: 'wahl', rede: `Jetzt sind es zwei Treppen mit je ${k} Reihen. Sie ergeben wieder ein Rechteck.`, bild: S(14, { breit: true, zweite: 'daran', schema: true, seiten: ['?', '?'] }), geloest: S(14, { breit: true, zweite: 'daran', schema: true, seiten: [k, k + 1] }), text: 'Wie gross ist es?', antworten: antworten.map((x) => x[0]), richtig: antworten.findIndex((x) => !x[1]), tipps: antworten.map((x) => x[1]), tipp: '', hinweise: ['Denke an das erste Rechteck. War es gleich breit wie hoch?', 'Es hat so viele Reihen wie eine Treppe.'], danach: `Es hat ${k} Reihen mit je ${k + 1} Kästchen.` },
  ]
  if (niveau === 'schwer') aufgaben.push({ art: 'satz', bild: daran(n), rede: 'Das ist noch einmal dein erstes Rechteck.', text: 'Warum ist das Rechteck um 1 Kästchen breiter als die Treppe? Erkläre es in einem Satz.', tipp: '', hinweise: [], danach: '', muster: 'Neben der längsten Reihe der einen Treppe liegt die kürzeste Reihe der anderen, und die hat 1 Kästchen.' })
  return { rede: `Hier liegen zwei gleiche Treppen mit ${n} Reihen.`, bildText: 'Zwei gleiche Treppen aus Kästchen', aufgaben, lob: 'Merke dir: Rechne das Rechteck aus und nimm die Hälfte.' }
}

/* ═══════ Station 3: Riesentreppen ═══════ */
function riesen(r: Zufall, niveau: Niveau): Folge {
  const v = VON[niveau], leicht = niveau === 'leicht', [von, bisN] = [[6, 10], [12, 20], [20, 40]][v]
  const [a, b, c] = r.mischen(bis(bisN).slice(von - 1)), bild = (n: number): StufenBild => (leicht ? S(n, { breit: true }) : S(14, { breit: true, schema: true, seiten: [n, ''] }))
  const ganz = (n: number): StufenBild => (leicht ? daran(n) : S(14, { breit: true, schema: true, zweite: 'daran', seiten: [n, n + 1] }))
  const antworten = r.mischen([[`${b} ⋅ ${b + 1} ÷ 2`, ''], [`${b} ⋅ ${b} ÷ 2`, 'Ist das Rechteck aus zwei Treppen wirklich gleich breit wie hoch?'], [`${b} ⋅ ${b + 1}`, GANZ], [`${b} + ${b + 1}`, 'So zählst du nur zwei Reihen zusammen. Die Treppe hat viel mehr.']])
  const aufgaben: FolgeAufgabe[] = [
    { art: 'zahlen', bild: bild(a), geloest: ganz(a), teile: ['Das Rechteck hat ', ' ⋅ ', ' Kästchen. Eine Treppe hat ', ' Kästchen.'], richtig: [a, a + 1, dreieck(a)], tausch: true, fallen: [{}, { [a]: 'Zur längsten Reihe kommt noch 1 Kästchen dazu.', [a - 1]: 'Das Rechteck ist breiter als die Treppe, nicht schmaler.' }, fallen(dreieck(a), treppenFallen(a))], text: 'Stelle dir das Rechteck aus zwei Treppen vor. Fülle die Lücken.', tipp: 'Das Rechteck hat so viele Reihen wie die Treppe und ist um 1 Kästchen breiter.', hinweise: ['Wie viele Reihen hat das Rechteck?', 'Es ist um 1 Kästchen breiter als die Treppe. Eine Treppe ist die Hälfte.'], danach: `${mal(a)}. ${haelfte(a)}.` },
    { art: 'wahl', rede: `Die nächste Treppe hat ${b} Reihen.`, bild: bild(b), geloest: ganz(b), text: 'Mit welcher Rechnung findest du die Anzahl Kästchen?', antworten: antworten.map((x) => x[0]), richtig: antworten.findIndex((x) => !x[1]), tipps: antworten.map((x) => x[1]), tipp: '', hinweise: ['Welche Rechnung gehört zum Rechteck aus zwei Treppen?', 'Eine Treppe ist die Hälfte dieses Rechtecks.'], danach: 'Zuerst das Rechteck, dann die Hälfte.' },
    { art: 'zahl', bild: bild(b), geloest: ganz(b), vor: 'Es sind ', nach: ' Kästchen.', richtig: dreieck(b), fallen: fallen(dreieck(b), treppenFallen(b)), text: 'Rechne sie aus. Wie viele Kästchen sind es?', tipp: 'Rechne zuerst das Rechteck aus. Teile dann durch 2.', hinweise: ['Beginne mit dem Rechteck.', `Rechne zuerst ${b} ⋅ ${b + 1}.`], danach: `${mal(b)}. ${haelfte(b)}.` },
    { art: 'zahl', rede: 'Die Treppe hilft dir auch bei langen Rechnungen.', bild: leicht ? S(c, { breit: true, zahlen: true }) : S(14, { breit: true, schema: true }), geloest: ganz(c), vor: 'Das ergibt ', nach: '.', richtig: dreieck(c), fallen: fallen(dreieck(c), [[dreieck(c - 1), `Die ${c} gehört auch noch dazu.`], [c * (c + 1), 'Das sind zwei Treppen. Du brauchst nur eine.'], ...treppenFallen(c)]), text: `Zähle alle Zahlen von 1 bis ${c} zusammen: 1 + 2 + 3 + … + ${c}.`, tipp: 'Denke an eine Treppe: Reihe 1 hat 1 Kästchen, Reihe 2 hat 2, und so weiter.', hinweise: ['Wie viele Reihen hat die Treppe, die zu dieser Rechnung passt?', 'Rechne wieder mit dem Rechteck aus zwei Treppen.'], danach: `${mal(c)}. ${haelfte(c)}.` },
  ]
  if (niveau === 'schwer') {
    const d = r.int(41, 50), N = (zweite: boolean, breite: string): StufenBild => S(14, { breit: true, schema: true, zweite: zweite ? 'daran' : undefined, seiten: ['n', breite] })
    aufgaben.push(
      { art: 'term', rede: 'Jetzt hat die Treppe n Reihen. Das n steht für irgendeine Zahl.', bild: N(true, '?'), geloest: N(true, 'n+1'), vor: 'Das Rechteck hat ', nach: ' Kästchen.', richtig: 'n(n+1)', fallen: [['n²', QUADRAT], ['2n', 'Die zweite Treppe macht das Rechteck nur um 1 breiter.'], ['n+1', 'So breit ist das Rechteck. Wie viele Reihen hat es?'], ['2n+1', 'Rechne mit ⋅, nicht mit +.'], ['n(n+1):2', 'Das ist nur eine Treppe. Gefragt ist das ganze Rechteck.']], text: 'Zwei solche Treppen ergeben ein Rechteck. Schreibe einen Term für das Rechteck.', tipp: 'Wie breit ist das Rechteck, wenn die Treppe n Reihen hat?', hinweise: ['Eine Seite ist n. Die andere ist um 1 länger.', 'Die längere Seite kommt in eine Klammer.'], danach: 'Das Rechteck hat n(n+1) Kästchen.' },
      { art: 'term', bild: N(false, ''), geloest: N(true, 'n+1'), vor: 'Eine Treppe hat ', nach: ' Kästchen.', richtig: 'n(n+1):2', fallen: [['n(n+1)', GANZ], ['n²:2', QUADRAT], ['2n(n+1)', 'Eine Treppe ist kleiner als das Rechteck. Teile durch 2.']], text: 'Schreibe jetzt den Term für eine Treppe. Für ÷ tippst du : oder /.', tipp: 'Eine Treppe ist die Hälfte des Rechtecks.', hinweise: ['Beginne mit dem Term für das Rechteck.', 'Was machst du mit dem Rechteck, damit nur eine Treppe bleibt?'], danach: 'Eine Treppe hat n(n+1) ÷ 2 Kästchen.' },
      { art: 'zahl', rede: `Eine Riesentreppe hat ${d} Reihen.`, bild: bild(d), geloest: ganz(d), vor: 'Sie hat ', nach: ' Kästchen.', richtig: dreieck(d), fallen: fallen(dreieck(d), treppenFallen(d)), text: `Setze n = ${d} in deinen Term ein. Wie viele Kästchen hat sie?`, tipp: 'Rechne zuerst das Rechteck aus. Teile dann durch 2.', hinweise: ['Welche zwei Zahlen rechnest du mit ⋅?', `Rechne zuerst ${d} ⋅ ${d + 1}.`], danach: `${mal(d)}. ${haelfte(d)}.` },
    )
  }
  return { rede: `Diese Treppe hat ${a} Reihen. Alle Kästchen einzeln zu zählen, dauert lange.`, bildText: 'Eine grosse Treppe aus Kästchen', aufgaben, lob: niveau === 'schwer' ? 'Merke dir: Eine Treppe mit n Reihen hat n(n+1) ÷ 2 Kästchen.' : 'Merke dir: Zuerst das Rechteck, dann die Hälfte.' }
}

/* ═══════ Station 4: Umbauen ═══════ */
/** Drei Anzahlen, die zu keiner Treppe passen, je aus einem anderen Grund */
function keineTreppe(h: number): [number, string][] | null {
  const istTreppe = (z: number) => bis(60).some((n) => dreieck(n) === z)
  const lang = bis(h).map((x) => x + h).find((x) => !istTreppe(5 * x) && 5 * x !== h * h && 5 * x !== h * (h + 1))!
  const l: [number, string][] = [[h * h, `${h} ⋅ ${h} = ${h * h}. So viele Kästchen hat ein Quadrat.`], [h * (h + 1), `${mal(h)}. So viele Kästchen haben zwei gleiche Treppen zusammen.`], [5 * lang, `5 ⋅ ${lang} = ${5 * lang}. So viele Kästchen haben 5 gleich lange Reihen.`]]
  return l.some(([z]) => istTreppe(z)) ? null : l
}
function umbauen(r: Zufall, niveau: Niveau): Folge {
  const v = VON[niveau], [k1, k2] = [[5, 9], [8, 12], [10, 14]][v], k = r.int(k1, k2), platz = [10, 13, 15][v]
  const e = r.wahl(ohne(bis([8, 15, 25][v]).slice([4, 7, 11][v]), [k])), d = [2, 3, r.int(3, 4)][v]
  const g = r.wahl(ohne(bis([10, 18, 24][v]).slice([5, 10, 14][v]), [k])), h = r.wahl(bis([10, 15, 20][v]).slice(5).filter((x) => x !== k && x !== g && keineTreppe(x)))
  const neu = bis(d).map((x) => e + x), dazu = neu.reduce((a, b) => a + b, 0)
  const antworten = r.mischen<[number, string]>([[dreieck(h), ''], ...keineTreppe(h)!])
  const aufgaben: FolgeAufgabe[] = [
    { art: 'bauen', bild: S(2, { platz }), vorrat: dreieck(k), max: platz, text: `Baue eine Treppe aus genau ${dreieck(k)} Kästchen. Ziehe sie im Bild grösser oder nimm die Knöpfe.`, tipp: '', hinweise: ['Zwei gleiche Treppen ergeben ein Rechteck. Wie viele Kästchen hat es hier?', 'Suche zwei Zahlen, die nebeneinander liegen und mit ⋅ so viele Kästchen ergeben.'], danach: `Die Treppe hat ${k} Reihen. ${mal(k)}. ${haelfte(k)}.` },
    { art: 'zahl', rede: `Das ist eine andere Treppe. Sie hat ${e} Reihen und wächst auf ${e + d} Reihen.`, bild: S(e, { platz: e + d, geplant: d }), geloest: S(e + d, { neu: d }), vor: 'Es kommen ', nach: ' Kästchen dazu.', richtig: dazu, fallen: fallen(dazu, [[d, 'So viele Reihen kommen dazu. Gefragt sind die Kästchen darin.'], [d * e, 'Die neuen Reihen sind länger als die letzte Reihe.'], [dreieck(e + d), 'Das ist die ganze Treppe. Gefragt sind nur die neuen Reihen.'], [d * (e + 1), 'Die neuen Reihen sind nicht alle gleich lang.'], [d * (e + d), 'Die neuen Reihen sind nicht alle gleich lang.'], [dazu - d, 'Hast du mit der richtigen Reihe begonnen?']]), text: 'Wie viele Kästchen kommen dazu?', tipp: 'Überlege, wie viele Kästchen jede neue Reihe hat. Zähle sie zusammen.', hinweise: ['Wie viele Reihen kommen dazu?', `Die erste neue Reihe hat ${e + 1} Kästchen.`], danach: `${neu.join(' + ')} = ${dazu}.` },
    { art: 'zahl', rede: 'Jetzt geht es ohne Bauen. Das Bild zeigt nur irgendeine Treppe.', bild: S(14, { schema: true, breit: true, seiten: ['?', ''] }), geloest: S(14, { schema: true, breit: true, zweite: 'daran', seiten: [g, g + 1] }), vor: 'Sie hat ', nach: ' Reihen.', richtig: g, fallen: fallen(g, [[g + 1, 'Das ist die längere Seite des Rechtecks. Die Treppe hat so viele Reihen wie die kürzere.'], [dreieck(g) * 2, 'So viele Kästchen hat das Rechteck. Wie lang sind seine Seiten?'], [dreieck(g) / 2, 'Du brauchst das Doppelte, nicht die Hälfte.']]), text: `Eine Treppe hat ${dreieck(g)} Kästchen. Wie viele Reihen hat sie?`, tipp: 'Verdopple zuerst die Anzahl Kästchen. Das ist das Rechteck aus zwei Treppen.', hinweise: ['Wie viele Kästchen hat das Rechteck aus zwei solchen Treppen?', 'Suche zwei Zahlen, die nebeneinander liegen und mit ⋅ so viele Kästchen ergeben.'], danach: `${dreieck(g)} ⋅ 2 = ${dreieck(g) * 2}, und ${mal(g)}.` },
    { art: 'wahl', rede: 'Nicht jede Anzahl Kästchen passt zu einer ganzen Treppe.', bild: S(14, { schema: true, breit: true }), text: 'Aus wie vielen Kästchen kannst du eine ganze Treppe bauen?', antworten: antworten.map(([z]) => `${z} Kästchen`), richtig: antworten.findIndex((x) => !x[1]), tipps: antworten.map((x) => x[1]), tipp: '', hinweise: ['Verdopple jede Zahl. Das ist das Rechteck aus zwei Treppen.', 'Sind die Seiten des Rechtecks zwei Zahlen, die nebeneinander liegen?'], danach: `${mal(h)}. ${haelfte(h)}. Diese Treppe hat ${h} Reihen.` },
  ]
  if (niveau === 'schwer') aufgaben.push({ art: 'satz', bild: S(14, { schema: true, breit: true, zweite: 'daran' }), rede: 'Du kennst die Anzahl Kästchen einer Treppe.', text: 'Wie findest du heraus, wie viele Reihen sie hat? Erkläre es in einem Satz.', tipp: '', hinweise: [], danach: '', muster: 'Ich verdopple die Anzahl Kästchen und suche zwei Zahlen nebeneinander, die mit ⋅ so viel ergeben, und die kleinere ist die Anzahl Reihen.' })
  return { rede: `Du hast ${dreieck(k)} Kästchen. Daraus baust du eine Treppe, und kein Kästchen soll übrig bleiben.`, bildText: 'Eine Treppe aus Kästchen, die du grösser und kleiner machen kannst', aufgaben, lob: 'Merke dir: Kennst du die Kästchen, verdopple sie und suche die Seiten des Rechtecks.' }
}

export const STATIONEN_2: Plan[] = [
  { id: 'tr1', titel: 'Die Treppe wächst', bau: waechst },
  { id: 'tr2', titel: 'Zwei Treppen, ein Rechteck', bau: rechteck },
  { id: 'tr3', titel: 'Riesentreppen', bau: riesen },
  { id: 'tr4', titel: 'Umbauen', bau: umbauen },
]
export const MERKE_2 = (niveau: Niveau): string[] => ['Zwei gleiche Treppen ergeben ein Rechteck. Eine Treppe ist die Hälfte davon.', niveau === 'schwer' ? 'Eine Treppe mit n Reihen hat n(n+1) ÷ 2 Kästchen.' : 'Bei jeder neuen Reihe wird der Zuwachs um 1 grösser.']

/* ═══════ Lernkontrolle ═══════ */
const LANG = 'Eine Treppe hat Reihen mit 1, 2, 3, … Kästchen.'
export function kontrolleTreppen(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  const v = VON[niveau], von = [5, 8, 15][v], bisN = [10, 20, 40][v]
  /* Jeder Platz in der Klasse hat ein eigenes Zahlenpaar */
  const paare = bis(bisN).slice(von - 1).flatMap((x) => bis(bisN).slice(von - 1).filter((y) => y !== x).map((y): [number, number] => [x, y]))
  const alle = zufall(hash(`${wurzel}|mischenTreppen|${samen}`)).mischen(paare), nr = hash(`${wurzel}#kontrolleTreppen#${samen}`) + platz
  const [a0, b] = alle[nr % alle.length], [c0, e] = alle[(nr + 15) % alle.length]
  /* Schwer: Die zweite Frage ist für alle gleich, darum hat hier jeder Platz eine eigene Anzahl Reihen */
  const einzeln = zufall(hash(`${wurzel}|einzelnTreppen|${samen}`)).mischen(bis(44).slice(14)), schwer = niveau === 'schwer'
  const a = schwer ? einzeln[nr % einzeln.length] : a0, c = schwer ? einzeln[(nr + 15) % einzeln.length] : c0
  const teil = (frage: string, richtig: number, hinweise: string[], fehler: [number, string][], folge?: StufenBild): AufgabeTeil => ({ frage, art: 'zahl', richtig: String(richtig), etikett: 'Zahl:', hinweise, folge, fehler: Object.entries(fallen(richtig, fehler)).map(([antwort, text]) => ({ antwort, text })) })
  const anzahl = (n: number, bild?: StufenBild) => teil(`${LANG} Wie viele Kästchen hat eine Treppe mit ${n} Reihen?`, dreieck(n), ['Denke an eine zweite, gleiche Treppe. Welche Figur ergeben die zwei zusammen?', 'Rechne das Rechteck aus zwei Treppen aus und nimm die Hälfte.', `Rechne zuerst ${n} ⋅ ${n + 1}.`], treppenFallen(n), bild)
  const eineMehr = teil(`Eine andere Treppe hat ${b} Reihen und ${dreieck(b)} Kästchen. Eine Reihe kommt dazu. Wie viele Kästchen hat sie dann?`, dreieck(b + 1), ['Wie viele Kästchen hat die neue Reihe?', 'Die neue Reihe hat 1 Kästchen mehr als die letzte.', `Die neue Reihe hat ${b + 1} Kästchen.`], [[dreieck(b) + 1, 'Es kommt nicht nur 1 Kästchen dazu, sondern eine ganze Reihe.'], [dreieck(b) + b, 'Die neue Reihe hat mehr Kästchen als die Reihe davor.'], [b + 1, 'Das ist nur die neue Reihe.']], S(b, { platz: b + 1, geplant: 1 }))
  const summe = teil(`Zähle alle Zahlen von 1 bis ${b} zusammen: 1 + 2 + 3 + … + ${b}. Was ergibt das?`, dreieck(b), ['Welche Treppe passt zu dieser Rechnung?', 'Rechne das Rechteck aus zwei Treppen aus und nimm die Hälfte.', `Das Rechteck hat ${b} Reihen mit je ${b + 1} Kästchen.`], treppenFallen(b))
  const term: AufgabeTeil = { frage: 'Zwei gleiche Treppen mit je n Reihen ergeben zusammen ein Rechteck. Schreibe einen Term für die Anzahl Kästchen im Rechteck.', art: 'term', richtig: 'n(n+1)', gleichwertig: true, etikett: 'Term:', tipp: 'Wie viele Reihen hat das Rechteck, und wie breit ist es?', fehler: [{ antwort: 'n²', text: QUADRAT }, { antwort: '2n', text: 'Die zweite Treppe macht das Rechteck nur um 1 breiter.' }], hinweise: ['Wie viele Reihen hat das Rechteck?', 'Es ist um 1 Kästchen breiter als die Treppe.', 'Eine Seite ist n. Die andere Seite schreibst du mit einer Klammer.'] }
  const k3: KontrollAufgabe = { id: 'k3', station: 'tr2', lernziel: ZIEL_TREPPEN, titel: 'Treppen', teile: [anzahl(a, niveau === 'leicht' ? S(a) : undefined), niveau === 'leicht' ? eineMehr : niveau === 'mittel' ? summe : term] }
  if (niveau === 'leicht') return [k3]
  const d = niveau === 'mittel' ? 2 : 3, neu = bis(d).map((x) => c + x), dazu = neu.reduce((x, y) => x + y, 0), f = Math.min(e, 24)
  const k4: KontrollAufgabe = { id: 'k4', station: 'tr4', lernziel: ZIEL_TREPPEN, titel: 'Umbauen', teile: [
    teil(`${LANG} Sie wächst von ${c} auf ${c + d} Reihen. Wie viele Kästchen kommen dazu?`, dazu, ['Wie viele Reihen kommen dazu?', 'Zähle nur die Kästchen der neuen Reihen zusammen.', `Die erste neue Reihe hat ${c + 1} Kästchen.`], [[d, 'So viele Reihen kommen dazu. Gefragt sind die Kästchen.'], [d * c, 'Die neuen Reihen sind länger als die letzte Reihe.'], [dreieck(c + d), 'Das ist die ganze Treppe. Gefragt sind nur die neuen Reihen.']]),
    teil(`${LANG} Zusammen sind es ${dreieck(f)} Kästchen. Wie viele Reihen hat sie?`, f, ['Wie viele Kästchen hat das Rechteck aus zwei solchen Treppen?', 'Suche zwei Zahlen, die nebeneinander liegen und mit ⋅ so viele Kästchen ergeben.', `Das Rechteck hat ${T(2 * dreieck(f))} Kästchen.`], [[f + 1, 'Das ist die längere Seite des Rechtecks. Du brauchst die kürzere.'], [2 * dreieck(f), 'Das ist das Rechteck. Wie lang sind seine Seiten?']]),
  ] }
  return [k3, k4]
}
