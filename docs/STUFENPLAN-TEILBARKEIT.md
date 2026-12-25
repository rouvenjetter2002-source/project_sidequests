# Stufenplan «Teilbarkeit und Primzahlen»

7 Level mit 2 Lernzielen und je 2 Aufgabentypen pro Lernziel, aufgebaut wie «Negative Zahlen», orientiert am Lehrplan 21 des Kantons Luzern.
Freigegeben am 24.12.2026. **Gebaut sind alle 7 Level: Level 1 «Vielfache und Teiler», Level 2 «Auf die letzten Ziffern schauen», Level 3 «Die Quersumme hilft», Level 4 «Primzahlen», Level 5 «Gemeinsame Teiler und Vielfache», Level 6 «Primfaktoren und Reste nutzen» und Level 7 «Knobeln und begründen».**

Dateien (alle in `src/api`): Spielregeln `teilerSpiel.ts`, Karten der Erklärungen `teilerBau.ts`, Aufgaben `teilerStufe1.ts` bis `teilerStufe7.ts`, Zusammenbau `teilerAufgaben.ts`, Prüfung `teiler.test.ts`.
Bausteine (in `src/components/schueler`): `TeilerSpiel.vue` (Aufgabe), `TeilerBild.vue` (Erklärung), `TeilerPlaettchen.vue` (Plättchen in Reihen), `TeilerBogen.vue` (Teiler-Regenbogen), `TeilerLicht.vue` (Lampen bei den Vielfachen), `TeilerKisten.vue` (Sortiermaschine), `TeilerZiffern.vue` (Ziffernkarten legen), `TeilerSchere.vue` (Zahl abschneiden), `TeilerLegen.vue` (Plättchen in die Stellentafel legen), `TeilerTafel.vue` (Stellentafel als Bild, Plättchen wandern), `TeilerBaum.vue` (Zahlenbaum, als Bild oder zum Ausfüllen), `TeilerSteine.vue` (Primbausteine), `TeilerSaeckli.vue` (in Säckli verteilen), `TeilerBoden.vue` (Boden mit Platten), `TeilerHuepfen.vue` (Sprünge pro Takt bis zum Treffpunkt), `TeilerRaeder.vue` (Zahnräder zum Drehen), `TeilerKreise.vue` (Primfaktoren in zwei Kreisen), `TeilerRunde.vue` (Wochentage oder Bilder im Kreis), `TeilerSchachteln.vue` (Schachteln füllen, der Rest bleibt liegen), `TeilerSchraenke.vue` mit `TeilerTuer.vue` (Schränke öffnen und schliessen), `TeilerTausch.vue` (Ziffern tauschen), `TeilerBild7.vue` (Bilder der Erklärungen zu Level 7).
Die Sterne hängen am Thema `m14` und an der Nummer des Levels. Beides darf nie ändern.

| Level | Aufgabentyp | leicht | mittel | schwer |
|---|---|---|---|---|
| 1 | Vielfache fangen | sechs Zahlen zum Antippen | alle Vielfachen aus 30 Zahlen | kleinstes Vielfaches über einer Grenze |
| 1 | Blinklicht | wann blinkt es zum 7. Mal, mit Zeitleiste | letztes Mal vor einer Sekunde | wie oft bis zu einer Sekunde |
| 1 | Rechtecke legen | Plättchen in gleich langen Reihen | alle Rechtecke sammeln | Zahl mit den meisten Rechtecken finden |
| 1 | Teiler-Regenbogen | ein Teiler fehlt | alle Teiler als Paare finden | die zwei grössten Teiler fehlen, Zahl unbekannt |
| 2 | Sortiermaschine | Zahlen in Kisten legen: durch 2, durch 5, durch beide | durch 2, 5, 10, 100, 1'000 | Rest nennen, ohne zu dividieren |
| 2 | Verschmierte Ziffer | alle passenden letzten Ziffern | mit zwei Bedingungen | aus Karten die grösste oder kleinste Zahl legen |
| 2 | Abschneiden | mit der Schere das Stück für die 4 abschneiden | alle Zahlen, die durch 4 teilbar sind | durch 25, aber nicht durch 50; durch 50 |
| 2 | Schaltjahr | Schaltjahre antippen | erstes nach oder letztes vor einem Jahr | Jahre auf 00 mit der 400er-Regel |
| 3 | Plättchen in der Stellentafel | Zahl legen, Plättchen zählen, entscheiden | wie viele Plättchen fehlen bis zur Teilbarkeit | Plättchen wandern: neue Zahl und Unterschied |
| 3 | Geheime Ziffer | eine Ziffer fehlt, durch 9 | alle passenden Ziffern | zwei Ziffern fehlen, durch 5 und 9 |
| 3 | Doppeltor | welcher Teiler folgt (vier Antworten) | durch 6, 12, 15 oder 18 | kleinste oder grösste Zahl für zwei Tore |
| 3 | Sporttag | Dreier-, Sechser- und Neunergruppen | alle Gruppengrössen, auch 8 | Anzahl Kinder aus zwei Bedingungen |
| 4 | Zahlensieb | alle Primzahlen in einem Abschnitt | nach 2, 3 und 5 bleibt eine Zahl der 7er-Reihe übrig | welche Primzahlen muss man prüfen, ist es eine Primzahl |
| 4 | Wer passt nicht dazu? | die Primzahl finden (vier Antworten) | die Zahl finden, die keine ist, und einen Teiler nennen | Primzahlzwillinge zwischen zwei Grenzen |
| 4 | Zahlenbaum | die letzten zwei Primzahlen fehlen | ganzen Baum bauen | von unten nach oben rechnen |
| 4 | Primbausteine | Bausteine multiplizieren | Zahl aus Bausteinen bauen | ein oder zwei Bausteine fehlen |
| 5 | Chlaussäckli | zwei Mengen verteilen, mit Bild | grösste Anzahl Säckli für zwei Mengen | grösste Anzahl für drei Mengen |
| 5 | Boden mit Platten | Seite der grössten Platte, mit Bild | in cm, ohne Bild | Anzahl der grössten Platten |
| 5 | Zwei Busse | nach wie vielen Minuten, mit Zahlenstrahl | Uhrzeit | drei Busse, Uhrzeit |
| 5 | Zahnräder | nach wie vielen Zähnen, mit Rädern zum Drehen | Drehungen des kleinen Rades | Drehungen beider Räder |
| 6 | Zwei Kreise | gemeinsame Primfaktoren in die Mitte legen | grösster gemeinsamer Teiler und kleinstes gemeinsames Vielfaches | aus den Kreisen auf beide Zahlen schliessen |
| 6 | Teiler aus Bausteinen | welche Zahl ist kein Teiler | alle Teiler finden | Teiler erkennen, ohne das Produkt auszurechnen |
| 6 | Was wiederholt sich? | Wochentag in 8 bis 20 Tagen, mit Tageskreis | Wochentag in 30 bis 200 Tagen | Reihe aus 4 bis 6 Bildern, weit entfernte Stelle |
| 6 | Es bleibt etwas übrig | Schachteln füllen, Rest finden | Zahl mit gleichem Rest bei zwei Teilern | kleinste Zahl mit gleichem Rest bei drei oder vier Teilern |
| 7 | Die verrückten Schränke | welche Türen sind offen, nicht alle Kinder waren da | wie viele Kinder drehen an einem Schrank, offen oder zu | wie viele Schränke sind am Schluss offen |
| 7 | Summe aus zwei Primzahlen | ein Paar finden | alle Paare finden | welche ungerade Zahl geht nicht (vier Antworten) |
| 7 | Immer, manchmal, nie | einfache Behauptungen | Behauptungen zu Summen, Produkten und Teilern | Beispiel und Gegenbeispiel finden |
| 7 | Ziffern tauschen | Unterschied ausrechnen | wie viel mal 9 ist der Unterschied | Zahl finden und Grund wählen |

## Regeln, die der Test prüft
- Alle Lösungen werden aus den Zahlen der Aufgabe neu gerechnet, nicht vom Generator übernommen.
- Beim Rechteck-Vergleich hat genau eine Zahl die meisten Rechtecke. Jede andere Zahl hat einen eigenen Tipp.
- Beim Regenbogen mit zwei Lücken passt nur eine Zahl zu den sichtbaren Teilern.
- Schaltjahre werden mit dem Kalender des Computers verglichen.
- Kein Tipp und kein Hinweis nennt die Lösung.

## Gut zu wissen
- Level 7: Jedes richtige Paar und jedes passende Beispiel zählt. Die Ziffern beim Tauschen sind verschieden und nie 0. Bei schwer ergeben sie zusammen nie 9, sonst wäre auch ein falscher Grund wahr.
- Level 7 hat etwas weniger Aufgaben (rund 380), weil jede Behauptung einzeln geschrieben ist.
- Level 6, Kreise: Links und rechts aussen liegt nie der gleiche Primfaktor, sonst würde er in die Mitte gehören. Die Fragen schreiben «grösster gemeinsamer Teiler» und «kleinstes gemeinsames Vielfaches» aus.
- Level 6, Reste: Bei mittel passt im genannten Bereich genau eine Zahl. Bei Wochentagen ist morgen Tag 1.
- Bei «Was wiederholt sich?» gibt es keine Farben als Antworten, weil die Antwort-Knöpfe selbst farbig sind.
- Die Wörter ggT und kgV kommen nur in der Erklärung vor. Bei Bussen und Zahnrädern steht immer «zum ersten Mal», sonst wären auch spätere Zeiten richtig.
- Der ggT ist nie gleich gross wie eine der Mengen, und der grössere Takt ist nie ein Vielfaches des kleineren. Sonst wäre die Antwort sofort klar.
- Beim Zahlenbaum ist jeder Weg richtig, und die Reihenfolge der Primfaktoren spielt nirgends eine Rolle. 1 ist nie ein Ast.
- Beim Doppeltor kommen nur Tore ohne gemeinsamen Teiler vor. Tor 2 und Tor 4 zusammen heisst nicht «durch 8 teilbar».
- Jahreszahlen haben kein Apostroph. Darum lässt `mitTausendern` in `dummyAufgaben.ts` die Vorlage `teiler2-schaltjahr` aus.
- Die Regel «durch 4 teilbar» gilt nur von 2001 bis 2099 für jedes Jahr, denn 2100 ist kein Schaltjahr. Der Satz steht deshalb in jeder Frage.
- Ein gedrehtes Rechteck ist das gleiche Rechteck. Darum zählt 3 ⋅ 5 und 5 ⋅ 3 nur einmal. Beim Regenbogen dürfen die zwei Zahlen eines Paars in beliebiger Reihenfolge stehen.
- Bei einer Quadratzahl steht der mittlere Teiler allein und hat einen kleinen Ring.
- Rechteck und Bogen gehören zusammen: Die zwei Seiten eines Rechtecks sind die zwei Teiler an einem Bogen.
