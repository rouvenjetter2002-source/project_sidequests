/* Lektion 3 «Terme im Alltag» (1. Sek). Schritt 1: Preis pro Stück (Lernziel tv-3-6).
   Das Kind führt einen eigenen Marktstand. Jede Station wird anders bedient: Waren legen, Maschine bauen, Preisschilder schreiben, Balken schätzen, Fehler finden.
   Regel: Jede Station führt zum Term hin oder arbeitet mit ihm.
   Alle Zahlen und Dinge hängen vom Kind ab. */
import type { AufgabeTeil } from './types'
import { hash, zufall } from './plaettchen'
import { klassenKind, PLATZ_MAX, type Angebot, type Doppelt, type Kasse, type KontrollAufgabe, type Maschine, type Preisschilder, type Schilder, type Schritt, type Seeds, type StandWare, type Station, type Turm, type ZettelFehler } from './lernenL1'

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
function kasse(r: Zufall, niveau: Niveau): Kasse {
  const { w, p } = r.wahl(paare(niveau))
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
    rede: `Heute führst du einen Stand auf dem Markt. ${w.ein} ${w.eins} kostet ${p} Franken. ${kunde} kommt an deinen Stand und möchte ${a} ${w.viele}.`,
    auftrag: `Lege ${a} ${w.viele} auf den Tresen und rechne das Total aus.`,
    legen: { text: 'Schau zu, wie der Kassenzettel wächst.', felder: [{ vor: 'Total: ', richtig: a * p }], nach: ' Franken', tipp: 'Zähle alle Zeilen auf dem Zettel zusammen.', hinweise: ['Wie viele Zeilen stehen auf dem Zettel, und was steht in jeder Zeile?', 'In jeder Zeile steht derselbe Preis.'], danach: `${a} ${w.viele} kosten ${a * p} Franken.` },
    dazu: { text: `${kunde} nimmt doch noch ${w.ein === 'Eine' ? 'eine' : 'ein'} ${w.eins} mehr. Wie viel kostet es jetzt?`, felder: [{ vor: 'Total: ', richtig: (a + 1) * p }], nach: ' Franken', tipp: 'Du musst nicht von vorn beginnen. Was kommt zum alten Total dazu?', hinweise: ['Vergleiche den Zettel mit vorher: Welche Zeile ist neu?', `Zum alten Total kommt der Preis für 1 ${w.eins} dazu.`], danach: `Ein Stück mehr kostet ${p} Franken mehr: ${a * p} + ${p} = ${(a + 1) * p} Franken.` },
    fragen, lob: 'Merke dir: Jede Zeile kostet gleich viel. Darum rechnest du kurz: Anzahl ⋅ Preis pro Stück.',
  }
}

/** Station p2: Die Preismaschine. Aus Kärtchen den Term bauen und Anzahlen durchlaufen lassen */
function maschine(r: Zufall, niveau: Niveau): Maschine {
  const { w, p } = r.wahl(paare(niveau))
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
      auftrag: 'Schreibe auf jedes Schild den passenden Term.', text: 'Wie viel kosten n Stück? Tippe oben in die Schilder.',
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
    ...(niveau === 'leicht' ? {} : { staende: { text: 'Nur an einem Stand ist der Preis proportional zur Anzahl. Tippe ihn oben an.', mengen: [m1, m2] as [number, number], preise, richtig: preise.indexOf(gut), tipp: `${m2} Stück sind doppelt so viele wie ${m1}. Prüfe, wo der Preis auch doppelt so gross ist.`, hinweise: ['Was passiert bei proportional, wenn sich die Anzahl verdoppelt?', `Verdopple bei jedem Stand den Preis für ${m1} Stück.`], danach: `Proportional: ${m1} Stück kosten ${gut[0]} Franken, ${m2} Stück kosten ${gut[1]} Franken.` } }),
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
    term: { richtig: preisTerm(p), text: `Wie viel kosten n ${w.viele}?`, tipp: 'Schau oben, wie viel 1 Stück kostet.', hinweise: ['Welche Zahl gilt für jedes einzelne Stück?', 'Der Preis pro Stück steht direkt vor dem n.'], danach: `Der Term ist ${preisTerm(p)}.` },
    finden: { text: 'Prüfe jede Zeile mit deinem Term. Tippe oben die falsche Zeile an.', tipp: 'Diese Zeile stimmt. Prüfe auch die anderen.', hinweise: ['Welche Zahl in der Zeile gehört an die Stelle von n?', 'Setze in jeder Zeile die Anzahl für n ein und vergleiche mit dem Preis.'], danach: `Die Zeile «${m} ${w.viele}» ist falsch.` },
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
function lieferwagen(r: Zufall, niveau: Niveau): Kasse {
  const { w, p } = r.wahl(paare(niveau))
  const g = grundZu(r, niveau, p)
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
    rede: `Dein Stand liefert jetzt auch nach Hause. Die Lieferung kostet einmal ${g} Franken, egal wie viel jemand bestellt. ${kunde} bestellt ${a} ${w.viele} zu ${p} Franken.`,
    auftrag: `Lade ${a} ${w.viele} in den Lieferwagen und rechne das Total aus.`,
    legen: { text: 'Welche Zeile auf dem Zettel wächst mit, welche bleibt gleich?', felder: [{ vor: 'Total: ', richtig: a * p + g }], nach: ' Franken', tipp: 'Rechne die Ware aus und zähle die Lieferung dazu.', hinweise: ['Was steht auf dem Zettel ausser der Ware noch?', 'Rechne zuerst alle Zeilen mit der Ware zusammen.'], danach: `${a} ⋅ ${p} + ${g} = ${a * p + g} Franken.` },
    dazu: { text: `${kunde} nimmt doch noch ${w.ein === 'Eine' ? 'eine' : 'ein'} ${w.eins} mehr. Wie viel kostet es jetzt?`, felder: [{ vor: 'Total: ', richtig: (a + 1) * p + g }], nach: ' Franken', tipp: 'Der Wagen fährt trotzdem nur einmal. Was kommt also neu dazu?', hinweise: ['Vergleiche den Zettel mit vorher: Welche Zeile ist neu?', 'Die Lieferung ändert sich nicht.'], danach: `Es kommen nur ${p} Franken dazu: ${a * p + g} + ${p} = ${(a + 1) * p + g} Franken.` },
    fragen, lob: 'Merke dir: Die Lieferung bezahlst du einmal, die Ware für jedes Stück.',
  }
}

/** Station g2: Der Preisturm */
function turm(r: Zufall, niveau: Niveau): Turm {
  const { w, p } = r.wahl(paare(niveau))
  const g = grundZu(r, niveau, p)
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
function maschineMitGrund(r: Zufall, niveau: Niveau): Maschine {
  const { w, p } = r.wahl(paare(niveau))
  const g = grundZu(r, niveau, p)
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

type Bau = Pick<Station, 'kasse' | 'preisschilder' | 'maschine' | 'doppelt' | 'zettelFehler' | 'turm' | 'schilder' | 'angebot'>
const BAUER_1: ((r: Zufall, n: Niveau) => Bau)[] = [
  (r, n) => ({ kasse: kasse(r, n) }),
  (r, n) => ({ maschine: maschine(r, n) }),
  (r, n) => ({ preisschilder: preisschilder(r, n) }),
  (r, n) => ({ doppelt: doppelt(r, n) }),
  (r, n) => ({ zettelFehler: zettelFehler(r, n) }),
]
const BAUER_2: ((r: Zufall, n: Niveau) => Bau)[] = [
  (r, n) => ({ kasse: lieferwagen(r, n) }),
  (r, n) => ({ turm: turm(r, n) }),
  (r, n) => ({ maschine: maschineMitGrund(r, n) }),
  (r, n) => ({ schilder: schilder(r, n) }),
  (r, n) => ({ angebot: angebot(r, n) }),
]
const station = (id: string, titel: string, lernziel: string, bauer: (r: Zufall, n: Niveau) => Bau, kind: string, samen: number, niveau: Niveau): Station =>
  ({ id, titel, lernziel, ...bauer(zufall(hash(`${kind}|l3-${id}-${niveau}|${samen}`)), niveau) })
/** Alle Schritte der Lektion 3 (bisher Schritt 1 und 2) */
export function lektion3Niveau(niveau: Niveau, kind: string, seeds: Seeds = {}): Schritt[] {
  return [
    { id: 'schritt-1', lernziel: 'tv-3-6', titel: 'Preis pro Stück', zusammenfassung: ZUSAMMEN_1, stationen: BAUER_1.map((b, i) => station(`p${i + 1}`, TITEL_1[i], 'tv-3-6', b, kind, seeds[`p${i + 1}`] ?? 1, niveau)) },
    { id: 'schritt-2', lernziel: 'tv-3-7', titel: 'Grundpreis und Preis pro Stück', zusammenfassung: ZUSAMMEN_2, stationen: BAUER_2.map((b, i) => station(`g${i + 1}`, TITEL_2[i], 'tv-3-7', b, kind, seeds[`g${i + 1}`] ?? 1, niveau)) },
  ]
}

/** Lernkontrolle der Lektion 3 (bisher Schritt 1 und 2): leicht eine Aufgabe pro Schritt, mittel und schwer A und B */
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
  if (niveau === 'leicht') return [
    { id: 'k1', station: 'p1', lernziel: 'tv-3-6', titel: 'Preis pro Stück', teile: [preis, bedeutung] },
    { id: 'k2', station: 'g1', lernziel: 'tv-3-7', titel: 'Grundpreis und Preis pro Stück', teile: [preis2, bed2] },
  ]
  return [
    { id: 'k1', station: 'p3', lernziel: 'tv-3-6', titel: 'Preis und Term', teile: [preis, term] },
    { id: 'k2', station: 'p4', lernziel: 'tv-3-6', titel: 'Preis pro Stück', teile: [bedeutung, doppelteAnzahl] },
    { id: 'k3', station: 'g3', lernziel: 'tv-3-7', titel: 'Preis mit Grundpreis', teile: [term2, preis2] },
    { id: 'k4', station: 'g4', lernziel: 'tv-3-7', titel: 'Was bedeutet was?', teile: [bed2, mehr] },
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
