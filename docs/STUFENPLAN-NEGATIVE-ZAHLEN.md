# Stufenplan «Negative Zahlen»

7 Level mit 2 Lernzielen und je 2 Aufgabentypen pro Lernziel, aufgebaut wie «Flächen und Umfang», orientiert am Lehrplan 21.
Freigegeben am 24.12.2026. **Gebaut ist Level 1 «Unter null».** Jedes weitere Level wird zuerst beschrieben, dann von der Lehrperson freigegeben und erst danach gebaut.

Dateien (alle in `src/api`): Spielregeln `negativSpiel.ts`, Karten der Erklärungen `negativBau.ts`, Aufgaben `negativStufe1.ts`, Zusammenbau `negativAufgaben.ts`, Prüfung `negativ.test.ts`.
Bausteine (in `src/components/schueler`): `NegativSpiel.vue` (Aufgabe), `NegativBild.vue` (Erklärung), `NegativThermometer.vue`, `NegativSkala.vue` (senkrechte Skala), `NegativStrahl.vue` (Zahlenstrahl mit Frosch), `NegativLeine.vue` (Wäscheleine), `VorzeichenKnopf.vue`.
Die Sterne hängen am Thema `m13` und an der Nummer des Levels. Beides darf nie ändern.

| Level | Aufgabentyp | leicht | mittel | schwer |
|---|---|---|---|---|
| 1 | Thermometer einstellen | jeder Grad angeschrieben | nur jede fünfte Zahl angeschrieben | Temperatur nach einer Änderung |
| 1 | Was ist hier null? | zwei Zahlen zu einem Bild | Null ist genannt, ohne Bild | Null ist ein Sollwert, Unterschied ausrechnen |
| 1 | Zahlen aufhängen | Einerschritte | Schritte von 2, 5, 10 oder 20 | Schritt zuerst herausfinden |
| 1 | Wo sitzt der Frosch? | ein Strich ist 1 | ein Strich ist 2, 5 oder 10 | Mitte zwischen zwei Zahlen |

## Regeln, die der Test prüft
- Alle Lösungen werden aus den Zahlen der Aufgabe neu gerechnet, nicht vom Generator übernommen.
- Typische Fehler (Minus vergessen, falsche Richtung, Striche statt Werte gezählt) haben eine eigene Rückmeldung. Sie nennt die Lösung nie.
- Es kommen auch positive Lösungen vor. Sonst könnte ein Kind immer ein Minus tippen, ohne zu überlegen.

## Gut zu wissen
- Gezeigt wird immer das richtige Minuszeichen «−». Beim Eintippen zählt auch der Bindestrich.
- Viele Handy-Tastaturen haben bei Zahlen kein Minus. Darum steht neben jedem Zahlenfeld dieses Themas der Knopf «+/−» (`VorzeichenKnopf.vue`).
- Das Thermometer lässt sich ziehen, mit den Pfeilknöpfen verstellen und mit der Tastatur bedienen.
