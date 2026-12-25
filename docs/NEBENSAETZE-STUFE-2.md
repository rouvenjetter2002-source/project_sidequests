# Haupt- und Nebensätze, Level 2: Konjunktionen und Nebensätze bauen (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Grundlage ist der freigegebene Plan (`docs/STUFENPLAN-NEBENSAETZE.md`). Ab diesem Level gibt es keine eigene Beschreibung mehr vor dem Bauen, die Lehrperson schaut das fertige Level an.

| Aufgabentyp | Vorlage |
|---|---|
| **Konjunktionen antippen** (mittel steht der Nebensatz vorne, schwer zwei Konjunktionen) | `nebensatz2-konjunktion` |
| **Welche Konjunktion passt?** (leicht auswählen, mittel eintippen, schwer eintippen mit einem Satz davor, der den Sinn zeigt) | `nebensatz2-passt` |
| **Zwei Sätze verbinden** (leicht auswählen, mittel und schwer den Nebensatz schreiben, schwer mit zweiteiligem Verb) | `nebensatz2-verbinden` |
| **Mias Nebensätze prüfen** (leicht den falschen Satz finden, mittel die richtige Stelle antippen, schwer verbessern) | `nebensatz2-mia` |

## Festlegungen
- Konjunktionen in diesem Level: weil, wenn, dass, obwohl, als, bis, ob, damit. Sätze mit und, oder, aber, denn kommen erst in Level 4.
- Beim Eintippen zählt jede Konjunktion, die in den Satz passt (zum Beispiel auch «da», «falls», «sobald»). Die Liste steht bei jedem Satz.
- Beim Schreiben zählen Satzzeichen und Grossschreibung nicht. Andere richtige Reihenfolgen stehen beim Satz.
- Keine trennbaren Verben, die im Nebensatz wieder zusammenwachsen (kommt … an, ankommt).
- Mia macht zwei echte Fehler: «weil ich muss noch aufräumen» und «dass er den Schlüssel hat gefunden» (wie im Dialekt).
- Keine Bilder in den Aufgaben.

## Wo es steht
Sätze und Aufgaben: `src/api/nebensaetze2.ts`. Bewegte Bilder: Die Konjunktion leuchtet auf oder erscheint in der leeren Karte (`konj` und `luecke` in `TeilsatzBild.vue`), die Personalform gleitet an den Schluss (`GliederBild.vue`). Test mit eigenen Listen: `src/api/nebensaetze2.test.ts`.
