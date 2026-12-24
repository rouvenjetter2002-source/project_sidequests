/* 2. Sek, Lektion 1 «Folgen darstellen», Schritt 4: Graph.
   Jeder Punkt ist eine Figur: nach rechts die Figurnummer, nach oben die Anzahl Plättchen. Vom Graphen zum Term, vom Term zum Graphen, und alle Darstellungen derselben Reihe zusammenlegen.
   Leicht rechnet mit der Regel («Figur 1 hat 5, es kommen immer 2 dazu») statt mit dem Term. */
import { hash, zufall } from './plaettchen'
import type { KontrollAufgabe } from './lernenL1'
import type { Springen, SprungAufgabe } from './lernenSek2L1Sprung'
import { bis, graphMax, graphPunkte, ohne, tabWert, termVon, und, type Bauplan, type GraphBild, type GraphenBild, type Niveau, type ReihenBild, type TabReihe, type Zufall } from './lernenSek2Basis'

const fallen = (richtig: number, l: [number, string][]): Record<number, string> => Object.fromEntries(l.filter(([z]) => z !== richtig).reverse())
const GRENZEN: Record<Niveau, { k: number[]; s: number[]; figuren: number }> = { leicht: { k: [2, 3], s: [1, 2, 3, 4], figuren: 4 }, mittel: { k: [2, 3, 4], s: [1, 2, 3, 4, 5], figuren: 5 }, schwer: { k: [2, 3, 4, 5], s: [1, 2, 3, 4, 5], figuren: 5 } }
/** Kleine Zahlen, damit jede Höhe im Gitter genau abzulesen ist */
function reiheG(r: Zufall, n: Niveau, meide: TabReihe[] = []): TabReihe {
  const g = GRENZEN[n], frei = g.k.flatMap((k) => g.s.filter((s) => s !== k).map((s) => ({ s, k }))).filter((x) => !meide.some((m) => m.s === x.s && m.k === x.k))
  return r.wahl(frei)
}
const graphBild = (R: TabReihe, figuren: number, punkte: number[], mehr: Partial<GraphBild> = {}): GraphBild => ({ art: 'graph', figuren, max: graphMax([R], figuren), punkte: graphPunkte(R, punkte), ...mehr })
const graph = graphBild
const regel = (R: TabReihe) => `Figur 1 hat ${tabWert(R, 1)} Plättchen, es kommen immer ${R.k} dazu.`
const NOCH_EINEN = 'Der erste Punkt ist Figur 1. Geh noch einen Schritt zurück.'
const ABLESEN = ['Zu welcher Figur gehört ein Punkt, und wie liest du seine Höhe ab?', 'Geh vom Punkt gerade nach links bis zur Achse mit den Plättchen.']

const zuwachsAufgabe = (R: TabReihe, bild: GraphBild, geloest: GraphBild, rede?: string): SprungAufgabe => ({ art: 'zahl', bild, geloest, rede, text: 'Um wie viel steigt es von Punkt zu Punkt?', vor: 'Es steigt immer um ', nach: '.', richtig: R.k, fallen: fallen(R.k, [[tabWert(R, 1), 'So hoch liegt der erste Punkt. Wie viel höher liegt der zweite?'], [tabWert(R, 2), 'So hoch liegt der zweite Punkt. Wie viel höher ist er als der erste?'], [1, 'Eine Figur nach rechts geht es um 1. Wie viel geht es nach oben?']]), tipp: 'Lies die Höhe von zwei Punkten nebeneinander ab. Vergleiche sie.', hinweise: ABLESEN, danach: `Von ${tabWert(R, 1)} auf ${tabWert(R, 2)} sind es ${R.k}. Der Zuwachs ist ${R.k}.` })
const termAufgabe = (R: TabReihe, bild: GraphBild, geloest: GraphBild, text: string, tipp: string, rede?: string): SprungAufgabe => ({ art: 'term', bild, geloest, rede, text, vor: 'Term: ', richtig: termVon(R), fallen: [
  [`${R.k}n+${R.k + R.s}`, NOCH_EINEN], [`${R.s}n+${R.k}`, 'Die zwei Zahlen sind vertauscht. Welche gehört zum n?'], [`${R.k}n`, 'Das Startstück fehlt noch.'], [`n+${R.s}`, 'Der Zuwachs fehlt noch. Er steht vor dem n.'],
], tipp, hinweise: ['Welche zwei Zahlen brauchst du für den Term?', 'Der Zuwachs steht vor dem n. Das Startstück steht nach dem +.'], danach: `Zuwachs ${R.k}, Startstück ${R.s}: Der Term ist ${termVon(R)}.` })

/* ═══════ Station 1: Punkte setzen (gleiche Reihe wie die Theorie) ═══════ */
function punkteSetzen(r: Zufall, niveau: Niveau): Springen {
  const N = GRENZEN[niveau].figuren, zuHoch = GRENZEN[niveau].k.flatMap((k) => GRENZEN[niveau].s.map((s) => ({ s, k }))).filter((x) => tabWert(x, N) > 24)
  const R = reiheG(r, niveau, zuHoch), R2 = reiheG(r, niveau, [R, ...zuHoch]), alle = bis(N), rest = ohne(alle, [1, 2, 3])
  const graph = (Q: TabReihe, figuren: number, punkte: number[], mehr: Partial<GraphBild> = {}) => graphBild(Q, figuren, punkte, { ...mehr, hoch: true })
  const tab = (l: number[]) => graphPunkte(R, l)
  const linie = r.mischen([['Zwischen zwei Figuren gibt es keine andere Figur.', ''], ['Weil die Punkte zu weit auseinander liegen.', 'Der Abstand spielt keine Rolle. Überlege, was genau in der Mitte zwischen zwei Punkten wäre.'], ['Weil nicht immer gleich viel dazukommt.', 'Bei dieser Reihe kommt immer gleich viel dazu.'], ['Weil man die Höhe sonst nicht ablesen kann.', 'Die Höhe könnte man trotzdem ablesen. Überlege, wofür eine Linie zwischen zwei Punkten stehen würde.']])
  const aufgaben: SprungAufgabe[] = [
    { art: 'punkte', reihe: R, setzen: [1, 2, 3], bild: graph(R, N, [], { tabelle: tab([1, 2, 3]) }), text: 'Ziehe die Punkte für Figur 1, 2 und 3 an die richtige Stelle.', tipp: 'Suche die Zahl aus der Tabelle auf der Achse mit den Plättchen.', hinweise: ['Was zeigt die Achse nach oben, und wo steht die Zahl aus der Tabelle?', 'Du kannst den Punkt ziehen oder auf die richtige Stelle tippen.'], danach: 'Jeder Punkt zeigt eine Spalte der Tabelle.' },
    { art: 'punkte', reihe: R, setzen: rest, bild: graph(R, N, [1, 2, 3], { tabelle: tab([1, 2, 3]) }), geloest: graph(R, N, alle, { tabelle: tab(alle) }), rede: 'Die Punkte von Figur 1, 2 und 3 stehen am richtigen Ort. Die Reihe geht gleich weiter.', text: rest.length === 1 ? `Setze auch den Punkt für Figur ${rest[0]}.` : `Setze auch die Punkte für Figur ${und(rest)}.`, tipp: 'Von Punkt zu Punkt steigt es immer gleich viel.', hinweise: ['Wie viel höher liegt jeder Punkt als der davor?', 'Zähle zur Höhe des letzten Punktes den Zuwachs dazu.'], danach: `Es steigt immer um ${R.k}: ${rest.map((n) => `Figur ${n} liegt bei ${tabWert(R, n)}`).join(', ')}.` },
    { art: 'wahl', bild: graph(R, N, alle), rede: 'Das ist der fertige Graph dieser Reihe.', text: 'Warum zeichnet man zwischen den Punkten keine Linie?', antworten: linie.map((x) => x[0]), richtig: linie.findIndex((x) => !x[1]), tipps: linie.map((x) => x[1]), tipp: '', hinweise: ['Was wäre genau in der Mitte zwischen Figur 1 und Figur 2?', 'Jeder Punkt steht für eine ganze Figur.'], danach: 'Eine Figur 1.5 gibt es nicht. Darum stehen nur Punkte da.' },
    { art: 'punkte', reihe: R2, setzen: bis(4), bild: graph(R2, N, [], niveau === 'leicht' ? {} : { term: termVon(R2) }), geloest: graph(R2, N, bis(4), niveau === 'leicht' ? {} : { term: termVon(R2) }), rede: niveau === 'leicht' ? `Das ist eine andere Reihe. ${regel(R2)}` : `Das ist eine andere Reihe mit dem Term ${termVon(R2)}.`, text: 'Setze die Punkte für Figur 1 bis Figur 4.', tipp: niveau === 'leicht' ? 'Beginne bei Figur 1. Danach steigt es immer gleich viel.' : 'Setze die Figurnummer für n ein. So hoch liegt der Punkt.', hinweise: ['Wie viele Plättchen hat Figur 1?', niveau === 'leicht' ? 'Setze zuerst Figur 1. Zähle für jede neue Figur den Zuwachs dazu.' : 'Rechne Figur 1 mit dem Term aus. Danach steigt es immer um die Zahl vor dem n.'], danach: `Die Punkte liegen bei ${und(bis(4).map((n) => tabWert(R2, n)))}.` },
  ]
  return { aufgaben, bildText: 'Eine Tabelle und ein Gitter für den Graphen', rede: 'Das ist die Tabelle einer Reihe aus Plättchen. Das Gitter ist für den Graphen. Nach rechts zählst du die Figuren, nach oben die Plättchen.', lob: 'Merke dir: Jeder Punkt ist eine Figur. Seine Höhe ist die Anzahl Plättchen.' }
}

/* ═══════ Station 2: Vom Graphen zum Term (leicht: vom Graphen zur Regel) ═══════ */
function zumTerm(r: Zufall, niveau: Niveau): Springen {
  const R = reiheG(r, niveau), N = GRENZEN[niveau].figuren, alle = bis(N), R2 = reiheG(r, niveau, [R]), b = graph(R, N, alle), stufen = { ...b, stufen: ohne(alle, [N]) }
  const erste = tabWert(R, 1), F = r.int(7, 9), F2 = r.int(6, 9), b2 = graph(R2, N, alle)
  const weitere = (Q: TabReihe, X: number, bild: GraphBild, geloest: GraphBild, rede?: string): SprungAufgabe => ({ art: 'zahl', bild, geloest, rede, text: `Figur ${X} ist nicht mehr im Bild. Wie viele Plättchen hat sie?`, vor: `Figur ${X} hat `, nach: ' Plättchen.', richtig: tabWert(Q, X), fallen: fallen(tabWert(Q, X), [[tabWert(Q, 1) + X * Q.k, 'Das ist ein Sprung zu viel. Figur 1 ist schon da.'], [(X - 1) * Q.k, 'Die Plättchen von Figur 1 fehlen noch.'], [tabWert(Q, N) + Q.k, `Das wäre Figur ${N + 1}. Geh weiter bis Figur ${X}.`]].filter(([z]) => z !== tabWert(Q, X)) as [number, string][]), tipp: `Lies Figur 1 und den Zuwachs ab. Zähle dann die Sprünge bis Figur ${X}.`, hinweise: ['Wie hoch liegt der erste Punkt, und wie viel steigt es?', 'Rechne Figur 1 + Anzahl Sprünge ⋅ Zuwachs.'], danach: `${tabWert(Q, 1)} + ${X - 1} ⋅ ${Q.k} = ${tabWert(Q, X)}. Figur ${X} hat ${tabWert(Q, X)} Plättchen.` })
  const luecke = [2, 4], bL = graph(R2, N, luecke), u = 2 * R2.k
  const aufgaben: SprungAufgabe[] = [
    zuwachsAufgabe(R, b, stufen),
    ...(niveau === 'leicht' ? [
      { art: 'zahl' as const, bild: stufen, geloest: { ...stufen, hell: 1 }, text: 'Wie viele Plättchen hat Figur 1?', vor: 'Figur 1 hat ', nach: ' Plättchen.', richtig: erste, fallen: fallen(erste, [[R.k, 'Das ist der Zuwachs. Lies die Höhe des ersten Punktes ab.'], [R.s, 'Dieser Punkt läge noch weiter links. Lies bei Figur 1 ab.']]), tipp: 'Geh vom ersten Punkt gerade nach links und lies die Zahl ab.', hinweise: ABLESEN, danach: `Der erste Punkt liegt bei ${erste}. Die Regel ist: ${regel(R)}` },
      weitere(R, F, { ...stufen, hell: 1 }, { ...stufen, hell: 1 }),
      weitere(R2, F2, b2, { ...b2, stufen: ohne(alle, [N]) }, 'Das ist der Graph einer anderen Reihe.'),
    ] : [
      { art: 'zahl' as const, bild: stufen, geloest: graph(R, N, [0, ...alle], { stufen: [0, ...ohne(alle, [N])] }), text: 'Geh von Figur 1 noch einen Schritt zurück, ganz nach links. Wie hoch läge dort der Punkt?', vor: 'Er läge bei ', nach: '. Das ist das Startstück.', richtig: R.s, fallen: fallen(R.s, [[erste, NOCH_EINEN], [R.k, 'So viel steigt es. Geh um so viel vom ersten Punkt nach unten.'], [0, `Der Punkt liegt höher. Geh von ${erste} einen Sprung zurück.`]]), tipp: 'Zurück geht es nach unten: Nimm vom ersten Punkt einmal den Zuwachs weg.', hinweise: ['Wie hoch liegt der erste Punkt?', 'Nimm von der Höhe des ersten Punktes einmal den Zuwachs weg.'], danach: `${erste} − ${R.k} = ${R.s}. Das Startstück ist ${R.s}.` },
      termAufgabe(R, graph(R, N, [0, ...alle], { stufen: [0, ...ohne(alle, [N])] }), graph(R, N, [0, ...alle], { stufen: [0, ...ohne(alle, [N])], term: termVon(R) }), 'Schreibe den Term zu diesem Graphen.', 'Vor dem n steht, wie viel es immer steigt. Nach dem + steht das Startstück.'),
      niveau === 'mittel'
        ? termAufgabe(R2, b2, graph(R2, N, [0, ...alle], { stufen: [0, ...ohne(alle, [N])], term: termVon(R2) }), 'Schreibe auch zu diesem Graphen den Term.', 'Lies zuerst den Zuwachs ab. Geh dann von Figur 1 einen Schritt zurück.', 'Das ist der Graph einer anderen Reihe.')
        : { ...termAufgabe(R2, bL, graph(R2, N, [0, ...alle], { stufen: [0, ...ohne(alle, [N])], term: termVon(R2) }), 'Schreibe den Term zu dieser Reihe.', 'Zwischen den zwei Punkten liegen 2 Sprünge. Verteile den Unterschied auf sie.', 'Von einer anderen Reihe siehst du nur zwei Punkte. Es kommt immer gleich viel dazu.'), fallen: ([[`${u}n+${R2.s}`, 'Das ist der Unterschied für 2 Sprünge zusammen.'], [`${R2.k}n+${tabWert(R2, 2)}`, 'Dieser Punkt ist Figur 2. Geh von dort zwei Schritte zurück.'], [`${R2.k}n+${tabWert(R2, 1)}`, NOCH_EINEN], [`${R2.s}n+${R2.k}`, 'Die zwei Zahlen sind vertauscht. Welche gehört zum n?']] as [string, string][]).filter(([t]) => t !== termVon(R2)) } as SprungAufgabe,
    ]),
    ...(niveau === 'schwer' ? [{ art: 'satz' as const, bild: graph(R, N, [0, ...alle], { stufen: [0, ...ohne(alle, [N])] }), rede: 'Hier siehst du noch einmal den ersten Graphen.', text: 'Wie findest du in einem Graphen das Startstück? Erkläre es in einem Satz.', tipp: '', hinweise: [], danach: '', muster: 'Ich gehe von Figur 1 noch einen Schritt zurück und lese dort die Höhe ab.' }] : []),
  ]
  return { aufgaben, bildText: 'Ein Graph aus Punkten', rede: 'Das ist der Graph einer Reihe aus Plättchen. Nach rechts zählst du die Figuren, nach oben die Plättchen.', lob: niveau === 'leicht' ? 'Merke dir: Der erste Punkt zeigt Figur 1. Von Punkt zu Punkt siehst du den Zuwachs.' : 'Merke dir: Der Zuwachs steht vor dem n. Das Startstück findest du einen Schritt vor Figur 1.' }
}

/* ═══════ Station 3: Welcher Graph passt? ═══════ */
/** Vier Reihen: zwei beginnen gleich, zwei steigen gleich. So muss man auf beides achten */
function vierReihen(r: Zufall, niveau: Niveau): TabReihe[] {
  const d = niveau === 'schwer' ? 1 : 2, h = niveau === 'schwer' ? 2 : 3, k = r.int(2, niveau === 'schwer' ? 4 : 3), s = r.int(d + 1, d + 4)
  return [{ k, s }, { k, s: s + h }, { k: k + d, s: s - d }, { k: k + d, s: s - d + h }]
}
const tabText = (R: TabReihe) => bis(3).map((n) => tabWert(R, n)).join(', ')
function welcherGraph(r: Zufall, niveau: Niveau): Springen {
  const l = vierReihen(r, niveau), ordnung = r.mischen([0, 1, 2, 3]), reihen = ordnung.map((i) => l[i]), leicht = niveau === 'leicht'
  const bild: GraphenBild = { art: 'graphen', reihen, figuren: 4, max: graphMax(reihen, 4) }, karten = r.mischen([0, 1, 2, 3])
  const A = 'ABCD', gleich = [ordnung.indexOf(0), ordnung.indexOf(1)].sort(), start = [ordnung.indexOf(0), ordnung.indexOf(2)].sort()
  const g1 = r.mischen([['Der Zuwachs.', ''], ['Die Anzahl bei Figur 1.', 'Der erste Punkt liegt nicht gleich hoch.'], ['Die Anzahl bei Figur 4.', 'Der letzte Punkt liegt nicht gleich hoch.'], leicht ? ['Die Anzahl bei Figur 2.', 'Lies bei beiden Graphen den zweiten Punkt ab.'] : ['Das Startstück.', 'Geh bei beiden von Figur 1 einen Schritt zurück. Dort sind sie nicht gleich hoch.']])
  let N = reiheG(r, niveau, l); while (N.k === N.s + N.k || N.k === 1) N = reiheG(r, niveau, l)
  const f = tabWert(N, 1), be = (x: number, y: number) => `Er beginnt bei Figur 1 mit ${x} und steigt immer um ${y}.`
  const START = leicht ? 'Schau, welche Zahl zu Figur 1 gehört.' : 'Rechne Figur 1 aus: Setze für n die 1 ein.', STEIL = leicht ? 'Vergleiche zwei Zahlen nebeneinander. Wie viel kommt dazu?' : 'Welche Zahl im Term sagt, wie viel dazukommt?'
  const y = r.mischen([[be(f, N.k), ''], [be(N.s, N.k), START], [be(f, N.s), STEIL], [be(N.k, N.s), `${START} Schau dann, wie viel immer dazukommt.`]])
  const leer = graph(N, 4, [], leicht ? { tabelle: graphPunkte(N, [1, 2, 3]) } : { term: termVon(N) })
  const aufgaben: SprungAufgabe[] = [
    { art: 'zuordnen', bild, karten: karten.map((i) => (leicht ? tabText(reihen[i]) : termVon(reihen[i]))), richtig: karten, text: leicht ? 'Lege zu jedem Graphen die Zahlen von Figur 1, 2 und 3.' : 'Lege zu jedem Graphen den passenden Term.', tipp: 'Achte auf den ersten Punkt und darauf, wie steil es steigt.', hinweise: ['Welche Graphen beginnen gleich hoch, und welche steigen gleich steil?', leicht ? 'Die erste Zahl ist die Höhe des ersten Punktes. Danach zählt, wie viel dazukommt.' : 'Rechne für jeden Term Figur 1 aus. Die Zahl vor dem n sagt, wie viel es steigt.'], danach: reihen.map((x, i) => `${A[i]}: ${leicht ? tabText(x) : termVon(x)}`).join('; ') },
    { art: 'wahl', bild, rede: `Graph ${A[gleich[0]]} und Graph ${A[gleich[1]]} steigen gleich steil.`, text: `Was ist bei den Reihen von ${A[gleich[0]]} und ${A[gleich[1]]} gleich?`, antworten: g1.map((x) => x[0]), richtig: g1.findIndex((x) => !x[1]), tipps: g1.map((x) => x[1]), tipp: '', hinweise: ['Was siehst du im Graphen, wenn es steil nach oben geht?', 'Lies bei beiden Graphen zwei Punkte nebeneinander ab.'], danach: `Beide haben den Zuwachs ${l[0].k}. Darum steigen sie gleich steil.` },
    { art: 'zahl', bild, rede: `Graph ${A[start[0]]} und Graph ${A[start[1]]} beginnen beim gleichen Punkt.`, text: `Um wie viele Plättchen liegen ${A[start[0]]} und ${A[start[1]]} bei Figur 4 auseinander?`, vor: 'Es sind ', nach: ' Plättchen.', richtig: 3 * (l[2].k - l[0].k), fallen: fallen(3 * (l[2].k - l[0].k), [[l[2].k - l[0].k, 'So viel kommt bei jedem Sprung dazu. Bis Figur 4 sind es mehrere Sprünge.'], [tabWert(l[2], 4), 'Das ist die Höhe eines Punktes. Vergleiche die zwei Höhen.'], [tabWert(l[0], 4), 'Das ist die Höhe eines Punktes. Vergleiche die zwei Höhen.']]), tipp: leicht ? 'Zähle bei beiden Reihen die Zahlen weiter bis Figur 4.' : 'Rechne Figur 4 mit beiden Termen aus.', hinweise: ['Welcher der zwei letzten Punkte liegt höher?', 'Finde bei beiden Reihen die Anzahl für Figur 4. Nimm die kleinere Höhe von der grösseren weg.'], danach: `${tabWert(l[2], 4)} − ${tabWert(l[0], 4)} = ${3 * (l[2].k - l[0].k)}. Der grössere Zuwachs steigt steiler.` },
    { art: 'wahl', bild: leer, geloest: { ...leer, punkte: graphPunkte(N, bis(4)) }, rede: leicht ? 'Von einer neuen Reihe kennst du nur die Tabelle. Der Graph fehlt noch.' : `Von einer neuen Reihe kennst du nur den Term ${termVon(N)}. Der Graph fehlt noch.`, text: 'Wie sieht der Graph dieser Reihe aus?', antworten: y.map((x) => x[0]), richtig: y.findIndex((x) => !x[1]), tipps: y.map((x) => x[1]), tipp: '', hinweise: ['Wie hoch liegt der erste Punkt?', leicht ? 'Lies Figur 1 in der Tabelle ab. Schau dann, wie viel immer dazukommt.' : 'Rechne Figur 1 mit dem Term aus. Schau dann auf die Zahl vor dem n.'], danach: `Der Graph beginnt bei ${f} und steigt immer um ${N.k}.` },
  ]
  return { aufgaben, bildText: 'Vier kleine Graphen A, B, C und D', rede: 'Hier siehst du die Graphen von vier Reihen aus Plättchen. Manche beginnen gleich hoch, manche steigen gleich steil.', lob: 'Merke dir: Schau zuerst auf den ersten Punkt, dann darauf, wie steil es steigt.' }
}

/* ═══════ Station 4: Karten sortieren ═══════ */
function kartenSortieren(r: Zufall, niveau: Niveau): Springen {
  const zahlen = bis(niveau === 'schwer' ? 6 : 5).slice(1), k = r.wahl(zahlen), s = r.wahl(ohne(zahlen, [k]))
  /* Vertauschte Zahlen: Figur 1 ist bei beiden gleich gross */
  const a: TabReihe = { k, s }, b: TabReihe = { k: s, s: k }, bild: ReihenBild = { art: 'reihen', a, b }, max = graphMax([a, b], 4), steil = a.k > b.k ? 'A' : 'B'
  const arten = (niveau === 'leicht' ? ['tabelle', 'regel', 'graph'] : ['tabelle', 'term', 'graph']) as ('tabelle' | 'term' | 'regel' | 'graph')[]
  const karten = r.mischen(arten.flatMap((typ) => [0, 1].map((x) => ({ typ, r: x as 0 | 1 })))).filter((x) => !(niveau === 'schwer' && x.typ === 'graph' && x.r === 1))
  const F = niveau === 'leicht' ? r.int(6, 8) : r.int(12, 20), w = tabWert(b, F)
  const schnell = r.mischen([['Der Term.', ''], ['Der Graph.', 'So weit reicht der Graph nicht. Du müsstest viele Punkte zeichnen.'], ['Die Tabelle.', 'Die Tabelle hat nur wenige Spalten. Du müsstest sie lange weiterführen.'], ['Das Bild der Figuren.', 'Figur 50 müsstest du zuerst zeichnen.']])
  const mehr = r.mischen([[`Bei Reihe ${steil} steigen die Punkte steiler.`, ''], [`Bei Reihe ${steil} liegt der erste Punkt höher.`, 'Vergleiche Figur 1 von beiden Reihen.'], niveau === 'leicht' ? [`Reihe ${steil} hat mehr graue Plättchen.`, 'Die grauen Plättchen bleiben immer gleich viele. Sie lassen die Reihe nicht wachsen.'] : [`Reihe ${steil} hat das grössere Startstück.`, 'Das Startstück liegt schon am Anfang da. Es sagt nicht, wie schnell die Reihe wächst.'], [`Reihe ${steil} hat mehr Punkte.`, 'Beide Graphen haben gleich viele Punkte.']])
  const aufgaben: SprungAufgabe[] = [
    { art: 'sorten', a, b, karten, max, bild, text: 'Lege jede Karte zu der Reihe, zu der sie gehört.', tipp: 'Schau auf jeder Karte, wie viel immer dazukommt.', hinweise: ['Figur 1 ist bei beiden Reihen gleich gross. Worin unterscheiden sie sich?', 'Suche auf jeder Karte den Zuwachs. Vergleiche ihn mit dem Bild der Figuren.'], danach: `Bei Reihe A kommen immer ${a.k} dazu, bei Reihe B immer ${b.k}.` },
    ...(niveau === 'schwer' ? [{ art: 'punkte' as const, reihe: b, setzen: bis(4), bild: { art: 'graph' as const, figuren: 4, max, hoch: true, punkte: {}, term: termVon(b) }, geloest: { art: 'graph' as const, figuren: 4, max, hoch: true, punkte: graphPunkte(b, bis(4)), term: termVon(b) }, rede: 'Bei Reihe B fehlt die Karte mit dem Graphen. Du machst sie selbst.', text: 'Setze die Punkte für Reihe B.', tipp: 'Rechne Figur 1 mit dem Term aus. Danach steigt es immer gleich viel.', hinweise: ['Wie viele Plättchen hat Figur 1 von Reihe B?', 'Setze die Figurnummer für n ein. So hoch liegt der Punkt.'], danach: `Die Punkte von Reihe B liegen bei ${und(bis(4).map((n) => tabWert(b, n)))}.` }] : []),
    { art: 'wahl', bild, rede: 'Beide Reihen haben bei Figur 1 gleich viele Plättchen.', text: `Reihe ${steil} wächst schneller. Woran erkennst du das im Graphen?`, antworten: mehr.map((x) => x[0]), richtig: mehr.findIndex((x) => !x[1]), tipps: mehr.map((x) => x[1]), tipp: '', hinweise: ['Wie sehen die Punkte aus, wenn viel dazukommt?', 'Vergleiche, wie viel es bei jeder Reihe von Punkt zu Punkt nach oben geht.'], danach: `Bei Reihe ${steil} kommt mehr dazu. Darum steigen ihre Punkte steiler.` },
    ...(niveau === 'leicht' ? [] : [{ art: 'wahl' as const, bild, rede: 'Du kennst jetzt vier Arten, eine Reihe zu zeigen: Bild, Tabelle, Term und Graph.', text: 'Womit findest du am schnellsten heraus, wie viele Plättchen Figur 50 hat?', antworten: schnell.map((x) => x[0]), richtig: schnell.findIndex((x) => !x[1]), tipps: schnell.map((x) => x[1]), tipp: '', hinweise: ['Wo musst du nur einmal rechnen?', 'Überlege, wie weit jede der vier Arten reicht.'], danach: 'Beim Term setzt du für n einfach 50 ein.' }]),
    { art: 'zahl', bild, rede: niveau === 'leicht' ? `Für Reihe B gilt: ${regel(b)}` : `Reihe B hat den Term ${termVon(b)}.`, text: `Wie viele Plättchen hat Figur ${F} von Reihe B?`, vor: `Figur ${F} hat `, nach: ' Plättchen.', richtig: w, fallen: fallen(w, [[tabWert(a, F), 'Das ist Reihe A. Gefragt ist Reihe B.'], [w + b.k, 'Das ist ein Sprung zu viel. Figur 1 ist schon da.'], [F * b.k, niveau === 'leicht' ? 'Zähle die Sprünge von Figur 1 aus und beginne mit den Plättchen von Figur 1.' : 'Das Startstück fehlt noch.']]), tipp: niveau === 'leicht' ? `Beginne bei Figur 1. Zähle die Sprünge bis Figur ${F}.` : 'Setze die Figurnummer für n ein. Rechne zuerst ⋅, dann +.', hinweise: niveau === 'leicht' ? ['Wie viele Sprünge sind es von Figur 1 aus?', 'Rechne Figur 1 + Anzahl Sprünge ⋅ Zuwachs.'] : ['Wofür steht das n im Term?', 'Setze die Figurnummer für n ein.'], danach: niveau === 'leicht' ? `${tabWert(b, 1)} + ${F - 1} ⋅ ${b.k} = ${w}. Figur ${F} hat ${w} Plättchen.` : `${b.k} ⋅ ${F} + ${b.s} = ${w}. Figur ${F} hat ${w} Plättchen.` },
    ...(niveau === 'schwer' ? [{ art: 'satz' as const, bild, rede: 'Bild, Tabelle, Term und Graph zeigen dieselbe Reihe.', text: 'Was siehst du im Graphen besser als im Term? Schreibe einen Satz.', tipp: '', hinweise: [], danach: '', muster: 'Im Graphen sehe ich sofort, wie steil die Reihe wächst, ohne zu rechnen.' }] : []),
  ]
  return { aufgaben, bildText: 'Figur 1, 2 und 3 von Reihe A und Reihe B', rede: 'Das sind zwei Reihen aus Plättchen, Reihe A und Reihe B. Die Karten der zwei Reihen sind durcheinandergeraten.', lob: 'Merke dir: Bild, Tabelle, Term und Graph zeigen dieselbe Reihe. Der Zuwachs steckt überall drin.' }
}

export const STATIONEN_4: Bauplan[] = [
  { id: 'gr1', titel: 'Punkte setzen', bau: (r, n) => ({ sprung: punkteSetzen(r, n) }) },
  { id: 'gr2', titel: 'Den Graphen lesen', bau: (r, n) => ({ sprung: zumTerm(r, n) }) },
  { id: 'gr3', titel: 'Welcher Graph passt?', bau: (r, n) => ({ sprung: welcherGraph(r, n) }) },
  { id: 'gr4', titel: 'Karten sortieren', bau: (r, n) => ({ sprung: kartenSortieren(r, n) }) },
]

/* ═══════ Lernkontrolle: leicht eine Aufgabe, mittel und schwer zwei ═══════ */
export function kontrolleGraph(niveau: Niveau, kind: string, samen: number, platz?: number, klasse?: string): KontrollAufgabe[] {
  const wurzel = platz !== undefined && klasse ? `klasse-${klasse}` : kind, g = GRENZEN[niveau]
  const alle = g.k.flatMap((k) => g.s.filter((s) => s !== k).flatMap((s) => [7, 8, 9, 10, 11, 12].map((F) => ({ s, k, F }))))
  const x = zufall(hash(`${wurzel}|mischenS2L1d|${samen}`)).mischen(alle)[(hash(`${wurzel}#kontrolleS2L1d#${samen}`) + (platz ?? 0)) % alle.length]
  const r = zufall(hash(`${kind}|${platz}|kontrolleS2L1d|${x.s}-${x.k}-${x.F}|${samen}`)), R: TabReihe = { s: x.s, k: x.k }, w = tabWert(R, x.F), f = tabWert(R, 1)
  const bild = graph(R, 4, bis(4))
  const weit = { frage: `Wie viele Plättchen hat Figur ${x.F} dieser Reihe?`, art: 'zahl' as const, richtig: String(w), etikett: 'Plättchen:', fehler: [{ antwort: String(w + x.k), text: 'Das ist ein Sprung zu viel. Figur 1 ist schon da.' }], tipp: 'Lies Figur 1 ab. Zähle dann alle Sprünge dazu.', hinweise: ['Wie hoch liegt der erste Punkt, und wie viel steigt es?', 'Rechne Figur 1 + Anzahl Sprünge ⋅ Zuwachs.', `Von Figur 1 bis Figur ${x.F} sind es ${x.F - 1} Sprünge.`] }
  const k7: KontrollAufgabe = { id: 'k7', station: 'gr2', lernziel: 'tv-3-4', titel: 'Den Graphen lesen', teile: [
    niveau === 'leicht'
      ? { graph: bild, frage: 'Das ist der Graph einer Reihe aus Plättchen. Um wie viel steigt es von Punkt zu Punkt?', art: 'zahl', richtig: String(x.k), etikett: 'Zuwachs:', fehler: [{ antwort: String(f), text: 'So hoch liegt der erste Punkt. Wie viel höher liegt der zweite?' }], tipp: 'Lies die Höhe von zwei Punkten nebeneinander ab.', hinweise: ['Wie hoch liegt der erste Punkt, wie hoch der zweite?', 'Nimm die kleinere Höhe von der grösseren weg.', `Der erste Punkt liegt bei ${f}.`] }
      : { graph: bild, frage: 'Das ist der Graph einer Reihe aus Plättchen. Das n steht für die Figurnummer. Schreibe den Term.', art: 'term', richtig: termVon(R), gleichwertig: true, etikett: 'Term:', fehler: [{ antwort: `${x.k}n+${f}`, text: NOCH_EINEN }, { antwort: `${x.s}n+${x.k}`, text: 'Die zwei Zahlen sind vertauscht.' }], tipp: 'Lies den Zuwachs ab. Geh dann von Figur 1 einen Schritt zurück.', hinweise: ['Um wie viel steigt es von Punkt zu Punkt?', 'Der Zuwachs steht vor dem n. Das Startstück findest du einen Schritt vor Figur 1.', `Der erste Punkt liegt bei ${f}. Nimm davon einmal den Zuwachs weg.`] },
    weit,
  ] }
  if (niveau === 'leicht') return [k7]
  /* Vier Angaben, drei zeigen dieselbe Reihe. Die falsche hat bei Figur 1 gleich viele: Nur der Zuwachs verrät sie */
  const P = reiheG(r, niveau, [R, { k: 2, s: 1 }]), falsch = r.wahl(['tabelle', 'graph', 'regel'] as const), d = P.s > 1 && (P.k === 2 || r.int(0, 1)) ? 1 : -1, Q: TabReihe = { k: P.k + d, s: P.s - d }
  const von = (t: typeof falsch) => (t === falsch ? Q : P)
  const angaben = r.mischen([{ t: 'term', text: `Term: ${termVon(P)}` }, { t: 'tabelle', text: `Tabelle: ${tabText(von('tabelle'))}` }, { t: 'graph', text: `Graph: beginnt bei ${tabWert(P, 1)} und steigt immer um ${von('graph').k}` }, { t: 'regel', text: `Regel: ${regel(von('regel'))}` }])
  return [k7, { id: 'k8', station: 'gr4', lernziel: 'tv-3-4', titel: 'Welche Angabe passt nicht?', teile: [
    { frage: 'Drei dieser Angaben zeigen dieselbe Reihe aus Plättchen, eine nicht. Welche passt nicht dazu?', art: 'wahl', antworten: angaben.map((a) => a.text), richtig: String(angaben.findIndex((a) => a.t === falsch)), fehler: angaben.flatMap((a, i) => (a.t === falsch ? [] : [{ antwort: String(i), text: 'Zu dieser Angabe passen zwei andere. Vergleiche bei allen, wie viel dazukommt.' }])), hinweise: ['Wo beginnt jede Reihe, und wie viel kommt immer dazu?', 'Suche bei jeder Angabe den Zuwachs. Einer ist anders.', 'Beim Term ist der Zuwachs die Zahl vor dem n.'] },
    { frage: 'Welcher Term gehört zu der Angabe, die nicht passt?', art: 'term', richtig: termVon(Q), gleichwertig: true, etikett: 'Term:', fehler: [{ antwort: termVon(P), text: 'Das ist der Term der anderen drei Angaben.' }, { antwort: `${Q.k}n+${tabWert(Q, 1)}`, text: NOCH_EINEN }], tipp: 'Welcher Zuwachs steht dort? Rechne von Figur 1 einen Schritt zurück.', hinweise: ['Wie viel kommt bei dieser Angabe immer dazu?', 'Der Zuwachs steht vor dem n. Das Startstück findest du einen Schritt vor Figur 1.', `Figur 1 hat ${tabWert(Q, 1)} Plättchen. Nimm davon einmal den Zuwachs weg.`] },
  ] }]
}
