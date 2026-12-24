# Stufenplan «Negative Zahlen»

7 Level mit 2 Lernzielen und je 2 Aufgabentypen pro Lernziel, aufgebaut wie «Flächen und Umfang», orientiert am Lehrplan 21.
Freigegeben am 24.12.2026. **Gebaut sind Level 1 «Unter null», Level 2 «Vergleichen und spiegeln», Level 3 «Über die Null rechnen», Level 4 «Plus und minus mit negativen Zahlen», Level 5 «Mal und geteilt», Level 6 «Dezimalzahlen, Brüche und mehrere Rechnungen» und Level 7 «Knobeln und begründen».** Damit sind alle Level gebaut.

Dateien (alle in `src/api`): Spielregeln `negativSpiel.ts`, Karten der Erklärungen `negativBau.ts`, Aufgaben `negativStufe1.ts` bis `negativStufe7.ts`, Zusammenbau `negativAufgaben.ts`, Prüfung `negativ.test.ts`.
Bausteine (in `src/components/schueler`): `NegativSpiel.vue` (Aufgabe), `NegativBild.vue` bis `NegativBild7.vue` (Erklärung), `NegativQuadrat.vue` (magisches Quadrat), `NegativKrimi.vue` (Spuren und Vorzeichen), `NegativSetzen.vue` und `NegativLupe.vue` (Frosch auf Dezimalzahlen und Brüche setzen, mit Lupe), `NegativZahl.vue` (Zahl oder Bruch in einer Zeichnung), `NegativReihe.vue` (Rechnungen untereinander), `NegativLampe.vue` und `NegativSchalter.vue` (Vorzeichen-Lampe), `NegativMaschine.vue` (Rechenmaschine), `NegativKarten.vue` (Karten ordnen oder zu einer Zahl legen), `NegativSpiegel.vue` (Frosch spiegeln), `NegativHaus.vue` (Haus mit Lift), `NegativSprung.vue` (Start und Landung setzen), `NegativBrett.vue` (Plus- und Minus-Plättchen), `NegativPlaettchen.vue` (Plättchen wegnehmen), `NegativLegen.vue` (Zahl legen), `NegativMauer.vue` (Zahlenmauer), `NegativVerbinden.vue` (Rechnungen zu Paaren), `NegativThermometer.vue`, `NegativSkala.vue` (senkrechte Skala), `NegativStrahl.vue` (Zahlenstrahl mit Frosch), `NegativLeine.vue` (Wäscheleine), `VorzeichenKnopf.vue`.
Die Sterne hängen am Thema `m13` und an der Nummer des Levels. Beides darf nie ändern.

| Level | Aufgabentyp | leicht | mittel | schwer |
|---|---|---|---|---|
| 1 | Thermometer einstellen | jeder Grad angeschrieben | nur jede fünfte Zahl angeschrieben | Temperatur nach einer Änderung |
| 1 | Was ist hier null? | zwei Zahlen zu einem Bild | Null ist genannt, ohne Bild | Null ist ein Sollwert, Unterschied ausrechnen |
| 1 | Zahlen aufhängen | Einerschritte | Schritte von 2, 5, 10 oder 20 | Schritt zuerst herausfinden |
| 1 | Wo sitzt der Frosch? | ein Strich ist 1 | ein Strich ist 2, 5 oder 10 | Mitte zwischen zwei Zahlen |
| 2 | Kälter oder wärmer? | vier Orte, der kälteste oder wärmste | fünf Temperaturen ordnen | alle ganzen Zahlen zwischen zwei Grenzen antippen |
| 2 | Zahlen bauen | kleinste (ab und zu grösste) Zahl aus zwei Ziffern | grösste negative Zahl aus drei Ziffern | am nächsten bei einer Zehnerzahl |
| 2 | Spiegel bei null | Frosch auf dem Zahlenstrahl spiegeln | Gegenzahlen aus ihrem Abstand finden | rückwärts denken oder mehrmals spiegeln |
| 2 | Wie weit ist es? | über die Null, mit Zahlenstrahl | ohne Bild, auch auf der gleichen Seite | zwei Zahlen mit gleichem Abstand finden |
| 3 | Lift fahren | Lift im Haus einstellen | zwei Fahrten, ohne Bild | Start gesucht, rückwärts |
| 3 | Kontoauszug | Einkauf, mit Kontoauszug | Einzahlung oder Einkauf bei Schulden | was zwischen zwei Ständen passiert ist |
| 3 | Sprung zeichnen | Landung setzen | Start und Landung setzen | fehlende Zahl: Start oder Sprung |
| 3 | Halt bei null | zweiter Sprung fehlt, mit Zahlenstrahl | beide Sprünge fehlen | grosse Zahlen, beide Sprünge und Ergebnis |
| 4 | Plus trifft Minus | Plättchen, Paare antippen | Rechnung ohne Bild, auch mit zwei negativen Zahlen | Zahl mit genau so vielen Plättchen legen |
| 4 | Zahlenmauer | unten alles gegeben | ein Stein unten fehlt | nur aussen unten und oben gegeben |
| 4 | Minus wegnehmen | genug Minus-Plättchen da | zuerst Paare dazulegen | ohne Bild, grössere Zahlen |
| 4 | Gleiches Ergebnis | passende Rechnung wählen | drei Paare bilden | fehlende Zahl am Anfang oder am Schluss |
| 5 | Die Reihe geht weiter | Froschsprünge, mit Zahlenstrahl | Reihe über die Null fortsetzen | ohne Bild, auch minus mal minus |
| 5 | Vorzeichen-Schalter | zwei Zahlen, mit Lampe | drei Zahlen, ohne Lampe | passende Anzahlen antippen oder fehlende Zahl |
| 5 | Maschine rückwärts | Eingang gesucht, mit Maschine | dividieren, ohne Bild | fehlende Zahl vor oder nach dem Teilen |
| 5 | Zwei Zahlen gesucht | zwei Karten mit einem Produkt | Produkt und Summe gegeben | grössere Zahlen, auch zwei negative |
| 6 | Lupe auf den Zahlenstrahl | Striche in Halben | Stück vergrössern, Zehntel | ein Bruch und eine Dezimalzahl, Striche in Vierteln |
| 6 | Dazwischen | vier Zahlen ordnen | ordnen mit Hundertsteln | Dezimalzahl zwischen zwei Grenzen |
| 6 | Wetterstation | wärmer oder kälter, mit Thermometer | Unterschied über die Null | Durchschnitt |
| 6 | Was kommt zuerst? | ersten Schritt antippen, dann rechnen | mit Klammer | Bruch mal Klammer oder Dezimalzahlen |
| 7 | Magisches Quadrat | Summe gegeben, zwei Felder leer | vier Felder leer | Summe unbekannt, zuerst herausfinden |
| 7 | Das beste Ergebnis | zwei Karten, grösstes Produkt | zwei Karten, kleinste Differenz, ausrechnen | drei Karten, grösstes oder kleinstes Produkt |
| 7 | Immer, manchmal, nie | einfache Behauptungen | schwierigere Behauptungen | selbst ein Beispiel und ein Gegenbeispiel finden |
| 7 | Vorzeichen-Krimi | zwei Karten, zwei Spuren | drei Karten, drei Spuren | auch «nicht sicher» ist möglich |

## Regeln, die der Test prüft
- Alle Lösungen werden aus den Zahlen der Aufgabe neu gerechnet, nicht vom Generator übernommen.
- Typische Fehler (Minus vergessen, falsche Richtung, Striche statt Werte gezählt) haben eine eigene Rückmeldung. Sie nennt die Lösung nie.
- Beim Zahlenbauen werden alle möglichen Zahlen durchprobiert: Genau eine ist richtig, jede andere hat einen eigenen Tipp.
- Es kommen auch positive Lösungen vor. Sonst könnte ein Kind immer ein Minus tippen, ohne zu überlegen.

## Gut zu wissen
- Level 4 erklärt alles mit Plättchen: Ein Plus und ein Minus ergeben zusammen null. Eine negative Zahl nach dem Rechenzeichen steht in Klammern: 5 + (−3).
- Level 5 begründet «minus mal minus gibt plus» mit einer Reihe von Rechnungen: Das Ergebnis wächst von Zeile zu Zeile gleich viel, auch über die Null. Danach zählt die Lampe die Minus: Jedes Minus schaltet um.
- Level 6: Dezimalzahlen zählen mit Punkt und mit Komma (`liesDez`). Gezeigt wird immer der Punkt. Gerechnet wird mit `rund`, damit keine Rechenfehler des Computers sichtbar werden. Brüche stehen im Text als `−{3|4}` und haben überall einen Bruchstrich.
- Level 7: Die Behauptungen von «Immer, manchmal, nie» stehen in `NEGATIV_BEHAUPTUNGEN`. Beim Beispiel und Gegenbeispiel gilt jede passende Zahl. Beim Krimi prüft der Test alle Vorzeichen-Möglichkeiten durch.
- Bei «Dazwischen» (schwer) gilt jede Zahl zwischen den Grenzen, die Lösung zeigt nur ein Beispiel.
- Die Plättchen und die Lampe über dem Feld sind nur zum Ausprobieren. Geprüft wird die eingetippte Zahl.
- Gezeigt wird immer das richtige Minuszeichen «−». Beim Eintippen zählt auch der Bindestrich.
- Viele Handy-Tastaturen haben bei Zahlen kein Minus. Darum steht neben jedem Zahlenfeld dieses Themas der Knopf «+/−» (`VorzeichenKnopf.vue`).
- Das Thermometer lässt sich ziehen, mit den Pfeilknöpfen verstellen und mit der Tastatur bedienen.
