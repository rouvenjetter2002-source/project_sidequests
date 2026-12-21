/* Lektion 3 «Terme im Alltag» (1. Sek). Schritt 1: Preis pro Stück (Lernziel tv-3-6).
   Statt Figuren sieht das Kind eine kleine Preistabelle: 1 Heft, 2 Hefte, 3 Hefte … und darunter der Preis in Franken.
   Aufbau und Bausteine wie in Lektion 1 und 2 (Regel-Stationen). Alle Zahlen und Dinge hängen vom Kind ab. */
import type { AufgabeTeil } from './types'
import { hash, zufall } from './plaettchen'
import { fuehre, klassenKind, mitErsatz, PLATZ_MAX, type KontrollAufgabe, type Regel, type RegelAufgabe, type RegelBild, type RegelLuecke, type Schritt, type Seeds, type Station, type StandWare, type Kasse, type Maschine } from './lernenL1'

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
/** Die Preistabelle: 1 bis «bis» Stück, «leer» = Plätze (ab 0), deren Preis fehlt */
export const preisBild = (w: Ware, p: number, bis: number, leer: number[] = []): RegelBild => ({
  art: 'zahlen', titel: 'Preis in Franken',
  reihen: [{ name: '', namen: Array.from({ length: bis }, (_, i) => stueck(w, i + 1)), zahlen: Array.from({ length: bis }, (_, i) => (leer.includes(i) ? null : p * (i + 1))) }],
})
const luecke = (richtig: number): RegelLuecke => ({ art: 'zahl', richtig: String(richtig) })
const vier = (r: Zufall, richtig: string, falsche: string[]): RegelLuecke => ({ art: 'wahl', optionen: r.mischen([richtig, ...falsche.slice(0, 3)]), richtig })
const fuehren = (a: RegelAufgabe[], niveau: Niveau) => { if (niveau !== 'leicht') fuehre(a, niveau) }
const tabelleText = (w: Ware) => `Eine Tabelle: Anzahl ${w.viele} und der Preis in Franken`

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

/** Station p2: Die Rechnung hinter dem Preis */
function rechnung(r: Zufall, niveau: Niveau): Regel {
  const { w, p } = r.wahl(paare(niveau))
  const [a, b] = r.mischen(niveau === 'leicht' ? [4, 5, 6, 7] : niveau === 'mittel' ? [6, 7, 8, 9] : [8, 9, 11, 12, 15])
  const aufgaben: RegelAufgabe[] = [{
    teile: [`${stueck(w, a)}: ${a} ⋅ `, ' = ', ' Franken.'], luecken: [luecke(p), luecke(a * p)],
    tipp: `${a} ist die Anzahl. Was kostet ein Stück?`, hinweise: [`Lies in der Tabelle ab, wie viel 1 ${w.eins} kostet.`, 'Rechne dann Anzahl ⋅ Preis pro Stück.'],
  }, {
    teile: [`${stueck(w, b)}: `, ' ⋅ ', ' = ', ' Franken.'], luecken: [luecke(b), luecke(p), luecke(b * p)],
    tipp: 'Zuerst kommt die Anzahl, dann der Preis pro Stück.', hinweise: ['Schau die Rechnung oben an. Welche Zahl ändert sich?', 'Rechne Anzahl ⋅ Preis pro Stück.'],
  }, {
    teile: ['In beiden Rechnungen bleibt ', ' gleich.'], luecken: [vier(r, 'der Preis pro Stück', ['die Anzahl', 'der gesamte Preis', 'keine Zahl'])],
    tipp: 'Vergleiche die beiden Rechnungen Zahl für Zahl.', hinweise: ['Welche Zahl steht in beiden Rechnungen an derselben Stelle?'],
  }]
  fuehren(aufgaben, niveau)
  return { bild: preisBild(w, p, 3), bildText: tabelleText(w), rede: `Hier siehst du, was 1, 2 und 3 ${w.viele} kosten. Für grosse Anzahlen ist eine Rechnung schneller als die Tabelle.`, auftrag: 'Schreibe die Rechnung auf.', aufgaben, lob: 'Merke dir: Die Anzahl ändert sich, der Preis pro Stück bleibt gleich.' }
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

/** Station p4: Doppelt so viele (ab mittel mit dem Wort «proportional») */
function doppelt(r: Zufall, niveau: Niveau): Regel {
  const { w, p } = r.wahl(paare(niveau))
  const a = niveau === 'leicht' ? r.int(3, 5) : niveau === 'mittel' ? r.int(4, 7) : r.int(6, 9)
  const satz = 'verdoppelt sich auch'
  const aufgaben: RegelAufgabe[] = [{
    teile: [`${stueck(w, a)} kosten ${a * p} Franken. ${stueck(w, 2 * a)} kosten `, ' Franken.'], luecken: [luecke(2 * a * p)],
    tipp: `${2 * a} Stück sind doppelt so viele wie ${a} Stück.`, hinweise: [`Wie oft passen ${a} Stück in ${2 * a} Stück?`, 'Nimm den Preis genauso oft.'],
  }, {
    teile: ['Du kaufst doppelt so viele. Der Preis ', '.'], luecken: [vier(r, satz, ['bleibt gleich', 'wird halb so gross', 'wird um 2 Franken grösser'])],
    tipp: 'Vergleiche die beiden Preise aus der Aufgabe vorher.', hinweise: ['Rechne in der Tabelle nach: 1 Stück und 2 Stück.'],
  }]
  if (niveau !== 'leicht') {
    const x = r.int(2, 6), e = r.int(4, 9)
    aufgaben.push({
      teile: ['Nicht proportional ist: ', '.'],
      luecken: [vier(r, `${e} Franken Eintritt und ${x} Franken pro Getränk`, [`${x + 1} Franken pro Kilo Äpfel`, `${x + 14} Franken Lohn pro Stunde`, `${x + 2} Franken pro Eintrittskarte`])],
      tipp: 'Prüfe jede Situation: Kostet doppelt so viel wirklich genau doppelt?', hinweise: ['Rechne den Preis für 1 und für 2 Stück aus und vergleiche.', 'Bei einer Situation zahlst du einen Teil nur einmal.'],
    })
  }
  fuehren(aufgaben, niveau)
  const rede = niveau === 'leicht'
    ? `${w.ein} ${w.eins} kostet ${p} Franken. Was passiert mit dem Preis, wenn du doppelt so viele kaufst?`
    : `${w.ein} ${w.eins} kostet ${p} Franken. Wächst der Preis genauso mit wie die Anzahl, nennt man das proportional.`
  return { bild: preisBild(w, p, 4), bildText: tabelleText(w), rede, auftrag: 'Vergleiche Anzahl und Preis.', aufgaben, lob: niveau === 'leicht' ? 'Merke dir: Doppelt so viele Stück kosten doppelt so viel.' : 'Merke dir: Proportional heisst, doppelt so viele kosten doppelt so viel, dreimal so viele dreimal so viel.' }
}

/** Station p5: Wer hat recht? Drei typische Denkfehler, einer pro Kind */
function werHatRecht(r: Zufall, niveau: Niveau): Regel {
  const { w, p } = r.wahl(paare(niveau))
  const n = r.wahl(NAMEN)
  const m = niveau === 'leicht' ? r.int(5, 8) : niveau === 'mittel' ? r.int(6, 12) : r.int(9, 16)
  const variante = r.int(1, 3)
  let rede: string, richtig: string, falsche: string[]
  if (variante === 1) {
    rede = `${n} sagt: «Der Term heisst n+${p}, weil ein Stück ${p} Franken kostet.»`
    richtig = 'Der Preis wird mal die Anzahl gerechnet, nicht plus'
    falsche = ['In einem Term darf kein Plus stehen', `Der Buchstabe n steht für den Preis`, `Es müsste n−${p} heissen`]
  } else if (variante === 2) {
    rede = `${n} sagt: «${p}n heisst, dass ich ${p} ${w.viele} kaufe.»`
    richtig = `${p} ist der Preis pro Stück, die Anzahl ist n`
    falsche = [`${p} ist der gesamte Preis`, 'Der Buchstabe n steht für den Preis pro Stück', `${p}n ist kein Term`]
  } else {
    rede = `${n} rechnet: «1 ${w.eins} kostet ${p} Franken, also kosten ${m} ${w.viele} ${p} + ${m} = ${p + m} Franken.»`
    richtig = 'Die Anzahl und der Preis werden mal gerechnet, nicht plus'
    falsche = [`${m} ${w.viele} kosten gleich viel wie 1 ${w.eins}`, 'Die Rechnung stimmt, nur das Ergebnis ist falsch', 'Man müsste den Preis abziehen']
  }
  const aufgaben: RegelAufgabe[] = [{
    teile: [`Was stimmt bei ${n} nicht? `, '.'], luecken: [vier(r, richtig, falsche)],
    tipp: 'Prüfe es mit 2 Stück und vergleiche mit der Tabelle.', hinweise: [`Was kosten 2 ${w.viele} nach der Tabelle?`],
  }, {
    teile: [`${stueck(w, m)} kosten in Wahrheit `, ' Franken.'], luecken: [luecke(m * p)],
    tipp: `Du kaufst ${m} Stück zu je ${p} Franken.`, hinweise: ['Rechne Anzahl ⋅ Preis pro Stück.'],
  }]
  fuehren(aufgaben, niveau)
  if (niveau === 'schwer') aufgaben.push({
    teile: [''], luecken: [], tipp: '', hinweise: ['Welche Zahl bleibt immer gleich, welche kann sich ändern?', 'Denke an ein Beispiel mit 5 Stück.'],
    frei: {
      aufgabe: `Was bedeuten die Zahl ${p} und der Buchstabe n im Term ${preisTerm(p)}? Erkläre mit eigenen Worten.`,
      muster: `${p} ist der Preis in Franken für ${w.ein === 'Ein' ? 'ein' : 'eine'} ${w.eins}. n ist die Anzahl ${w.viele}, die ich kaufe.`,
      vergleich: 'Sagt dein Satz dasselbe? Achte darauf, dass du beides erklärst.',
    },
  })
  return { bild: preisBild(w, p, 3), bildText: tabelleText(w), rede, auftrag: `Prüfe, was bei ${n} nicht stimmt.`, aufgaben, lob: 'Merke dir: Die Zahl vor dem n ist der Preis pro Stück, n ist die Anzahl.' }
}

const TITEL_1 = ['An der Kasse', 'Die Rechnung dahinter', 'Die Preismaschine', 'Doppelt so viele', 'Wer hat recht?']
const ZUSAMMEN_1 = ['Kostet jedes Stück gleich viel, rechnest du Anzahl ⋅ Preis pro Stück.', 'Für n Stück zu 3 Franken heisst der Term 3n. Die 3 ist der Preis pro Stück, n ist die Anzahl.']

type Bau = Pick<Station, 'regel' | 'kasse' | 'maschine'>
const BAUER_1: ((r: Zufall, n: Niveau) => Bau)[] = [
  (r, n) => ({ kasse: kasse(r, n) }),
  (r, n) => ({ regel: rechnung(r, n) }),
  (r, n) => ({ maschine: maschine(r, n) }),
  (r, n) => ({ regel: doppelt(r, n) }),
  (r, n) => ({ regel: werHatRecht(r, n) }),
]
function station(id: string, titel: string, lernziel: string, bauer: (r: Zufall, n: Niveau) => Bau, kind: string, samen: number, niveau: Niveau): Station {
  const bauen = (sm: number) => bauer(zufall(hash(`${kind}|l3-${id}-${niveau}|${sm}`)), niveau)
  const b = bauen(samen)
  return { id, titel, lernziel, ...b, ...(b.regel ? { regel: mitErsatz(b.regel, (sm) => bauen(sm).regel!, samen) } : {}) }
}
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
