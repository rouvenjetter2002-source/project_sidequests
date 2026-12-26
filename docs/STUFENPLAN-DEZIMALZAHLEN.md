# Stufenplan «Dezimalzahlen»

7 Level mit 2 Lernzielen und je 2 Aufgabentypen pro Lernziel, aufgebaut wie «Teilbarkeit und Primzahlen», orientiert am Lehrplan 21 des Kantons Luzern.
Freigegeben am 26.12.2026. **Gebaut sind Level 1 «Zehntel, Hundertstel, Tausendstel», Level 2 «Vergleichen und dazwischen» und Level 3 «Runden und umwandeln».** Danach folgen: 4 Plus und minus, 5 Mal und geteilt mit ganzen Zahlen, 6 Dezimalzahl mal und durch Dezimalzahl, 7 Knobeln und begründen.

Dateien (alle in `src/api`): Spielregeln `dezimalSpiel.ts`, Karten der Erklärungen `dezimalBau.ts`, Aufgaben `dezimalStufe1.ts` bis `dezimalStufe3.ts`, Zusammenbau `dezimalAufgaben.ts`, Prüfung `dezimal.test.ts`.
Bausteine (in `src/components/schueler`): `DezimalSpiel.vue` (Aufgabe), `DezimalBild.vue` (Erklärung), `DezimalSchoko.vue` (Tafeln, Reihen, Stückchen), `DezimalSkala.vue` (Waage, Messbecher, Messband), `DezimalTafel.vue` (Stellentafel mit Ziffern), `DezimalLegen.vue` (Plättchen schieben und verteilen), `DezimalFleck.vue` (Resultatblatt), `DezimalZoom.vue` (Zahlenstrahl zum Hineinzoomen), `DezimalFolge.vue` und `DezimalZaehler.vue` (Zähler mit Rollen), `DezimalHuegel.vue` (Kugel auf dem Hügel), `DezimalFeld.vue` (Hunderterfeld zum Färben), `DezimalWaehle.vue` (mehrere Karten antippen, auch Brüche und Prozent). Ordnen läuft über `NegativKarten.vue`, Ziffernkarten über `TeilerZiffern.vue`.
Gerechnet wird mit ganzen Tausendsteln (1.34 ist 1340). Punkt und Komma zählen, eine Null am Schluss schadet nicht.
Die Sterne hängen am Thema `m3` und an der Nummer des Levels. Beides darf nie ändern.

| Level | Aufgabentyp | leicht | mittel | schwer |
|---|---|---|---|---|
| 1 | Schokolade brechen | Zahl zum Bild eintippen | Zahl mit Tafeln, Reihen und Stückchen legen | mehr als 10 Reihen oder Stückchen, ohne Bild |
| 1 | Plättchen wandern | Wert einer Ziffer | Plättchen in eine andere Spalte schieben, neue Zahl | alle Plättchen verteilen: kleinste über oder grösste unter einer Grenze |
| 1 | Zeiger ablesen | 10 Teile zwischen ganzen Zahlen | 10 Teile zwischen Zehnteln | 4 oder 5 Teile |
| 1 | Funkspruch | eine Stelle fehlt, mit Stellentafel | 47 Hundertstel, 164 Hundertstel, 58 Zehntel | gemischt, mit Tausendsteln |
| 2 | Siegerpodest | weitesten Sprung aus vier wählen | fünf Zahlen ordnen | verschmierte Ziffer: alle möglichen finden |
| 2 | Zahlen legen | grösste oder kleinste Zahl aus 3 Karten | am nächsten bei einer ganzen Zahl, 3 Karten | dasselbe mit 4 Karten, darüber oder darunter |
| 2 | Es hat immer noch Platz | eine Zahl zwischen zwei Zehnteln nennen | genau in der Mitte | Wie viele Zahlen mit drei Ziffern liegen dazwischen? |
| 2 | Zähler läuft | eine Zahl fehlt, Zähler rollt | zwei Zahlen fehlen, grössere Sprünge | Tausendstel, meistens rückwärts |
| 3 | Wohin rollt die Kugel? | auf Ganze runden, mit Hügel | auf Zehntel oder Hundertstel | mit Übertrag: 7.96 wird 8.0 |
| 3 | Runden rückwärts | alle passenden Karten antippen | kleinste oder grösste passende Zahl | zwei Bedingungen: auf Zehntel und auf Hundertstel |
| 3 | Hunderterfeld färben | Dezimalzahl färben | Bruch färben und als Dezimalzahl schreiben | Rest als Dezimalzahl und in Prozent, ohne Bild |
| 3 | Drei Kleider, eine Zahl | zwei gleiche Karten zu einer Dezimalzahl oder Prozentzahl | zwei gleiche Karten zu einem Bruch, auch Achtel | Dezimalzahl, Brüche und Prozent ordnen |
