/* Lektion 3 «Terme im Alltag» (1. Sek). Schritt 1: Preis pro Stück (Lernziel tv-3-6).
   Das Kind führt einen eigenen Marktstand. Jede Station wird anders bedient: Waren legen, Geld hinlegen, Maschine bauen, Balken schätzen, Fehler finden.
   Alle Zahlen und Dinge hängen vom Kind ab. */
import type { AufgabeTeil } from './types'
import { hash, zufall } from './plaettchen'
import { klassenKind, PLATZ_MAX, type Bezahlen, type Doppelt, type Kasse, type KontrollAufgabe, type Maschine, type Schritt, type Seeds, type StandWare, type Station, type ZettelFehler } from './lernenL1'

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

/** Station p2: Genau bezahlen. Betrag hinlegen, mit wenigen Stücken, Rückgeld */
function bezahlen(r: Zufall, niveau: Niveau): Bezahlen {
  const { w, p } = r.wahl(paare(niveau))
  const [k1, k2, k3] = r.mischen([...NAMEN])
  const [a, b] = r.mischen(niveau === 'leicht' ? [4, 5, 6, 7] : niveau === 'mittel' ? [6, 7, 8, 9] : [8, 9, 11, 12, 13])
  const c = r.int(3, Math.max(4, Math.min(niveau === 'leicht' ? 6 : 9, Math.floor(95 / p))))
  const note = c * p < 20 ? 20 : c * p < 50 ? 50 : 100
  const hin = ['Wie viel kostet ein Stück, und wie viele sind es?', 'Rechne Anzahl ⋅ Preis pro Stück. Lege zuerst die grossen Noten hin.']
  return {
    ware: standWare(w, p), geld: niveau === 'schwer' ? [100, 50, 20, 10, 5, 2, 1] : [50, 20, 10, 5, 2, 1], bildText: 'Ein Brett zum Hinlegen von Noten und Münzen',
    rede: `${k1} kauft an deinem Stand ${a} ${w.viele}. ${w.ein} ${w.eins} kostet ${p} Franken.`, auftrag: 'Lege genau den richtigen Betrag hin.',
    kaeufe: [
      { text: 'Tippe Noten und Münzen an. Tippst du auf hingelegtes Geld, nimmst du es wieder weg.', anzahl: a, soll: a * p, tipp: 'Rechne Anzahl ⋅ Preis pro Stück.', hinweise: hin, danach: `${stueck(w, a)}: ${a} ⋅ ${p} = ${a * p} Franken.` },
      { text: `${k2} kauft ${b} ${w.viele}. Lege den Betrag mit so wenigen Noten und Münzen wie möglich hin.`, anzahl: b, soll: b * p, wenige: true, tipp: 'Rechne Anzahl ⋅ Preis pro Stück.', hinweise: hin, danach: `${stueck(w, b)}: ${b} ⋅ ${p} = ${b * p} Franken.` },
      { text: `${k3} kauft ${c} ${w.viele} und gibt dir ${note} Franken. Lege das Rückgeld hin.`, anzahl: c, soll: note - c * p, note, tipp: 'Rechne zuerst aus, was der Einkauf kostet.', hinweise: ['Was kostet der Einkauf?', `Zieh den Preis von ${note} Franken ab.`], danach: `${note} − ${c} ⋅ ${p} = ${note - c * p} Franken Rückgeld.` },
    ],
    lob: 'Merke dir: Die Anzahl ändert sich bei jedem Einkauf, der Preis pro Stück bleibt gleich.',
  }
}

/** Station p3: Die Preismaschine. Aus Kärtchen den Term bauen und Anzahlen durchlaufen lassen */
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
    rede: `${name} hat heute am Stand geholfen und die Preise von Hand aufgeschrieben. Eine Zeile auf dem Zettel stimmt nicht.`, auftrag: 'Finde den Fehler auf dem Zettel.',
    finden: { text: 'Tippe oben die falsche Zeile an.', tipp: 'Diese Zeile stimmt. Rechne auch die anderen nach.', hinweise: ['Was kostet ein Stück?', 'Rechne jede Zeile nach: Anzahl ⋅ Preis pro Stück.'], danach: `Die Zeile «${m} ${w.viele}» ist falsch.` },
    frage: { text: 'Verbessere die Zeile.', felder: [{ vor: `${stueck(w, m)} kosten `, richtig: m * p }], nach: ' Franken.', tipp: `Rechne ${m} ⋅ ${p}.`, hinweise: ['Rechne Anzahl ⋅ Preis pro Stück.'], danach: `Richtig ist ${m} ⋅ ${p} = ${m * p} Franken.` },
    grund: { text: `Wie ist ${name} auf ${falschePreise(m)[art]} Franken gekommen?`, antworten, richtig: antworten.indexOf(gruende[art]), tipp: 'Probiere aus, welche Rechnung genau diese falsche Zahl ergibt.', hinweise: ['Ist die falsche Zahl zu klein oder zu gross?', 'Rechne jede Antwort durch und vergleiche mit der falschen Zahl.'], danach: `${name} hat so gerechnet: ${weg}.` },
    ...(niveau === 'schwer' ? { frei: { aufgabe: `Der Preis am Stand heisst als Term ${preisTerm(p)}. Was bedeuten die ${p} und das n? Erkläre mit eigenen Worten.`, muster: `${p} ist der Preis in Franken für ${w.ein === 'Ein' ? 'ein' : 'eine'} ${w.eins}. n ist die Anzahl ${w.viele}, die jemand kauft.`, vergleich: 'Sagt dein Satz dasselbe? Achte darauf, dass du beides erklärst.' } } : {}),
    lob: 'Merke dir: Zum Nachprüfen rechnest du jede Zeile mit Anzahl ⋅ Preis pro Stück.',
  }
}

const TITEL_1 = ['An der Kasse', 'Genau bezahlen', 'Die Preismaschine', 'Doppelt so viele', 'Fehler auf dem Zettel']
const ZUSAMMEN_1 = ['Kostet jedes Stück gleich viel, rechnest du Anzahl ⋅ Preis pro Stück.', 'Für n Stück zu 3 Franken heisst der Term 3n. Die 3 ist der Preis pro Stück, n ist die Anzahl.']

type Bau = Pick<Station, 'kasse' | 'bezahlen' | 'maschine' | 'doppelt' | 'zettelFehler'>
const BAUER_1: ((r: Zufall, n: Niveau) => Bau)[] = [
  (r, n) => ({ kasse: kasse(r, n) }),
  (r, n) => ({ bezahlen: bezahlen(r, n) }),
  (r, n) => ({ maschine: maschine(r, n) }),
  (r, n) => ({ doppelt: doppelt(r, n) }),
  (r, n) => ({ zettelFehler: zettelFehler(r, n) }),
]
const station = (id: string, titel: string, lernziel: string, bauer: (r: Zufall, n: Niveau) => Bau, kind: string, samen: number, niveau: Niveau): Station =>
  ({ id, titel, lernziel, ...bauer(zufall(hash(`${kind}|l3-${id}-${niveau}|${samen}`)), niveau) })
/** Alle Schritte der Lektion 3 (bisher Schritt 1) */
export function lektion3Niveau(niveau: Niveau, kind: string, seeds: Seeds = {}): Schritt[] {
  return [
    { id: 'schritt-1', lernziel: 'tv-3-6', titel: 'Preis pro Stück', zusammenfassung: ZUSAMMEN_1, stationen: BAUER_1.map((b, i) => station(`p${i + 1}`, TITEL_1[i], 'tv-3-6', b, kind, seeds[`p${i + 1}`] ?? 1, niveau)) },
  ]
}

/** Lernkontrolle der Lektion 3 (bisher nur Schritt 1): leicht 1 Aufgabe, mittel und schwer A und B */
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
  if (niveau === 'leicht') return [{ id: 'k1', station: 'p1', lernziel: 'tv-3-6', titel: 'Preis pro Stück', teile: [preis, bedeutung] }]
  return [
    { id: 'k1', station: 'p3', lernziel: 'tv-3-6', titel: 'Preis und Term', teile: [preis, term] },
    { id: 'k2', station: 'p4', lernziel: 'tv-3-6', titel: 'Preis pro Stück', teile: [bedeutung, doppelteAnzahl] },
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
