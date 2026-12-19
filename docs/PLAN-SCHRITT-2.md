# Schritt 2 «Die Regel beschreiben»: Aufgabenübersicht mit Zuweisung nach Stärke

Entwurf zur Freigabe. Noch nichts gebaut.

## Grundgerüst (bei allen Stationen gleich)
Text (Sätze einzeln) → Bild → gelbe Aufgaben-Kachel → verdeckte Kacheln. Farben, Abstände, Knöpfe wie im Standard. Verschieden: Aufgabentyp, Animation, Anzahl.

## Kleine Ziele (jede Aufgabe gehört zu genau einem)
- Z1 Zuwachs im Bild erkennen
- Z2 Zuwachs aus Zahlen rechnen (Abstand von Zahl zu Zahl)
- Z3 Startstück erkennen
- Z4 Regel in Worten sagen
- Z5 Zwei Reihen vergleichen
- Z6 Rückwärts rechnen
- Z7 Aussagen prüfen und begründen
- Z8 Mit der Regel weiterrechnen

## Stationen und Pools
Pro Station ein Pool mit mindestens 12 Aufgaben je Niveau (leicht, mittel, schwer), pro Kind gewürfelt.

**Niveau:** leicht, mittel und schwer wählt das Kind selbst. Das Niveau bleibt für die ganze Lektion fest und wird vom Computer nie geändert. Alles unten passiert innerhalb des gewählten Niveaus.

| Station | Ziele | Typen im Pool |
|---|---|---|
| c1 Die Regel erkennen | Z1, Z3 | Plättchen antippen, Zahl eintippen, Auswahl, Figur bauen |
| c2 Die Regel aus Zahlen | Z2 | Sprünge eintippen, Reihe ergänzen, Karten ziehen, Theoriefrage |
| c3 Die Regel in Worten | Z4 | Satz aus Karten bauen, Auswahl, eigene Worte |
| c4 Zwei Reihen vergleichen | Z5 | Zuwachs eintippen, Zuordnen, Auswahl, Begründen |
| c5 Rückwärts rechnen | Z6 | Zahl eintippen, Fehler finden, zwei Reihen |
| c6 Wer hat recht? | Z7 | Aussagen antippen, Begründung wählen, eigene Worte |
| c7 Weiterrechnen | Z8 | Reihe weiterführen, Figur bauen, Figur 10 vorhersagen |
| c8 Das hast du gelernt | alle | Mischung inkl. Theoriefrage und offene Frage (nie überspringbar) |

## Zuweisung pro Kind
Grundsatz: **Jedes Kind löst alle Aufgaben der Station**, wie bisher. Keine Prüfaufgaben vorab. Der Computer macht nur Vorschläge. Das Kind entscheidet.

1. **Basis:** Jede Station hat ihre Aufgaben (2 bis 6, je nach Station und Niveau). Alle Kinder starten damit.
2. **«Sicher» heisst:** richtig im ersten Versuch und ohne Hinweis.
3. **Überspringen (Vorschlag):** Hat ein Kind zwei Aufgaben desselben Ziels nacheinander sicher gelöst, erscheint ein kleiner Knopf «Das kann ich. Ähnliche Aufgaben überspringen». Ein Klick lässt die übrigen Aufgaben dieses Ziels in der Station wegfallen (die Kacheln klappen zu). Aufgaben zu anderen Zielen bleiben. Bleibt nichts mehr übrig, ist die Station fertig.
4. **Üben (Vorschlag), Stand heute:** Am Ende der Station zeigt der Kasten «Das sitzt noch nicht ganz» den grossen Knopf «Neue Aufgabe üben» (ganze Station mit neuen Zahlen). Geplant, noch nicht gebaut: Hat ein Kind bei einer Aufgabe die Lösung gesehen, oder bei zwei Aufgaben desselben Ziels Fehler gemacht, schlägt der Computer vor: «Das war schwierig. Möchtest du eine ähnliche Aufgabe mit neuen Zahlen üben?» Knöpfe «Ja, üben» und «Nein, weiter». Bei «Ja» kommt eine Zusatzaufgabe als neue Kachel: gleiches Ziel, gleiches Niveau, andere Zahlen, mit mehr Hilfe (Bild oder Zwischenschritt). Höchstens 2 Zusatzaufgaben pro Ziel und Station.
5. **Niveau bleibt fest:** leicht, mittel, schwer wählt das Kind selbst. Der Computer ändert es nie.
6. **Verdeckte Kacheln:** zeigen die noch kommenden Aufgaben. Überspringen lässt Kacheln zuklappen, Üben fügt eine Kachel hinzu.
7. **Lehrperson:** sieht pro Kind, welche Aufgaben übersprungen wurden, wo Zusatzaufgaben gemacht wurden und wo ein Ziel noch unsicher ist. Der Stand je Ziel steht in der Datenbank (neue Migration), nicht im Browser. Keine Daten nach aussen.
8. **c8 «Das hast du gelernt»:** nie überspringbar. Ziele, bei denen das Kind Schwierigkeiten hatte, kommen dort etwas häufiger vor.

## Prüfung (automatisch)
Test mit 30 Kindern (stark, mittel, schwach): der Überspringen-Vorschlag kommt nur nach zwei sicheren Aufgaben, der Üben-Vorschlag nur bei Schwierigkeiten, höchstens 2 Zusatzaufgaben je Ziel, das Niveau ändert sich nie, keine zwei Kinder haben dieselbe Aufgabe in derselben Station, alle Lösungen werden neu nachgerechnet.

## Baustand
- Fertig: Überspringen-Knopf (nach zwei sicheren Aufgaben) in allen Regel-Stationen von Schritt 2 ausser c8.
- Fertig (c1, c2): Plättchen antippen (c1, ab mittel), Theoriefragen (c1 leicht und schwer, c2 alle). Anzahl c1: 3/4/5, c2: 3/5/5.
- Offen: Zusatzaufgaben mitten in der Station, mehr Aufgabentypen und -anzahlen pro Station, Lehrperson-Übersicht, 30-Kinder-Test.

## Baustand: Übungsvorschlag (gebaut)
- Sieht ein Kind bei einer Aufgabe die Lösung (2. Fehler), fragt der Computer: «Das war schwierig. Möchtest du eine ähnliche Aufgabe mit neuen Zahlen üben?» mit «Ja, üben» / «Nein, weiter».
- «Ja»: eine kleine Übung mit neuen Zahlen und eigenem Bild (dieselbe Aufgabe aus einer neu gewürfelten Station, `Regel.ersatz` in `src/api/lernenL1.ts`, Helfer `mitErsatz`). Höchstens 2 Übungen pro Station. Das Niveau bleibt unverändert, nichts wird übersprungen.
- Gilt in allen Stationen. In Schritt 2 bis 4 kommt die Frage direkt nach der gezeigten Lösung. In Schritt 1 (b1–b9) kommt dieselbe Frage mit denselben Knöpfen am Ende der Station, wenn nicht alles stimmte (neue Zahlen, gleiches Niveau).
- Test: `src/api/lernenUebung.test.ts`.
