# Stufenplan «Potenzen und Wurzeln»

7 Level mit 2 Lernzielen und je 2 Aufgabentypen pro Lernziel, aufgebaut wie «Teilbarkeit und Primzahlen», orientiert am Lehrplan 21 des Kantons Luzern.
Freigegeben am 26.12.2026. **Gebaut sind Level 1 «Quadratzahlen» und Level 2 «Potenzen verstehen».** Die weiteren Level kommen einzeln dazu. Das Wort «Wurzel» kommt erst ab Level 4 vor.

Dateien (alle in `src/api`): Spielregeln `wurzelSpiel.ts`, Karten der Erklärungen `wurzelBau.ts`, Aufgaben `wurzelStufe1.ts` und `wurzelStufe2.ts`, Zusammenbau `wurzelAufgaben.ts`, Prüfung `wurzel.test.ts` und `wurzel2.test.ts`.
Bausteine (in `src/components/schueler`): `WurzelSpiel.vue` (Aufgabe), `WurzelBild.vue` (Erklärung), `WurzelPunkte.vue` mit `wurzelPunkte.ts` (Plättchen, die wandern), `WurzelQuadrat.vue` (Quadrat aufziehen), `WurzelKisten.vue` (Kisten, Häuser und Bäume, die aufgehen), `WurzelBrett.vue` (Reiskörner, Lagen und Personen, die mehr werden), `WurzelWaage.vue` (Balkenwaage), `wurzelUhr.ts` (Ablauf der Animationen).
Die Vorlagen heissen `wurzel1-…`, weil `potenz-…` schon zum Thema «Terme» gehört. Die Arten der Spiele beginnen mit `p`. Zahlen antippen und Zahlen ohne Bild kommen aus «Teilbarkeit» (`tWaehlen`, `tZahlen`).
Die Sterne hängen am Thema `m15` und an der Nummer des Levels. Beides darf nie ändern.

| Level | Aufgabentyp | leicht | mittel | schwer |
|---|---|---|---|---|
| 1 | Quadrat legen | Quadrat aufziehen, Plättchen oder Länge einer Reihe eintippen | Zahlen antippen, die ein volles Quadrat geben | grösstes Quadrat und Rest |
| 1 | Quadrat-Karten | vier Antworten zu 7² oder 49 | vier Paare verbinden | fünf Karten ordnen, zum Beispiel 13² und 150 |
| 1 | Winkel anlegen | Plättchen, die dazukommen oder wegfallen, mit Bild | 1 + 3 + 5 + … = □² oder die letzte Zahl | von 20² zu 21² oder von 40² zu 39² |
| 1 | Reihe umlegen | Spalte oder Reihe selbst umlegen, 4 ⋅ 6 | von 20 ⋅ 20 zu 19 ⋅ 21 | 29 ⋅ 31 oder 28 ⋅ 32 ohne Hilfe |
| 2 | Schachtel in Schachtel | Kisten antippen, 3 ⋅ 3 Schachteln | 4 Kisten, 4 Schachteln, 4 Murmeln, manchmal vier Stufen | von 125 Murmeln zurück zu 5 Kisten |
| 2 | Lange Kette, kurze Form | 5 ⋅ 5 ⋅ 5 als Potenz schreiben | 2⁵ ausrechnen | □⁴ = 81 oder 2 hoch □ = 64 |
| 2 | Gleich viel oder nicht? | Waage mit 2⁵ und 2 ⋅ 5 | alle Karten mit dem Wert 16 antippen | vier Potenzen ordnen, zum Beispiel 2⁵ und 5² |
| 2 | Reis auf dem Schachbrett | Körner auf Feld 4, mit Bild, auch Papier falten und Nachricht weiterschicken | Körner auf Feld 8, dazu als Potenz | von Feld 11 zu Feld 13 oder rückwärts |
