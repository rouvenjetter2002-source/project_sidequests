# Stufenplan «Flächen und Umfang»

7 Level mit je 2 Lernzielen und je 2 Aufgabentypen, aufgebaut wie «Winkel und Konstruktionen», orientiert am Lehrplan 21.
Freigegeben am 23.12.2026. **Alle 7 Level sind gebaut.** Jedes wurde zuerst beschrieben, dann von der Lehrperson freigegeben und erst danach gebaut.

Dateien (alle in `src/api`): Figuren aus Kästchen `flaechenFigur.ts`, Spielregeln `flaechenSpiel.ts`, Karten der Erklärungen `flaechenBau.ts`, Aufgaben `flaechenStufe1.ts` bis `flaechenStufe7.ts`, Zusammenbau `flaechenAufgaben.ts`, Prüfung `flaechen.test.ts`.
Bausteine (in `src/components/schueler`): `FlaechenSpiel.vue` (Aufgabe), `FlaechenLinien.vue` (Dreiecke und Parallelogramme zum Anfassen), `FlaechenBild.vue` und `FlaechenBild4.vue` (Erklärung), `FlaechenFigur.vue` (Zeichnung aus Kästchen), `FlaechenSkizze.vue` (Umriss mit Längen, auch zum Schneiden), `AmeiseBild.vue`, `FlaechenKreis.vue` (Rad abrollen, Kreis zerschneiden), `KreisBild.vue` (alle Bilder mit Kreisen), `FlaechenGehege.vue` (Gehege an der Ecke ziehen), `ZusammenhangBild.vue` (alle Bilder zu Level 7).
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
| 3 | Schnitt setzen | L-Figur mit Gitter | U-Figur ohne Gitter | eine Höhe zuerst ausrechnen |
| 3 | Rahmen und Wege | Rahmen mit Bild | Weg rundherum, ohne Bild | Breite des Wegs aus seiner Fläche |
| 3 | Treppenfigur | Treppe | Einschnitt mit Tiefe | Tiefe aus dem Umfang |
| 3 | Schere | Ecke oder Streifen weg | Quadrat herausgeschnitten oder angeklebt | Kästchen antippen, das wegkann |
| 4 | Schneiden und schieben | Dreieck verschieben, Fläche des Rechtecks | Grundseite, schräge Seite und Höhe ohne Bild | Höhe auf die andere Seite |
| 4 | Welche Linie ist die Höhe? | Parallelogramm, 3 Linien | gedrehtes Dreieck, 4 Linien | Höhe ausserhalb des Dreiecks |
| 4 | Das halbe Rechteck | rechtwinkliges Dreieck mit Bild | Grundseite und Höhe ohne Bild | Höhe aus der Fläche |
| 4 | Ecke verschieben | AB waagrecht, Fläche gegeben | dazu rechter Winkel bei A | AB schräg |
| 5 | Trapez verdoppeln | zwei Trapeze zum Parallelogramm schieben | Seiten und Höhe ohne Bild | andere parallele Seite aus der Fläche |
| 5 | Drachen basteln | Rhombus mit Bild | Drachenviereck ohne Bild | Diagonale aus der Fläche |
| 5 | Grundstück vermessen | Trennlinie eingezeichnet | selbst zerlegen, 1 oder 2 Dreiecke | schräges Dreieck, Rechteck rundherum |
| 5 | Insel schätzen | ganze und angeschnittene zählen | selbst schätzen | mit Massstab in km² |
| 6 | Rad abrollen | Rad mit dem Finger abrollen | vom Radius aus, ohne Bild | viele Umdrehungen, in Metern |
| 6 | Rennbahn | halber Bogen mit Bild | Bogen und gerade Seite | zwei Geraden und zwei Halbkreise |
| 6 | Kreis zerschneiden | in 8, 16 und 32 Stücke schneiden | vom Durchmesser aus | rückwärts zu Radius oder Durchmesser |
| 6 | Pizza-Vergleich | wie viel mal so gross | zwei Angebote vergleichen | Rand ohne Belag |
| 7 | Das grösste Gehege | an der Ecke ziehen und ausprobieren | an einer Mauer | mit Zäunen im Innern |
| 7 | Alles doppelt | beide Seiten wachsen, mit Bild | nur eine Seite wächst | Quadrat: von der Fläche zum Umfang |
| 7 | Immer, manchmal, nie | Karten in Körbe legen | ein Gegenbeispiel eintippen | ein passendes Beispiel und ein Gegenbeispiel |
| 7 | Schattenflächen | Dreieck im Rechteck | Punkt im Rechteck, zwei Dreiecke | Rest neben Viertelkreisen oder Halbkreis |

## Regeln, die der Test prüft
- Umfang und Fläche werden aus der Figur neu gezählt, nicht vom Generator übernommen.
- Typische Fehler (Fläche statt Umfang, Ecke vergessen, Teppich nicht gezählt, halbe als ganze gezählt) haben eine eigene Rückmeldung. Sie nennt die Lösung nie.
- Beim Bauen zählt jede passende Figur, nicht nur die Musterlösung. Kästchen, die sich nur an einer Ecke berühren, gelten als getrennt. Ein Loch ist nicht erlaubt.
- Gedrehte oder gespiegelte Figuren gelten als gleiche Aufgabe und kommen nicht zweimal in einer Runde.
- «Rand oder innen?» benutzt das Sortieren von «Winkel» (`wSortieren`). Beim Aufziehen eines Rechtecks zählt auch das gedrehte. Dezimalzahlen gelten mit Punkt und mit Komma.
- «Schnitt setzen»: Jeder Schnitt gilt, wenn danach nur noch Rechtecke da sind. Ein Schnitt geht immer von Rand zu Rand und rastet bei einer Ecke ein.
- «Schere», schwer: Jedes passende Kästchen zählt. Es darf kein Loch entstehen, und die Figur darf nicht auseinanderfallen.
- Beim gesuchten Einschnitt (Treppenfigur, schwer) ist die Tiefe immer gleich gezeichnet, damit das Bild die Antwort nicht verrät.
- «Welche Linie ist die Höhe?»: Genau eine Linie steht senkrecht auf der Grundseite. Alle Linien sind mit mindestens 13 Grad Unterschied gut zu unterscheiden.
- «Ecke verschieben»: Jeder Gitterpunkt mit der verlangten Fläche zählt. Während des Ziehens zeigt das Bild keine Fläche an, das würde die Antwort verraten.
- «Grundstück vermessen»: Die Hilfslinien des Kindes (`FlaechenGrund.vue`) helfen nur und werden nicht geprüft.
- «Insel schätzen»: Bei mittel und schwer zählt alles, was höchstens 15 % neben der genauen Fläche liegt. Nur die ganzen Kästchen oder alle als ganze gezählt liegt immer daneben. Die Inseln sind ausgesuchte Würfe (`INSELN` in `flaechenStufe5.ts`).
- Kreis (Level 6, `flaechenStufe6.ts`): Gerechnet wird mit π ≈ 3.14. Das Ergebnis mit der π-Taste zählt auch, ebenso auf mindestens eine Stelle nach dem Punkt gerundet (`kreisZahlen`).
- «Das grösste Gehege», leicht: Das Ziehen hilft nur beim Ausprobieren und wird nicht geprüft. Es zählt nur die eingetippte Fläche. Der Test probiert alle möglichen Gehege durch.
- «Immer, manchmal, nie»: Bei mittel und schwer zählt jedes Rechteck, das passt, auch mit Dezimalzahlen. Die 12 Behauptungen für die Karten stehen in `BEHAUPTUNGEN` (`flaechenStufe7.ts`), der Test prüft ihren Korb mit vielen Beispielen.
- Schattenflächen kommen nicht im Quiz vor, weil sie ihr Bild brauchen.
