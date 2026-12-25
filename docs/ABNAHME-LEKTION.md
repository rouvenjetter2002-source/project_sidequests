# Abnahme einer Lektion

Diese Liste gilt für jede neue Lektion (ab Lektion 3). Vorbild sind Lektion 1 «Muster und Terme» und Lektion 2 «Quadratische Muster».
Eine Lektion wird erst als fertig gemeldet, wenn jeder Punkt erledigt und **angeschaut** ist. Nicht angeschaut heisst: im Bericht sagen.

Der **Inhalt** ist bei jeder Lektion eigen (so viele Schritte und Stationen, wie das Thema braucht). **Aussehen und Funktionen** sind überall gleich.

## 1. Zuerst (vor dem Bauen)
- [ ] Lernziele festgelegt und freigegeben. Jeder Schritt hat genau ein eigenes Lernziel, keines ist aus einer anderen Lektion übernommen.
- [ ] **Jeder Schritt läuft Theorie → Erarbeiten → Üben** (siehe `docs/STATIONS-STANDARD.md`), auf jedem Niveau. Das Erarbeiten nimmt dieselbe Reihe oder Ware wie die Theorie, der obere Kasten springt nie zu etwas Fremdem.
- [ ] Der Einstieg jeder Station gehört zur Aufgabe, die danach kommt (keine fremde Reihe zeigen).
- [ ] Ein Wort pro Sache in der ganzen Lektion (immer «Plättchen», nicht einmal «Punkte»).

- [ ] **Abwechslung:** Nicht nur Lückentext und Auswahl. In jedem Schritt handelt das Kind selbst (legen, bauen, schieben, Schilder schreiben, Fehler antippen), und keine zwei Stationen hintereinander werden gleich bedient. Vorbild: Schritt 1 von «Terme im Alltag».
- [ ] **Spielerisch, aber nicht verspielt:** Jede Station führt zum Lernziel hin oder arbeitet direkt damit. Gegenprobe: Lernt das Kind hier etwas für das Lernziel, oder bedient es nur etwas Hübsches? Was die Lernkontrolle verlangt (zum Beispiel einen Term eintippen), hat das Kind vorher in einer Station selbst gemacht.

## 2. Zu jedem Lernziel gehört alles
Fehlt etwas, erscheint das Lernziel beim Kind nur halb. `src/api/lektionKomplett.test.ts` prüft das; die Lektion kommt dort in `FERTIG`.
- [ ] Schritt mit Stationen, auf «schwer» mit Aufgaben, bei denen das Kind einen eigenen Satz schreibt; Zusammenfassung mit zwei Sätzen
- [ ] Fragen in der Lernkontrolle (leicht 3, mittel und schwer 8 Aufgaben), jede mit **drei** Hinweisen, und eine Zeile in der Auswertung (`ICH_KANN`)
- [ ] Übungsaufgaben: leicht, mittel, schwer, je mindestens 12, auch mit Eingabe
- [ ] Erklärung zu **jeder** Übungsaufgabe
- [ ] Plakat: in der Lektion das Feld `plakat` der Theorie, für Vertiefen `Lernplakat.vue` und `plakatZiele.ts`
- [ ] Schrittzahl in `SCHRITTZAHL` (`src/api/lektionen.ts`) und Lektion in der Liste von `lernenTheorie.test.ts`
- [ ] Ungefähre Dauer in `DAUER` (`src/api/lernDauer.ts`): `lernDauer.test.ts` nennt die fertige Zeile
- [ ] Lehrerseiten: `HubStationenUebersicht.vue` und `HubTestenPage.vue`

## 3. Übungsaufgaben (Vertiefen und Sidequests)
- [ ] Wer von einer Folge oder Figur liest, **sieht** sie im Feld «So sieht die Folge aus» (`HoelzchenFolge`, `PlaettchenFolge`), auch bei mittel und schwer. Die gesuchte Figur steht als «?» da und ist nie schon gezeichnet.
- [ ] «Alle Lernziele gemischt» bringt nur Aufgaben dieser Lektion.
- [ ] Alle drei Hinweise passen zu genau dieser Frage (nicht nur zum Thema).

## 4. Erklärungen passen zur Aufgabe
Gebaut in `erklaerungAufgabe.ts`, neue Wege nach dem Muster von `erklaerungQuadrat.ts`.
- [ ] Der Weg nimmt die Zahlen und Figuren der Aufgabe, nie fremde.
- [ ] Der Weg endet bei der Frage der Aufgabe, mit derselben Antwort und demselben Bild. Nichts, was nicht gefragt war.
- [ ] «Jetzt du» ist dieselbe Art Frage mit neuen Zahlen (kommt automatisch aus dem Pool).
- [ ] Zu jeder Aufgabenart einmal alle Karten lesen. Achten auf Unsinn wie «0 Schritte» und auf Einzahl/Mehrzahl bei 1.

## 5. Gleich aussehen
- [ ] Der Name steht **unter** der Figur, «Figur 3» oder «Figur 3: 9».
- [ ] Höchstens eine Auswahl pro Satz, lange Antworten als Knöpfe, kein Aufklappmenü.
- [ ] Hochzahlen: kein Extra-Knopf, sondern der Satz «Eine Hochzahl tippst du mit ^, zum Beispiel x^2 für x².», und nur dort, wo eine Hochzahl vorkommt.
- [ ] Gelöstes bleibt sichtbar, auch nach «Prüfen».

## 6. Merkmale auszählen, nicht nach Auge vergleichen
Vor der Meldung «fertig» ein kleines Skript über die neue Lektion und Lektion 1 laufen lassen: pro Niveau jedes Feld von Schritten, Stationen, Aufgaben und Kontrollfragen zählen (zum Beispiel Hinweise pro Frage, Beispiele, freie Antworten, Antworten pro Auswahl).
- [ ] Jeder Unterschied ist entweder Inhalt (im Bericht nennen) oder ein Fehler (beheben und Test in `lektionKomplett.test.ts` ergänzen).

## 7. Bilder nebeneinander anschauen
Lektion 1 und die neue Lektion nebenan, am Computer (1000 Pixel) und am Handy (360 Pixel):
Übersicht, erste Station, Lernkontrolle, Auswertung, Vertiefen (Auswahl, Aufgabe mit Zahl, Aufgabe mit Term), Erklärung, Plakat (Bildschirm und Druck in Farbe und Grau).
- [ ] Nichts ragt über den Rand, kein Knopf ist verzogen, das Eingabefeld ist ohne langes Scrollen erreichbar.

## Was schon schiefging
- Lernziel ohne Übungsaufgaben angelegt: In Vertiefen fehlte es.
- Lernziel aus einer anderen Lektion benutzt: Beim Mischen kamen Hölzchen statt Plättchen.
- Erklärungen erklärten das Thema statt der Aufgabe, auch in Lektion 1.
- «Tests grün» gemeldet, ohne die Texte zu lesen: Fehler wie «−1 : 3 = 2» blieben unbemerkt.
