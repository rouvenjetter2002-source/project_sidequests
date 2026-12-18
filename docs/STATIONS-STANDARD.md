# Stations-Standard (für alle Lektions-Stationen)

Jede Station einer Lektion sieht gleich aufgebaut aus und nutzt dieselben Bausteine.
Der Standard steht in `src/styles/station.css` (Klassen mit `st-`) und `src/styles/tokens.css` (Werte `--st-…`).
**Eine Station darf keine eigenen Rahmen, Knöpfe, Eingabefelder oder Rückmeldungen erfinden.**

## Aufbau (immer in dieser Reihenfolge)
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
Jede geführte Aufgabe trägt oben eine **Kopfzeile** (`StationKopfzeile.vue`, Klassen `st-kopfzeile`, `st-fortschritt`, `st-pille`):
«Aufgabe 2 von 3» mit Punkten (erledigt grün, jetzt gelb) und rechts ein Schildchen **«Mit Hilfe»** (lila) oder **«Allein»** (grün).
Es gibt **kein gelbes Etikett** mehr («Ich zeige es dir» und so weiter sind abgeschafft; ein Test prüft das).
- **zeigen** (`fuehrung: 'zeigen'`): ein **Beispiel** mit anderen Zahlen (`beispiel`) oder ein schon ausgefüllter Teil (`vorgabe`).
- **zusammen** (`'zusammen'`): Hinweis 1 steht schon da und zählt nicht als benutzter Hinweis.
- **allein** (`'allein'`): keine Hilfe vorab.
Mittel: erste Aufgabe «zeigen», zweite «zusammen», Rest allein. Schwer: gleich «allein».
Eigene Worte (`frei`): Das Kind schreibt einen Satz, sieht den Mustersatz und sagt «Ähnlich» oder «Anders». Es gibt keine Note, die Aufgabe zählt als erledigt.

## Beispiel
Ein Beispiel steht **über** der Aufgabe in einer eigenen Zone (`StationBeispiel.vue`, `st-beispiel`): grau und gestrichelt, Beschriftung «Beispiel mit anderen Zahlen · zum Anschauen».
Es sieht nie wie die Aufgabe aus, damit klar ist: Hier tippe ich nichts. Es zeigt den Weg mit anderen Zahlen.

## Rückmeldungen: immer nur ein Kasten
- **Hinweis** (freiwillig, nach «Hinweis»): lila (`st-meldung--hinweis`, Beschriftung «Hinweis» kommt automatisch). Steht **unter** den Knöpfen.
- **Tipp** nach einem Fehler: rot (`st-meldung--tipp`).
- **Lob**: grün (`st-meldung--lob`).
Hinweis und Tipp stehen nie zugleich da: Klickt das Kind auf «Hinweis», verschwindet der Tipp. Nach einem Fehler verschwindet der Hinweis.

## Rechnungen: Zeichen statt Wörter
In allen Texten stehen Rechnungen mit Zeichen: ⋅ + − ÷ (zum Beispiel «Rechne zuerst ⋅, dann +»), nie «mal», «plus», «minus», «geteilt durch».
Erlaubt sind «jedes Mal» und «Malzeichen». Der Test `src/api/lernenZeichen.test.ts` prüft das für alle Lektionen.
