# Qualitäts-Checkliste für Aufgaben (Standard aus «Brüche»)

Jede Aufgabenart wird gegen diese Liste geprüft, bevor sie hochgeladen wird. Die Regeln in `AGENTS.md` und `docs/REZEPT-NEUES-THEMA.md` gelten weiter. Entwurf, von der Lehrperson zu prüfen.

## A. Aufgabe
1. Gehört zu **genau einem Lernziel** (`src/api/lernziele.ts`), und der Typ prüft nur dieses.
2. Die Frage verrät die Antwort nicht (weder im Text noch im Bild). Frage und Antworten passen sprachlich zusammen (Einzahl/Mehrzahl, Fälle).
3. **Pro Kind andere Zahlen und Formen**, Antworten gemischt (ausser bei «alle», «keine» oder fester Reihenfolge wie kleiner/gleich/grösser).
4. Zahlenbereich klar festgelegt (Level 1: Figur bis 10, Hölzchen bis 50). Aufgaben in 3 Schwierigkeiten, schwere nur bei guten Kindern.
5. Bei Auswahl: mindestens 4 Antworten. **Jede falsche Antwort ist ein anderer typischer Fehler**, keine ist auf den ersten Blick falsch.
6. Terme mit Buchstaben ohne Malzeichen («2n», «3n+1», «2(n+1)»). Dezimalzahlen mit Punkt, Eingabe mit Punkt und Komma gültig. Zahlen mit Zeichen schreiben, nicht in Worten.

## B. Rückmeldung (nach einer Antwort)
1. Kein «Richtig!» oder «Nicht ganz.» am Anfang, wenn die Überschrift das schon sagt.
2. **Nur was bei dieser Antwort falsch ist** (oder richtig ist) und wie man es richtig macht. Keine Wiederholung der Antwort, keine Zusatzbemerkung.
3. Bei falscher Antwort: zeigen, **welches Stück** falsch ist (der typische Fehler dieser Antwort).
4. Kommt eine Meldung nur dort, wo das Kind nichts falsch gemacht hat, gibt es gar keine.
5. Verständlichkeit geht vor Kürze: so viel Text wie zum Verstehen nötig.

## C. Hinweise (2 bis 3, werden nacheinander gekauft)
1. Reihenfolge: **zuerst über Bild oder Tabelle**, dann zum Rechnen, der Term zuletzt.
2. Der letzte Hinweis verrät die Antwort nicht, zeigt aber den Weg.
3. Das Bild bleibt beim Rechnen sichtbar.

## D. Erklärung (drei Karten: zeigen, mitmachen, «Jetzt du!»)
1. Erklärt **nur das Lernziel** ihrer Aufgabenart, nichts Fremdes.
2. Ablauf: Inhalt und Aussehen mit der Lehrperson besprechen, **erst danach** die Animation.
3. Das Kind muss etwas tun, bevor «Weiter» frei wird. «Jetzt du!»: zwei Versuche, nach dem ersten Fehler ein kurzer Tipp, nach dem zweiten die Lösung.
4. Aussehen: alles mittig, gleiche Dinge gleich gross, nichts gequetscht, Fenster immer gleich hoch. Nichts kommt «von irgendwo her». Der Countdown endet, wenn sich nichts mehr bewegt.
5. Merksatz am Ende: kurz, mit dem Wichtigsten.

## E. Technik und Prüfung
1. Aufgaben in `src/api/vorlagen.ts`, Eintrag in `dummyAufgaben.ts` (`vorlagenNamen`, `aufgabenPool`), Lernziel in `lernziele.ts`.
2. Texte nur als Text (kein `v-html` mit Daten). Farben und Grössen nur über Design-Tokens. Nichts von fremden Servern.
3. `npx vue-tsc -b`, `npx vitest run` und der Build laufen durch.
4. Browser: Handy (390 px) und Computer, Erklärung ganz durchklicken, nichts läuft über den Rand, Ziehen mit dem Finger am Handy.
5. Test-Kind: absichtlich falsch antworten, «Erklärung ansehen», jede Karte erst falsch, dann richtig.

## F. Lesen durch die Lehrperson
Pro Aufgabenart eine Liste: Frage, Antworten mit Rückmeldung, Hinweise, Erklärung. Die Lehrperson markiert, was ein Kind nicht verstehen würde.

## Vorbilder in «Brüche»
Auswahl mit Begründung: «Kleiner oder grösser als die Hälfte?» · Eingabe: «Erst gleichnennerig, dann rechnen» · Rechnen mit Bild: «Addieren mit Bild» · Ordnen: «Brüche ordnen» · Begriffe: «Brüche sagen und schreiben».
