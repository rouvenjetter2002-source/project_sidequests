# Stations-Standard (für alle Lektions-Stationen)

Jede Station einer Lektion sieht gleich aufgebaut aus und nutzt dieselben Bausteine.
Der Standard steht in `src/styles/station.css` (Klassen mit `st-`) und `src/styles/tokens.css` (Werte `--st-…`).
**Eine Station darf keine eigenen Rahmen, Knöpfe, Eingabefelder oder Rückmeldungen erfinden.**

## Ablauf eines Schritts (immer): Theorie → Erarbeiten → Üben
Wie im Unterricht: Zuerst erklärt die Lehrperson, dann macht das Kind dasselbe mit Führung selbst, erst danach übt es mit neuen Zahlen.
1. **Theorie** (`TheorieStation.vue`, Inhalte in `src/api/lernenTheorie.ts`): die erste Station jedes Schritts. Ein Satz pro «Weiter», **ein einziges Bild**, das mitwächst, Rechnungen auf der Tafel darunter, mindestens zwei Fragen zum Mitdenken, am Schluss **das Plakat**. Theorie und Plakat sind dasselbe: gleiche Reihe, gleiche Zahlen, gleiches Bild (`plakat` in jeder Theorie). Genau dieses Plakat steht später bei den Zusammenfassungen und in der Lernkontrolle. Was erst in den Übungen dazukommt, steht unter `spaeter` und erscheint nur dort.
2. **Erarbeiten:** Die ersten Stationen arbeiten mit **derselben Reihe, Ware oder denselben Brettern** wie die Theorie (`GLEICH_WIE` in `lernenTheorie.ts`).
3. **Üben:** neue Zahlen und andere Aufgabenformen.

**Der obere Kasten bleibt in einer Station bei derselben Sache.** Nie zuerst eine fremde Beispielreihe zeigen und dann die eigene. Braucht eine Station ein neues Vorgehen, zeigt sie es an ihrer eigenen Reihe (`einstieg` mit Tafel in `RegelStation`).
Der Test `src/api/lernenTheorie.test.ts` wird rot, wenn einem Schritt die Theorie fehlt. Eine neue Lektion braucht einen Eintrag in `PLAN` und in der Liste `LEKTIONEN` des Tests.

## Aufbau einer Station (immer in dieser Reihenfolge)
**Was der Text nennt, muss gleichzeitig zu sehen sein.** Steht dort «Hier siehst du …», ist das Bild schon da. Die Aufgabe kommt erst danach.
1. **Rede** (`st-rede`): Text ohne Kasten, gedämpft. Sie beschreibt nur, was zu sehen ist.
2. **Bild** (`st-bild`): erscheint zusammen mit der Rede. Eine ruhige Fläche, Inhalt mittig, Höhe reserviert (nichts springt). Auch ein Bild zum Antippen steht hier, ist aber gesperrt, bis der Auftrag da ist.
3. **Weiter** (`st-knopf`).
4. **Auftrag** (`st-rede` mit `st-auftrag`, fett): kommt erst nach «Weiter».
5. **Aufgabe** (`st-aufgabe`): genau eine Karte mit Satz (`st-satz`), Eingaben (`st-eingabe`), Knöpfen (`st-knoepfe`) und Rückmeldung (`st-meldung`).
   Erledigte Aufgaben werden zur ruhigen Zeile (`st-aufgabe--fertig`, grüner Strich links).
6. **Knöpfe:** Hauptknopf «Prüfen» (`st-knopf`) links, daneben «Hinweis» (`st-knopf st-knopf--zweit`).
7. **Rückmeldung:** Hinweis (gold), Tipp (`st-meldung--tipp`, rot), Lob (`st-meldung--lob`, grün). Immer ein kurzer Satz.

## Verboten in Stationen
- Eigene Farben (`#…`, `rgb(…)`): nur Variablen aus `tokens.css`.
- Zweite Rahmen-Karte um Text, eigene Knopf-Stile, eigene Grössen für Eingabefelder.
- Mehrere Kästen für Text (Rede und Auftrag sind kein Kasten).

## Eigenes einer Station
Nur das Bild und besondere Eingaben (zum Beispiel Karten ziehen, Brücken) haben eigene Klassen (`rg__…`).
Sie nutzen Tokens und gehören in den `<style scoped>` der Station.

## Neue Station
1. `<div class="st …">` als Hülle, dann Aufbau wie oben.
2. Test `src/components/stationStandard.test.ts`: Station in die Liste `MIGRIERT` eintragen.
3. Am Computer und Handy ansehen (auch Fehlerfall und gesperrter «Prüfen»-Knopf).

## Führung der Lehrperson (Stufen mittel und schwer)
Es gibt **keine Beschriftungen** zur Führung: kein gelbes Etikett, keine Kopfzeile «Aufgabe 1 von 3», kein Schildchen «Mit Hilfe», keinen Kasten «Beispiel mit anderen Zahlen» (alles abgeschafft; ein Test prüft das).
Die Führung ist **sichtbar, aber nie beschriftet**:
- **Einstieg wie in Schritt 1** (`Regel.vorfuehrung`, `RegelStation.vue`): **ein Bild, ein Satz pro «Weiter»**. Das Kind klickt selbst. Mit jedem Satz kommt im selben Bild etwas dazu (Figuren, dann der Term, dann leuchtet die vorgeführte Figur und die Rechnung erscheint, dann das Ergebnis). Nie ein zweites Bild, nie ein automatischer Ablauf.
  Sie ersetzt das frühere Beispiel und nutzt die Zahlen der Reihe im Bild. Die vorgeführte Figur wird in den Aufgaben nicht abgefragt.
- Danach «Weiter», dann nur der Auftrag und der gelbe Aufgaben-Kasten. Bild und Rechnung bleiben als Vorlage stehen.
- **zusammen** (`fuehrung: 'zusammen'`): Hinweis 1 steht schon da (lila) und zählt nicht als benutzter Hinweis. **zeigen**: die Animation. **allein**: nichts vorab.
Mittel: erste Aufgabe «zeigen», zweite «zusammen», Rest allein. Schwer: gleich «allein».
Eigene Worte (`frei`): Das Kind schreibt einen Satz, sieht den Mustersatz und sagt «Ähnlich» oder «Anders». Es gibt keine Note, die Aufgabe zählt als erledigt.
*Noch offen:* Stationen mit anderem Bild (Hölzchen, Zahlenreihen, Bauen, Zuwachs) haben noch keine eigene Animation. Ihr altes Beispiel wird nicht mehr angezeigt, bis die Animation gebaut ist.

## Rückmeldungen: immer nur ein Kasten
- **Hinweis** (freiwillig, nach «Hinweis»): lila (`st-meldung--hinweis`, Beschriftung «Hinweis» kommt automatisch). Steht **unter** den Knöpfen.
- **Tipp** nach einem Fehler: rot (`st-meldung--tipp`).
- **Lob**: grün (`st-meldung--lob`).
Hinweis und Tipp stehen nie zugleich da: Klickt das Kind auf «Hinweis», verschwindet der Tipp. Nach einem Fehler verschwindet der Hinweis.

## Rechnungen: Zeichen statt Wörter
In allen Texten stehen Rechnungen mit Zeichen: ⋅ + − ÷ (zum Beispiel «Rechne zuerst ⋅, dann +»), nie «mal», «plus», «minus», «geteilt durch».
Erlaubt sind «jedes Mal» und «Malzeichen». Der Test `src/api/lernenZeichen.test.ts` prüft das für alle Lektionen.

## Auftrag, Tipp und Hinweis (Ergänzung)
- Der Auftrag steht **nur im gelben Kasten** (erste Zeile), nie zusätzlich oben.
- Beim Start steht **kein** roter Tipp und **kein** lila Hinweis; «zusammen» zeigt keinen Hinweis vorab.
- Hinweis (lila) und Tipp (rot) stehen unter den Knöpfen und erscheinen nie zugleich.

## Grundgerüst jeder Station (gilt immer)
- Reihenfolge: Text (Sätze kommen einzeln mit «Weiter») → Bild → gelbe Aufgaben-Kachel → verdeckte Kacheln der noch kommenden Aufgaben.
- **Kein reservierter Leerraum:** Ein noch nicht gezeigter Satz nimmt keinen Platz weg. Das Bild rutscht einfach nach unten, wie in Schritt 1.
- Alles gleich bleibt: Aufbau, Abstände, Farben (Auftrag gelb, Hinweis lila, Tipp rot), Kacheln, Knöpfe. Verschieden dürfen sein: Aufgabentypen, Animationen, Anzahl Aufgaben.

## Wartezeit und «Weiter»
- Nach einer richtigen Antwort kommt die nächste Aufgabe nach 0.5 Sekunden, nach gezeigter Lösung nach 1.6 Sekunden. Länger nie.
- «Weiter» geht immer sofort. Jeder Klick zeigt etwas Neues (nie ein toter Klick).

## Antippen und Legen: immer auch Drüberwischen
- Überall, wo ein Kind Plättchen oder Hölzchen antippt oder legt, geht auch **drüberfahren** (Maus gedrückt halten oder Finger ziehen). Das erste Teil bestimmt: war es leer, werden alle berührten angewählt; war es schon gewählt, werden alle berührten abgewählt. Einzeln antippen geht weiterhin.
- Fertig eingebaut in `PlaettchenFigur.vue` (Antippen), `HoelzchenFigur.vue` (Antippen) und `HoelzchenRaster.vue` (Legen). Neue Antipp- oder Lege-Bilder benutzen diese Bausteine, nie eigene Klick-Knöpfe pro Teil.

## Jedes Kind andere Zahlen (Klasse mit Plätzen)
- Kinder mit einem Platz in der Klasse bekommen die Aufgaben über `seedsFuerPlatz` (`src/api/lernenL1.ts`): in jeder Station eine andere Aufgabe als alle anderen Kinder der Klasse (bis 36 Kinder sicher).
- Dafür braucht jede Station mindestens 36 verschiedene Aufgaben. Der Test `src/api/lernenDreissigKinder.test.ts` prüft das für 30 Kinder, alle Schritte und alle Niveaus. Neue Stationen kommen dort automatisch dazu.

## Ziehen und Handeln (ab Lektion 4)
- **Die Karte in der Hand** immer mit `useZiehen` und `handStil(zug)` aus `src/components/schueler/ziehen.ts` zeichnen, in `<Teleport to="body">` mit `position: fixed; left: 0; top: 0`. Die Kinderseite wird je nach Fenster verkleinert (CSS «zoom»): Mit eigenen `left`/`top`- oder `translate`-Werten liegt die Karte neben der Maus oder hat die falsche Grösse. Wird das Teil selbst verschoben, die Bewegung durch `massstabBei(el)` teilen.
- Neue Stationen sollen nicht nur aus Klicken und Eintippen bestehen: ziehen, verschieben, sägen, aufeinanderlegen usw., wo die Handlung den Inhalt zeigt. Nie Ziehen nur zur Zierde.
- Nicht jede Station zieht gleich. Antippen (und damit die Tastatur) geht immer auch.
- Vorbild: `LatteStation.vue` (Ziehen mit Maus und Finger, Lücke zeigt den Platz, Wegziehen nimmt weg).

## Platz auf dem Bildschirm (gilt für jede Station)
- **Computer und Tablet quer: zwei Spalten.** Links Text und Bild, rechts die Aufgaben. Das macht `station.css` für alle Stationen von selbst; eine Station baut nie eigene Spalten. Die Theorie bleibt einspaltig, Handy und Tablet hochkant auch.
- Deshalb nie «oben», «unten» oder «links» schreiben, wenn das Bild gemeint ist, sondern **«im Bild»**.
- Bild und aktuelle Aufgabe müssen auf einem kleinen Laptop (1366 × 650) zusammen sichtbar sein.
- «Zusammenfassung ansehen» und «Lehrperson fragen» stehen in jeder Station oben rechts (`LernHilfe.vue`), ohne die Aufgabe zu verlassen. In der Lernkontrolle gibt es nur die Zusammenfassung.
- **Das Plakat steht neben der Aufgabe (`LernPlakatSeite.vue`), nie darüber:** Das Kind muss beides gleichzeitig lesen können. Auf dem Handy nimmt es die untere Hälfte ein, die Aufgabe bleibt oben bedienbar. Es bleibt offen, bis das Kind es schliesst.
- In der Theorie fehlt der Knopf «Zusammenfassung ansehen»: Das Plakat zeigt schon die Antworten auf ihre Fragen und kommt am Schluss.
