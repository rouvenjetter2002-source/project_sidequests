import type { Aufgabe, AufgabeAntwort, AufgabeTeil, Schwierigkeit } from './types'

export const grundStrategieVorlagen = ['grund-vereinfachen', 'grund-produktvergleich', 'grund-abschaetzen', 'grund-gegenbeispiel'] as const
type Vorlage = typeof grundStrategieVorlagen[number]

export type GrundStrategieAktion =
  | { art: 'zahl'; wert: number }
  | { art: 'wahl'; optionen: string[]; richtig: number }
  | { art: 'faktoren'; produkte: [{ faktoren: string[]; richtig: number }, { faktoren: string[]; richtig: number }] }

export interface GrundStrategieSchritt {
  titel: string
  frage: string
  rechnungen: string[]
  aktion: GrundStrategieAktion
  tipp: string
  ergebnis: string[]
}

const zahl = (wert: number): GrundStrategieAktion => ({ art: 'zahl', wert })
const wahl = (optionen: string[], richtig: number): GrundStrategieAktion => ({ art: 'wahl', optionen, richtig })
const mal = (a: number, b: number) => `${a} · ${b}`
const geteilt = (a: number, b: number) => `${a} : ${b}`
const antwort = (text: string | number, feedback: string): AufgabeAntwort => ({ text: String(text), feedback })
const zahlteil = (frage: string, etikett: string, wert: number, tipp: string): AufgabeTeil =>
  ({ art: 'zahl', frage, etikett, richtig: String(wert), tipp })

function zahlenfeld(wert: number, etikett: string, weg: string, tipp: string, rechnung?: { vor: string; nach: string }): NonNullable<Aufgabe['zahl']> {
  return {
    wert, etikett, stellen: String(wert).length, weg, rechnung, gesamt: -1, nenner: -1, restZahl: -1,
    rueck: { gesamt: tipp, nenner: tipp, rest: tipp, sonst: tipp },
  }
}

function aufgabe(
  vorlage: Vorlage, schwierigkeit: Schwierigkeit, i: number, frage: string, antworten: AufgabeAntwort[],
  hinweise: string[], weg: string, schritte: GrundStrategieSchritt[],
): Aufgabe {
  return {
    id: `${vorlage}-${schwierigkeit}-${i}`, vorlage, themaId: 'm1', stufe: 7, schwierigkeit,
    frage, bild: null, antworten, richtig: 0, mischen: antworten.length > 1, hinweise,
    erklaerung: {
      schritte: [{ titel: schritte[0].titel, text: weg, bild: null }],
      merke: hinweise[1], merkeBild: null, kontrolle: weg, grundStrategieMitmach: schritte,
    },
  }
}

function vereinfachen(s: Schwierigkeit, i: number): Aufgabe {
  const schwer = s === 3
  const plus = s === 1 && i % 2 === 0
  const zeichen = plus ? '+' : '−'
  const vorschlag = schwer ? 73 + (i % 10) * 2 : 7 + (i % 8) * s
  const links = schwer ? 41 + Math.floor(i / 10) * 7 + i % 5 : 13 + i
  const luecke = schwer ? 2 + i % 12 : plus ? links + 8 + i % 7 : 3 + i % (s * 8)
  const rechts = plus ? luecke - links : links - luecke
  const faktor = vorschlag === links || vorschlag === rechts ? Math.max(links, rechts) + 1 : vorschlag
  const rundeZahl = schwer && i % 3 === 2 ? 200 : 100
  const weiterer = rundeZahl - faktor
  const umgedreht = !schwer && i % 3 === 0
  const erstes = mal(faktor, links)
  const zweites = umgedreht ? mal(rechts, faktor) : mal(faktor, rechts)
  const drittes = schwer ? ` + ${mal(weiterer, luecke)}` : ''
  const ausdruck = `${erstes} ${zeichen} ${zweites}${drittes}`
  const klammer = `${faktor} · (${links} ${zeichen} ${rechts})`
  const produkt = mal(faktor, luecke)
  const ergebnis = schwer ? rundeZahl * luecke : faktor * luecke
  const letzteRechnung = schwer ? mal(rundeZahl, luecke) : produkt
  const weg = `${ausdruck} = ${klammer}${drittes} = ${produkt}${drittes}${schwer ? ` = (${faktor} + ${weiterer}) · ${luecke}` : ''} = ${ergebnis}.`
  const tipp = `Suche in ${erstes} und ${zweites} dieselbe Zahl.`
  const klammerTipp = `Rechne mit ${links} und ${rechts}. Achte auf das Zeichen ${zeichen} zwischen den Produkten.`
  const schritte: GrundStrategieSchritt[] = [
    {
      titel: 'Finde die gemeinsame Zahl', frage: 'Tippe die Zahl an, die in beiden Produkten vorkommt.',
      rechnungen: [`${erstes} ${zeichen} ${zweites}`],
      aktion: { art: 'faktoren', produkte: [
        { faktoren: [String(faktor), String(links)], richtig: 0 },
        { faktoren: (umgedreht ? [rechts, faktor] : [faktor, rechts]).map(String), richtig: umgedreht ? 1 : 0 },
      ] },
      tipp, ergebnis: [klammer],
    },
    {
      titel: 'Fülle die Lücke', frage: 'Rechne zuerst in der Klammer. Welche Zahl passt in die Lücke?',
      rechnungen: [`${klammer} = ${faktor} · □`], aktion: zahl(luecke), tipp: klammerTipp, ergebnis: [produkt],
    },
    {
      titel: 'Rechne geschickt zu Ende', frage: schwer ? 'Fasse die beiden Produkte zusammen. Was ergibt die ganze Rechnung?' : 'Was ergibt das Produkt?',
      rechnungen: [`${produkt}${drittes}`], aktion: zahl(ergebnis),
      tipp: schwer ? `Mal ${luecke} kommt zweimal vor. Zähle ${faktor} und ${weiterer} zusammen.` : `Multipliziere ${faktor} und ${luecke}.`,
      ergebnis: [`${letzteRechnung} = ${ergebnis}`],
    },
  ]
  const falscheKlammer = plus ? '−' : '+'
  const mitLuecke = s === 2 && i % 2 === 1
  const auswahl = s === 1 ? [
    antwort(klammer, weg),
    antwort(`${faktor} · (${links} ${falscheKlammer} ${rechts})`, 'Übernimm das Zeichen zwischen den beiden Produkten.'),
    antwort(`(${faktor} + ${faktor}) · (${links} ${zeichen} ${rechts})`, 'Die gemeinsame Zahl brauchst du vor der Klammer nur einmal.'),
    antwort(`${klammer} · ${faktor}`, 'Vor der Klammer bleibt ein gemeinsamer Faktor übrig.'),
  ] : [antwort(mitLuecke ? luecke : ergebnis, weg)]
  const frage = s === 1 ? `Welche kürzere Rechnung passt zu ${ausdruck}?`
    : mitLuecke ? 'Welche Zahl fehlt im kürzeren Produkt?' : `Berechne geschickt: ${ausdruck}.`
  const a = aufgabe('grund-vereinfachen', s, i, frage, auswahl, [
    'Welche Zahl kommt in beiden Produkten vor?',
    'Ziehe die gemeinsame Zahl vor die Klammer. Das Zeichen zwischen den Produkten bleibt in der Klammer.',
    schwer ? 'Fasse nach der ersten Klammer noch einmal Produkte mit einer gemeinsamen Zahl zusammen.' : 'Berechne zuerst die Klammer und multipliziere erst danach.',
  ], weg, schritte)
  if (s === 2) a.zahl = mitLuecke
    ? zahlenfeld(luecke, 'Fehlende Zahl', weg, klammerTipp, { vor: `${ausdruck} = ${faktor} ·`, nach: '' })
    : zahlenfeld(ergebnis, 'Ergebnis', weg, tipp)
  if (schwer) a.teile = { teile: [
    zahlteil(`Ersetze die ersten beiden Produkte durch ${faktor} · □.`, 'Zahl in der Lücke', luecke, klammerTipp),
    zahlteil('Berechne jetzt die ganze Rechnung.', 'Ergebnis', ergebnis, schritte[2].tipp),
  ] }
  return a
}

const produktAbstaende = {
  1: [[1, 2], [1, 3], [2, 3], [2, 4], [3, 4]],
  2: [[1, 4], [2, 5], [3, 5], [3, 6], [4, 6]],
  3: [[2, 6], [3, 7], [4, 8], [5, 8], [6, 9]],
} as const

function produktvergleich(s: Schwierigkeit, i: number): Aufgabe {
  const paare = produktAbstaende[s]
  const kleinsteMitte = s === 1 ? 7 : s === 2 ? 10 : 13
  const mitte = kleinsteMitte + Math.floor(i / paare.length)
  const [nah, fern] = paare[i % paare.length]
  const [abstandA, abstandB] = i % 2 === 0 ? [fern, nah] : [nah, fern]
  const a = mal(mitte - abstandA, mitte + abstandA)
  const b = mal(mitte - abstandB, mitte + abstandB)
  const abzugA = abstandA * abstandA
  const abzugB = abstandB * abstandB
  const differenz = Math.abs(abzugA - abzugB)
  const groesser = abzugA < abzugB ? 'A' : 'B'
  const kleiner = groesser === 'A' ? 'B' : 'A'
  const mitteMal = mal(mitte, mitte)
  const rechnungen = [`A: ${a}`, `B: ${b}`]
  const weg = `A ist ${mitteMal} − ${abzugA}. B ist ${mitteMal} − ${abzugB}. ${groesser} ist um ${differenz} grösser.`
  const tipp = `Die Faktoren jedes Produkts liegen gleich weit unter und über ${mitte}.`
  const schritte: GrundStrategieSchritt[] = [
    {
      titel: 'Finde die Mitte', frage: 'Welche Zahl liegt bei beiden Produkten genau zwischen den Faktoren?',
      rechnungen, aktion: zahl(mitte),
      tipp: `Beginne bei ${mitte - abstandA}. Gehe die Hälfte des Wegs zu ${mitte + abstandA}.`,
      ergebnis: [`${a} = (${mitte} − ${abstandA}) · (${mitte} + ${abstandA})`],
    },
    {
      titel: 'Vergleiche mit der Mitte', frage: `Wie viel musst du von ${mitteMal} abziehen, damit das Produkt A entsteht?`,
      rechnungen: [`${a} = ${mitteMal} − □`], aktion: zahl(abzugA),
      tipp: `Beim Ausmultiplizieren fallen +${abstandA} · ${mitte} und −${abstandA} · ${mitte} weg. Übrig bleibt der Abzug ${abstandA} · ${abstandA}.`,
      ergebnis: [`+${abstandA} · ${mitte} − ${abstandA} · ${mitte} = 0`, `A: ${mitteMal} − ${abzugA}`],
    },
    {
      titel: 'Berechne den Unterschied', frage: 'Wie gross ist der Unterschied zwischen A und B?',
      rechnungen: [`A: ${mitteMal} − ${abzugA}`, `B: ${mitteMal} − ${abzugB}`],
      aktion: zahl(differenz), tipp: `Vergleiche nur die beiden Abzüge ${abzugA} und ${abzugB}.`,
      ergebnis: [`${groesser} ist um ${differenz} grösser.`],
    },
  ]
  const grundfrage = `Vergleiche A = ${a} und B = ${b}.`
  const antworten = s === 1 ? [
    antwort(`Produkt ${groesser}`, weg),
    antwort(`Produkt ${kleiner}`, 'Vergleiche, bei welchem Produkt du mehr vom gemeinsamen Ausgangswert abziehst.'),
    antwort('Beide sind gleich gross', 'Die Mitte ist gleich. Prüfe auch den Abstand der Faktoren zur Mitte.'),
  ] : [antwort(differenz, weg)]
  const aAufgabe = aufgabe('grund-produktvergleich', s, i, s === 1 ? `${grundfrage} Welches Produkt ist grösser?`
    : s === 2 ? `${grundfrage} Wie gross ist der Unterschied?` : grundfrage, antworten, [
    'Gibt es bei beiden Produkten dieselbe Mitte?',
    'Multipliziere die Mitte mit sich selbst. Davon geht der Abstand zur Mitte mal sich selbst weg.',
    'In beiden Produkten steht derselbe Ausgangswert. Vergleiche die Abzüge.',
  ], weg, schritte)
  if (s === 2) aAufgabe.zahl = zahlenfeld(differenz, 'Unterschied', weg, tipp)
  if (s === 3) aAufgabe.teile = { teile: [
    zahlteil(`Um wie viel liegt A unter ${mitteMal}?`, 'Abzug bei A', abzugA, tipp),
    zahlteil('Wie gross ist der Unterschied zwischen A und B?', 'Unterschied', differenz, schritte[2].tipp),
  ] }
  return aAufgabe
}

const grenzen = ['Zu klein', 'Zu gross', 'Die Grenzen reichen nicht aus']
function abschaetzen(s: Schwierigkeit, i: number): Aufgabe {
  const handlich = s === 1 ? 20 + i : s === 2 ? 398 + i * 3 : 702 + i * 11
  const unten = s === 1 ? 10 + Math.floor(i / 4) * 5 : s === 2 ? 50 + i % 4 * 10 : 80 + i % 5 * 10
  const oben = unten + (s === 1 ? 5 : s === 2 ? 2 : 10)
  const unhandlich = s === 2 ? unten + 1 : unten + 1 + i % (oben - unten - 1)
  const min = handlich * unten
  const max = handlich * oben
  const putativ = i % 3 === 0 ? min - (s === 2 ? 2 : 2 + i % 9)
    : i % 3 === 1 ? max + i % 8 : min + Math.floor((max - min) / 2)
  const index = putativ <= min ? 0 : putativ >= max ? 1 : 2
  const produkt = mal(handlich, unhandlich)
  const untere = mal(handlich, unten)
  const obere = mal(handlich, oben)
  const urteil = index === 0 ? `${putativ} ist zu klein.` : index === 1 ? `${putativ} ist zu gross.`
    : `${putativ} liegt dazwischen. Du brauchst eine genauere Rechnung.`
  const weg = `${min} < ${produkt} < ${max}. ${urteil}`
  const tipp = `Vergleiche ${unhandlich} mit ${unten} und ${oben}. Der andere Faktor bleibt ${handlich}.`
  const rahmen = `${untere} < ${produkt} < ${obere}`
  const schritte: GrundStrategieSchritt[] = [
    {
      titel: 'Finde die untere Grenze', frage: `Ersetze ${unhandlich} durch ${unten}. Was ergibt das kleinere Produkt?`,
      rechnungen: [`Vorschlag: ${produkt} = ${putativ}`, rahmen],
      aktion: zahl(min), tipp: `Rechne nur ${untere}. Zerlege den runden Faktor, wenn dir das hilft.`,
      ergebnis: [`${min} < ${produkt}`],
    },
    {
      titel: 'Finde die obere Grenze', frage: `Ersetze ${unhandlich} jetzt durch ${oben}. Was ergibt das grössere Produkt?`,
      rechnungen: [`${min} < ${produkt} < ${obere}`], aktion: zahl(max),
      tipp: `Rechne ${untere} und zähle ${mal(handlich, oben - unten)} dazu.`,
      ergebnis: [`${min} < ${produkt} < ${max}`],
    },
    {
      titel: 'Prüfe den Vorschlag', frage: `Was zeigen die beiden Grenzen für ${putativ}?`,
      rechnungen: [`${min} < ${produkt} < ${max}`], aktion: wahl(grenzen, index),
      tipp: `Prüfe, wo ${putativ} im Vergleich zu ${min} und ${max} liegt.`,
      ergebnis: [urteil],
    },
  ]
  const fehlertexte = ['Prüfe, ob der Vorschlag wirklich unterhalb oder genau auf der unteren Grenze liegt.',
    'Prüfe, ob der Vorschlag wirklich oberhalb oder genau auf der oberen Grenze liegt.',
    'Ein Vorschlag auf oder ausserhalb der Grenzen kann ausgeschlossen werden.']
  const frage = `Jemand rechnet ${produkt} = ${putativ}. Prüfe mit ${untere} und ${obere}.`
  const auswahl = s === 1 ? [antwort(grenzen[index], weg), ...grenzen.flatMap((g, j) => j === index ? [] : [antwort(g, fehlertexte[j])])]
    : [antwort(grenzen[index], weg)]
  const a = aufgabe('grund-abschaetzen', s, i, s === 1 ? `${frage} Was zeigen die Grenzen?` : frage, auswahl, [
    'Welches der beiden Hilfsprodukte ist kleiner als das gesuchte Produkt?',
    'Das gesuchte Produkt liegt zwischen den beiden Hilfsprodukten.',
    'Vergleiche den Vorschlag mit beiden Grenzen. Auf einer Grenze kann das Ergebnis hier nicht liegen.',
  ], weg, schritte)
  if (s > 1) a.teile = { teile: [
    zahlteil(s === 2 && index === 1 ? 'Wie gross ist die obere Grenze?' : 'Wie gross ist die untere Grenze?',
      s === 2 && index === 1 ? 'Obere Grenze' : 'Untere Grenze', s === 2 && index === 1 ? max : min, tipp),
    ...(s === 3 ? [zahlteil('Wie gross ist die obere Grenze?', 'Obere Grenze', max, schritte[1].tipp)] : []),
    { art: 'wahl', frage: 'Was zeigen die Grenzen für den Vorschlag?', antworten: grenzen, richtig: String(index), tipp: schritte[2].tipp },
  ] }
  return a
}

const behauptung = '«Wenn beim Teilen beide Zahlen grösser werden, wird auch das Ergebnis grösser.»'
function gegenbeispiel(s: Schwierigkeit, i: number): Aufgabe {
  const musterbeispiel = s === 1 && i === 0
  const teiler = musterbeispiel ? 6 : 3 + i % 8 + (s - 1) * 3
  const ergebnis = 4 + Math.floor(i / 8) + (s - 1) * 4 + i % 3
  const start = teiler * ergebnis
  const neuerTeiler = musterbeispiel ? 10 : s === 1 ? teiler + 4 + i % 5 : teiler * (2 + i % 3)
  const alt = geteilt(start, teiler)
  const moeglicheErgebnisse = Array.from({ length: ergebnis - 1 }, (_, j) => j + 1).filter(z => neuerTeiler * z > start)
  const besser = moeglicheErgebnisse.at(-1)!
  const beispiel = geteilt(neuerTeiler * besser, neuerTeiler)
  const weg = `${alt} = ${ergebnis}, aber ${beispiel} = ${besser}. Beide Zahlen sind gewachsen und das Ergebnis ist kleiner geworden.`
  const groesser = geteilt(neuerTeiler * (ergebnis + 1), neuerTeiler)
  const zahlKlein = geteilt(neuerTeiler * Math.floor(start / neuerTeiler), neuerTeiler)
  const teilerKlein = geteilt(teiler * (ergebnis + 1), teiler)
  const ablenker = [
    antwort(groesser, 'Bei dieser Rechnung wird das Ergebnis tatsächlich grösser.'),
    antwort(zahlKlein, 'Die Zahl vor dem Geteiltzeichen muss grösser werden.'),
    antwort(teilerKlein, 'Die Zahl nach dem Geteiltzeichen muss ebenfalls grösser werden.'),
  ]
  const schritte: GrundStrategieSchritt[] = [
    {
      titel: 'Berechne die erste Division', frage: 'Was ergibt die erste Rechnung?',
      rechnungen: [alt], aktion: zahl(ergebnis),
      tipp: `Welche Zahl ergibt mal ${teiler} genau ${start}?`, ergebnis: [`${alt} = ${ergebnis}`],
    },
    {
      titel: 'Prüfe die zweite Division', frage: 'Beide Zahlen sind grösser. Was ergibt die zweite Rechnung?',
      rechnungen: [`${alt} = ${ergebnis}`, beispiel], aktion: zahl(besser),
      tipp: `Welche Zahl ergibt mal ${neuerTeiler} genau ${neuerTeiler * besser}?`,
      ergebnis: [`${beispiel} = ${besser}`],
    },
    {
      titel: 'Entscheide über die Behauptung', frage: behauptung,
      rechnungen: [`${alt} = ${ergebnis}`, `${beispiel} = ${besser}`],
      aktion: wahl(['Stimmt immer', 'Stimmt hier nicht'], 1),
      tipp: `Vergleiche ${ergebnis} und ${besser}. Was ist mit dem Ergebnis passiert?`,
      ergebnis: ['Ein Gegenbeispiel reicht. Hier wird das Ergebnis kleiner.'],
    },
  ]
  const frage = `${behauptung} Die erste Rechnung ist ${alt} = ${ergebnis}.`
  const auftrag = s === 1 ? ' Welche zweite Rechnung zeigt, dass die Behauptung falsch ist?' : ''
  const a = aufgabe('grund-gegenbeispiel', s, i, frage + auftrag, [
    antwort(beispiel, weg), ...(s === 1 ? ablenker : []),
  ], [
    'Was muss in der zweiten Rechnung grösser sein?',
    'Ein Gegenbeispiel hat grössere Zahlen, aber hier suchen wir ein kleineres Ergebnis.',
    s === 3 ? 'Wähle ein kleineres Ergebnis und rechne damit mal den neuen Teiler. Prüfe die erste Zahl.' : 'Prüfe zuerst die beiden Zahlen der zweiten Rechnung und danach ihr Ergebnis.',
  ], weg, schritte)
  if (s === 2) a.teile = { teile: [
    zahlteil(`Vergleiche die zweite Rechnung ${beispiel}. Was ergibt sie?`, 'Zweites Ergebnis', besser, schritte[1].tipp),
    { art: 'wahl', frage: 'Was zeigt dieses Beispiel?', antworten: ['Die Behauptung stimmt hier nicht', 'Die Behauptung stimmt hier'],
      richtig: '0', tipp: 'Vergleiche das erste und das zweite Ergebnis.' },
  ] }
  if (s === 3) a.teile = { teile: [{
    art: 'rechnung', frage: `Schreib eine Division mit ${neuerTeiler} als Teiler. Die erste Zahl muss grösser sein als ${start}. Das Ergebnis muss eine kleinere ganze Zahl sein als ${ergebnis}. Lass «=» und das Ergebnis weg.`,
    etikett: 'Deine Division', richtig: beispiel, auch: moeglicheErgebnisse.slice(0, -1).map(z => geteilt(neuerTeiler * z, neuerTeiler)),
    tipp: `Wähle ein Ergebnis unter ${ergebnis} und multipliziere es mit ${neuerTeiler}. Prüfe, ob du über ${start} kommst.`,
  }] }
  return a
}

export function grundStrategien(vorlage: Vorlage): Aufgabe[] {
  const erstellen = {
    'grund-vereinfachen': vereinfachen,
    'grund-produktvergleich': produktvergleich,
    'grund-abschaetzen': abschaetzen,
    'grund-gegenbeispiel': gegenbeispiel,
  }[vorlage]
  return ([1, 2, 3] as const).flatMap(s => Array.from({ length: 40 }, (_, i) => erstellen(s, i)))
}
