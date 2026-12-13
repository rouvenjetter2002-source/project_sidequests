import type { Aufgabe, GrundGeschichte, Schwierigkeit } from './types'

type Art = GrundGeschichte['art']
// Die markierte Zahl ist die gesuchte Angabe auf Karte 1. Die Reihenfolge
// der beiden Zahlen im Text entspricht der Rechnung, auch bei Vergleichen.
type Geschichte = [Art | 'einpacken', string, string, string]

const leicht: Geschichte[] = [
  ['plus', 'Lina hat 8 Murmeln und bekommt [5] dazu. Wie viele Murmeln hat sie jetzt?', 'Wie viele Murmeln bekommt Lina?', 'Die neuen Murmeln kommen zu Linas Vorrat dazu.'],
  ['minus', 'Noah hat [12] Äpfel. Er verschenkt 4 davon. Wie viele bleiben ihm?', 'Wie viele Äpfel hatte Noah zuerst?', 'Die verschenkten Äpfel fehlen jetzt in Noahs Vorrat.'],
  ['mal', 'Auf 3 Tellern liegen je [4] Kekse. Wie viele Kekse sind es insgesamt?', 'Wie viele Kekse liegen auf einem Teller?', 'Auf jedem Teller liegt die gleiche Anzahl Kekse.'],
  ['geteilt', 'Sara verteilt [10] Beeren gleichmässig auf 2 Schalen. Wie viele Beeren kommen in jede Schale?', 'Wie viele Beeren gibt es insgesamt?', 'Alle Beeren werden gleichmässig auf die Schalen verteilt.'],
  ['plus', 'Im Teich schwimmen [7] Enten. 6 weitere landen im Wasser. Wie viele Enten sind jetzt im Teich?', 'Wie viele Enten waren schon im Teich?', 'Die gelandeten Enten kommen zu den schwimmenden dazu.'],
  ['minus', 'Auf dem Tisch liegen 15 Karten. Mia nimmt [6] weg. Wie viele liegen noch da?', 'Wie viele Karten nimmt Mia?', 'Nur die Karten auf dem Tisch zählen noch.'],
  ['mal', 'In [4] Tüten stecken je 5 Bonbons. Wie viele Bonbons sind in allen Tüten?', 'Wie viele Tüten gibt es?', 'Jede Tüte enthält gleich viele Bonbons.'],
  ['einpacken', 'Leo packt 12 Stifte in Schachteln mit je [3] Stiften. Wie viele Schachteln füllt er?', 'Wie viele Stifte passen in eine Schachtel?', 'Jede volle Schachtel braucht gleich viele Stifte.'],
  ['plus', 'Im Korb liegen 9 rote und [4] grüne Äpfel. Wie viele Äpfel sind im Korb?', 'Wie viele Äpfel sind grün?', 'Beide Farben zählen zur Gesamtzahl.'],
  ['minus', 'Am Baum hängen [16] Birnen. 7 fallen herunter. Wie viele hängen noch am Baum?', 'Wie viele Birnen hingen zuerst am Baum?', 'Die heruntergefallenen Birnen fehlen jetzt am Baum.'],
  ['mal', 'Es gibt [5] Velos mit je 2 Rädern. Wie viele Räder sind das insgesamt?', 'Wie viele Velos gibt es?', 'Jedes Velo trägt gleich viele Räder zur Gesamtzahl bei.'],
  ['geteilt', 'Ali verteilt 18 Karten gleichmässig an [3] Personen. Wie viele bekommt jede Person?', 'Wie viele Personen bekommen Karten?', 'Jede Person erhält gleich viele Karten.'],
]

const mittel: Geschichte[] = [
  ['einpacken', '[24] Schülerinnen und Schüler bilden Gruppen mit je 6 Personen. Wie viele Gruppen entstehen?', 'Wie viele Personen sind es insgesamt?', 'Bilde gleich grosse Gruppen, bis alle Personen verteilt sind.'],
  ['plus', 'Im Bus sitzen 17 Personen. An der Haltestelle steigen [8] ein. Niemand steigt aus. Wie viele fahren weiter?', 'Wie viele Personen steigen ein?', 'Alle bisherigen Fahrgäste bleiben im Bus. Weitere steigen ein.'],
  ['mal', 'Im Kino sind [6] Reihen mit je 7 Plätzen voll besetzt. Wie viele Plätze sind das?', 'Wie viele Reihen sind besetzt?', 'Jede besetzte Reihe trägt gleich viele Plätze bei.'],
  ['minus', 'Im Saal gibt es 35 Plätze. [19] sind besetzt. Wie viele sind frei?', 'Wie viele Plätze sind besetzt?', 'Die freien Plätze sind der Rest nach Abzug der besetzten Plätze.'],
  ['geteilt', 'Ein Team verteilt [32] Bälle gleichmässig auf 4 Körbe. Wie viele liegen danach in jedem Korb?', 'Wie viele Bälle gehören dem Team?', 'Die Bälle werden in gleich grosse Mengen aufgeteilt.'],
  ['minus', 'Nora hat [28] Sticker, Tim hat 16. Wie viele Sticker hat Nora mehr als Tim?', 'Wie viele Sticker hat Nora?', 'Gesucht ist der Unterschied zwischen den beiden Mengen.'],
  ['plus', 'Jonas sammelt [18] Steine. Elif sammelt 7 mehr als Jonas. Wie viele sammelt Elif?', 'Wie viele Steine sammelt Jonas?', 'Elif hat die gleiche Menge wie Jonas und noch weitere Steine.'],
  ['mal', 'Ein Bäcker füllt 5 Bleche mit je [8] Brötchen. Wie viele Brötchen backt er?', 'Wie viele Brötchen liegen auf einem Blech?', 'Die Anzahl auf einem Blech kommt auf jedem Blech vor.'],
  ['einpacken', 'Aus 36 Blumen bindet Pia Sträusse mit je [9] Blumen. Wie viele Sträusse kann sie binden?', 'Wie viele Blumen gehören in einen Strauss?', 'Jeder Strauss braucht dieselbe Anzahl Blumen.'],
  ['minus', 'Ein Buch hat [48] Seiten. Kim hat schon 23 Seiten gelesen. Wie viele fehlen noch?', 'Wie viele Seiten hat das ganze Buch?', 'Die gelesenen Seiten sind schon erledigt. Gesucht ist der Rest.'],
  ['plus', 'Liv holt zuerst 26 Punkte und danach [15] Punkte. Wie viele Punkte sind es zusammen?', 'Wie viele Punkte holt Liv danach?', 'Beide Runden zählen für Livs Punktestand.'],
  ['mal', 'Eine Klasse braucht für [7] Tische je 4 Stühle. Wie viele Stühle braucht sie?', 'Für wie viele Tische braucht sie Stühle?', 'Zu jedem Tisch gehört dieselbe Anzahl Stühle.'],
]

const schwer: Geschichte[] = [
  ['minus', 'Leon hat 36 Sammelkarten und damit [8] mehr als Mia. Wie viele Sammelkarten hat Mia?', 'Wie gross ist der Unterschied?', 'Leon hat mehr. Für Mias kleinere Menge nimmst du den Unterschied weg.'],
  ['plus', 'Aylin hat [27] Perlen und damit 9 weniger als Zoë. Wie viele Perlen hat Zoë?', 'Wie viele Perlen hat Aylin?', 'Zoë hat mehr Perlen als Aylin. Ergänze den Unterschied.'],
  ['mal', 'Bei einem Turnier spielen [8] Teams mit je 9 Personen. Wie viele Personen spielen mit?', 'Wie viele Teams spielen mit?', 'Zähle die Personen pro Team für jedes Team einmal.'],
  ['geteilt', 'Mara besitzt 63 Karten. Sie hat [3]-mal so viele wie Ben. Wie viele Karten hat Ben?', 'Wie oft passt Bens Menge in Maras Menge?', 'Teile Maras Karten in gleich grosse Stapel. Ben hat einen solchen Stapel.'],
  ['plus', 'Nach dem Verschenken bleiben Noé 34 Sticker. Er hat [16] verschenkt. Wie viele hatte er vorher?', 'Wie viele Sticker hat Noé verschenkt?', 'Für den Anfangsbestand legst du die verschenkten Sticker wieder dazu.'],
  ['minus', 'Nach einem Gewinn hat Ella [52] Punkte. Sie hat gerade 17 gewonnen. Wie viele Punkte hatte sie vorher?', 'Wie viele Punkte hat Ella nach dem Gewinn?', 'Vor dem Gewinn hatte Ella weniger Punkte. Nimm den Gewinn wieder weg.'],
  ['einpacken', 'Ein Bauer verpackt [72] Eier. In jeden Karton passen 6 Eier. Wie viele volle Kartons braucht er?', 'Wie viele Eier werden verpackt?', 'Verteile alle Eier auf volle Kartons.'],
  ['mal', 'Im Lager stehen [5] volle Kisten mit je 14 Flaschen. Wie viele Flaschen sind im Lager?', 'Wie viele Kisten stehen im Lager?', 'Jede Kiste enthält gleich viele Flaschen.'],
  ['geteilt', 'Ein Album enthält 96 Fotos. Sie sind gleichmässig auf [8] Seiten verteilt. Wie viele Fotos sind auf einer Seite?', 'Auf wie viele Seiten sind die Fotos verteilt?', 'Verteile die Fotos gleichmässig auf alle Seiten.'],
  ['plus', 'Im ersten Regal stehen [46] Bücher. Das sind 18 weniger als im zweiten. Wie viele stehen im zweiten Regal?', 'Wie viele Bücher stehen im ersten Regal?', 'Im zweiten Regal stehen mehr Bücher. Zum ersten Bestand kommt der Unterschied dazu.'],
  ['minus', 'Das rote Team hat 81 Punkte. Es liegt [24] Punkte vor dem blauen Team. Wie viele Punkte hat das blaue Team?', 'Wie gross ist der Vorsprung?', 'Das blaue Team hat weniger Punkte. Ziehe den Vorsprung vom roten Punktestand ab.'],
  ['mal', 'Sara hat 4-mal so viele Murmeln wie Luca. Luca hat [12] Murmeln. Wie viele Murmeln hat Sara?', 'Wie viele Murmeln hat Luca?', 'Sara hat mehrere Gruppen mit jeweils so vielen Murmeln wie Luca.'],
]

const zeichen = { plus: '+', minus: '−', mal: '·', geteilt: ':' }
const gedanke = {
  plus: 'Welche Mengen gehören zusammen?',
  minus: 'Welche Menge ist grösser und welcher Teil fehlt?',
  mal: 'Wie oft kommt dieselbe Menge vor?',
  geteilt: 'Kennst du schon die Gesamtmenge?',
}
const fehler = {
  plus: 'Beim Addieren werden zwei Mengen zusammengezählt.',
  minus: 'Beim Subtrahieren suchst du einen Rest oder einen Unterschied.',
  mal: 'Beim Multiplizieren wiederholst du eine Menge.',
  geteilt: 'Beim Dividieren teilst du eine Gesamtmenge auf.',
}

function aufgabe([fall, text, suchfrage, grund]: Geschichte, schwierigkeit: Schwierigkeit): Aufgabe {
  const art: Art = fall === 'einpacken' ? 'geteilt' : fall
  const satz = text.replace(/[\[\]]/g, '')
  const [a, b] = satz.match(/\d+/g)!.map(Number)
  const fokus = text.indexOf('[') < text.search(/\d/) ? 0 : 1
  const rechnung = (op: Art) => `${a} ${zeichen[op]} ${b}`
  const term = rechnung(art)
  const ergebnis = { plus: a + b, minus: a - b, mal: a * b, geteilt: a / b }[art]
  const weg = `${grund} ${term} = ${ergebnis}.`
  const tipp = `Schreibe eine Rechnung mit ${a} und ${b}. Lass das Ergebnis weg.`
  const falsch = (Object.keys(zeichen) as Art[]).filter(op => op !== art)
    .map(op => ({ text: rechnung(op), feedback: `${fehler[op]} ${gedanke[art]}` }))
  const eingabe = schwierigkeit === 3
  const hinweise = [gedanke[art], grund, {
    plus: `Beginne mit ${a}. Die gesuchte Menge ist grösser.`,
    minus: `Beginne mit ${a}. Die gesuchte Menge ist kleiner.`,
    mal: `Stelle dir ${a} Gruppen mit je ${b} Dingen vor.`,
    geteilt: fall === 'einpacken' ? `Bilde aus ${a} Dingen Gruppen mit je ${b} Dingen.` : `Verteile ${a} Dinge auf ${b} gleich grosse Gruppen.`,
  }[art]]
  return {
    id: `grund-geschichte-${art}-${a}-${b}`, vorlage: 'grund-geschichte', themaId: 'm1', stufe: 1, schwierigkeit, rechenart: art,
    frage: satz + (eingabe ? ' Schreibe die Rechnung ohne Ergebnis.' : ' Welche Rechnung passt?'),
    bild: null, antworten: [{ text: term, feedback: weg }, ...(eingabe ? [] : falsch)], richtig: 0, mischen: !eingabe, hinweise,
    zahl: eingabe ? {
      wert: 0, etikett: 'Rechnung', weg, gesamt: -1, nenner: -1, restZahl: -1,
      rueck: { gesamt: tipp, nenner: tipp, rest: tipp, sonst: tipp },
      term: { richtig: term, tipp, fehler: falsch.map(f => ({ term: f.text, text: f.feedback })) },
    } : undefined,
    erklaerung: {
      schritte: [{ titel: 'Was ist gesucht?', text: grund, bild: null }], merke: grund, merkeBild: null, kontrolle: null,
      geschichteMitmach: { art, a, b, satz, suchfrage, fokus, grund, term, einpacken: fall === 'einpacken' },
    },
  }
}

export function grundGeschichten(): Aufgabe[] {
  return [...leicht.map(g => aufgabe(g, 1)), ...mittel.map(g => aufgabe(g, 2)), ...schwer.map(g => aufgabe(g, 3))]
}
