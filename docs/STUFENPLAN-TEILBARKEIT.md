# Stufenplan «Teilbarkeit und Primzahlen»

7 Level mit 2 Lernzielen und je 2 Aufgabentypen pro Lernziel, aufgebaut wie «Negative Zahlen», orientiert am Lehrplan 21 des Kantons Luzern.
Freigegeben am 24.12.2026. **Gebaut ist Level 1 «Vielfache und Teiler».** Die weiteren Level: 2 Auf die letzten Ziffern schauen, 3 Die Quersumme hilft, 4 Primzahlen, 5 Gemeinsame Teiler und Vielfache, 6 Primfaktoren und Reste nutzen, 7 Knobeln und begründen.

Dateien (alle in `src/api`): Spielregeln `teilerSpiel.ts`, Karten der Erklärungen `teilerBau.ts`, Aufgaben `teilerStufe1.ts`, Zusammenbau `teilerAufgaben.ts`, Prüfung `teiler.test.ts`.
Bausteine (in `src/components/schueler`): `TeilerSpiel.vue` (Aufgabe), `TeilerBild.vue` (Erklärung), `TeilerPlaettchen.vue` (Plättchen in Reihen), `TeilerBogen.vue` (Teiler-Regenbogen), `TeilerLicht.vue` (Lampen bei den Vielfachen).
Die Sterne hängen am Thema `m14` und an der Nummer des Levels. Beides darf nie ändern.

| Level | Aufgabentyp | leicht | mittel | schwer |
|---|---|---|---|---|
| 1 | Vielfache fangen | sechs Zahlen zum Antippen | alle Vielfachen aus 30 Zahlen | kleinstes Vielfaches über einer Grenze |
| 1 | Blinklicht | wann blinkt es zum 7. Mal, mit Zeitleiste | letztes Mal vor einer Sekunde | wie oft bis zu einer Sekunde |
| 1 | Rechtecke legen | Plättchen in gleich langen Reihen | alle Rechtecke sammeln | Zahl mit den meisten Rechtecken finden |
| 1 | Teiler-Regenbogen | ein Teiler fehlt | alle Teiler als Paare finden | die zwei grössten Teiler fehlen, Zahl unbekannt |

## Regeln, die der Test prüft
- Alle Lösungen werden aus den Zahlen der Aufgabe neu gerechnet, nicht vom Generator übernommen.
- Beim Rechteck-Vergleich hat genau eine Zahl die meisten Rechtecke. Jede andere Zahl hat einen eigenen Tipp.
- Beim Regenbogen mit zwei Lücken passt nur eine Zahl zu den sichtbaren Teilern.
- Kein Tipp und kein Hinweis nennt die Lösung.

## Gut zu wissen
- Ein gedrehtes Rechteck ist das gleiche Rechteck. Darum zählt 3 ⋅ 5 und 5 ⋅ 3 nur einmal. Beim Regenbogen dürfen die zwei Zahlen eines Paars in beliebiger Reihenfolge stehen.
- Bei einer Quadratzahl steht der mittlere Teiler allein und hat einen kleinen Ring.
- Rechteck und Bogen gehören zusammen: Die zwei Seiten eines Rechtecks sind die zwei Teiler an einem Bogen.
