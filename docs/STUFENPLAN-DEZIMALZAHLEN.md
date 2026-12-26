# Stufenplan «Dezimalzahlen»

7 Level mit 2 Lernzielen und je 2 Aufgabentypen pro Lernziel, aufgebaut wie «Teilbarkeit und Primzahlen», orientiert am Lehrplan 21 des Kantons Luzern.
Freigegeben am 26.12.2026. **Gebaut ist Level 1 «Zehntel, Hundertstel, Tausendstel».** Danach folgen: 2 Vergleichen und dazwischen, 3 Runden und umwandeln, 4 Plus und minus, 5 Mal und geteilt mit ganzen Zahlen, 6 Dezimalzahl mal und durch Dezimalzahl, 7 Knobeln und begründen.

Dateien (alle in `src/api`): Spielregeln `dezimalSpiel.ts`, Karten der Erklärungen `dezimalBau.ts`, Aufgaben `dezimalStufe1.ts`, Zusammenbau `dezimalAufgaben.ts`, Prüfung `dezimal.test.ts`.
Bausteine (in `src/components/schueler`): `DezimalSpiel.vue` (Aufgabe), `DezimalBild.vue` (Erklärung), `DezimalSchoko.vue` (Tafeln, Reihen, Stückchen), `DezimalSkala.vue` (Waage, Messbecher, Messband), `DezimalTafel.vue` (Stellentafel mit Ziffern), `DezimalLegen.vue` (Plättchen schieben und verteilen).
Gerechnet wird mit ganzen Tausendsteln (1.34 ist 1340). Punkt und Komma zählen, eine Null am Schluss schadet nicht.
Die Sterne hängen am Thema `m3` und an der Nummer des Levels. Beides darf nie ändern.

| Level | Aufgabentyp | leicht | mittel | schwer |
|---|---|---|---|---|
| 1 | Schokolade brechen | Zahl zum Bild eintippen | Zahl mit Tafeln, Reihen und Stückchen legen | mehr als 10 Reihen oder Stückchen, ohne Bild |
| 1 | Plättchen wandern | Wert einer Ziffer | Plättchen in eine andere Spalte schieben, neue Zahl | alle Plättchen verteilen: kleinste über oder grösste unter einer Grenze |
| 1 | Zeiger ablesen | 10 Teile zwischen ganzen Zahlen | 10 Teile zwischen Zehnteln | 4 oder 5 Teile |
| 1 | Funkspruch | eine Stelle fehlt, mit Stellentafel | 47 Hundertstel, 164 Hundertstel, 58 Zehntel | gemischt, mit Tausendsteln |
