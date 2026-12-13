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

export function grundFragen(): Aufgabe[] {
  return [...leicht.map((g, i) => aufgabe(g, 1, i)), ...mittel.map((g, i) => aufgabe(g, 2, i)), ...schwer.map((g, i) => aufgabe(g, 3, i))]
}
