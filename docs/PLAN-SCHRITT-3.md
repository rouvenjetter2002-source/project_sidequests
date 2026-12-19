# Schritt 3 «Die Regel als Term schreiben» (d1 bis d6): Plan zur Freigabe

Entwurf. Noch nichts gebaut. Gleiches Vorgehen wie Schritt 2 (Grundgerüst, Einstieg mit Beispielreihe, Pools ab 12, Mitmachen, kein Überspringen).

## Stand heute (gemessen)
| Station | Pool leicht / mittel / schwer | Aufgaben leicht / mittel / schwer | Arten |
|---|---|---|---|
| d1 Die Rechnung für eine Figur | 6 / 79 / 193 | 3 / 4 / 4 | Auswahl, Zahl |
| d2 Dieselbe Rechnung, andere Figuren | 9 / 60 / 223 | 3 / 3 / 4 | Auswahl, Zahl, offen |
| d3 Der Buchstabe n | **3** / 60 / 60 | 2 / 3 / 4 | Auswahl, Zahl, Term |
| d4 Term prüfen | 6 / 40 / 116 | 3 / 3 / 4 | Auswahl, Zahl |
| d5 Wer hat den richtigen Term? | 14 / 96 / 96 | 2 / 3 / 4 | Auswahl, Term, offen |
| d6 Dein eigener Term | **3** / 60 / 113 | 3 / 4 / 5 | Auswahl, Zahl, Term, offen |

Lücken: Pool unter 12 bei leicht (d1, d2, d3, d4, d6), wenig Abwechslung (fast nur Eintippen oder Auswahl), kein Einstieg mit Beispielreihe, keine Theoriefragen, kein Antippen/Ziehen.

## Kleine Ziele
- Z1 Eine Figur als Rechnung schreiben (Zuwachs ⋅ Nummer + Startstück)
- Z2 Dieselbe Rechnung für andere Figuren
- Z3 Der Buchstabe n steht für die Figurnummer
- Z4 Einen Term prüfen (Zahl einsetzen, mit dem Bild vergleichen)
- Z5 Fehler in einem Term finden
- Z6 Einen eigenen Term aus einer Reihe schreiben

## Vorschlag pro Station (neu in Fettschrift)
- **d1:** Einstieg mit Beispielreihe (mittel/schwer). **Karten ziehen** («3 ⋅ 4 + 1» aus Zahlen und Zeichen bauen), **Theoriefrage** «Welche Zahl wird mit der Figurnummer malgenommen?». Ziel 4 / 5 / 5 Aufgaben.
- **d2:** **Tabelle ausfüllen** (Figur 2, 5, 8), **Plättchen antippen**, Begründen in schwer. Ziel 4 / 4 / 5.
- **d3:** Einstieg «Warum ein Buchstabe?». **Satzstück antippen** («n heisst: die ___ der Figur»), Term mit n eintippen, **Theoriefrage** zu n. Ziel 3 / 4 / 5.
- **d4:** **Zwei Figuren vergleichen** (stimmt der Term für Figur 3 und 6?), Fehler im Einsetzen suchen, eigene Worte in schwer. Ziel 3 / 4 / 5.
- **d5:** **Fehlertyp wählen** (Zuwachs und Startstück vertauscht, Malzeichen fehlt), Term verbessern. Ziel 3 / 4 / 5.
- **d6:** Reihe aus Zahlen → Term, **zwei Reihen, ein Term passt**, eigene Reihe erfinden (schwer). Ziel 4 / 5 / 5.

## Zusätzlich
- Alle Pools mindestens 12 je Niveau (leicht: Figurnummern und Formen variieren, dazu mehr Formen/Zahlen); Pool-Test auch für d1 bis d6.
- Terme immer ohne Malzeichen bei Buchstaben («2n», «3n+1»).
- Hinweis-Regeln und `hinweise.test.ts`, 30-Kinder-Test, Browser-Check Computer und Handy.
- Reihenfolge beim Bauen: d1 + d2, dann d3 + d4, dann d5 + d6, je Prüfseite und Bericht.

## Baustand
- d1 bis d6 gebaut (d5: zwei Figuren prüfen, Theoriefrage; d6: passende Reihe zum Term, Figur m auch in leicht). d1 bis d4  (d3: Theoriefrage zu n, Term aus Karten, Zahl vor dem n; d4: Tims Einsetz-Fehler, weiteres Einsetzen). d1 und d2 (Rechnung aus Karten, Theoriefrage, Tabelle mit drei Figuren, «Welche Rechnung gehört zu Figur …?»). Aufgaben d1: 4 / 5 / 6, d2: 4 / 5 / 6. Pools mindestens 12 (Test `lernenPools.test.ts`).
- Noch offen: Einstieg mit Beispielreihe und Antippen von Plättchen in d1/d2, dann d3 bis d6.
- Einstieg mit Beispielreihe (mittel, schwer) für d1 bis d6 gebaut (andere Zahlen als in der Aufgabe, Test sichert das). Schritt 4: e3 bis e5 (e1 und e2 haben ihre Vorführung).

## Baustand: Plättchen antippen (gebaut)
- d1 und d2 (mittel, schwer): «Tippe die Plättchen an, die von Figur a zu Figur b neu dazukommen» (Zuwachs ⋅ Zahl der Schritte im Bild). Schritt 4, e2: «Tippe die Plättchen an, die zu 3n gehören». Leicht hat keine Antipp-Aufgaben (dort Hölzchen-Bilder).
- Drüberwischen geht (Standard). Test: `src/api/lernenAntippenTerm.test.ts`.

## Baustand: Einstieg mit Plättchen-Bild und Rechnung (d1–d6, e3–e5, mittel und schwer)
- Jede dieser Stationen zeigt vor der Aufgabe eine **andere** Beispielreihe aus Plättchen (eigenes Startstück und eigener Zuwachs, nie die Zahlen der Aufgabe).
- Pro «Weiter» ein Satz: die genannte Figur leuchtet (Startstück, Gruppen oder alles), die übrigen treten zurück, die Rechnung darunter wächst (Platz ist reserviert, nichts springt).
- Daten: `RegelEinstieg.demo` (`RegelDemo`) in `src/api/lernenL1.ts`, Funktion `termEinstieg`. Test: `src/api/lernenEinstieg.test.ts` (Rechnungen nachgerechnet, Zeichen statt Wörter, neue Zahlen).
- Leicht hat diesen Einstieg nicht (eigener Aufbau).
