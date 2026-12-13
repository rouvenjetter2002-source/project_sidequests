import type { Aufgabe, GrundGeschichte, Schwierigkeit } from './types'

type Art = GrundGeschichte['art'] | 'einpacken'
// In der Reihenfolge der Angaben im Text: die beiden bekannten Mengen, dann die gesuchte.
// Eckige Klammern markieren die zusätzliche Angabe bei schweren Aufgaben.
type Fall = [Art, string, string, string, string, [string, string]?]

const leicht: Fall[] = [
  ['plus', 'Lina hat 12 rote und 4 blaue Murmeln.', 'rote Murmeln hat Lina', 'blaue Murmeln hat Lina', 'Murmeln hat Lina insgesamt',
    ['Wie viele rote Murmeln hat Lina mehr als blaue?', 'Dafür müsstest du die beiden Mengen vergleichen.']],
  ['minus', 'Im Bus sitzen 15 Personen. 6 steigen aus.', 'Personen sassen zuerst im Bus', 'Personen steigen aus', 'Personen bleiben im Bus'],
  ['mal', 'Auf 3 Tellern liegen je 5 Kekse.', 'Teller gibt es', 'Kekse liegen auf einem Teller', 'Kekse sind es insgesamt'],
  ['geteilt', 'Amir verteilt 12 Karten gleichmässig an 3 Kinder.', 'Karten verteilt Amir insgesamt', 'Kinder bekommen Karten', 'Karten bekommt jedes Kind'],
  ['plus', 'Im Teich sind 7 Enten. 5 kommen dazu.', 'Enten waren schon da', 'Enten kommen dazu', 'Enten sind jetzt im Teich'],
  ['minus', 'Nina hat 18 Perlen. Sie verschenkt 7 davon.', 'Perlen hatte Nina vorher', 'Perlen verschenkt Nina', 'Perlen behält Nina'],
  ['mal', 'In 4 Beuteln sind je 3 Bälle.', 'Beutel gibt es', 'Bälle sind in einem Beutel', 'Bälle sind in allen Beuteln zusammen'],
  ['einpacken', 'Leo verpackt 15 Eier. In jeden Karton legt er 5 Eier.', 'Eier verpackt Leo', 'Eier sind in einem Karton', 'Kartons füllt Leo'],
  ['plus', 'Auf dem Tisch liegen 9 Äpfel und 6 Birnen.', 'Äpfel liegen auf dem Tisch', 'Birnen liegen auf dem Tisch', 'Früchte liegen auf dem Tisch',
    ['Wie viele Äpfel hat es mehr als Birnen?', 'Hier würdest du den Unterschied suchen.']],
  ['minus', 'Am Baum hängen 16 Kirschen. Jo pflückt 5 davon.', 'Kirschen hingen vorher am Baum', 'Kirschen pflückt Jo', 'Kirschen hängen noch am Baum'],
  ['mal', 'Im Hof stehen 6 Velos mit je 2 Rädern.', 'Velos stehen im Hof', 'Räder hat ein Velo', 'Räder haben die Velos zusammen'],
  ['geteilt', 'Mia verteilt 20 Stifte gleichmässig auf 4 Becher.', 'Stifte hat Mia insgesamt', 'Becher benutzt Mia', 'Stifte sind in jedem Becher'],
]

const mittel: Fall[] = [
  ['einpacken', '24 Schülerinnen und Schüler bilden Gruppen mit je 6 Personen.', 'Personen machen mit', 'Personen sind in einer Gruppe', 'Gruppen entstehen'],
  ['plus', 'Im Zug sitzen 26 Personen. 9 steigen ein, niemand steigt aus.', 'Personen waren schon im Zug', 'Personen steigen ein', 'Personen fahren jetzt mit'],
  ['minus', 'Nora hat 28 Sticker und Tim hat 16 Sticker.', 'Sticker hat Nora', 'Sticker hat Tim', 'Sticker hat Nora mehr als Tim',
    ['Wie viele Sticker haben beide zusammen?', 'Für die gemeinsame Anzahl müsstest du beide Mengen zusammenzählen.']],
  ['mal', 'Eine Halle hat 7 Reihen mit je 8 Plätzen.', 'Reihen hat die Halle', 'Plätze hat eine Reihe', 'Plätze hat die ganze Halle'],
  ['geteilt', '24 Kinder bilden 6 gleich grosse Gruppen.', 'Kinder machen mit', 'Gruppen entstehen', 'Kinder sind in jeder Gruppe'],
  ['minus', 'Von 45 Plätzen sind 18 besetzt.', 'Plätze gibt es insgesamt', 'Plätze sind besetzt', 'Plätze sind frei'],
  ['plus', 'Luis hat 19 Punkte. Ava hat 8 Punkte mehr als Luis.', 'Punkte hat Luis', 'Punkte beträgt Avas Vorsprung', 'Punkte hat Ava',
    ['Wie viele Punkte haben beide zusammen?', 'Überlege zuerst, wie viele Punkte jede Person hat.']],
  ['mal', '5 Teams schicken je 9 Personen ins Rennen.', 'Teams nehmen teil', 'Personen starten pro Team', 'Personen starten insgesamt'],
  ['einpacken', 'Ein Gärtner setzt 42 Blumen in Reihen mit je 7 Blumen.', 'Blumen pflanzt er insgesamt', 'Blumen stehen in jeder Reihe', 'Reihen legt er an'],
  ['minus', 'Lara hat 37 Seiten gelesen. Ben hat 9 Seiten weniger gelesen als Lara.', 'Seiten hat Lara gelesen', 'Seiten beträgt der Unterschied', 'Seiten hat Ben gelesen',
    ['Wie viele Seiten haben beide zusammen gelesen?', 'Dafür müsstest du die Seitenzahlen von Lara und Ben zusammenzählen.']],
  ['plus', 'Nach dem Verkauf sind noch 17 Brote da. 23 wurden verkauft.', 'Brote sind noch da', 'Brote wurden verkauft', 'Brote waren vor dem Verkauf da',
    ['Wie viele Brote wurden mehr verkauft, als noch übrig sind?', 'Dafür müsstest du die beiden Mengen vergleichen.']],
  ['mal', '6 Klassen erhalten je 8 neue Bücher.', 'Klassen erhalten Bücher', 'Bücher erhält eine Klasse', 'Bücher werden insgesamt verteilt'],
]

const schwer: Fall[] = [
  ['mal', 'Auf dem Hof gibt es 8 Gehege mit je 6 Kaninchen. [5] Kaninchen sind weiss.', 'Gehege gibt es', 'Kaninchen leben in einem Gehege', 'Kaninchen leben in allen Gehegen zusammen'],
  ['minus', 'Bei einem Lauf über [5] Kilometer starten 64 Personen. 9 geben auf. Alle anderen kommen ins Ziel.', 'Personen starten', 'Personen geben auf', 'Personen kommen ins Ziel'],
  ['plus', 'Im Bus sitzen 38 Personen. An der Haltestelle warten [12] Personen. 7 steigen ein, niemand steigt aus.', 'Personen sassen zuerst im Bus', 'Personen steigen ein', 'Personen sitzen jetzt im Bus'],
  ['einpacken', 'Eine Bäckerei verpackt 72 Brötchen, davon [18] mit Mohn, in Tüten mit je 8 Brötchen.', 'Brötchen werden verpackt', 'Brötchen sind in jeder Tüte', 'Tüten werden gefüllt'],
  ['plus', 'Beim Spiel erhält Mia 35 Punkte und danach 17 weitere. Ihr Bruder hat [28] Punkte.', 'Punkte erhält Mia zuerst', 'Punkte kommen für Mia dazu', 'Punkte erhält Mia insgesamt'],
  ['geteilt', 'Ein Album kostet [14] Franken. Tom verteilt 96 Fotos gleichmässig auf 8 Seiten.', 'Fotos hat Tom insgesamt', 'Seiten füllt Tom', 'Fotos sind auf jeder Seite'],
  ['minus', 'Von 83 Büchern sind [24] Krimis. Insgesamt sind 36 Bücher ausgeliehen.', 'Bücher gibt es insgesamt', 'Bücher sind ausgeliehen', 'Bücher sind nicht ausgeliehen'],
  ['mal', 'In [3] Hallen spielen insgesamt 9 Teams. Jedes Team hat 7 Mitglieder.', 'Teams spielen mit', 'Mitglieder hat jedes Team', 'Mitglieder haben alle Teams zusammen'],
  ['einpacken', 'Eine Klasse fädelt 84 Perlen zu Armbändern mit je 12 Perlen auf. [16] Perlen sind blau.', 'Perlen werden verwendet', 'Perlen gehören zu einem Armband', 'Armbänder entstehen'],
  ['plus', 'Das rote Team hat 46 Punkte. Das grüne Team hat [31] Punkte. Das blaue Team hat 18 Punkte mehr als das rote.', 'Punkte hat das rote Team', 'Punkte beträgt der Vorsprung von Blau auf Rot', 'Punkte hat das blaue Team'],
  ['mal', 'Jede der 6 Kisten wiegt [4] Kilogramm und enthält 15 Flaschen.', 'Kisten gibt es', 'Flaschen sind in einer Kiste', 'Flaschen sind in allen Kisten zusammen'],
  ['minus', 'Ein Zug hat 95 Sitzplätze. [12] davon sind am Fenster reserviert. Insgesamt sind 48 Plätze reserviert.', 'Sitzplätze hat der Zug', 'Plätze sind insgesamt reserviert', 'Plätze sind nicht reserviert'],
]

const zeichen = { plus: '+', minus: '−', mal: '·', geteilt: ':' }
const regeln = {
  plus: 'Du legst beide Mengen zusammen.',
  minus: 'Du nimmst die zweite Menge von der ersten weg.',
  mal: 'Du wiederholst die gleiche Menge für jede Gruppe.',
  geteilt: 'Du verteilst die Gesamtmenge auf gleich grosse Gruppen.',
  einpacken: 'Du bildest Gruppen mit einer festen Anzahl pro Gruppe.',
}

function aufgabe([fall, text, erste, zweite, ziel, alternative]: Fall, schwierigkeit: Schwierigkeit, nr: number): Aufgabe {
  const art = fall === 'einpacken' ? 'geteilt' : fall
  const satz = text.replace(/[\[\]]/g, '')
  const zahlen = [...text.matchAll(/\[?\d+\]?/g)].map(m => m[0])
  const extra = zahlen.findIndex(z => z.startsWith('['))
  const [a, b] = zahlen.filter((_, i) => i !== extra).map(Number)
  const term = `${a} ${zeichen[art]} ${b}`
  const wert = { plus: a + b, minus: a - b, mal: a * b, geteilt: a / b }[art]
  const fragen = [erste, zweite, ziel].map(t => `Wie viele ${t}?`)
  const eingabe = schwierigkeit === 3
  const grund = regeln[fall]
  const weg = `${grund} ${term} = ${wert}.`
  const tipp = eingabe ? 'Welche beiden Zahlen brauchst du für die Frage?' : 'Welche Angaben kennst du schon aus dem Text?'
  const hinweise = [tipp, grund, {
    plus: `Beginne mit ${a}. Die gesuchte Menge ist grösser.`,
    minus: `Beginne mit ${a}. Die gesuchte Menge ist kleiner.`,
    mal: `Stelle dir ${a} Gruppen mit je ${b} Dingen vor.`,
    geteilt: fall === 'einpacken' ? `Bilde aus ${a} Dingen Gruppen mit je ${b} Dingen.` : `Verteile ${a} Dinge auf ${b} Gruppen.`,
  }[art]]
  const fokus = eingabe ? extra : nr % 2
  const grundfrage = eingabe ? fragen[2] : `Welche Frage passt zu ${term}?`
  const feedback = (n: number) => `Das steht schon im Text. Die Zahl ${n} kennst du bereits.`
  const zusatz = zahlen[extra]?.slice(1, -1)
  const fehler = eingabe ? [a, b].flatMap(n => [`${zusatz} ${zeichen[art]} ${n}`, `${n} ${zeichen[art]} ${zusatz}`]
    .map(t => ({ term: t, text: `Prüfe, ob du die Angabe ${zusatz} für die Frage brauchst.` }))) : []
  return {
    id: `grund-frage-${schwierigkeit}-${nr}`, themaId: 'm1', stufe: 1, vorlage: 'grund-frage', rechenart: art, schwierigkeit,
    frage: satz + ' ' + grundfrage + (eingabe ? ' Schreibe die Rechnung ohne Ergebnis.' : ''),
    bild: null, richtig: 0, mischen: !eingabe, hinweise,
    antworten: eingabe ? [{ text: term, feedback: weg }] : [
      { text: fragen[2], feedback: weg },
      alternative ? { text: alternative[0], feedback: alternative[1] } : { text: fragen[0], feedback: feedback(a) },
      { text: fragen[1], feedback: feedback(b) },
    ],
    zahl: eingabe ? {
      wert: 0, etikett: 'Rechnung', weg, gesamt: -1, nenner: -1, restZahl: -1,
      rueck: { gesamt: tipp, nenner: tipp, rest: tipp, sonst: tipp },
      term: { richtig: term, fehler, tipp: `${grund} Schreibe nur die Rechnung mit den beiden passenden Zahlen.` },
    } : undefined,
    erklaerung: {
      schritte: [{ titel: grundfrage, text: weg, bild: null }], merke: grund, merkeBild: null, kontrolle: null,
      geschichteMitmach: {
        art, a, b, term, satz, grund, einpacken: fall === 'einpacken',
        suchfrage: eingabe ? `${fragen[2]} Welche Zahl brauchst du dafür nicht?` : fragen[fokus],
        fokus, fragen,
      },
    },
  }
}

// Jede Situation hat ein Zahlenpaar pro Schwierigkeit. Nur bei «schwer»
// gehört der Zusatz zum Text. Er beantwortet eine andere Frage.
type Zahlenpaar = [a: number, b: number]
type Variante = [Art, [Zahlenpaar, Zahlenpaar, Zahlenpaar], string, string, string, string, string]

const varianten: Variante[] = [
  ['plus', [[6, 4], [21, 12], [52, 27]], 'Im Garten wachsen {a} Tulpen und {b} Narzissen.', 'Es gibt dort auch [3] Bäume.',
    'Tulpen wachsen im Garten', 'Narzissen wachsen im Garten', 'Tulpen und Narzissen wachsen zusammen im Garten'],
  ['plus', [[7, 4], [23, 15], [54, 28]], 'Am Morgen kommen {a} Gäste ins Museum. Am Nachmittag kommen {b} weitere dazu.', 'Das Museum hat [4] Stockwerke.',
    'Gäste kommen am Morgen', 'Gäste kommen am Nachmittag dazu', 'Gäste hat das Museum an diesem Tag insgesamt'],
  ['plus', [[8, 5], [27, 12], [61, 32]], 'Im ersten Korb liegen {a} Kartoffeln. Im zweiten liegen {b}.', '[2] Kartoffeln im ersten Korb sind besonders gross.',
    'Kartoffeln liegen im ersten Korb', 'Kartoffeln liegen im zweiten Korb', 'Kartoffeln liegen in beiden Körben zusammen'],
  ['plus', [[9, 6], [28, 13], [63, 25]], 'Jasmin sammelt {a} Kastanien. Nil sammelt {b} Kastanien mehr als Jasmin.', 'Nil sammelt auch [3] Tannenzapfen.',
    'Kastanien sammelt Jasmin', 'Kastanien mehr als Jasmin sammelt Nil', 'Kastanien sammelt Nil'],
  ['plus', [[10, 5], [29, 15], [65, 34]], 'Ein Parkplatz hat {a} belegte und {b} freie Plätze.', '[7] der belegten Plätze sind für Gäste reserviert.',
    'Plätze sind belegt', 'Plätze sind frei', 'Plätze hat der Parkplatz insgesamt'],
  ['plus', [[11, 7], [31, 16], [68, 24]], 'Ari hat noch {a} Sammelkarten. Er hat vorher {b} Karten verschenkt.', '[12] der übrigen Karten sind Tierkarten.',
    'Karten hat Ari noch', 'Karten hat Ari verschenkt', 'Karten hatte Ari vor dem Verschenken'],
  ['plus', [[12, 6], [34, 17], [71, 23]], 'Am Samstag backt Luan {a} Muffins. Am Sonntag backt er {b} Muffins.', '[15] der Muffins vom Samstag sind mit Schokolade.',
    'Muffins backt Luan am Samstag', 'Muffins backt Luan am Sonntag', 'Muffins backt Luan am Wochenende insgesamt'],

  ['minus', [[13, 5], [32, 19], [61, 27]], 'Ara hat {a} Malblätter. Sie gibt {b} davon ab.', '[12] ihrer ursprünglichen Blätter sind kariert.',
    'Malblätter hat Ara vor dem Abgeben', 'Malblätter gibt Ara ab', 'Malblätter behält Ara'],
  ['minus', [[14, 4], [34, 22], [68, 29]], 'Im Becken sind {a} Fische. Davon sind {b} orange.', '[3] der Fische haben einen dunklen Fleck.',
    'Fische sind insgesamt im Becken', 'Fische sind orange', 'Fische sind nicht orange'],
  ['minus', [[16, 7], [37, 13], [76, 34]], 'In der Turnhalle hängen {a} Ringe. {b} davon werden abgehängt.', 'Die Halle hat [5] Türen.',
    'Ringe hängen vor dem Abhängen in der Halle', 'Ringe werden abgehängt', 'Ringe bleiben hängen'],
  ['minus', [[17, 8], [41, 23], [81, 36]], 'Eine Gruppe hat {a} Franken in der Kasse. Sie bezahlt {b} Franken für Material.', 'Der Einkauf passt in [3] Taschen.',
    'Franken sind vor dem Einkauf in der Kasse', 'Franken kostet das Material', 'Franken bleiben in der Kasse'],
  ['minus', [[18, 9], [42, 15], [86, 39]], 'In der Werkstatt stehen {a} Stühle. {b} davon sind schon fertig.', '[7] der fertigen Stühle sind grün lackiert.',
    'Stühle stehen in der Werkstatt', 'Stühle sind schon fertig', 'Stühle müssen noch fertig werden'],
  ['minus', [[19, 7], [44, 26], [94, 48]], 'Jetzt sind {a} Personen im Zoo. {b} davon sind gerade hineingegangen.', 'Der Zoo hat [6] Gehege.',
    'Personen sind jetzt im Zoo', 'Personen sind gerade hineingegangen', 'Personen waren unmittelbar davor schon im Zoo'],
  ['minus', [[20, 6], [46, 24], [98, 53]], 'Ruben hat {a} Sticker. Célia hat {b} Sticker weniger als Ruben.', 'Ruben bewahrt seine Sticker in [3] Schachteln auf.',
    'Sticker hat Ruben', 'Sticker weniger als Ruben hat Célia', 'Sticker hat Célia'],

  ['mal', [[2, 5], [4, 7], [6, 12]], 'In {a} Pflanzkübeln wachsen je {b} Sonnenblumen.', '[3] Sonnenblumen blühen schon.',
    'Pflanzkübel gibt es', 'Sonnenblumen wachsen in einem Kübel', 'Sonnenblumen wachsen in allen Kübeln zusammen'],
  ['mal', [[3, 2], [5, 6], [7, 11]], 'Auf {a} Wagen liegen je {b} Bälle.', '[9] der Bälle sind gelb.',
    'Wagen gibt es', 'Bälle liegen auf einem Wagen', 'Bälle liegen auf allen Wagen zusammen'],
  ['mal', [[3, 4], [6, 7], [8, 12]], 'In {a} Kisten liegen je {b} Paar Schlittschuhe.', '[5] Paare haben rote Schnürsenkel.',
    'Kisten gibt es', 'Paar Schlittschuhe liegen in einer Kiste', 'Paar Schlittschuhe liegen in allen Kisten zusammen'],
  ['mal', [[4, 2], [5, 9], [9, 13]], 'Ein Chor steht in {a} Reihen mit je {b} Personen.', '[4] Personen tragen einen Hut.',
    'Reihen bildet der Chor', 'Personen stehen in einer Reihe', 'Personen stehen in allen Reihen zusammen'],
  ['mal', [[4, 3], [6, 5], [6, 14]], 'In {a} Auslagen liegen je {b} Brotlaibe.', '[5] der Brotlaibe sind aus Roggenmehl.',
    'Auslagen gibt es', 'Brotlaibe liegen in einer Auslage', 'Brotlaibe liegen in allen Auslagen zusammen'],
  ['mal', [[5, 3], [7, 6], [7, 15]], 'Auf {a} Tischen stehen je {b} Becher.', '[8] der Becher sind mit Wasser gefüllt.',
    'Tische gibt es', 'Becher stehen auf einem Tisch', 'Becher stehen auf allen Tischen zusammen'],
  ['mal', [[5, 4], [8, 5], [8, 13]], 'Im Regal stehen {a} Kartons mit je {b} Farbstiften.', '[6] Farbstifte sind rot.',
    'Kartons stehen im Regal', 'Farbstifte sind in einem Karton', 'Farbstifte sind in allen Kartons zusammen'],

  ['geteilt', [[10, 2], [28, 4], [84, 7]], 'Ein Team verteilt {a} Flyer gleichmässig auf {b} Briefkästen.', '[5] der Flyer wurden auf gelbes Papier gedruckt.',
    'Flyer werden verteilt', 'Briefkästen erhalten Flyer', 'Flyer kommen in jeden Briefkasten'],
  ['einpacken', [[16, 4], [30, 5], [88, 11]], 'Ein Laden packt {a} Kerzen in volle Schachteln mit je {b} Kerzen.', '[9] der Kerzen sind blau.',
    'Kerzen werden verpackt', 'Kerzen passen in eine Schachtel', 'Schachteln werden voll'],
  ['geteilt', [[18, 3], [35, 5], [90, 6]], 'Die Trainerin verteilt {a} Leibchen gleichmässig an {b} Teams.', '[12] der Leibchen sind neu.',
    'Leibchen verteilt die Trainerin', 'Teams erhalten Leibchen', 'Leibchen erhält jedes Team'],
  ['einpacken', [[20, 5], [40, 8], [96, 12]], 'Eine Klasse bindet {a} Zweige zu Bündeln mit je {b} Zweigen.', '[7] Zweige tragen Blüten.',
    'Zweige verwendet die Klasse', 'Zweige gehören zu einem Bündel', 'Bündel entstehen'],
  ['geteilt', [[21, 3], [48, 6], [99, 9]], 'Ein Archiv verteilt {a} Plakate gleichmässig auf {b} Mappen.', '[15] Plakate zeigen Berge.',
    'Plakate werden verteilt', 'Mappen werden verwendet', 'Plakate kommen in jede Mappe'],
  ['einpacken', [[24, 4], [45, 9], [104, 8]], 'Eine Gärtnerei legt {a} Blumentöpfe auf Tabletts mit je {b} Töpfen.', '[6] der Töpfe sind aus Ton.',
    'Blumentöpfe werden bereitgestellt', 'Blumentöpfe passen auf ein Tablett', 'Tabletts werden voll'],
  ['geteilt', [[14, 2], [54, 6], [112, 14]], 'Zoe verteilt {a} Bastelsets gleichmässig an {b} Gruppen.', '[10] Sets enthalten rote Schnur.',
    'Bastelsets verteilt Zoe', 'Gruppen erhalten Bastelsets', 'Bastelsets erhält jede Gruppe'],
]

function weitereFragen(schwierigkeit: Schwierigkeit) {
  return varianten.map(([art, paare, geschichte, zusatz, erste, zweite, ziel], i) => {
    const [a, b] = paare[schwierigkeit - 1]
    const satz = geschichte.replaceAll('{a}', String(a)).replaceAll('{b}', String(b))
    const text = schwierigkeit === 3 ? `${satz} ${zusatz}` : satz
    return aufgabe([art, text, erste, zweite, ziel], schwierigkeit, i + 12)
  })
}

export function grundFragen(): Aufgabe[] {
  return [
    ...leicht.map((g, i) => aufgabe(g, 1, i)), ...mittel.map((g, i) => aufgabe(g, 2, i)), ...schwer.map((g, i) => aufgabe(g, 3, i)),
    ...weitereFragen(1), ...weitereFragen(2), ...weitereFragen(3),
  ]
}
