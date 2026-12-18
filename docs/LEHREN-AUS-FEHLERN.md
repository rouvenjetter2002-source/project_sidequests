# Lehren aus Fehlern

Hier steht, was in früheren Stationen schiefging, wie es richtig geht und welcher Test es sichert.
**Vor jeder neuen Station kurz durchlesen.** Neue Erkenntnisse kommen unten dazu (mit Datum und Beispiel).

## 1. Drei Stellen sprachen mit dem Kind
Rede, Auftrag und gelbes Etikett («Ich zeige es dir») sagten jedes etwas anderes. Das Kind wusste nicht, was es tun soll.
**Richtig:** graue Einführung, fetter Auftrag, Bild, gelber Kasten mit nur der Aufgabe (Vorbild: Level 1, «Tippe alle Aussagen an, die stimmen»).
Die Hilfe steht in der Kopfzeile («Aufgabe 2 von 3 · Mit Hilfe»), nicht in einem Etikett.
*Test:* `stationStandard.test.ts` (kein `st-etikett`).

## 2. Das Beispiel sah aus wie die Aufgabe
Es stand im gelben Kasten. Kinder wussten nicht, wo sie tippen.
**Richtig:** Beispiel über der Aufgabe, grau und gestrichelt (`StationBeispiel`).
Es zeigt den Weg mit anderen Zahlen. Ob es das Ergebnis zeigt, entscheidet die Lehrperson pro Niveau.

## 3. Der Hinweis sah aus wie eine Antwort
Gleicher gelber Rahmen wie die Antwortfelder, dazwischen platziert. Kinder hielten ihn für antippbar.
**Richtig:** Hinweis lila mit Beschriftung «Hinweis», unter den Knöpfen. Nie zusammen mit dem Tipp-Kasten.
*Test:* `stationStandard.test.ts` (jede Hinweis-Zeile hat `st-meldung--hinweis`).

## 4. «mal» und «plus» waren ausgeschrieben
Obwohl die Regel «Rechnungen mit Zeichen» schon galt. Beispiel: «Startstück plus n mal Zuwachs».
**Richtig:** ⋅ + − ÷. Mit Buchstaben ohne Malzeichen («2n»); in Wortformeln deshalb «Zuwachs ⋅ Figurnummer», nicht «n ⋅ Zuwachs».
*Test:* `src/api/lernenZeichen.test.ts`.

## 5. Regeln gab es, aber keinen Test dazu
Was nur in `AGENTS.md` steht, wird bei neuen Stationen wieder vergessen.
**Richtig:** Jede Regel bekommt einen automatischen Test, oder sie steht in der Checkliste unten.

## Checkliste vor jeder Abgabe
- [ ] Aufbau wie im Standard (Einführung, Auftrag, Bild, Kasten), Beispiel in eigener Zone, Hinweis lila.
- [ ] Der Auftrag sagt genau, was zu tun und was einzutippen ist (Tätigkeitswort am Anfang).
- [ ] Keine ausgeschriebenen Rechenwörter, Terme ohne Malzeichen.
- [ ] Hinweis 1 verrät nichts, Tipp nach dem ersten Fehler verrät die Lösung nicht.
- [ ] Am Computer und am Handy durchgeklickt (auch Fehlerfall).
- [ ] Ein Kasten pro Rückmeldung.
