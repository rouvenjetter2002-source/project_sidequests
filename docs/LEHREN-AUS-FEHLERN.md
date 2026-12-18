# Lehren aus Fehlern

Hier steht, was in früheren Stationen schiefging, wie es richtig geht und welcher Test es sichert.
**Vor jeder neuen Station kurz durchlesen.** Neue Erkenntnisse kommen unten dazu (mit Datum und Beispiel).

## 1. Zu viele Stellen sprachen mit dem Kind (zweimal falsch probiert)
Erst gelbe Etiketten («Ich zeige es dir»), dann eine Kopfzeile mit «Aufgabe 1 von 3» und «Mit Hilfe», dazu ein Kasten «Beispiel mit anderen Zahlen». Beides war zu viel und wirkte komisch.
**Richtig:** Oben eine **Animation**, die Schritt für Schritt zeigt, wie aus der Figur die Rechnung wird. Darunter **nur der gelbe Aufgaben-Kasten**. Führung ist sichtbar, aber nie beschriftet.
Vorbild für den Aufbau: Level 1, «Tippe alle Aussagen an, die stimmen».
*Lehre:* Führen, ohne zu beschriften. Neue Hilfen zuerst als Entwurf zeigen, bevor sie in alle Stationen gehen.
*Test:* `stationStandard.test.ts` (kein `st-etikett`, `st-kopfzeile`, `st-beispiel`, «Mit Hilfe»).

## 2. Das Beispiel sah aus wie die Aufgabe
Es stand im gelben Kasten. Kinder wussten nicht, wo sie tippen.
**Richtig:** Das Beispiel ist die Animation (Zahlen der Reihe im Bild, andere Figur als in der Aufgabe).
*Test:* `lernenEinsetzen.test.ts` (vorgeführte Figur wird nicht abgefragt).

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
- [ ] Aufbau wie im Standard (Einführung, Bild mit Animation, Auftrag, gelber Kasten), keine Beschriftungen zur Führung, Hinweis lila.
- [ ] Der Auftrag sagt genau, was zu tun und was einzutippen ist (Tätigkeitswort am Anfang).
- [ ] Keine ausgeschriebenen Rechenwörter, Terme ohne Malzeichen.
- [ ] Hinweis 1 verrät nichts, Tipp nach dem ersten Fehler verrät die Lösung nicht.
- [ ] Am Computer und am Handy durchgeklickt (auch Fehlerfall).
- [ ] Ein Kasten pro Rückmeldung.
