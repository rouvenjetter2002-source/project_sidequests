# Stufenplan «Gleichungen» (Mathe, Thema m12)

Von der Lehrperson am 26. Dezember 2026 freigegeben. Grundlage: Lehrplan 21, Kanton Luzern (https://lu.lehrplan.ch), vor allem MA.1.A.4 (h, i, j, l, m).
Aufbau, Ablauf und Bedingungen sind gleich wie bei allen anderen Themen: 7 Level, pro Level 2 Lernziele mit je 2 Aufgabentypen, jeder Typ leicht, mittel und schwer mit bis zu 40 Aufgaben.
Jedes Level wird zuerst beschrieben, dann gebaut, auf einer Probeseite geprüft und erst nach dem OK der Lehrperson freigeschaltet.

| Level | Titel | Stand |
|---|---|---|
| 1 | Gleich schwer, gleich viel | gebaut |
| 2 | Einsetzen und ausprobieren | gebaut |
| 3 | Rückwärts rechnen | gebaut |
| 4 | Auf beiden Seiten das Gleiche tun | geplant |
| 5 | Unbekannte auf beiden Seiten und Klammern | geplant |
| 6 | Vom Text zur Gleichung | geplant |
| 7 | Knobeln und begründen | geplant |

«Formeln umstellen» bleibt beim Thema «Terme und Variablen» (Lernziel tv-7-6). Bei «Grundoperationen», Level 6, gibt es schon eine Waage zum Wegnehmen und ein Symbolrätsel: nichts davon wiederholen (auch bei Level 5 daran denken).

## Level 1: Gleich schwer, gleich viel (ohne Buchstaben)

| Typ | leicht | mittel | schwer |
|---|---|---|---|
| Waage ausgleichen (`gleichung1-waage`) | fehlendes Gewicht eintippen | zwei von vier Gewichten auflegen | ein Gewicht von links nach rechts legen |
| Links wie rechts (`gleichung1-gleich`) | passende Rechnung wählen | Lücke, Plus und Minus | Lücke, zwei Schritte links, Mal rechts |
| Murmelschachteln (`gleichung1-murmeln`) | mit Bild | dazu einzelne Murmeln, ohne Bild | zwei Kinder vergleichen, ohne Bild |
| Gleich lange Streifen (`gleichung1-streifen`) | Rest wegnehmen, mit Bild | ein Stück ist länger, mit Bild | drei Stücke, ohne Bild |

- Stützen halten die Waage gerade, bis das Kind prüft. Erst dann kippt sie: Das Bild verrät vorher nichts.
- Bei «Gewicht verschieben» liegt immer auch das Gewicht links, das genau dem Unterschied entspricht (typischer Fehler).
- Die Erklärungen lassen den letzten Rechenschritt beim Kind.

## Level 2: Einsetzen und ausprobieren (zum ersten Mal mit x)

| Typ | leicht | mittel | schwer |
|---|---|---|---|
| Schlüssel und Schloss (`gleichung2-schloss`) | ein Schritt | zwei Schritte | x auf beiden Seiten |
| Gleichung gesucht (`gleichung2-gesucht`) | eine von vier wählen | alle passenden ankreuzen | fehlende Zahl eintippen |
| Zu hoch, zu tief (`gleichung2-probe`) | erster Versuch steht schon da | ohne Hilfe | x(x + 3) = 70 |
| Wo treffen sie sich? (`gleichung2-treffen`) | Tabelle bis x = 3 | Tabelle bis x = 2 | nur die Terme |

- Bei «Zu hoch, zu tief» gibt es 4 Probeversuche. Sie zählen nicht als Fehler.
- Terme stehen ohne Malzeichen, auch x(x + 3). Das Malzeichen erscheint erst beim Einsetzen.
- Die Erklärungen setzen nie die gesuchte Zahl ein (`gleichung.test.ts` prüft das).

## Level 3: Rückwärts rechnen

| Typ | leicht | mittel | schwer |
|---|---|---|---|
| Rückwärtstaste (`gleichung3-taste`) | Taste wählen und x eintippen | nur die Gleichung | x steht hinten: 50 − x, 48 ÷ x |
| Gleichungs-Domino (`gleichung3-domino`) | passende Umkehrung wählen | zu drei Gleichungen die Lösung legen | zwei Gleichungen mit Dezimalzahlen |
| Pfeilkette (`gleichung3-kette`) | Rückweg legen | Hinweg bauen | drei Schritte, ohne Bild |
| Socken und Schuhe (`gleichung3-socken`) | zuletzt gemachten Schritt wählen, mit Bild | Schritte ordnen | falscher Rückweg ist vorgegeben |

- Ein Spiel `gWeg` für alle Aufgaben mit Schritten: Das Kind legt Karten und tippt x ein. Die Tipps zu falschen Karten stehen in `falsch` («Platz|Karte»).
- Bei anderen falschen Zahlen setzt der Tipp die Zahl ein (`einsetzText`).
- Alle Lösungen sind positiv. Bei «Grundoperationen», Level 6, gibt es schon eine «Rechenmaschine rückwärts»: Hier geht jede Aufgabe von einer Gleichung mit x aus.

## Technik

| Datei | Inhalt |
|---|---|
| `src/api/gleichungStufe1.ts` bis `gleichungStufe3.ts` | Aufgaben und Karten der Erklärungen |
| `src/api/gleichungBau.ts` | gemeinsame Helfer, Bilder der Erklärungen (`GlBild`) |
| `src/api/gleichungSpiel.ts` | Regeln: `gZahl`, `gLegen`, `gSchieben`, `gSchloss`, `gKreuz`, `gProbe`, `gWeg`, `gDomino`, `gZahlen`; Terme mit x ausrechnen |
| `src/api/gleichungAufgaben.ts` | Liste der Vorlagen, Aufgaben, Quizfragen |
| `src/api/gleichung.test.ts` | rechnet alle Lösungen aus dem Fragetext nach |
| `src/components/schueler/Gleichung*.vue` | Waage, Murmelschachteln, Streifen, Schloss, Tabellen, Strahl, Maschine, Pfeilkette, Socken und Schuhe, Domino, Eingabe |

Ein neues Level: `gleichungStufeN.ts` schreiben, in `ERZEUGER` und `GLEICHUNG_NAMEN` (`gleichungAufgaben.ts`) und in `LERNZIELE_GLEICHUNG` (`lernziele.ts`) eintragen, in `gleicheAufgabe.test.ts` ergänzen.
