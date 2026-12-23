# Rezept für ein neues Thema

So wurde «Brüche» gebaut. So bauen wir jedes weitere Thema. Die Lehrperson programmiert nicht; ihre Aufgaben stehen bei jedem Schritt. Die Regeln in `AGENTS.md` gelten weiterhin und haben Vorrang.

## Die 7 Schritte
1. **Thema und Lernziele festlegen (Lehrperson).** Thema, Stufe und Niveau, Level, pro Level ein bis fünf Lernziele («Das Kind kann …») und die typischen Fehler der Kinder. Daraus entsteht der Eintrag in `src/api/lernziele.ts`.
2. **Aufgabentypen planen.** Eine Tabelle: pro Lernziel ein bis drei Typen. Muster: *Auswahl* (4 Antworten; Begriffe, Vergleichen, Fehler erkennen), *Eingabe* (Zahl tippen; Rechnen, Umformen), *Bild antippen oder ziehen* (Anschauung). Reihenfolge im Level: erst Anschauung und Begriffe, dann Rechnen, am Schluss Fehler finden und Textaufgaben. Der Term kommt zuletzt und gestützt.
3. **Konzept pro Aufgabentyp, mit OK der Lehrperson vor dem Bauen. Immer einen Typ nach dem anderen.** Inhalt: Fragetext mit Beispiel; Antworten, bei jeder falschen der typische Fehler und die Rückmeldung; Hinweise (zwei bis drei, vom Bild zum Rechnen); Erklärung (drei Karten); Zahlenbereich und Anzahl; zu welchem Lernziel er gehört.
4. **Bauen.** Aufgaben in `src/api/vorlagen.ts` (eine Funktion pro Typ), Name und Eintrag im Aufgaben-Topf in `src/api/dummyAufgaben.ts` (`vorlagenNamen`, `aufgabenPool`), Lernziel in `src/api/lernziele.ts`. Jedes Kind bekommt andere Zahlen, die Antworten werden gemischt. Datenbank-Änderungen: immer eine neue Datei in `supabase/migrations` und eine neue letzte Zeile in `supabase/reihenfolge.txt`.
5. **Erklärung zum Mitmachen.** Zuerst Inhalt und Aussehen mit der Lehrperson besprechen, erst danach die Animation. Eine Erklärung erklärt nur das Lernziel ihres Typs. Technisch: eine Liste von Karten mit dem gemeinsamen Bildbaustein (`erklaerungHeft.ts`), eingetragen in `HEFT_WEGE`; Vorbilder `erklaerungBruch2.ts` und `erklaerungTerm.ts`.
   - Begriffe oder Entscheidungen: **Auswahlkarten** (`WahlErklaerung.vue`, Daten über `wahlMitmach`). Für jedes Thema ohne neues Bild verwendbar.
   - Anschauung: eigenes Bild, das das Kind antippt oder verändert (Streifen, Rechteck, Zahlenstrahl, Menge sind für Brüche gebaut; weitere Bilder sind neue Arbeit).
   - Verfahren: drei Karten: zeigen, mitmachen, «Jetzt du!».
   - Immer gleich: «Weiter» bleibt gesperrt, bis das Kind etwas getan hat. Bei «Jetzt du!» zwei Versuche, dann die Lösung; nach dem ersten Fehler ein kurzer Tipp.
6. **Prüfen.** Ich: `npx vue-tsc -b`, `npx vitest run`, Build `VITE_SUPABASE_URL=http://localhost:9999 VITE_SUPABASE_ANON_KEY=testkey npm run build`, Browser (Handy 390 px und Computer): Erklärung ganz durchklicken, nichts läuft über den Rand. Lehrperson als Test-Kind: absichtlich falsch antworten, «Erklärung ansehen», jede Karte erst falsch, dann richtig, am Handy mit dem Finger, wenn möglich mit ein bis zwei echten Kindern.
7. **Texte lesen.** Eine Liste pro Aufgabentyp (Frage, Antworten mit Rückmeldung, Hinweise, Erklärung). Die Lehrperson markiert, was ein Kind nicht verstehen würde. Es zählt Verständlichkeit, nicht Kürze.

## Live-Quiz: jedes Thema ist dabei

Das Live-Quiz nimmt genau dieselben Aufgaben wie Sidequests, in derselben Ansicht (`QuizAufgabe.vue` zeigt die echte Aufgabenseite). Ein neues Thema ist automatisch dabei, nichts wird umgeschrieben. Nur eines ist zu tun: Eine **neue Spielart** bekommt in `src/api/quizAufgaben.ts` (`SPIEL_ZEIT`) ihre Zeit: 1.5 = Zahl oder Wort eintippen, 2 = ziehen, ordnen, anmalen, 3 = zeichnen, bauen, mehrere Teile. `src/api/quizAufgaben.test.ts` wird rot, wenn sie fehlt.

Im Quiz gibt es einen Versuch und keine Hinweise. Nach «Abgeben» darf die Aufgabe nicht verraten, ob es stimmt.

## Stolpersteine aus «Brüche»
- **Ziehen mit dem Finger:** Die gezogene Karte als schwebendes Element in `<Teleport to="body">` zeigen (sonst verschiebt ein Fenster mit Transformation die Position), die Karte mit Pointer Capture fassen und ein verpasstes Loslassen auffangen (Maustaste bereits oben, Fenster verlassen, Rechtsklick). Immer am Handy testen.
- **Schwierigkeit steuert, was kommt:** Schwere Aufgaben erscheinen nur bei guten Kindern. Zum Prüfen deren Schwierigkeit kurz herunterstellen und danach zurücksetzen, nicht committen.
- **Mehrere Arten pro Typ:** Jede Art einzeln prüfen (an der Id erkennbar, zum Beispiel `bruch-ordnen-haelfte`, `bruch-ordnen-gemischt`).
- **Zweiter Versuch:** Manche Aufgaben mit mehreren Karten geben einen zweiten Versuch, bevor «Erklärung ansehen» erscheint. Browser-Tests müssen das berücksichtigen.
- **Mini-Fragen** der Auswahlkarten sind pro Aufgabenart fest.
- **Vor dem Hochladen:** `grep -rln "^<<<<<<<\|^>>>>>>>" src supabase`, `git fetch origin main && git merge --no-edit origin/main`, dann pushen. Danach auf GitHub unter «Actions» prüfen, ob die Migrationen eingespielt wurden (Ctrl+F5).

## Gute Vorbilder in «Brüche»
| Neuer Typ ist … | Vorbild |
|---|---|
| Auswahl mit Begründung | «Kleiner oder grösser als die Hälfte?» |
| Eingabe mit Zähler und Nenner | «Erst gleichnennerig, dann rechnen» |
| Rechnen mit Bild | «Addieren mit Bild» |
| Ordnen | «Brüche ordnen» |
| Begriffe | «Brüche sagen und schreiben» |

## Einstieg für das nächste Thema
Die Lehrperson schickt: Thema und Niveau, die Level mit je ein bis fünf Lernzielen und die zehn häufigsten Fehler der Kinder. Die KI antwortet mit einem Plan (höchstens 15 Zeilen) und «Soll ich loslegen?».

## Ablauf und Vorbild «Muster und Terme» (Thema m6, Lektion 1)
Der Ablauf steht in `AGENTS.md` («Ablauf für jedes Thema»). So war es bei «Muster und Terme»:
1. **Lernziele** besprochen und freigegeben (`src/api/lernziele.ts`).
2. **Lektion** mit Schritten und Lernkontrolle (`src/api/lernenL1.ts`, `lernenKontrolle.ts`, Seite `SchuelerLernenPage.vue`).
3. **Übungsaufgaben** in `src/api/vorlagen.ts` (ein Pool für Sidequests und Vertiefen).
4. **Erklärungen** zu den Aufgaben: `src/api/erklaerungAufgabe.ts` (Karten mit den Zahlen der Aufgabe) und `AufgabenErklaerung.vue`; die Aufgabe trägt ein Feld `mitmachen`. Test: `erklaerungAufgabe.test.ts` (Lösungen werden neu nachgerechnet). Schalter: `src/api/erklaerungenAus.ts`; die alten Erklärungen bleiben aus, bis ihr Thema bei Schritt 4 ist.
5. **Plakate** (`Lernplakat.vue`), siehe Regeln in `AGENTS.md`.

Vor der Abgabe immer: Tests, `npx vue-tsc -b`, im Browser durchklicken (Computer und Handy), Prüfseite ansehen, Plakat als PDF in Graustufen anschauen.
