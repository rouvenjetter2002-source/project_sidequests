# Stufenplan «Flächen und Umfang»

7 Level mit je 2 Lernzielen und je 2 Aufgabentypen, aufgebaut wie «Winkel und Konstruktionen», orientiert am Lehrplan 21.
Freigegeben am 23.12.2026. Gebaut sind **Level 1 und 2**. Die anderen Level kommen einzeln dazu: zuerst beschreiben, dann das OK der Lehrperson, dann bauen. Bis dahin zeigt das Spiel dort «kommt bald».

Dateien (alle in `src/api`): Figuren aus Kästchen `flaechenFigur.ts`, Spielregeln `flaechenSpiel.ts`, Karten der Erklärungen `flaechenBau.ts`, Aufgaben `flaechenStufe1.ts` und `flaechenStufe2.ts`, Zusammenbau `flaechenAufgaben.ts`, Prüfung `flaechen.test.ts`.
Bausteine (in `src/components/schueler`): `FlaechenSpiel.vue` (Aufgabe), `FlaechenBild.vue` (Erklärung), `FlaechenFigur.vue` (Zeichnung), `AmeiseBild.vue`.
Die Sterne hängen am Thema `m7` und an der Nummer des Levels. Beides darf nie ändern.

| Level | Aufgabentyp | leicht | mittel | schwer |
|---|---|---|---|---|
| 1 | Ameise am Rand | Rechteck, Rand nachfahren | Ecke fehlt | Einschnitt |
| 1 | Gehege bauen | Rechteck mit Umfang (und einer Seite) | Anzahl Kästchen und Umfang | zwei Gehege, gleich viele Kästchen |
| 1 | Unter dem Teppich | Ecke fehlt | Teppich verdeckt einen Teil | halbe Plättchen |
| 1 | Gleich viel Platz | gleich grosse Figur wählen | 4 Figuren ordnen | Figur ergänzen, auch mit halben |
| 2 | Rand oder innen? | Tätigkeiten: Umfang oder Fläche | Angaben mit m und m² | auch «beides» |
| 2 | Rechteck nach Wunsch | Fläche und eine Seite | zwei Rechtecke mit gleichem Umfang | Umfang und Fläche |
| 2 | Zimmer ausmessen | mit Plan | grössere Zahlen ohne Bild | eine Seite mit halbem Meter |
| 2 | Der Plan ist zerrissen | Länge aus der Fläche | Breite aus dem Umfang | Quadrat und Rechteck, zwei Schritte |

## Regeln, die der Test prüft
- Umfang und Fläche werden aus der Figur neu gezählt, nicht vom Generator übernommen.
- Typische Fehler (Fläche statt Umfang, Ecke vergessen, Teppich nicht gezählt, halbe als ganze gezählt) haben eine eigene Rückmeldung. Sie nennt die Lösung nie.
- Beim Bauen zählt jede passende Figur, nicht nur die Musterlösung. Kästchen, die sich nur an einer Ecke berühren, gelten als getrennt. Ein Loch ist nicht erlaubt.
- Gedrehte oder gespiegelte Figuren gelten als gleiche Aufgabe und kommen nicht zweimal in einer Runde.
- «Rand oder innen?» benutzt das Sortieren von «Winkel» (`wSortieren`). Beim Aufziehen eines Rechtecks zählt auch das gedrehte. Dezimalzahlen gelten mit Punkt und mit Komma.
