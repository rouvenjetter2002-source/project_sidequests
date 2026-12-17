# Stations-Standard (für alle Lektions-Stationen)

Jede Station einer Lektion sieht gleich aufgebaut aus und nutzt dieselben Bausteine.
Der Standard steht in `src/styles/station.css` (Klassen mit `st-`) und `src/styles/tokens.css` (Werte `--st-…`).
**Eine Station darf keine eigenen Rahmen, Knöpfe, Eingabefelder oder Rückmeldungen erfinden.**

## Aufbau (immer in dieser Reihenfolge; ist das Bild von Anfang an da, steht es vor dem Weiter-Knopf)
1. **Rede** (`st-rede`): reiner Text ohne Kasten. Zeile 1 erklärt (gedämpft), Zeile 2 ist der Auftrag (fett, `st-auftrag`).
2. **Weiter** (`st-knopf`), solange die Rede nicht fertig ist.
3. **Bild** (`st-bild`): eine ruhige Fläche, Inhalt mittig, Höhe reserviert (nichts springt).
4. **Aufgabe** (`st-aufgabe`): genau eine Karte. Darin Satz (`st-satz`), Eingaben (`st-eingabe`), Knöpfe (`st-knoepfe`), Rückmeldung (`st-meldung`).
   Erledigte Aufgaben werden zur ruhigen Zeile (`st-aufgabe--fertig`, grüner Strich links).
5. **Knöpfe:** Hauptknopf «Prüfen» (`st-knopf`) links, daneben «Hinweis» (`st-knopf st-knopf--zweit`).
6. **Rückmeldung:** Hinweis (gold), Tipp (`st-meldung--tipp`, rot), Lob (`st-meldung--lob`, grün). Immer ein kurzer Satz.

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
