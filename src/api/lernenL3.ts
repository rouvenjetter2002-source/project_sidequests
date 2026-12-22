/* Lektion 3 «Terme im Alltag» (1. Sek). Schritt 1: Preis pro Stück (Lernziel tv-3-6).
   Das Kind führt einen eigenen Marktstand. Jede Station wird anders bedient: Waren legen, Maschine bauen, Preisschilder schreiben, Balken schätzen, Fehler finden.
   Regel: Jede Station führt zum Term hin oder arbeitet mit ihm.
   Alle Zahlen und Dinge hängen vom Kind ab. */
import type { AufgabeTeil } from './types'
import { hash, zufall } from './plaettchen'
import { klassenKind, PLATZ_MAX, type Angebot, type Budget, type Doppelt, type Kasse, type Kipppunkt, type Kunden, type KontrollAufgabe, type Maschine, type Preisschilder, type Rat, type Rueckmaschine, type Schilder, type Schritt, type Seeds, type StandWare, type Station, type TermPasst, type Tarif, type TermTabelle, type Turm, type ZettelFehler, type ZweiStaende } from './lernenL1'

type Niveau = 'leicht' | 'mittel' | 'schwer'
type Zufall = ReturnType<typeof zufall>

const NAMEN = ['Ben', 'Mia', 'Lena', 'Noah', 'Jana', 'Luca', 'Sara', 'Timo']
/** Was gekauft wird: Einzahl, Mehrzahl, «Ein» oder «Eine» und Preise, die im Alltag vorkommen */
export interface Ware { bild: StandWare['bild']; ein: string; eins: string; viele: string; von: number; bis: number }
export const WAREN: Ware[] = [
  { ein: 'Ein', eins: 'Heft', bild: 'heft', viele: 'Hefte', von: 2, bis: 4 },
  { ein: 'Ein', eins: 'Getränk', bild: 'getraenk', viele: 'Getränke', von: 3, bis: 5 },
  { ein: 'Ein', eins: 'Sandwich', bild: 'sandwich', viele: 'Sandwiches', von: 4, bis: 8 },
  { ein: 'Ein', eins: 'Poster', bild: 'poster', viele: 'Poster', von: 4, bis: 9 },
  { ein: 'Ein', eins: 'Ticket', bild: 'ticket', viele: 'Tickets', von: 6, bis: 12 },
  { ein: 'Eine', eins: 'Pizza', bild: 'pizza', viele: 'Pizzen', von: 11, bis: 14 },
  { ein: 'Eine', eins: 'Kerze', bild: 'kerze', viele: 'Kerzen', von: 3, bis: 7 },
  { ein: 'Eine', eins: 'Mütze', bild: 'muetze', viele: 'Mützen', von: 9, bis: 14 },
]
const PREIS: Record<Niveau, [number, number]> = { leicht: [2, 5], mittel: [3, 9], schwer: [6, 14] }
/** Alle Paare aus Ware und Preis, die zum Niveau passen */
const paare = (niveau: Niveau) => WAREN.flatMap((w) => {
  const l: { w: Ware; p: number }[] = []
  for (let p = Math.max(w.von, PREIS[niveau][0]); p <= Math.min(w.bis, PREIS[niveau][1]); p++) l.push({ w, p })
  return l
})
const stueck = (w: Ware, k: number) => (k === 1 ? `1 ${w.eins}` : `${k} ${w.viele}`)
const preisTerm = (p: number) => `${p}n`
const standWare = (w: Ware, p: number): StandWare => ({ bild: w.bild, eins: w.eins, viele: w.viele, preis: p })

/** Station p1: An der Kasse. Waren legen, der Kassenzettel wächst mit, danach der kurze Zettel */
function kasse(r: Zufall, niveau: Niveau, q: Zufall): Kasse {
  const { w, p } = q.wahl(paare(niveau))
  const kunde = r.wahl(NAMEN)
  const a = r.int(3, niveau === 'leicht' ? 5 : 6)
  const m = niveau === 'leicht' ? r.int(8, 10) : niveau === 'mittel' ? r.int(10, 14) : r.int(12, 20)
  /* Gesuchte Anzahl: nie gleich wie der Preis, sonst verrät ihn der Hinweis */
  const x0 = niveau === 'mittel' ? r.int(6, 8) : r.int(15, 24)
  const x = x0 === p ? x0 + 3 : x0
  const fragen: Kasse['fragen'] = [{
    text: `Eine Schule bestellt ${m} ${w.viele}. Ein Zettel mit ${m} Zeilen wäre sehr lang. Schreibe es kurz.`,
    felder: [{ vor: '', richtig: m }, { vor: ' ⋅ ', richtig: p }, { vor: ' = ', richtig: m * p }], nach: ' Franken',
    tipp: 'Zuerst kommt die Anzahl, dann der Preis für ein Stück.', hinweise: ['Wie viele gleiche Zeilen hätte der lange Zettel?', 'Rechne Anzahl ⋅ Preis pro Stück.'],
    danach: `${m} ${w.viele}: ${m} ⋅ ${p} = ${m * p} Franken.`, zettel: { anzahl: m, total: null },
  }]
  if (niveau !== 'leicht') fragen.push({
    text: `Auf diesem Zettel ist die Anzahl verwischt. Das Total ist ${x * p} Franken. Wie viele ${w.viele} waren es?`,
    felder: [{ vor: 'Es waren ', richtig: x }], nach: ` ${w.viele}.`,
    tipp: 'Prüfe deine Zahl: Rechne Anzahl ⋅ Preis pro Stück. Kommt das Total heraus?', hinweise: [`Wie oft passen ${p} Franken in das Total?`, `Rechne ${x * p} ÷ ${p}.`],
    danach: `${x * p} ÷ ${p} = ${x}. Es waren ${x} ${w.viele}.`, zettel: { anzahl: null, total: x * p },
  })
  return {
    ware: standWare(w, p), kunde, anzahl: a, bildText: `Dein Marktstand mit ${w.viele} zu ${p} Franken und ein Kassenzettel`,
    rede: `Jetzt bedienst du selbst. ${w.ein} ${w.eins} kostet ${p} Franken. ${kunde} kommt an deinen Stand und möchte ${a} ${w.viele}.`,
    auftrag: `Lege ${a} ${w.viele} auf den Tresen und rechne das Total aus.`,
    legen: { text: 'Schau zu, wie der Kassenzettel wächst.', felder: [{ vor: 'Total: ', richtig: a * p }], nach: ' Franken', tipp: 'Zähle alle Zeilen auf dem Zettel zusammen.', hinweise: ['Wie viele Zeilen stehen auf dem Zettel, und was steht in jeder Zeile?', 'In jeder Zeile steht derselbe Preis.'], danach: `${a} ${w.viele} kosten ${a * p} Franken.` },
    dazu: { text: `${kunde} nimmt doch noch ${w.ein === 'Eine' ? 'eine' : 'ein'} ${w.eins} mehr. Wie viel kostet es jetzt?`, felder: [{ vor: 'Total: ', richtig: (a + 1) * p }], nach: ' Franken', tipp: 'Du musst nicht von vorn beginnen. Was kommt zum alten Total dazu?', hinweise: ['Vergleiche den Zettel mit vorher: Welche Zeile ist neu?', `Zum alten Total kommt der Preis für 1 ${w.eins} dazu.`], danach: `Ein Stück mehr kostet ${p} Franken mehr: ${a * p} + ${p} = ${(a + 1) * p} Franken.` },
    fragen, lob: 'Merke dir: Jede Zeile kostet gleich viel. Darum rechnest du kurz: Anzahl ⋅ Preis pro Stück.',
  }
}

/** Station p2: Die Preismaschine. Aus Kärtchen den Term bauen und Anzahlen durchlaufen lassen */
function maschine(r: Zufall, niveau: Niveau, q: Zufall): Maschine {
  const { w, p } = q.wahl(paare(niveau))
  const andere = r.wahl(paare(niveau).map((x) => x.p).filter((x) => x !== p))
  const m = niveau === 'leicht' ? r.int(6, 10) : niveau === 'mittel' ? r.int(9, 15) : r.int(12, 25)
  const proben = niveau === 'schwer' ? [2, 5, 8] : [1, 2, 5]
  const karten = (preis: number) => r.mischen(['n', String(preis), String(preis + 1), '+', ...(niveau === 'leicht' ? [] : [String(preis * 2)])])
  return {
    ware: standWare(w, p), bildText: 'Eine Maschine: Oben kommt die Anzahl hinein, unten der Preis heraus',
    rede: `Für viele Kunden baust du eine Preismaschine. Oben kommt eine Anzahl hinein, unten kommt der Preis heraus. Weil die Anzahl jedes Mal anders ist, heisst sie n.`,
    auftrag: 'Baue den Term für die Maschine.',
    bau: { text: `${w.ein} ${w.eins} kostet ${p} Franken. Tippe Kärtchen an, damit für jede Anzahl der richtige Preis herauskommt.`, preis: p, karten: karten(p), proben, hinweise: ['Was macht die Maschine mit der Anzahl n, damit der Preis herauskommt?', 'Preis pro Stück und Anzahl stehen direkt nebeneinander. Das Malzeichen schreibt man nicht.'], danach: `Der Term ${preisTerm(p)} stimmt für jede Anzahl.` },
    vorhersage: { n: m, text: `Jetzt kommen ${m} ${w.viele} hinein. Was zeigt die Maschine an? Rechne zuerst selbst.`, felder: [{ vor: 'Der Preis ist ', richtig: m * p }], nach: ' Franken.', tipp: `Setze ${m} an die Stelle von n.`, hinweise: [`Was bedeutet die ${p} direkt vor dem n?`, 'Rechne Preis pro Stück ⋅ Anzahl.'], danach: `n = ${m}: ${p} ⋅ ${m} = ${m * p} Franken.` },
    raetsel: { text: 'Die Maschine vom Nachbarstand ist kaputt. Finde aus den Preisen heraus, welcher Term darin war.', preis: andere, karten: karten(andere), proben: niveau === 'leicht' ? [2, 3, 10] : [3, 4, 7], hinweise: ['Wie viel kostet dort 1 Stück?', 'Teile einen Preis durch seine Anzahl.'], danach: `Am Nachbarstand kostet ein Stück ${andere} Franken. Der Term ist ${preisTerm(andere)}.` },
    lob: `Merke dir: Im Term ${preisTerm(p)} steht n für die Anzahl und ${p} für den Preis pro Stück.`,
  }
}

/** Station p3: Preisschilder schreiben. Term zur Ware, Schild zur Ware, Schild für ein Sonderangebot */
function preisschilder(r: Zufall, niveau: Niveau): Preisschilder {
  /* Drei verschiedene Waren mit drei verschiedenen Preisen */
  const drei = () => r.mischen(paare(niveau)).reduce<{ w: Ware; p: number }[]>((l, x) => (l.length < 3 && l.every((y) => y.w !== x.w && y.p !== x.p) ? [...l, x] : l), [])
  const eins = drei()
  const zwei = drei().map((x) => ({ ...x, k: r.int(2, niveau === 'leicht' ? 5 : niveau === 'mittel' ? 7 : 9) }))
  const preise = zwei.map((x) => x.p)
  /* Das Schild, das übrig bleibt, zeigt einen typischen Fehler: den ganzen Preis statt den Preis pro Stück */
  const ganz = zwei.map((x) => x.k * x.p).sort((x, y) => x - y).find((x) => !preise.includes(x)) ?? 99
  const { w, p } = r.wahl(paare(niveau).filter((x) => x.p >= 4))
  const k = r.int(2, niveau === 'mittel' ? 5 : 6)
  const weniger = r.int(1, niveau === 'leicht' ? 2 : 3)
  const neu = niveau === 'leicht' ? p - weniger : niveau === 'mittel' ? k * p : k * p - weniger
  const einW = w.ein === 'Ein' ? 'ein' : 'eine'
  return {
    rede: 'Auf deine Preisschilder schreibst du jetzt Terme. So sieht man den Preis für jede Anzahl n.', bildText: 'Waren mit Preisschildern',
    schreiben: {
      auftrag: 'Schreibe auf jedes Schild den passenden Term.', text: 'Wie viel kosten n Stück? Tippe direkt in die Schilder.',
      waren: eins.map((x) => ({ bild: x.w.bild, name: x.w.viele, info: [`1 Stück: ${x.p} Fr.`], kopf: 'n Stück', term: preisTerm(x.p) })),
      tipp: 'Schau nochmals auf den Preis für 1 Stück.', hinweise: ['Was hat in der Preismaschine vor dem n gestanden?', 'Schreibe den Preis pro Stück direkt vor das n, ohne Malzeichen.'],
      danach: `Die Terme sind ${eins.map((x) => preisTerm(x.p)).join(', ')}.`,
    },
    haengen: {
      auftrag: 'Welches Schild gehört zu welcher Ware?', text: 'Tippe ein Schild an und dann den Platz bei der Ware. Ein Schild bleibt übrig.',
      waren: zwei.map((x) => ({ bild: x.w.bild, name: x.w.viele, info: [`${x.k} Stück: ${x.k * x.p} Fr.`], kopf: 'n Stück', term: preisTerm(x.p) })), schilder: r.mischen([...preise, ganz].map(preisTerm)),
      tipp: 'Rechne zuerst aus, wie viel dort 1 Stück kostet.', hinweise: ['Was bedeutet die Zahl vor dem n?', 'Teile den Preis durch die Anzahl. So findest du den Preis für 1 Stück.'],
      danach: zwei.map((x) => `${x.w.viele}: ${x.k * x.p} ÷ ${x.k} = ${x.p}, also ${preisTerm(x.p)}.`).join(' '),
    },
    angebot: niveau === 'leicht' ? {
      auftrag: 'Schreibe das neue Schild.', text: `Heute kostet jedes Stück ${weniger} Franken weniger. Bisher stand auf dem Schild ${preisTerm(p)}.`,
      waren: [{ bild: w.bild, name: w.viele, info: [`bisher ${preisTerm(p)} Fr.`, `heute ${weniger} Fr. weniger pro Stück`], kopf: 'n Stück', term: preisTerm(neu) }],
      tipp: 'Rechne zuerst aus, wie viel 1 Stück heute kostet.', hinweise: ['Welche Zahl im Term ändert sich, wenn jedes Stück billiger wird?', `Bisher kostete ${einW} ${w.eins} ${p} Franken. Zieh davon ab, was es weniger kostet.`],
      danach: `Ein Stück kostet jetzt ${p} − ${weniger} = ${neu} Franken. Der Term ist ${preisTerm(neu)}.`,
    } : {
      auftrag: 'Schreibe das Schild für die Packungen.', text: `In jeder Packung sind ${k} ${w.viele}. Einzeln kostet ${einW} ${w.eins} ${p} Franken.${niveau === 'schwer' ? ` Jede Packung ist ${weniger} Franken billiger als die Stücke einzeln.` : ''} Wie viel kosten n Packungen?`,
      waren: [{ bild: w.bild, name: `Packung mit ${k} Stück`, info: [`1 Stück einzeln: ${p} Fr.`, ...(niveau === 'schwer' ? [`Packung: ${weniger} Fr. billiger`] : [])], kopf: 'n Packungen', term: preisTerm(neu) }],
      tipp: 'Hier zählt n die Packungen. Rechne zuerst aus, was 1 Packung kostet.', hinweise: ['Wofür steht n auf diesem Schild?', `Rechne zuerst ${k} ⋅ ${p}.${niveau === 'schwer' ? ' Zieh danach ab, was die Packung billiger ist.' : ''}`],
      danach: `Eine Packung kostet ${k} ⋅ ${p}${niveau === 'schwer' ? ` − ${weniger}` : ''} = ${neu} Franken. Der Term ist ${preisTerm(neu)}.`,
    },
    lob: 'Merke dir: Vor dem n steht immer, wie viel ein einziges Stück kostet.',
  }
}

/** Station p4: Doppelt so viele. Balken schätzen, rechnen, (ab mittel) den proportionalen Stand finden */
function doppelt(r: Zufall, niveau: Niveau): Doppelt {
  const { w, p } = r.wahl(paare(niveau))
  const a = niveau === 'leicht' ? r.int(3, 6) : niveau === 'mittel' ? r.int(4, 8) : r.int(6, 12)
  const schaetz = (faktor: number, wort: string) => ({
    faktor, text: `${stueck(w, faktor * a)} sind ${wort} so viele wie ${a}. Schiebe den Regler dorthin, wo der Preisbalken endet.`,
    tipp: `Der Balken muss ${wort} so lang sein wie der blaue.`, hinweise: [`Wie oft passen ${a} Stück in ${faktor * a} Stück?`, `Miss mit dem blauen Balken: Er passt ${faktor}-mal hinein.`],
    danach: `${wort[0].toUpperCase()}${wort.slice(1)} so viele kosten ${wort} so viel.`,
  })
  const [m1, m2] = niveau === 'mittel' ? [2, 4] : [3, 6]
  /* Vier Stände: einer proportional, einer mit Grundpreis, einer mit Rabatt, einer mit demselben Preis für alles */
  const [e, g, h, k] = [r.int(3, 9), r.int(2, 6), r.int(4, 8), r.int(12, 25)]
  const gut: [number, number] = [m1 * e, m2 * e]
  const preise = r.mischen<[number, number]>([gut, [g + m1 * 3, g + m2 * 3], [m1 * h, m2 * h - r.int(2, 5)], [k, k + 1]])
  return {
    ware: standWare(w, p), a, bildText: `Zwei Balken zeigen den Preis für ${a} und für mehr ${w.viele}`,
    rede: `Der blaue Balken zeigt, wie viel ${a} ${w.viele} kosten.${niveau === 'leicht' ? ' Wie lang wird der Balken, wenn jemand mehr kauft?' : ' Wächst der Preis genauso mit wie die Anzahl, nennt man das proportional.'}`,
    auftrag: 'Schätze die Länge des Balkens.',
    schaetzen: [schaetz(2, 'doppelt'), schaetz(3, 'dreimal')],
    frage: { text: `${stueck(w, a)} kosten ${a * p} Franken. Wie viel kosten ${2 * a} ${w.viele}?`, felder: [{ vor: `${2 * a} ${w.viele} kosten `, richtig: 2 * a * p }], nach: ' Franken.', tipp: 'Der gelbe Balken ist doppelt so lang. Was heisst das für den Preis?', hinweise: [`Vergleiche die Anzahlen ${a} und ${2 * a}.`, `Rechne 2 ⋅ ${a * p}.`], danach: `2 ⋅ ${a * p} = ${2 * a * p} Franken.` },
    ...(niveau === 'leicht' ? {} : { staende: { text: 'Nur an einem Stand ist der Preis proportional zur Anzahl. Tippe ihn im Bild an.', mengen: [m1, m2] as [number, number], preise, richtig: preise.indexOf(gut), tipp: `${m2} Stück sind doppelt so viele wie ${m1}. Prüfe, wo der Preis auch doppelt so gross ist.`, hinweise: ['Was passiert bei proportional, wenn sich die Anzahl verdoppelt?', `Verdopple bei jedem Stand den Preis für ${m1} Stück.`], danach: `Proportional: ${m1} Stück kosten ${gut[0]} Franken, ${m2} Stück kosten ${gut[1]} Franken.` } }),
    term: niveau === 'leicht'
      ? { richtig: preisTerm(p), text: `Jetzt kauft jemand n ${w.viele}. Schreibe den Preis als Term.`, tipp: 'Rechne aus, wie viel 1 Stück kostet.', hinweise: ['Was musst du über 1 Stück wissen?', `Rechne ${a * p} ÷ ${a}.`], danach: `${a * p} ÷ ${a} = ${p}. Der Term ist ${preisTerm(p)}.` }
      : { richtig: preisTerm(e), text: `Wie viel kosten n Stück am Stand ${'ABCD'[preise.indexOf(gut)]}? Schreibe den Term.`, tipp: 'Rechne aus, wie viel an diesem Stand 1 Stück kostet.', hinweise: ['Was musst du über 1 Stück wissen?', `Rechne ${gut[0]} ÷ ${m1}.`], danach: `${gut[0]} ÷ ${m1} = ${e}. Der Term ist ${preisTerm(e)}.` },
    lob: niveau === 'leicht' ? 'Merke dir: Doppelt so viele Stück kosten doppelt so viel.' : 'Merke dir: Proportional heisst, doppelt so viele kosten doppelt so viel, dreimal so viele dreimal so viel.',
  }
}

/** Station p5: Fehler auf dem Zettel. Zeile finden, verbessern, Grund finden, auf schwer ein eigener Satz */
function zettelFehler(r: Zufall, niveau: Niveau): ZettelFehler {
  const { w, p } = r.wahl(paare(niveau))
  const name = r.wahl(NAMEN)
  const anzahlen = r.mischen(niveau === 'leicht' ? [2, 3, 5, 6, 7, 8, 10] : niveau === 'mittel' ? [4, 5, 6, 7, 8, 9, 10, 11, 12] : [6, 7, 8, 9, 11, 12, 13, 15, 20]).slice(0, niveau === 'leicht' ? 4 : 5).sort((x, y) => x - y)
  const falschePreise = (m: number) => [m + p, (m - 1) * p, (m + 1) * p, 2 * m * p]
  /* Nur Zeilen, bei denen man den Grund eindeutig erkennt */
  const moeglich = anzahlen.map((_, i) => i).filter((i) => new Set([...falschePreise(anzahlen[i]), anzahlen[i] * p]).size === 5)
  const falsch = r.wahl(moeglich.length ? moeglich : [anzahlen.length - 1])
  const m = anzahlen[falsch]
  const art = r.int(0, 3)
  const gruende = ['Anzahl und Preis wurden mit + statt mit ⋅ gerechnet.', 'Es wurde ein Stück zu wenig gerechnet.', 'Es wurde ein Stück zu viel gerechnet.', 'Der Preis wurde doppelt gerechnet.']
  const antworten = r.mischen([...gruende])
  const weg = [`${m} + ${p} = ${m + p}`, `${m - 1} ⋅ ${p} = ${(m - 1) * p}`, `${m + 1} ⋅ ${p} = ${(m + 1) * p}`, `2 ⋅ ${m * p} = ${2 * m * p}`][art]
  return {
    ware: standWare(w, p), zeilen: anzahlen.map((k, i) => ({ anzahl: k, preis: i === falsch ? falschePreise(m)[art] : k * p })), falsch,
    bildText: 'Ein Kassenzettel mit mehreren Zeilen, eine davon ist falsch',
    rede: `${name} hat heute am Stand geholfen und die Preise von Hand aufgeschrieben. Eine Zeile auf dem Zettel stimmt nicht. Mit einem Term kannst du alle Zeilen nachprüfen.`, auftrag: 'Schreibe zuerst den Term.',
    term: { richtig: preisTerm(p), text: `Wie viel kosten n ${w.viele}?`, tipp: 'Schau im Bild, wie viel 1 Stück kostet.', hinweise: ['Welche Zahl gilt für jedes einzelne Stück?', 'Der Preis pro Stück steht direkt vor dem n.'], danach: `Der Term ist ${preisTerm(p)}.` },
    finden: { text: 'Prüfe jede Zeile mit deinem Term. Tippe im Bild die falsche Zeile an.', tipp: 'Diese Zeile stimmt. Prüfe auch die anderen.', hinweise: ['Welche Zahl in der Zeile gehört an die Stelle von n?', 'Setze in jeder Zeile die Anzahl für n ein und vergleiche mit dem Preis.'], danach: `Die Zeile «${m} ${w.viele}» ist falsch.` },
    frage: { text: 'Verbessere die Zeile.', felder: [{ vor: `${stueck(w, m)} kosten `, richtig: m * p }], nach: ' Franken.', tipp: `Rechne ${m} ⋅ ${p}.`, hinweise: ['Rechne Anzahl ⋅ Preis pro Stück.'], danach: `Richtig ist ${m} ⋅ ${p} = ${m * p} Franken.` },
    grund: { text: `Wie ist ${name} auf ${falschePreise(m)[art]} Franken gekommen?`, antworten, richtig: antworten.indexOf(gruende[art]), tipp: 'Probiere aus, welche Rechnung genau diese falsche Zahl ergibt.', hinweise: ['Ist die falsche Zahl zu klein oder zu gross?', 'Rechne jede Antwort durch und vergleiche mit der falschen Zahl.'], danach: `${name} hat so gerechnet: ${weg}.` },
    ...(niveau === 'schwer' ? { frei: { aufgabe: `Der Preis am Stand heisst als Term ${preisTerm(p)}. Was bedeuten die ${p} und das n? Erkläre mit eigenen Worten.`, muster: `${p} ist der Preis in Franken für ${w.ein === 'Ein' ? 'ein' : 'eine'} ${w.eins}. n ist die Anzahl ${w.viele}, die jemand kauft.`, vergleich: 'Sagt dein Satz dasselbe? Achte darauf, dass du beides erklärst.' } } : {}),
    lob: 'Merke dir: Ein Term gilt für jede Zeile. Du setzt nur die Anzahl für n ein.',
  }
}

const TITEL_1 = ['An der Kasse', 'Die Preismaschine', 'Preisschilder schreiben', 'Doppelt so viele', 'Fehler auf dem Zettel']
const ZUSAMMEN_1 = ['Kostet jedes Stück gleich viel, rechnest du Anzahl ⋅ Preis pro Stück.', 'Für n Stück zu 3 Franken heisst der Term 3n. Die 3 ist der Preis pro Stück, n ist die Anzahl.']

/* ====================== Schritt 2: Grundpreis und Preis pro Stück (Lernziel tv-3-7) ====================== */
const GRUND: Record<Niveau, [number, number]> = { leicht: [3, 8], mittel: [4, 12], schwer: [8, 25] }
/** Grundpreis, der nie gleich gross ist wie der Preis pro Stück (sonst sieht man nicht, welche Zahl gemeint ist) */
const grundZu = (r: Zufall, niveau: Niveau, p: number) => { const g = r.int(...GRUND[niveau]); return g === p ? g + 1 : g }
const termMit = (p: number, g: number) => `${p}n+${g}`

/** Station g1: Der Stand auf Rädern. Kassenzettel mit Lieferung */
function lieferwagen(r: Zufall, niveau: Niveau, q: Zufall): Kasse {
  const { w, p } = q.wahl(paare(niveau))
  const g = grundZu(q, niveau, p)
  const kunde = r.wahl(NAMEN)
  const a = r.int(3, niveau === 'leicht' ? 5 : 6)
  const m = niveau === 'leicht' ? r.int(8, 10) : niveau === 'mittel' ? r.int(9, 14) : r.int(12, 20)
  const x0 = niveau === 'mittel' ? r.int(6, 8) : r.int(11, 18)
  const x = x0 === p || x0 === g ? x0 + 4 : x0
  const total = x * p + g
  const fragen: Kasse['fragen'] = [{
    text: `Eine Schule bestellt ${m} ${w.viele}. Schreibe den Zettel kurz.`,
    felder: [{ vor: '', richtig: m }, { vor: ' ⋅ ', richtig: p }, { vor: ' + ', richtig: g }, { vor: ' = ', richtig: m * p + g }], nach: ' Franken',
    tipp: 'Zuerst Anzahl ⋅ Preis pro Stück, dann kommt die Lieferung einmal dazu.', hinweise: ['Welche Zeile gibt es viele Male, welche nur einmal?', 'Rechne Anzahl ⋅ Preis pro Stück und zähle die Lieferung dazu.'],
    danach: `${m} ⋅ ${p} + ${g} = ${m * p + g} Franken.`, zettel: { anzahl: m, total: null },
  }]
  if (niveau !== 'leicht') fragen.push({
    text: `Hier ist die Anzahl verwischt. Das Total ist ${total} Franken, mit Lieferung. Wie viele ${w.viele} waren es?`,
    felder: [{ vor: 'Es waren ', richtig: x }], nach: ` ${w.viele}.`, tipp: 'Im Total steckt auch die Lieferung. Zieh sie zuerst ab.', hinweise: ['Welcher Teil vom Total ist nur für die Ware?', `Rechne zuerst ${total} − ${g}.`],
    danach: `${total} − ${g} = ${x * p} und ${x * p} ÷ ${p} = ${x}.`, zettel: { anzahl: null, total },
  })
  return {
    ware: standWare(w, p), lieferung: g, kunde, anzahl: a, bildText: 'Dein Lieferwagen und ein Kassenzettel mit Lieferung',
    rede: `Jetzt nimmst du selbst eine Bestellung an. Die Lieferung kostet einmal ${g} Franken, egal wie viel jemand bestellt. ${kunde} bestellt ${a} ${w.viele} zu ${p} Franken.`,
    auftrag: `Lade ${a} ${w.viele} in den Lieferwagen und rechne das Total aus.`,
    legen: { text: 'Welche Zeile auf dem Zettel wächst mit, welche bleibt gleich?', felder: [{ vor: 'Total: ', richtig: a * p + g }], nach: ' Franken', tipp: 'Rechne die Ware aus und zähle die Lieferung dazu.', hinweise: ['Was steht auf dem Zettel ausser der Ware noch?', 'Rechne zuerst alle Zeilen mit der Ware zusammen.'], danach: `${a} ⋅ ${p} + ${g} = ${a * p + g} Franken.` },
    dazu: { text: `${kunde} nimmt doch noch ${w.ein === 'Eine' ? 'eine' : 'ein'} ${w.eins} mehr. Wie viel kostet es jetzt?`, felder: [{ vor: 'Total: ', richtig: (a + 1) * p + g }], nach: ' Franken', tipp: 'Der Wagen fährt trotzdem nur einmal. Was kommt also neu dazu?', hinweise: ['Vergleiche den Zettel mit vorher: Welche Zeile ist neu?', 'Die Lieferung ändert sich nicht.'], danach: `Es kommen nur ${p} Franken dazu: ${a * p + g} + ${p} = ${(a + 1) * p + g} Franken.` },
    fragen, lob: 'Merke dir: Die Lieferung bezahlst du einmal, die Ware für jedes Stück.',
  }
}

/** Station g2: Der Preisturm */
function turm(r: Zufall, niveau: Niveau, q: Zufall): Turm {
  const { w, p } = q.wahl(paare(niveau))
  const g = grundZu(q, niveau, p)
  const [a, b, c] = r.mischen(niveau === 'leicht' ? [2, 3, 4, 5] : [3, 4, 5, 6, 7])
  const kunde = r.wahl(NAMEN)
  return {
    ware: standWare(w, p), grund: g, bildText: 'Klötze für Lieferung und Ware, daneben der Platz für den Turm',
    rede: `Der Preis einer Bestellung sieht aus wie ein Turm aus Klötzen. Die Lieferung kostet ${g} Franken, ${w.ein === 'Ein' ? 'ein' : 'eine'} ${w.eins} kostet ${p} Franken. Je teurer etwas ist, desto höher ist sein Klotz.`,
    auftrag: `Baue den Turm für ${stueck(w, a)} mit Lieferung.`,
    bauen: { stueck: a, text: 'Tippe die Klötze an, die du brauchst.', tipp: '', hinweise: ['Wie oft fährt der Lieferwagen? Wie viele Stück sind bestellt?', 'Jeder Turm hat genau einen Klotz für die Lieferung.'], danach: `Ein Klotz Lieferung und ${a} Klötze Ware: ${g} + ${a} ⋅ ${p} = ${a * p + g} Franken.` },
    frage: { stueck: b, text: `Das ist der Turm für ${stueck(w, b)}. Wie viele Franken ist er hoch?`, felder: [{ vor: 'Er ist ', richtig: b * p + g }], nach: ' Franken hoch.', tipp: 'Rechne die Klötze der Ware aus und zähle die Lieferung dazu.', hinweise: ['Wie viele gleiche Klötze siehst du?', `Rechne zuerst ${b} ⋅ ${p}.`], danach: `${b} ⋅ ${p} + ${g} = ${b * p + g} Franken.` },
    betrag: { stueck: c, franken: c * p + g, text: `${kunde} bezahlt ${c * p + g} Franken mit Lieferung. Baue diesen Turm.`, tipp: '', hinweise: ['Beginne mit dem Klotz, der in jedem Turm steckt.', `Rechne ${c * p + g} − ${g}. Wie viele Klötze zu ${p} Franken passen hinein?`], danach: `${g} + ${c} ⋅ ${p} = ${c * p + g} Franken: Es sind ${c} ${w.viele}.` },
    term: { richtig: termMit(p, g), text: `Jetzt bestellt jemand n ${w.viele}. Schreibe den Preis als Term.`, tipp: 'Im Turm stecken n Klötze Ware und ein Klotz Lieferung.', hinweise: ['Wie viele Klötze Ware hat der Turm bei n Stück?', `Schreibe zuerst den Preis für n ${w.viele}, dann + und die Lieferung.`], danach: `Der Term ist ${termMit(p, g)}.` },
    lob: `Merke dir: ${termMit(p, g)} heisst: ${p} Franken für jedes Stück und einmal ${g} Franken.`,
  }
}

/** Station g3: Die Preismaschine mit Zusatz */
function maschineMitGrund(r: Zufall, niveau: Niveau, q: Zufall): Maschine {
  const { w, p } = q.wahl(paare(niveau))
  const g = grundZu(q, niveau, p)
  const p2 = r.wahl(paare(niveau).map((x) => x.p).filter((x) => x !== p))
  const g2 = grundZu(r, niveau, p2)
  const m = niveau === 'leicht' ? r.int(6, 10) : niveau === 'mittel' ? r.int(8, 15) : r.int(12, 20)
  const karten = (pp: number, gg: number) => r.mischen(['n', '+', String(pp), String(gg), String(pp + gg), ...(niveau === 'schwer' ? [String(pp + 1 === gg ? pp + 2 : pp + 1)] : [])])
  return {
    ware: standWare(w, p), bildText: 'Eine Maschine: Oben kommt die Anzahl hinein, unten der Preis mit Lieferung heraus',
    rede: `Deine Preismaschine soll jetzt auch die Lieferung mitrechnen. ${w.ein} ${w.eins} kostet ${p} Franken, die Lieferung kostet einmal ${g} Franken.`, auftrag: 'Baue den Term für die Maschine.',
    bau: { text: 'Tippe Kärtchen an, damit für jede Anzahl der richtige Preis mit Lieferung herauskommt.', preis: p, grund: g, karten: karten(p, g), proben: [1, 2, 5], hinweise: ['Welcher Teil ändert sich mit der Anzahl, welcher bleibt gleich?', 'Baue zuerst den Preis für n Stück. Danach kommt die Lieferung dazu.'], danach: `Der Term ${termMit(p, g)} stimmt für jede Anzahl.` },
    vorhersage: { n: m, text: `Jetzt kommen ${m} ${w.viele} hinein. Was zeigt die Maschine an? Rechne zuerst selbst.`, felder: [{ vor: 'Der Preis ist ', richtig: m * p + g }], nach: ' Franken.', tipp: 'Rechne zuerst ⋅, dann +.', hinweise: ['Setze die Anzahl an die Stelle von n.', `Rechne zuerst ${p} ⋅ ${m}.`], danach: `n = ${m}: ${p} ⋅ ${m} + ${g} = ${m * p + g} Franken.` },
    raetsel: { text: 'Der Nachbarstand liefert auch. Finde aus den Preisen seinen Term heraus.', preis: p2, grund: g2, karten: karten(p2, g2), proben: [1, 2, 3], hinweise: ['Um wie viel steigt der Preis, wenn ein Stück dazukommt?', 'Das ist der Preis pro Stück. Zieh ihn vom Preis für 1 Stück ab. Was übrig bleibt, ist die Lieferung.'], danach: `Am Nachbarstand kostet ein Stück ${p2} Franken und die Lieferung ${g2} Franken: ${termMit(p2, g2)}.` },
    lob: 'Merke dir: Die Zahl vor dem n gehört zu jedem Stück. Die Zahl nach dem + bezahlst du nur einmal.',
  }
}

/** Situationen ausserhalb des Stands: Grundpreis, «pro» was, Text */
const SITUATIONEN = [
  { grund: 'Eintritt', pro: 'Preis pro Getränk', anzahl: 'Anzahl Getränke', einzeln: 'jedes Getränk', text: (p: number, g: number) => `Im Jugendhaus kostet der Eintritt ${g} Franken und jedes Getränk ${p} Franken.` },
  { grund: 'Grundgebühr', pro: 'Preis pro Stunde', anzahl: 'Anzahl Stunden', einzeln: 'jede Stunde', text: (p: number, g: number) => `Ein Velo mieten kostet ${g} Franken Grundgebühr und ${p} Franken pro Stunde.` },
  { grund: 'Schuhmiete', pro: 'Preis pro Runde', anzahl: 'Anzahl Runden', einzeln: 'jede Runde', text: (p: number, g: number) => `Beim Bowling kostet die Schuhmiete ${g} Franken und jede Runde ${p} Franken.` },
  { grund: 'Startgeld', pro: 'Preis pro Fahrt', anzahl: 'Anzahl Fahrten', einzeln: 'jede Fahrt', text: (p: number, g: number) => `Auf der Rodelbahn kostet der Schlitten ${g} Franken Startgeld und jede Fahrt ${p} Franken.` },
]
/** Station g4: Was bedeutet was? Schilder an den Term hängen */
function schilder(r: Zufall, niveau: Niveau): Schilder {
  const [s1, s2] = r.mischen([...SITUATIONEN])
  const zahlen = () => { const p = r.int(...PREIS[niveau]); return { p, g: grundZu(r, niveau, p) } }
  const [z1, z2] = [zahlen(), zahlen()]
  const aufgabe = (s: (typeof SITUATIONEN)[number], p: number, g: number, umgekehrt: boolean, text: string): Schilder['situationen'][number]['aufgabe'] => {
    const richtig = [s.pro, s.anzahl, s.grund]
    const alle = r.mischen([...richtig, 'gesamter Preis'])
    const nr = (x: string) => alle.indexOf(x)
    const mitN = [{ t: String(p), schild: nr(s.pro) }, { t: 'n', schild: nr(s.anzahl) }]
    const fest = { t: String(g), schild: nr(s.grund) }
    return { text, schilder: alle, teile: umgekehrt ? [fest, ...mitN] : [...mitN, fest], tipp: 'Welche Zahl steht direkt vor dem n?', hinweise: [`Was bezahlt man nur einmal, was für ${s.einzeln}?`, 'Die Zahl direkt vor dem n gehört zu jedem einzelnen.'], danach: `${p} ist der ${s.pro}, n ist die ${s.anzahl}, ${g} bezahlt man einmal (${s.grund}).` }
  }
  const neu = niveau === 'leicht' ? z2.p + 1 : z2.p + r.int(1, 3)
  const neuG = z2.g + r.int(2, 5)
  const beide = niveau !== 'leicht'
  const richtigNeu = beide ? termMit(neu, neuG) : termMit(z2.p, neuG)
  return {
    rede: 'Solche Terme gibt es nicht nur am Marktstand. An jedem Teil des Terms hängt ein Schild, das sagt, was er bedeutet.', auftrag: 'Hänge die Schilder an den richtigen Teil.', bildText: 'Ein Term, an jedem Teil hängt ein Schild',
    situationen: [
      { text: s1.text(z1.p, z1.g), aufgabe: aufgabe(s1, z1.p, z1.g, false, 'Tippe ein Schild an und dann den Teil im Term. Ein Schild bleibt übrig.') },
      { text: s2.text(z2.p, z2.g), aufgabe: aufgabe(s2, z2.p, z2.g, true, 'Eine neue Situation. Achtung, der Term ist anders aufgeschrieben.') },
    ],
    aendern: { richtig: richtigNeu, text: beide ? `Alles wird teurer: ${s2.grund} neu ${neuG} Franken, ${s2.pro} neu ${neu} Franken. Wie heisst der Term jetzt?` : `Neu kostet ${s2.grund === 'Startgeld' ? 'das' : s2.grund === 'Eintritt' ? 'der' : 'die'} ${s2.grund} ${neuG} Franken. Alles andere bleibt gleich. Wie heisst der Term jetzt?`, tipp: 'Welcher Teil des Terms gehört zu dem, was teurer wird?', hinweise: ['Schau die Schilder an: Welche Zahl musst du ändern?', 'Der Aufbau bleibt gleich, nur die Zahlen ändern sich.'], danach: `Der neue Term ist ${richtigNeu}.` },
    ...(niveau === 'schwer' ? { frei: { aufgabe: `Jemand schreibt für die erste Situation ${z1.p + z1.g}n statt ${termMit(z1.p, z1.g)}. Erkläre mit eigenen Worten, was daran falsch ist.`, muster: `Bei ${z1.p + z1.g}n bezahlt man auch die ${z1.g} Franken (${s1.grund}) jedes Mal. Man bezahlt sie aber nur einmal.`, vergleich: 'Sagt dein Satz dasselbe? Achte darauf, dass du sagst, was man nur einmal bezahlt.' } } : {}),
    lob: 'Merke dir: Die Zahl vor dem n gehört zu jedem einzelnen Stück, die Zahl ohne n bezahlt man einmal. Die Reihenfolge ist egal.',
  }
}

/** Station g5: Dein eigenes Angebot */
function angebot(r: Zufall, niveau: Niveau): Angebot {
  const p = r.int(...PREIS[niveau])
  const g = grundZu(r, niveau, p)
  const k = niveau === 'leicht' ? r.int(3, 6) : niveau === 'mittel' ? r.int(5, 9) : r.int(8, 15)
  const kunde = r.wahl(NAMEN)
  const term = termMit(p, g)
  return {
    waren: r.mischen([...WAREN]).map((w) => standWare(w, 0)), gruende: ['Lieferung', 'Verpackung', 'Kärtchen'], preis: p, grund: g, bildText: 'Ein Preisschild zum Ausfüllen',
    rede: 'Jetzt bist du Chefin oder Chef. Du bekommst einen Term und schreibst das Preisschild dazu. Was du verkaufst, darfst du selbst wählen.', auftrag: `Schreibe ein Preisschild, das zum Term ${term} passt.`,
    schild: { text: 'Wähle zuerst, was du verkaufst und wofür der Grundpreis ist. Trage dann die Preise ein.', tipp: 'Welche Zahl steht vor dem n? Sie gehört zu jedem Stück.', hinweise: ['Eine Zahl gilt für jedes Stück, die andere nur einmal.', 'Die Zahl ohne n ist der Grundpreis.'], danach: `Zum Term ${term} gehören ${p} Franken pro Stück und ${g} Franken Grundpreis.` },
    kunde: { anzahl: k, text: `${kunde} liest dein Schild und kauft ${k} Stück. Wie viel kostet das?`, felder: [{ vor: 'Es kostet ', richtig: k * p + g }], nach: ' Franken.', tipp: 'Setze die Anzahl für n ein. Rechne zuerst ⋅, dann +.', hinweise: ['Wofür steht n in deinem Term?', `Rechne zuerst ${p} ⋅ ${k}.`], danach: `${p} ⋅ ${k} + ${g} = ${k * p + g} Franken.` },
    eigenes: { text: 'Erfinde jetzt ein ganz eigenes Angebot und schreibe den Term dazu.', tipp: 'Schreibe den Preis pro Stück vor das n und den Grundpreis mit + dahinter.', hinweise: ['Welche deiner Zahlen gilt für jedes Stück?', 'Vergleiche mit dem ersten Preisschild und seinem Term.'], danach: '' },
    lob: 'Merke dir: Aus einem Preisschild wird ein Term, und aus einem Term wird ein Preisschild.',
  }
}

const TITEL_2 = ['Der Stand auf Rädern', 'Der Preisturm', 'Die Maschine mit Zusatz', 'Was bedeutet was?', 'Dein eigenes Angebot']
const ZUSAMMEN_2 = ['Ein Preis kann zwei Teile haben: einen Grundpreis, den du einmal bezahlst, und einen Preis pro Stück.', 'Im Term 3n+4 ist 3 der Preis pro Stück, n die Anzahl und 4 der Grundpreis.']

/* ====================== Schritt 3: Preis und Anzahl berechnen (Lernziel tv-3-8) ====================== */
const MENGE: Record<Niveau, [number, number]> = { leicht: [4, 8], mittel: [6, 12], schwer: [9, 16] }
const mitGrund = (r: Zufall, niveau: Niveau) => { const { w, p } = r.wahl(paare(niveau).filter((x) => x.p >= 3)); return { w, p, g: grundZu(r, niveau, p) } }

/** Station r1: Was kostet das? Anzahl im Satz finden, für n einsetzen, rechnen */
function kunden(r: Zufall, niveau: Niveau, q: Zufall): Kunden {
  const { w, p, g } = mitGrund(q, niveau)
  const namen = r.mischen([...NAMEN])
  const [n1, n2] = r.mischen(Array.from({ length: MENGE[niveau][1] - MENGE[niveau][0] + 1 }, (_, i) => MENGE[niveau][0] + i))
  const alter = r.wahl([11, 12, 13, 14, 15].filter((x) => x !== n1))
  const geld = Math.ceil((p * n2 + g + 1) / 50) * 50
  const [kinder, jedes] = [r.int(3, niveau === 'leicht' ? 4 : 6), r.int(2, 3)]
  const letztes = niveau === 'mittel' ? r.int(4, 7) : r.int(6, 11)
  const hin = ['Welche Zahl sagt, wie viele Stück es sind?', `Diese Zahl kommt an die Stelle von n. Rechne zuerst ${p} ⋅ Anzahl.`]
  const danach = (n: number) => `n = ${n}: ${p} ⋅ ${n} + ${g} = ${p * n + g} Franken.`
  const lies = `Nicht jede Zahl im Satz ist die Anzahl ${w.viele}. Lies nochmals.`
  return {
    ware: standWare(w, p), grund: g, bildText: 'Kundinnen und Kunden stehen vor deinem Stand Schlange, darüber hängt das Preisschild',
    rede: `Vor deinem Stand hat sich eine Schlange gebildet. Auf dem Schild steht der Term ${termMit(p, g)}. Damit rechnest du jeden Preis aus.`, auftrag: `Was bezahlt ${namen[0]}?`,
    kunden: [
      { name: namen[0], antippen: true, n: n1, sagt: ['Ich bin ', alter, ' Jahre alt und bestelle ', n1, ` ${w.viele}.`], text: 'Tippe im Satz im Bild die Zahl an, die für n steht. Rechne dann.', tipp: lies, hinweise: hin, danach: danach(n1) },
      { name: namen[1], antippen: true, n: n2, sagt: ['Ich habe ', geld, ' Franken dabei und möchte ', n2, ` ${w.viele}.`], text: 'Tippe die Zahl für n an und rechne.', tipp: lies, hinweise: hin, danach: danach(n2) },
      { name: namen[2], antippen: false, n: kinder * jedes, sagt: [`Wir sind ${kinder} Kinder. Jedes möchte ${jedes} ${w.viele}.`], text: 'Diesmal steht die Anzahl nicht im Satz. Tippe sie selbst ein.', tipp: 'Rechne zuerst aus, wie viele Stück es zusammen sind.', hinweise: ['Wie viele Stück sind es zusammen?', `Rechne für n zuerst ${kinder} ⋅ ${jedes}.`], danach: danach(kinder * jedes) },
      ...(niveau === 'leicht' ? [] : [{ name: namen[3], antippen: false, n: 2 * letztes, sagt: [`Letztes Mal habe ich ${letztes} ${w.viele} bestellt. Heute nehme ich doppelt so viele.`], text: 'Finde zuerst heraus, wie viele Stück es heute sind.', tipp: 'Gefragt ist die Anzahl von heute, nicht die vom letzten Mal.', hinweise: ['Verdoppelt sich die Anzahl oder der Preis?', `Rechne für n zuerst 2 ⋅ ${letztes}.`], danach: danach(2 * letztes) }]),
    ],
    lob: 'Merke dir: Für n setzt du die Anzahl ein. Dann rechnest du zuerst ⋅ und danach +.',
  }
}

/** Station r2: Die Maschine rückwärts */
function rueckmaschine(r: Zufall, niveau: Niveau, q: Zufall): Rueckmaschine {
  const { w, p, g } = mitGrund(q, niveau)
  const [n1, n2, n3] = r.mischen(Array.from({ length: MENGE[niveau][1] - MENGE[niveau][0] + 1 }, (_, i) => MENGE[niveau][0] + i))
  const p2 = r.wahl(paare(niveau).map((x) => x.p).filter((x) => x >= 3 && x !== p))
  const g2 = grundZu(r, niveau, p2)
  const [t2, t3] = [p * n2 + g, p2 * n3 + g2]
  /* Drei mögliche Preise und einer, bei dem rückwärts keine ganze Anzahl herauskommt */
  const ks = r.mischen([3, 4, 5, 6, 7, 8, 9]).slice(0, 4)
  const falsch = p2 * ks[3] + g2 + r.int(1, p2 - 1)
  const preise = r.mischen([...ks.slice(0, 3).map((k) => p2 * k + g2), falsch])
  return {
    ware: standWare(w, p), grund: g, bildText: 'Oben läuft die Maschine vorwärts von der Anzahl zum Preis, unten rückwärts vom Preis zur Anzahl',
    rede: `Auf einem Zettel steht nur noch der Preis: ${p * n1 + g} Franken. Wie viele ${w.viele} waren es? Dafür muss die Preismaschine rückwärts laufen.`, auftrag: 'Baue die Maschine, die rückwärts läuft.',
    bauen: { n: n1, karten: r.mischen([`− ${g}`, `÷ ${p}`, `+ ${g}`, `⋅ ${p}`]), text: 'Tippe zwei Kärtchen an. Das erste kommt gleich neben den Preis.', tipp: 'Rückwärts brauchst du die umgekehrten Rechnungen. Was macht + rückgängig, was macht ⋅ rückgängig?', tippReihenfolge: 'Die Rechnungen stimmen, aber die Reihenfolge nicht. Was hat die Maschine vorwärts zuletzt gemacht?', hinweise: ['Vorwärts kommt die Lieferung ganz am Schluss dazu. Was musst du also zuerst wegnehmen?', 'Zu + gehört −, zu ⋅ gehört ÷.'], danach: `${p * n1 + g} − ${g} = ${p * n1} und ${p * n1} ÷ ${p} = ${n1}. Es waren ${n1} ${w.viele}.` },
    rechnen: { n: n2, text: `Auf einem anderen Zettel steht ${t2} Franken. Rechne selbst rückwärts.`, felder: [{ vor: `${t2} − ${g} = `, richtig: p * n2 }, { vor: '. Das sind ', richtig: n2 }], nach: ` ${w.viele}.`, tipp: 'Rechne zuerst −, dann ÷. Teile durch den Preis pro Stück.', hinweise: ['Was bleibt für die Ware übrig, wenn die Lieferung weg ist?', `Teile das erste Ergebnis durch ${p}.`], danach: `${t2} − ${g} = ${p * n2} und ${p * n2} ÷ ${p} = ${n2}.` },
    andere: { n: n3, preis: p2, grund: g2, text: `Am Nachbarstand gilt der Term ${termMit(p2, g2)}. Jemand bezahlt dort ${t3} Franken. Wie viele Stück sind das?`, felder: [{ vor: 'Es sind ', richtig: n3 }], nach: ' Stück.', tipp: 'Zieh zuerst die Lieferung ab und teile dann durch den Preis pro Stück.', hinweise: ['Welche Zahl im Term bezahlt man nur einmal?', `Rechne zuerst ${t3} − ${g2}.`], danach: `${t3} − ${g2} = ${p2 * n3} und ${p2 * n3} ÷ ${p2} = ${n3} Stück.` },
    ...(niveau === 'leicht' ? {} : { unmoeglich: { preise, richtig: preise.indexOf(falsch), text: 'Welchen Preis kann es am Nachbarstand nicht geben?', tipp: 'Diesen Preis gibt es: Rückwärts kommt eine ganze Anzahl heraus.', hinweise: ['Kann man ein halbes Stück kaufen?', `Zieh von jedem Preis ${g2} ab. Welche Zahl kann man nicht durch ${p2} teilen?`], danach: `${falsch} − ${g2} = ${falsch - g2}. Das kann man nicht ohne Rest durch ${p2} teilen.` } }),
    lob: 'Merke dir: Rückwärts nimmst du zuerst den Grundpreis weg und teilst dann durch den Preis pro Stück.',
  }
}

/** Station r3: Das Budget */
function budget(r: Zufall, niveau: Niveau): Budget {
  const { w, p, g } = mitGrund(r, niveau)
  const [a, b] = r.mischen(Array.from({ length: MENGE[niveau][1] - MENGE[niveau][0] + 1 }, (_, i) => MENGE[niveau][0] + i))
  const rest = r.int(1, p - 1)
  const geld = p * a + g + rest
  const geld2 = p * b + g + r.int(1, p - 1)
  const [k1, k2] = r.mischen([...NAMEN])
  const gut = 'Die Lieferung muss man auch noch bezahlen. Man zieht sie zuerst vom Geld ab.'
  const antworten = r.mischen([gut, 'Die Lieferung bezahlt man für jedes Stück. Man zieht sie jedes Mal ab.', `Man muss ⋅ rechnen statt ÷, also ${geld} ⋅ ${p}.`, 'Man muss die Lieferung zuerst zum Geld dazuzählen.'])
  return {
    ware: standWare(w, p), grund: g, geld, bildText: 'Ein Balken zeigt, wie viel vom Geld gebraucht wird',
    rede: `${k1} hat ${geld} Franken und möchte so viele ${w.viele} wie möglich bestellen. Der Term für den Preis ist ${termMit(p, g)}.`, auftrag: `Für wie viele ${w.viele} reichen ${geld} Franken höchstens?`,
    probieren: { n: a, text: 'Rechne zuerst, dann stelle die Anzahl ein.', tipp: '', hinweise: ['Welcher Teil vom Geld ist schon für die Lieferung weg?', `Rechne ${geld} − ${g}. Wie oft hat ${p} darin Platz?`], danach: `${geld} − ${g} = ${geld - g}. Darin hat ${p} genau ${a}-mal Platz: Es reicht für ${a} ${w.viele}.` },
    rest: { text: `${k1} bestellt so viele ${w.viele} wie möglich. Wie viel Geld bleibt übrig?`, felder: [{ vor: 'Es bleiben ', richtig: rest }], nach: ' Franken.', tipp: 'Rechne mit dem Term aus, was die Bestellung kostet, und zieh das vom Geld ab.', hinweise: ['Wie viel kostet die Bestellung zusammen mit der Lieferung?', `Setze die Anzahl in den Term ein und zieh das Ergebnis von ${geld} ab.`], danach: `${p} ⋅ ${a} + ${g} = ${geld - rest} und ${geld} − ${geld - rest} = ${rest} Franken.` },
    zweites: { text: `${k2} hat ${geld2} Franken. Für wie viele ${w.viele} reicht das höchstens?`, felder: [{ vor: 'Es reicht für ', richtig: b }], nach: ` ${w.viele}.`, tipp: 'Zieh zuerst die Lieferung ab. Schau dann, wie oft der Preis pro Stück hineinpasst.', hinweise: ['Gehe gleich vor wie beim ersten Budget.', `Rechne zuerst ${geld2} − ${g}.`], danach: `${geld2} − ${g} = ${geld2 - g}. Darin hat ${p} genau ${b}-mal Platz.` },
    ...(niveau === 'mittel' ? { warum: { antworten, richtig: antworten.indexOf(gut), text: `Warum rechnet man bei ${k1} nicht einfach ${geld} ÷ ${p}?`, tipp: 'Überlege, wofür das Geld alles reichen muss.', hinweise: ['Was bezahlt man ausser der Ware noch?', 'Vergleiche mit dem goldenen Stück im Balken.'], danach: gut } } : {}),
    ...(niveau === 'schwer' ? { frei: { aufgabe: `Jemand rechnet bei ${k1} einfach ${geld} ÷ ${p}. Erkläre mit eigenen Worten, was dabei vergessen geht.`, muster: `Von den ${geld} Franken gehen zuerst ${g} Franken für die Lieferung weg. Nur der Rest reicht für die ${w.viele}.`, vergleich: 'Sagt dein Satz dasselbe? Achte darauf, dass die Lieferung vorkommt.' } } : {}),
    lob: 'Merke dir: Zuerst den Grundpreis abziehen, dann teilen. Bleibt etwas übrig, rundest du ab.',
  }
}

/** Station r4: Welcher Term passt? Tabelle mit fehlenden Zahlen */
function termPasst(r: Zufall, niveau: Niveau): TermPasst {
  const { w, p, g } = mitGrund(r, niveau)
  const [z1, z2] = niveau === 'leicht' ? [2, 4] : r.wahl([[3, 5], [2, 5], [3, 6], [4, 7]])
  const [vor, rueck] = r.mischen([8, 9, 10, 11, 12, ...(niveau === 'schwer' ? [15, 20] : [])])
  const gut = termMit(p, g)
  const terme = r.mischen([gut, termMit(g, p), preisTerm(p + g), preisTerm(p)])
  const wert = (n: number) => p * n + g
  const hinRueck = (term: string): string[] => ['Setze zuerst die kleinste Zahl für n ein. Welche Terme bleiben übrig?', `Setze auch eine grössere Zahl ein. ${term}`]
  const a: TermTabelle = {
    titel: `Bestellungen: ${w.viele} mit Lieferung`, spalten: ['Anzahl n', 'Preis in Franken'], einheit: 'Franken', zeilen: [[1, wert(1)], [z1, wert(z1)], [z2, wert(z2)]],
    wahl: { terme, richtig: terme.indexOf(gut), text: 'Welcher Term passt zu allen Zeilen?', tipp: '', hinweise: hinRueck('Nur ein Term stimmt in jeder Zeile.'), danach: `Der Term ${gut} stimmt in jeder Zeile.` },
    luecken: [
      { n: vor, wert: wert(vor), fehlt: 'wert', text: `Berechne mit dem Term den Preis für ${vor} Stück.`, felder: [{ vor: `${vor} Stück kosten `, richtig: wert(vor) }], nach: ' Franken.', tipp: 'Setze die Anzahl für n ein. Rechne zuerst ⋅, dann +.', hinweise: ['Was steht im Term an der Stelle der Anzahl?', `Rechne zuerst ${p} ⋅ ${vor}.`], danach: `${p} ⋅ ${vor} + ${g} = ${wert(vor)} Franken.` },
      { n: rueck, wert: wert(rueck), fehlt: 'n', text: `Eine Bestellung kostet ${wert(rueck)} Franken. Wie viele Stück sind es?`, felder: [{ vor: 'Es sind ', richtig: rueck }], nach: ' Stück.', tipp: 'Rechne rückwärts: zuerst −, dann ÷.', hinweise: ['Musst du vorwärts oder rückwärts rechnen?', `Rechne zuerst ${wert(rueck)} − ${g}.`], danach: `${wert(rueck)} − ${g} = ${p * rueck} und ${p * rueck} ÷ ${p} = ${rueck} Stück.` },
    ],
  }
  const tabellen = [a]
  if (niveau !== 'leicht') {
    const v = r.int(3, niveau === 'mittel' ? 5 : 8)
    const k = r.int(6, 9)
    const start = v * 10 + r.int(2, 15)
    const gutT = `${start}−${v}n`
    const t2 = r.mischen([gutT, termMit(v, start), preisTerm(start - v), `${start}n−${v}`])
    const liter = (n: number) => start - v * n
    tabellen.push({
      titel: 'Ein Boot fährt los. Wie viel Benzin ist noch im Tank?', spalten: ['Stunden n', 'Liter im Tank'], einheit: 'Liter', zeilen: [[1, liter(1)], [3, liter(3)], [5, liter(5)]],
      wahl: { terme: t2, richtig: t2.indexOf(gutT), text: 'Jetzt nehmen die Zahlen ab. Welcher Term passt zu allen Zeilen?', tipp: '', hinweise: hinRueck('Wird das Ergebnis dabei kleiner, wie in der Tabelle?'), danach: `Der Term ${gutT} stimmt: Am Anfang sind ${start} Liter im Tank, jede Stunde braucht das Boot ${v} Liter.` },
      luecken: [niveau === 'mittel'
        ? { n: k, wert: liter(k), fehlt: 'wert', text: `Wie viele Liter sind nach ${k} Stunden noch im Tank?`, felder: [{ vor: 'Es sind noch ', richtig: liter(k) }], nach: ' Liter.', tipp: 'Rechne zuerst aus, wie viel Benzin das Boot bis dann braucht.', hinweise: ['Was musst du für n einsetzen?', `Rechne zuerst ${v} ⋅ ${k}.`], danach: `${start} − ${v} ⋅ ${k} = ${liter(k)} Liter.` }
        : { n: k, wert: liter(k), fehlt: 'n', text: `Im Tank sind noch ${liter(k)} Liter. Wie viele Stunden ist das Boot gefahren?`, felder: [{ vor: 'Es sind ', richtig: k }], nach: ' Stunden.', tipp: 'Finde zuerst heraus, wie viele Liter schon verbraucht sind.', hinweise: ['Wie viele Liter waren am Anfang im Tank?', `Rechne zuerst ${start} − ${liter(k)}.`], danach: `${start} − ${liter(k)} = ${v * k} Liter verbraucht, ${v * k} ÷ ${v} = ${k} Stunden.` }],
    })
  }
  return { bildText: 'Eine Tabelle mit Zahlen, zwei davon fehlen', rede: 'In der Tabelle stehen Bestellungen, aber zwei Zahlen fehlen. Findest du den Term dazu, kannst du die fehlenden Zahlen berechnen.', tabellen, lob: 'Merke dir: Ein Term passt nur, wenn er in jeder Zeile stimmt. Eine Zeile allein genügt nicht.' }
}

const TITEL_3 = ['Was kostet das?', 'Die Maschine rückwärts', 'Das Budget', 'Welcher Term passt?']
const ZUSAMMEN_3 = ['Den Preis berechnest du, indem du die Anzahl für n einsetzt: zuerst ⋅, dann +.', 'Die Anzahl findest du rückwärts: Zieh zuerst den Grundpreis ab und teile dann durch den Preis pro Stück.']

/* ====================== Schritt 4: Angebote vergleichen (Lernziel tv-3-9), nur mittel und schwer ====================== */
/** Zwei Stände, die bei einer ganzen Anzahl «gleich» genau gleich viel kosten. Einer hat den kleineren Preis pro Stück und den grösseren Grundpreis («billig») */
function zweiTarife(r: Zufall, niveau: Niveau, nichtGleich = 0): { staende: [Tarif, Tarif]; gleich: number; teurerStart: number } {
  const gleich = r.wahl((niveau === 'mittel' ? [4, 5, 6, 7, 8] : [6, 7, 8, 9, 10, 11]).filter((x) => x !== nichtGleich))
  const d = niveau === 'mittel' ? r.int(2, 3) : r.int(2, 4)
  const p = niveau === 'mittel' ? r.int(3, 6) : r.int(4, 9)
  const g = niveau === 'mittel' ? 0 : r.int(3, 9)
  const billig = { preis: p, grund: g + d * gleich }
  const ohne = { preis: p + d, grund: g }
  const teurerStart = r.int(0, 1)
  const [x, y] = teurerStart === 0 ? [billig, ohne] : [ohne, billig]
  return { staende: [{ name: 'Stand A', ...x }, { name: 'Stand B', ...y }], gleich, teurerStart }
}
const tarifTerm = (t: Tarif) => (t.grund ? termMit(t.preis, t.grund) : preisTerm(t.preis))
const kostet = (t: Tarif, n: number) => t.preis * n + t.grund
const rechnung = (t: Tarif, n: number) => `${t.preis} ⋅ ${n}${t.grund ? ` + ${t.grund}` : ''} = ${kostet(t, n)}`

/** Station v1: Zwei Stände */
function zweiStaende(r: Zufall, niveau: Niveau): ZweiStaende {
  /* Nur Waren, zu denen Preise zwischen 3 und 13 Franken passen */
  const w = r.wahl(WAREN.filter((x) => ['sandwich', 'poster', 'ticket', 'kerze'].includes(x.bild)))
  const { staende, gleich } = zweiTarife(r, niveau)
  const namen = r.mischen([...NAMEN])
  const mengen = r.mischen([r.int(2, gleich - 1), gleich + r.int(1, 5), gleich])
  return {
    ware: standWare(w, staende[0].preis), staende, bildText: 'Zwei Marktstände mit ihren Termen auf dem Preisschild',
    rede: `Jetzt hilfst du den Leuten selbst. Beide Stände verkaufen ${w.viele}, aber sie rechnen verschieden.`,
    auftrag: `${namen[0]} möchte ${stueck(w, mengen[0])}. Wo ist es günstiger?`,
    kunden: mengen.map((n, i) => {
      const [x, y] = staende.map((t) => kostet(t, n))
      return {
        name: namen[i], n, text: i === 0 ? 'Rechne beide Preise aus. Wähle dann den günstigeren Stand.' : `${namen[i]} möchte ${stueck(w, n)}. Wo ist es günstiger?`,
        tipp: 'Setze die Anzahl für n ein. Rechne zuerst ⋅, dann +.', hinweise: ['Genügt es, nur die Zahl vor dem n zu vergleichen?', `Setze in beide Terme n = ${n} ein und vergleiche die Ergebnisse.`],
        danach: `${namen[i]}: ${rechnung(staende[0], n)} und ${rechnung(staende[1], n)}. ${x === y ? 'Beide sind gleich teuer.' : `${staende[x < y ? 0 : 1].name} ist günstiger.`}`,
      }
    }),
    lob: 'Merke dir: Welches Angebot günstiger ist, hängt von der Anzahl ab.',
  }
}

/** Station v2: Wo kippt es? */
function kipppunkt(r: Zufall, niveau: Niveau): Kipppunkt {
  const { staende, gleich, teurerStart } = zweiTarife(r, niveau)
  const neu = zweiTarife(r, niveau, gleich)
  const [bi, oh] = [staende[teurerStart], staende[1 - teurerStart]]
  const [nb, no] = [neu.staende[neu.teurerStart], neu.staende[1 - neu.teurerStart]]
  const [dg, dp] = [nb.grund - no.grund, no.preis - nb.preis]
  return {
    ware: standWare(WAREN[0], bi.preis), staende, gleich, bis: gleich + 5, bildText: 'Zwei Balken zeigen, wie der Preis an beiden Ständen mit der Anzahl wächst',
    rede: `Heute gelten an beiden Ständen neue Preise. Bei wenigen Stück ist der eine Stand günstiger, bei vielen der andere. Dazwischen kippt es.`, auftrag: 'Bei welcher Anzahl kosten beide gleich viel?',
    finden: { text: 'Schiebe den Regler, bis beide Balken gleich lang sind.', tipp: 'Probiere eine andere Anzahl aus.', hinweise: ['Welcher Balken ist am Anfang länger, und welcher wächst schneller?', 'Gehe Stück für Stück weiter und beobachte die Enden der Balken.'], danach: `Bei n = ${gleich} sind beide Balken gleich lang.` },
    preis: { text: `Prüfe das mit den Termen. Wie viel kosten ${gleich} Stück?`, felder: [{ vor: 'An beiden Ständen kosten sie ', richtig: kostet(bi, gleich) }], nach: ' Franken.', tipp: `Setze ${gleich} in beide Terme ein. Es muss zweimal dasselbe herauskommen.`, hinweise: ['Was setzt du für n ein?', `Rechne zuerst ${oh.preis} ⋅ ${gleich}.`], danach: `${rechnung(bi, gleich)} und ${rechnung(oh, gleich)}.` },
    ab: { text: `Ab welcher Anzahl ist ${bi.name} günstiger?`, felder: [{ vor: 'Ab ', richtig: gleich + 1 }], nach: ` Stück ist ${bi.name} günstiger.`, tipp: 'Bei der Anzahl, die du gefunden hast, kosten beide noch gleich viel.', hinweise: ['Was passiert, wenn noch ein Stück dazukommt?', `Bei jedem weiteren Stück bezahlt man an ${bi.name} ${oh.preis - bi.preis} Franken weniger dazu.`], danach: `Bis ${gleich - 1} Stück ist ${oh.name} günstiger, ab ${gleich + 1} Stück ${bi.name}.` },
    neu: { staende: neu.staende, text: 'Zwei neue Angebote, diesmal ohne Balken. Bei welcher Anzahl kosten beide gleich viel?', felder: [{ vor: 'Bei ', richtig: neu.gleich }], nach: ' Stück.', tipp: 'Setze deine Zahl in beide Terme ein und vergleiche. Probiere dann eine andere.', hinweise: ['Wie gross ist der Unterschied beim Grundpreis, wie gross beim Preis pro Stück?', `Der Grundpreis ist an ${nb.name} um ${dg} Franken höher. Jedes Stück ist dort ${dp} Franken billiger. Wie viele Stück gleichen das aus?`], danach: `${dg} Franken mehr Grundpreis, ${dp} Franken weniger pro Stück: ${dg} ÷ ${dp} = ${neu.gleich}. Bei ${neu.gleich} Stück kosten beide ${kostet(nb, neu.gleich)} Franken.` },
    lob: 'Merke dir: Der kleinere Preis pro Stück holt den höheren Grundpreis irgendwann ein.',
  }
}

/** Vergleiche ausserhalb des Stands: ohne und mit Grundpreis, mit Artikel für ganze Sätze */
const VERGLEICHE = [
  { ort: 'Schwimmbad', einzeln: 'Einzeleintritt', derE: 'der Einzeleintritt', abo: 'Abo', dasA: 'das Abo', mitA: 'dem Abo', viele: 'Besuche', dativ: 'Besuchen', pro: 'pro Besuch', geht: 'ins Schwimmbad' },
  { ort: 'Kletterhalle', einzeln: 'Einzeleintritt', derE: 'der Einzeleintritt', abo: 'Abo', dasA: 'das Abo', mitA: 'dem Abo', viele: 'Besuche', dativ: 'Besuchen', pro: 'pro Besuch', geht: 'in die Kletterhalle' },
  { ort: 'Kino', einzeln: 'Einzelticket', derE: 'das Einzelticket', abo: 'Kinokarte', dasA: 'die Kinokarte', mitA: 'der Kinokarte', viele: 'Filme', dativ: 'Filmen', pro: 'pro Film', geht: 'ins Kino' },
]
type Vergleich = (typeof VERGLEICHE)[number]
function vergleichZahlen(r: Zufall, niveau: Niveau) {
  const gleich = niveau === 'mittel' ? r.int(4, 9) : r.int(8, 14)
  const d = niveau === 'mittel' ? r.int(3, 5) : r.int(4, 6)
  const p = niveau === 'mittel' ? r.int(4, 7) : r.int(5, 9)
  return { gleich, d, p, einzel: p + d, grund: d * gleich }
}
const vergleichText = (v: Vergleich, z: ReturnType<typeof vergleichZahlen>) => `${v.derE[0].toUpperCase()}${v.derE.slice(1)} kostet ${z.einzel} Franken. Mit ${v.mitA} bezahlst du einmal ${z.grund} Franken und dann nur noch ${z.p} Franken ${v.pro}.`

/** Station v3: Gib einen Rat */
function rat(r: Zufall, niveau: Niveau): Rat {
  const v = r.wahl(VERGLEICHE)
  const z = vergleichZahlen(r, niveau)
  const person = r.wahl(NAMEN)
  const mal = r.wahl([1, 2, 3, 4].filter((x) => x * 6 !== z.gleich))
  const n = mal * 6
  const [e, a] = [z.einzel * n, z.p * n + z.grund]
  const besser = e < a ? v.derE : v.dasA
  return {
    situation: v.ort, mehrzahl: v.viele, dativ: v.dativ, gleich: z.gleich, einzeln: { name: v.einzeln, preis: z.einzel, grund: 0 }, abo: { name: v.abo, preis: z.p, grund: z.grund },
    bildText: 'Zwei Angebote mit ihren Preisen', rede: `Nicht nur am Marktstand muss man Angebote vergleichen. ${vergleichText(v, z)} Was lohnt sich?`,
    auftrag: 'Schreibe zu jedem Angebot den Term.',
    terme: { text: `Wie viel kosten n ${v.viele}?`, tipp: 'Was bezahlt man jedes Mal, was nur einmal?', hinweise: ['Welches Angebot hat einen Grundpreis?', 'Der Preis, den man jedes Mal bezahlt, steht vor dem n.'], danach: `${v.einzeln}: ${z.einzel}n. ${v.abo}: ${termMit(z.p, z.grund)}.` },
    gleichViel: { text: `Bei wie vielen ${v.dativ} kosten beide gleich viel?`, felder: [{ vor: 'Bei ', richtig: z.gleich }], nach: ` ${v.dativ}.`, tipp: 'Setze deine Zahl in beide Terme ein. Kommt dasselbe heraus?', hinweise: [`Wie viel spart man jedes Mal mit ${v.mitA}?`, `Man spart jedes Mal ${z.d} Franken. Wie oft braucht es das, bis die ${z.grund} Franken wieder drin sind?`], danach: `Man spart jedes Mal ${z.d} Franken: ${z.grund} ÷ ${z.d} = ${z.gleich}. Bei ${z.gleich} ${v.dativ} kosten beide ${z.einzel * z.gleich} Franken.` },
    rat: { text: 'Setze deinen Rat zusammen.', tipp: 'Schau auf die Zahl, bei der beide gleich viel kosten. Was gilt eins davor und eins danach?', hinweise: ['Was ist günstiger, wenn man nur ganz selten geht?', 'Wo beide gleich viel kosten, ist keines günstiger. Nimm die Zahl davor und die Zahl danach.'], danach: `Bis ${z.gleich - 1} ${v.viele} ist ${v.derE} günstiger, ab ${z.gleich + 1} ${v.dativ} ${v.dasA}.` },
    sparen: { text: `${person} geht ein halbes Jahr lang ${mal === 1 ? 'einmal' : `${mal}-mal`} pro Monat ${v.geht}. Wie viel spart man mit dem günstigeren Angebot?`, felder: [{ vor: 'Man spart ', richtig: Math.abs(e - a) }], nach: ' Franken.', tipp: 'Rechne aus, wie oft das insgesamt ist. Setze diese Zahl in beide Terme ein und vergleiche.', hinweise: ['Wie viele Monate hat ein halbes Jahr?', `Rechne zuerst ${mal} ⋅ 6. Diese Zahl setzt du für n ein.`], danach: `n = ${n}: ${e} Franken und ${a} Franken. Günstiger ist ${besser}, man spart ${Math.abs(e - a)} Franken.` },
    ...(niveau === 'schwer' ? { frei: { aufgabe: `Jemand sagt: «${v.dasA[0].toUpperCase()}${v.dasA.slice(1)} ist immer günstiger, weil man ${v.pro} weniger bezahlt.» Was antwortest du?`, muster: `Das stimmt nicht immer. Zuerst bezahlt man einmal ${z.grund} Franken. Erst ab ${z.gleich + 1} ${v.dativ} ist ${v.dasA} wirklich günstiger.`, vergleich: 'Sagt deine Antwort dasselbe? Achte darauf, dass der Grundpreis vorkommt.' } } : {}),
    lob: 'Merke dir: Für einen guten Rat musst du wissen, wie oft jemand geht. Die Terme zeigen dir, wo es kippt.',
  }
}

const TITEL_4 = ['Zwei Stände', 'Wo kippt es?', 'Gib einen Rat']
const ZUSAMMEN_4 = ['Zwei Angebote vergleichst du, indem du die Anzahl in beide Terme einsetzt.', 'Bei wenigen Stück lohnt sich der kleinere Grundpreis, bei vielen der kleinere Preis pro Stück.']

type Bau = Pick<Station, 'kasse' | 'preisschilder' | 'maschine' | 'doppelt' | 'zettelFehler' | 'turm' | 'schilder' | 'angebot' | 'kunden' | 'rueckmaschine' | 'budget' | 'termPasst' | 'zweiStaende' | 'kipppunkt' | 'rat'>
/** q: In einem Schritt bleiben Ware und Preise gleich (Theorie und Erarbeiten). Sie hängen vom Schritt ab, nicht von der Station */
type Bauer = (r: Zufall, n: Niveau, q: Zufall) => Bau
const BAUER_1: Bauer[] = [
  (r, n, q) => ({ kasse: kasse(r, n, q) }),
  (r, n, q) => ({ maschine: maschine(r, n, q) }),
  (r, n) => ({ preisschilder: preisschilder(r, n) }),
  (r, n) => ({ doppelt: doppelt(r, n) }),
  (r, n) => ({ zettelFehler: zettelFehler(r, n) }),
]
const BAUER_2: Bauer[] = [
  (r, n, q) => ({ kasse: lieferwagen(r, n, q) }),
  (r, n, q) => ({ turm: turm(r, n, q) }),
  (r, n, q) => ({ maschine: maschineMitGrund(r, n, q) }),
  (r, n) => ({ schilder: schilder(r, n) }),
  (r, n) => ({ angebot: angebot(r, n) }),
]
const BAUER_3: Bauer[] = [
  (r, n, q) => ({ kunden: kunden(r, n, q) }),
  (r, n, q) => ({ rueckmaschine: rueckmaschine(r, n, q) }),
  (r, n) => ({ budget: budget(r, n) }),
  (r, n) => ({ termPasst: termPasst(r, n) }),
]
const BAUER_4: Bauer[] = [
  (r, n) => ({ zweiStaende: zweiStaende(r, n) }),
  (r, n) => ({ kipppunkt: kipppunkt(r, n) }),
  (r, n) => ({ rat: rat(r, n) }),
]
const station = (id: string, titel: string, lernziel: string, bauer: Bauer, kind: string, samen: number, niveau: Niveau): Station =>
  ({ id, titel, lernziel, ...bauer(zufall(hash(`${kind}|l3-${id}-${niveau}|${samen}`)), niveau, zufall(hash(`${kind}|l3-ware-${id[0]}-${niveau}|${samen}`))) })
/** Alle Schritte der Lektion 3 (auf leicht ohne Schritt 4) */
export function lektion3Niveau(niveau: Niveau, kind: string, seeds: Seeds = {}): Schritt[] {
  return [
    { id: 'schritt-1', lernziel: 'tv-3-6', titel: 'Preis pro Stück', zusammenfassung: ZUSAMMEN_1, stationen: BAUER_1.map((b, i) => station(`p${i + 1}`, TITEL_1[i], 'tv-3-6', b, kind, seeds[`p${i + 1}`] ?? 1, niveau)) },
    { id: 'schritt-2', lernziel: 'tv-3-7', titel: 'Grundpreis und Preis pro Stück', zusammenfassung: ZUSAMMEN_2, stationen: BAUER_2.map((b, i) => station(`g${i + 1}`, TITEL_2[i], 'tv-3-7', b, kind, seeds[`g${i + 1}`] ?? 1, niveau)) },
    { id: 'schritt-3', lernziel: 'tv-3-8', titel: 'Preis und Anzahl berechnen', zusammenfassung: ZUSAMMEN_3, stationen: BAUER_3.map((b, i) => station(`r${i + 1}`, TITEL_3[i], 'tv-3-8', b, kind, seeds[`r${i + 1}`] ?? 1, niveau)) },
    ...(niveau === 'leicht' ? [] : [{ id: 'schritt-4', lernziel: 'tv-3-9', titel: 'Angebote vergleichen', zusammenfassung: ZUSAMMEN_4, stationen: BAUER_4.map((b, i) => station(`v${i + 1}`, TITEL_4[i], 'tv-3-9', b, kind, seeds[`v${i + 1}`] ?? 1, niveau)) }]),
  ]
}

/** Lernkontrolle der Lektion 3 (alle Schritte): leicht eine Aufgabe pro Schritt, mittel und schwer A und B */
export function kontrolleL3(niveau: Niveau, kind: string, samen = 1, platz?: number, klasse?: string): KontrollAufgabe[] {
  /* Jeder Platz in der Klasse bekommt eine eigene Kombination aus Ware, Preis und Anzahl */
  const [von, bis] = niveau === 'leicht' ? [6, 12] : niveau === 'mittel' ? [8, 15] : [12, 25]
  const alle = paare(niveau).flatMap((x) => Array.from({ length: bis - von + 1 }, (_, i) => ({ ...x, m: von + i })))
  const wurzel = platz !== undefined && klasse ? `klasse-${klasse}` : kind
  const start = hash(`${wurzel}#kontrolle3#${samen}`)
  const { w, p, m } = zufall(hash(`${wurzel}|mischen3|${samen}`)).mischen([...alle])[(start + (platz ?? 0)) % alle.length]
  const r = zufall(hash(`${kind}|${platz}|kontrolle3|${w.eins}|${p}|${m}|${samen}`))
  const kauf = `${w.ein} ${w.eins} kostet ${p} Franken.`
  const zahl = (frage: string, richtig: number, etikett: string, hinweise: string[]): AufgabeTeil => ({ frage, art: 'zahl', richtig: String(richtig), etikett, hinweise })
  const preis = zahl(`${kauf} Wie viel kosten ${m} ${w.viele}?`, p * m, 'Franken:', ['Kostet jedes Stück gleich viel?', 'Rechne Anzahl ⋅ Preis pro Stück.', `Schreibe zuerst die Rechnung auf: ${m} ⋅ ${p}.`])
  const term: AufgabeTeil = { frage: `${kauf} Schreibe den Preis für n ${w.viele} als Term.`, art: 'term', richtig: preisTerm(p), etikett: 'Term:', fehler: [], hinweise: ['Wofür steht der Buchstabe n?', 'Schreibe Anzahl mal Preis pro Stück, mit n statt einer Zahl.', 'Die Zahl steht vor dem Buchstaben, ohne Malzeichen dazwischen.'] }
  const bed = `der Preis für ${w.ein === 'Ein' ? 'ein' : 'eine'} ${w.eins}`
  const bedeutung: AufgabeTeil = (() => {
    const antworten = r.mischen([bed, `die Anzahl ${w.viele}`, `der Preis für alle ${w.viele}`, 'der Preis, den man nur einmal bezahlt'])
    return { frage: `n ${w.viele} kosten ${preisTerm(p)} Franken. Was bedeutet die ${p}?`, art: 'wahl' as const, antworten, richtig: String(antworten.indexOf(bed)), hinweise: ['Welche Zahl bleibt immer gleich, welche ändert sich?', 'Der Buchstabe n steht für die Anzahl.', `Setze n = 1 ein. Was hast du dann gekauft?`] }
  })()
  const a = r.int(3, 9)
  const doppelteAnzahl = zahl(`${stueck(w, a)} kosten ${a * p} Franken. Wie viel kosten ${2 * a} ${w.viele}?`, 2 * a * p, 'Franken:', [`Vergleiche ${a} und ${2 * a}.`, 'Doppelt so viele Stück kosten doppelt so viel.', `Rechne ${a * p} + ${a * p}.`])
  /* Schritt 2: eine Situation mit Grundpreis */
  const s = r.wahl(SITUATIONEN)
  const p2 = r.int(...PREIS[niveau])
  const g2 = grundZu(r, niveau, p2)
  const n2 = r.int(...(niveau === 'leicht' ? [4, 9] : niveau === 'mittel' ? [6, 12] : [9, 18]) as [number, number])
  const sit = s.text(p2, g2)
  const wieViele = s.anzahl.replace('Anzahl ', '')
  const preis2 = zahl(`${sit} Wie viel kosten ${n2} ${wieViele} zusammen mit ${s.grund}?`, p2 * n2 + g2, 'Franken:', ['Was bezahlt man nur einmal, was mehrere Male?', 'Rechne zuerst Anzahl ⋅ Preis, dann kommt der Grundpreis dazu.', `Der erste Teil ist ${n2} ⋅ ${p2} = ${n2 * p2}.`])
  const term2: AufgabeTeil = { frage: `${sit} Schreibe den Preis für n ${wieViele} als Term.`, art: 'term', richtig: termMit(p2, g2), etikett: 'Term:', fehler: [], hinweise: ['Welche Zahl gilt für jedes einzelne, welche nur einmal?', 'Schreibe zuerst den Teil mit n, dann den Grundpreis.', `Der Grundpreis steht mit + dahinter. Welche Zahl gehört vor das n?`] }
  const p3 = r.int(...PREIS[niveau])
  const g4 = grundZu(r, niveau, p3)
  const wahlTeil = (frage: string, antworten: string[], richtigText: string, hinweise: string[]): AufgabeTeil => { const l = r.mischen([...antworten]); return { frage, art: 'wahl', antworten: l, richtig: String(l.indexOf(richtigText)), hinweise } }
  const bed2 = wahlTeil(`Eine Bestellung von n Stück kostet ${termMit(p3, g4)} Franken. Was bedeutet die ${g4}?`, ['der Grundpreis, den man einmal bezahlt', 'der Preis pro Stück', 'die Anzahl Stück', 'der gesamte Preis'], 'der Grundpreis, den man einmal bezahlt', ['Steht die Zahl direkt vor dem n oder allein?', 'Setze n = 1 und n = 2 ein. Welche Zahl bleibt gleich?', 'Der Teil mit n ändert sich mit der Anzahl.'])
  const mehr = zahl(`Eine Bestellung von n Stück kostet ${termMit(p3, g4)} Franken. Wie viel mehr bezahlt man, wenn man ein Stück mehr bestellt?`, p3, 'Franken mehr:', ['Was ändert sich, wenn ein Stück dazukommt?', 'Den Grundpreis bezahlt man trotzdem nur einmal.', `Vergleiche die Preise für 1 Stück und für 2 Stück.`])
  /* Schritt 3: vorwärts, rückwärts, Budget, abnehmender Term */
  const p5 = r.int(Math.max(3, PREIS[niveau][0]), PREIS[niveau][1])
  const g5 = grundZu(r, niveau, p5)
  const [n5, n6, n7] = r.mischen(Array.from({ length: MENGE[niveau][1] - MENGE[niveau][0] + 1 }, (_, i) => MENGE[niveau][0] + i))
  const best = `Eine Bestellung von n Stück kostet ${termMit(p5, g5)} Franken.`
  const vorw = zahl(`${best} Wie viel kosten ${n5} Stück?`, p5 * n5 + g5, 'Franken:', ['Wofür steht n im Term?', 'Setze die Anzahl für n ein. Rechne zuerst ⋅, dann +.', `Der erste Teil ist ${p5} ⋅ ${n5}.`])
  const t6 = p5 * n6 + g5
  const rueckw = zahl(`${best} Jemand bezahlt ${t6} Franken. Wie viele Stück sind das?`, n6, 'Stück:', ['Hier ist der Preis bekannt. Was ist gesucht?', 'Rechne rückwärts: zuerst den Grundpreis weg, dann teilen.', `Rechne zuerst ${t6} − ${g5}.`])
  const t7 = p5 * n7 + g5 + r.int(1, p5 - 1)
  const hoechst = zahl(`${best} Jemand hat ${t7} Franken. Für wie viele Stück reicht das Geld höchstens?`, n7, 'Stück:', ['Welcher Teil vom Geld ist nicht für die Ware?', 'Zieh den Grundpreis ab und schau, wie oft der Preis pro Stück hineinpasst.', `Rechne zuerst ${t7} − ${g5}. Es bleibt etwas übrig.`])
  const v8 = r.int(3, 6)
  const s8 = v8 * 10 + r.int(2, 15)
  const tank: AufgabeTeil = { frage: `Im Tank eines Boots sind ${s8} Liter Benzin. Pro Stunde braucht es ${v8} Liter. Wie viele Liter sind nach n Stunden noch im Tank? Schreibe den Term.`, art: 'term', richtig: `${s8}−${v8}n`, etikett: 'Term:', fehler: [], hinweise: ['Werden es mehr oder weniger Liter?', 'Beginne mit dem, was am Anfang im Tank ist. Dann kommt weg, was das Boot braucht.', 'In n Stunden braucht das Boot n-mal den Verbrauch pro Stunde.'] }
  if (niveau === 'leicht') return [
    { id: 'k1', station: 'p1', lernziel: 'tv-3-6', titel: 'Preis pro Stück', teile: [preis, bedeutung] },
    { id: 'k2', station: 'g1', lernziel: 'tv-3-7', titel: 'Grundpreis und Preis pro Stück', teile: [preis2, bed2] },
    { id: 'k3', station: 'r1', lernziel: 'tv-3-8', titel: 'Preis und Anzahl berechnen', teile: [vorw, rueckw] },
  ]
  /* Schritt 4: zwei Angebote */
  const tar = zweiTarife(r, niveau)
  const m9 = r.wahl([tar.gleich - 2, tar.gleich - 1, tar.gleich + 2, tar.gleich + 3])
  const zwei = `Am Stand A kosten n Stück ${tarifTerm(tar.staende[0])} Franken, am Stand B ${tarifTerm(tar.staende[1])} Franken.`
  const guenstig = zahl(`${zwei} ${r.wahl(NAMEN)} braucht ${m9} Stück. Wie viel kosten sie am günstigeren Stand?`, Math.min(...tar.staende.map((t) => kostet(t, m9))), 'Franken:', ['Weisst du schon, welcher Stand günstiger ist?', 'Setze die Anzahl in beide Terme ein und vergleiche.', `Der erste Teil am Stand A ist ${tar.staende[0].preis} ⋅ ${m9}.`])
  const [tb, to] = [tar.staende[tar.teurerStart], tar.staende[1 - tar.teurerStart]]
  const gleichV = zahl(`${zwei} Bei welcher Anzahl kosten beide gleich viel?`, tar.gleich, 'Anzahl:', ['Was musst du in beiden Termen einsetzen?', 'Vergleiche den Unterschied beim Grundpreis mit dem Unterschied pro Stück.', `Der Unterschied beim Grundpreis ist ${tb.grund} − ${to.grund} Franken.`])
  const v9 = r.wahl(VERGLEICHE)
  const z9 = vergleichZahlen(r, niveau)
  const abAbo = zahl(`${v9.ort}: ${vergleichText(v9, z9)} Ab wie vielen ${v9.dativ} ist ${v9.dasA} günstiger?`, z9.gleich + 1, `${v9.viele}:`, ['Wie viel spart man jedes Mal?', 'Finde zuerst heraus, wann beide gleich viel kosten. Dort ist noch keines günstiger.', `Pro Mal spart man ${z9.einzel} − ${z9.p} Franken.`])
  const t10 = zweiTarife(r, niveau)
  const [b10, o10] = [t10.staende[t10.teurerStart], t10.staende[1 - t10.teurerStart]]
  const gut10 = `Bis ${t10.gleich - 1} Stück ist ${o10.name} günstiger, ab ${t10.gleich + 1} Stück ${b10.name}.`
  const stimmt = wahlTeil(`Am Stand A kosten n Stück ${tarifTerm(t10.staende[0])} Franken, am Stand B ${tarifTerm(t10.staende[1])} Franken. Welcher Satz stimmt?`, [gut10, `Bis ${t10.gleich - 1} Stück ist ${b10.name} günstiger, ab ${t10.gleich + 1} Stück ${o10.name}.`, `${b10.name} ist immer günstiger, weil ein Stück dort weniger kostet.`, `${o10.name} ist immer günstiger, weil der Grundpreis dort kleiner ist.`], gut10, ['Gilt bei wenigen Stück dasselbe wie bei vielen?', 'Setze eine kleine und eine grosse Zahl in beide Terme ein.', 'Beginne mit n = 1. Welcher Stand ist da günstiger?'])
  return [
    { id: 'k1', station: 'p3', lernziel: 'tv-3-6', titel: 'Preis und Term', teile: [preis, term] },
    { id: 'k2', station: 'p4', lernziel: 'tv-3-6', titel: 'Preis pro Stück', teile: [bedeutung, doppelteAnzahl] },
    { id: 'k3', station: 'g3', lernziel: 'tv-3-7', titel: 'Preis mit Grundpreis', teile: [term2, preis2] },
    { id: 'k4', station: 'g4', lernziel: 'tv-3-7', titel: 'Was bedeutet was?', teile: [bed2, mehr] },
    { id: 'k5', station: 'r2', lernziel: 'tv-3-8', titel: 'Vorwärts und rückwärts', teile: [vorw, rueckw] },
    { id: 'k6', station: 'r3', lernziel: 'tv-3-8', titel: 'Budget und Tank', teile: [hoechst, tank] },
    { id: 'k7', station: 'v1', lernziel: 'tv-3-9', titel: 'Zwei Angebote', teile: [guenstig, gleichV] },
    { id: 'k8', station: 'v3', lernziel: 'tv-3-9', titel: 'Einen Rat geben', teile: [abAbo, stimmt] },
  ]
}

/* ---------- Jedes Kind andere Zahlen: Jeder Platz in der Klasse bekommt pro Station eine eigene Aufgabe (wie in Lektion 2) ---------- */
const CACHE = new Map<string, Record<string, number[]>>()
export function platzSamenL3(niveau: Niveau, klasse: string): Record<string, number[]> {
  const ck = `${niveau}|${klasse}`
  const da = CACHE.get(ck)
  if (da) return da
  const start = hash(`platz3|${klasse}|${niveau}`) % 100000
  const kind = klassenKind(klasse)
  const liste: Record<string, number[]> = {}
  const gesehen: Record<string, Set<string>> = {}
  const ids = lektion3Niveau(niveau, kind).flatMap((s) => s.stationen.map((st) => st.id))
  for (let i = 0; i < 600 && ids.some((id) => (liste[id]?.length ?? 0) < PLATZ_MAX); i++) {
    const samen = start + i + 1
    for (const s of lektion3Niveau(niveau, kind, Object.fromEntries(ids.map((id) => [id, samen])))) for (const st of s.stationen) {
      const g = (gesehen[st.id] ??= new Set())
      const l = (liste[st.id] ??= [])
      const schluessel = JSON.stringify(st)
      if (l.length >= PLATZ_MAX || g.has(schluessel)) continue
      g.add(schluessel)
      l.push(samen)
    }
  }
  CACHE.set(ck, liste)
  return liste
}
export function seedsFuerPlatzL3(niveau: Niveau, klasse: string, platz: number): Seeds {
  return Object.fromEntries(Object.entries(platzSamenL3(niveau, klasse)).map(([id, l]) => [id, l[platz % l.length]]))
}
