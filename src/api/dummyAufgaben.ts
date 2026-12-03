/*
  Erfundene Beispiel-Aufgaben zum Ausprobieren (Mathe, Thema «Brüche»).
  Brüche schreibt man als {Zähler|Nenner}. Die echten Aufgaben, Hinweise und Erklärungen
  schreiben Lehrperson und KI später zusammen.
*/
import type { Aufgabe, Stufe } from './types'

type Kurz = [string, string[], number, string, string[]?]

const bruchAufgaben: Kurz[] = [
  ['Wie viel ist {1|2} + {1|4} ?', ['{2|6}', '{3|4}', '{1|4}', '{2|4}'], 1, 'Mache zuerst gleiche Nenner: {1|2} = {2|4}. Dann rechnest du {2|4} + {1|4} = {3|4}.', ['Welcher Nenner passt zu beiden Brüchen?', 'Schreibe {1|2} mit dem Nenner 4.']],
  ['Wie viel ist {1|3} + {1|3} ?', ['{2|3}', '{2|6}', '{1|3}', '{1|9}'], 0, 'Bei gleichen Nennern addierst du nur die Zähler: 1 + 1 = 2. Der Nenner bleibt 3.', ['Die Nenner sind schon gleich.']],
  ['Wie viel ist {3|4} − {1|4} ?', ['{4|4}', '{2|0}', '{2|4}', '{3|1}'], 2, 'Gleiche Nenner: Du rechnest nur die Zähler minus. 3 − 1 = 2, der Nenner bleibt 4. Also {2|4}, das ist {1|2}.'],
  ['Welcher Bruch ist so gross wie {1|2} ?', ['{2|4}', '{1|4}', '{2|3}', '{1|3}'], 0, 'Du kannst Zähler und Nenner mit derselben Zahl malnehmen. {1|2} · {2|2} = {2|4}.', ['Multipliziere Zähler und Nenner mit 2.']],
  ['Welcher Bruch ist der grösste?', ['{1|2}', '{1|3}', '{1|4}', '{1|8}'], 0, 'Je grösser der Nenner, desto kleinere Stücke hat das Ganze. Bei gleichem Zähler ist {1|2} also am grössten.'],
  ['Kürze {4|8} so weit wie möglich.', ['{2|4}', '{1|2}', '{4|4}', '{1|4}'], 1, 'Teile Zähler und Nenner durch 4: 4 : 4 = 1 und 8 : 4 = 2. Also {1|2}.', ['Welche Zahl teilt 4 und 8?', 'Die grösste ist 4.']],
  ['Wie viel ist {1|5} + {2|5} ?', ['{3|10}', '{3|5}', '{2|5}', '{1|5}'], 1, 'Gleiche Nenner: 1 + 2 = 3. Der Nenner bleibt 5. Also {3|5}.'],
  ['Wie viel ist {1|2} von 10 ?', ['2', '10', '5', '20'], 2, '{1|2} von 10 heisst: 10 geteilt durch 2. Das gibt 5.', ['Halbieren heisst durch 2 teilen.']],
  ['Wie viel ist {1|4} von 20 ?', ['4', '5', '10', '80'], 1, '{1|4} von 20 heisst: 20 geteilt durch 4. Das gibt 5.', ['Teile 20 in 4 gleich grosse Teile.']],
  ['Wie viel ist {2|3} + {1|6} ?', ['{5|6}', '{3|9}', '{3|6}', '{1|2}'], 0, 'Mache gleiche Nenner: {2|3} = {4|6}. Dann {4|6} + {1|6} = {5|6}.', ['Der gemeinsame Nenner ist 6.', 'Schreibe {2|3} mit dem Nenner 6.']],
  ['Welcher Bruch ist kleiner als {1|2} ?', ['{3|4}', '{2|3}', '{1|3}', '{5|8}'], 2, '{1|3} ist kleiner als {1|2}, weil ein Drittel kleinere Stücke hat als eine Hälfte. Die anderen sind grösser als {1|2}.'],
  ['Wie viel ist {5|6} − {1|3} ?', ['{1|2}', '{4|3}', '{4|6}', '{1|6}'], 0, '{1|3} = {2|6}. Dann {5|6} − {2|6} = {3|6}. Gekürzt ist das {1|2}.', ['Schreibe {1|3} mit dem Nenner 6.']],
  ['Wandle {7|4} in eine gemischte Zahl um.', ['1 {3|4}', '1 {1|4}', '2 {1|4}', '3 {4|7}'], 0, '4 passt einmal in 7, es bleiben 3 übrig. Also 1 ganzes und {3|4}.'],
  ['Wie viel ist {1|2} · {1|2} ?', ['{1|4}', '{1|2}', '1', '{2|4}'], 0, 'Beim Malnehmen rechnest du Zähler mal Zähler und Nenner mal Nenner: 1 · 1 = 1 und 2 · 2 = 4. Also {1|4}.', ['Rechne Zähler mal Zähler.', 'Und Nenner mal Nenner.']],
  ['Wie viel ist {3|5} von 10 ?', ['6', '3', '5', '15'], 0, 'Zuerst durch 5 teilen: 10 : 5 = 2. Dann mal 3: 2 · 3 = 6.', ['Finde zuerst {1|5} von 10.']],
  ['Welche Zahl gehört in die Lücke? {1|2} = {?|10}', ['2', '5', '10', '1'], 1, 'Der Nenner wurde mit 5 malgenommen (2 · 5 = 10). Also auch den Zähler: 1 · 5 = 5.', ['Mit welcher Zahl wurde 2 zu 10?']],
  ['Wie viel ist {2|7} + {3|7} ?', ['{5|14}', '{5|7}', '{6|7}', '{1|7}'], 1, 'Gleiche Nenner: 2 + 3 = 5. Der Nenner bleibt 7.'],
  ['Welcher Bruch zeigt die Hälfte?', ['{1|3}', '{2|4}', '{3|4}', '{1|4}'], 1, '{2|4} bedeutet 2 von 4 Teilen. Das ist die Hälfte.'],
  ['Wie viel ist {3|8} + {3|8} ?', ['{6|8}', '{6|16}', '{3|8}', '{9|8}'], 0, 'Gleiche Nenner: 3 + 3 = 6. Der Nenner bleibt 8. {6|8} kannst du zu {3|4} kürzen.'],
  ['Wie viel ist {1|10} + {4|10} ?', ['{5|20}', '{5|10}', '{4|10}', '{3|10}'], 1, 'Gleiche Nenner: 1 + 4 = 5. Der Nenner bleibt 10. {5|10} ist gekürzt {1|2}.'],
  ['Welcher Bruch ist grösser als 1 ?', ['{3|4}', '{5|5}', '{9|8}', '{1|2}'], 2, 'Ein Bruch ist grösser als 1, wenn der Zähler grösser ist als der Nenner. Bei {9|8} ist 9 grösser als 8.', ['Vergleiche Zähler und Nenner.']],
]

/* Vorläufig: die Stufe wird aus der Reihenfolge abgeleitet, bis die echten Aufgaben pro Stufe da sind */
const aelter: Aufgabe[] = bruchAufgaben.map(([frage, antworten, richtig, erklaerung, hinweise], i) => ({
  id: `m2-${i + 1}`,
  themaId: 'm2',
  stufe: Math.min(7, 1 + Math.floor(i / 3)) as Stufe,
  frage,
  bild: null,
  antworten: antworten.map((text) => ({ text, feedback: '' })),
  richtig,
  mischen: true,
  erklaerung,
  hinweise: hinweise ?? [],
}))

/* Beispiel mit Bild, 3 Antworten und Feedback pro Antwort */
const mitBild: Aufgabe = {
  id: 'm2-21',
  themaId: 'm2',
  stufe: 1,
  frage: 'Welcher Bruch ist gefärbt?',
  bild: { name: 'kreis-3-5', alt: 'Ein Kreis, in 5 gleiche Teile geteilt. 3 Teile sind orange gefärbt.' },
  antworten: [
    { text: '{3|5}', feedback: 'Genau: 3 von 5 gleich grossen Teilen sind gefärbt.' },
    { text: '{3|2}', feedback: 'Du hast die gefärbten Teile mit den ungefärbten verglichen. Der Nenner ist die Zahl aller Teile.' },
    { text: '{2|5}', feedback: 'Das sind die ungefärbten Teile. Gefragt ist der gefärbte Teil.' },
  ],
  richtig: 0,
  mischen: true,
  erklaerung: 'Der Kreis hat 5 gleich grosse Teile. Das ist der Nenner. Gefärbt sind 3 davon. Das ist der Zähler. Also {3|5}.',
  hinweise: ['Wie viele gleich grosse Teile hat der Kreis insgesamt?', 'Wie viele davon sind gefärbt?'],
}

export const aufgabenPool: Aufgabe[] = [...aelter, mitBild]
