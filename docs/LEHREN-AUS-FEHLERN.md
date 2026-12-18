# Lehren aus Fehlern

Hier steht, was in früheren Stationen schiefging, wie es richtig geht und welcher Test es sichert.
**Vor jeder neuen Station kurz durchlesen.** Neue Erkenntnisse kommen unten dazu (mit Datum und Beispiel).

## 1. Zu viele Stellen sprachen mit dem Kind (zweimal falsch probiert)
Erst gelbe Etiketten («Ich zeige es dir»), dann eine Kopfzeile mit «Aufgabe 1 von 3» und «Mit Hilfe», dazu ein Kasten «Beispiel mit anderen Zahlen». Beides war zu viel und wirkte komisch.
**Richtig:** Wie in Schritt 1: **ein Bild, ein Satz pro «Weiter»**, das Kind klickt selbst, und das Bild wächst mit (Figuren, Term, Rechnung). Danach **nur der gelbe Aufgaben-Kasten**. Führung ist sichtbar, aber nie beschriftet.
**Zweiter Fehler dabei:** Ich baute eine automatisch ablaufende Animation mit einem zweiten Bild und einer zweiten Rechnung. Das war unübersichtlich, und das Kind konnte nicht selbst weiterklicken. *Lehre:* Vor dem Bauen die beste vorhandene Station (hier Schritt 1) ansehen und deren Muster übernehmen, nicht ein neues erfinden.
Vorbild für den Aufbau: Level 1, «Tippe alle Aussagen an, die stimmen».
*Lehre:* Führen, ohne zu beschriften. Neue Hilfen zuerst als Entwurf zeigen, bevor sie in alle Stationen gehen.
*Test:* `stationStandard.test.ts` (kein `st-etikett`, `st-kopfzeile`, `st-beispiel`, «Mit Hilfe»).

## 2. Das Beispiel sah aus wie die Aufgabe
Es stand im gelben Kasten. Kinder wussten nicht, wo sie tippen.
**Richtig:** Das Beispiel ist der Einstieg im Bild (Zahlen der Reihe, andere Figur als in der Aufgabe).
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

## Auftrag nur im gelben Kasten, nichts vorab (Station)
- **Fehler:** Der Arbeitsauftrag stand oben UND im gelben Kasten; roter Tipp-Kasten und lila Hinweis standen schon beim Start da. Ursache: Beim Umsortieren hing ein `v-else` am Tipp-Kasten, darum war der rote Kasten immer sichtbar.
- **Lehre:** Der Auftrag steht nur als `st-auftrag st-auftrag--karte` als erste Zeile der aktiven gelben Karte. Tipp (rot) und Hinweis (lila) erscheinen erst nach einem Fehler bzw. Klick, nie zugleich, unter den Knöpfen. Nach dem Umsortieren von Kästen nie ein `v-else` direkt hinter Tipp-/Hinweis-Kasten stehen lassen.
- **Test:** `src/components/stationStandard.test.ts` prüft das.

## Toter «Weiter»-Klick und lange Wartezeit
- **Fehler:** Beim Einstieg zählte «Weiter» zusätzlich Sätze, die in diesem Modus gar nicht einzeln gezeigt wurden. Das Kind klickte, und nichts passierte. Die Wartezeit nach einer Antwort war 1 bis 2.8 Sekunden.
- **Lehre:** Jeder «Weiter»-Klick muss sichtbar etwas ändern. Zwei Zähler für dieselben Sätze nie mischen. Wartezeit nach richtig 0.5 Sekunden, nach gezeigter Lösung 1.6 Sekunden.
- **Prüfung:** Browser-Lauf über alle Stationen von Schritt 1 bis 4, der jeden «Weiter»-Klick zählt und tote Klicks meldet (0 tote Klicks).

## Es gibt nur eine Version einer Lektion
Früher gab es für «Muster und Terme» eine «Vorschau» (`?vorschau=1`) mit eigener Schrittliste und eigenen Titeln. Sie sah anders aus als die echte Lektion. Das ist abgeschafft: Die Lehrperson öffnet im Bereich «Seite testen» dieselbe Lektion wie die Kinder (Test-Kind 8, jedes Mal ganz neu), mit freier Wahl der Stationen. `?schritt=N` springt direkt in einen Schritt, nur im Lehrperson-Modus. Neue Lektionen bekommen nie eine zweite «Vorschau-Fassung».
Im Niveau-Fenster steht «N Schritte» (nicht «Lernziele»), denn das Kind sieht Schritte. Die Zahl kommt aus `anzahlSchritte()` in `src/api/lektionen.ts`.
