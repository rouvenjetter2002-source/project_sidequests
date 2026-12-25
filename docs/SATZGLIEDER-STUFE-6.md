# Satzglieder, Level 6: Alle Satzglieder zusammen (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Freigegebene Beschreibung mit Beispielen und Rückmeldungen: https://claude.ai/artifact/JG2SyRvW9rCdDw4vsjWhRz

| Aufgabentyp | Vorlage |
|---|---|
| **Den ganzen Satz anmalen** (schwer: Prädikat aus zwei Teilen, alle sechs Farben) | `satzglieder6-anmalen` |
| **Mias Fehler finden** (leicht auswählen, mittel ein Fehler, schwer zwei) | `satzglieder6-mia` |
| **Satz nach Bauplan bauen** (ab mittel bleibt eine Karte übrig) | `satzglieder6-bauen` |
| **Welcher Satz passt?** (schwer: fehlenden Namen eintippen) | `satzglieder6-passt` |

## Festlegungen
- Farben und Namen wie in Level 2 bis 5. Der Name steht immer dabei.
- Beide Teile des Prädikats haben dieselbe Farbe. In den Bauplänen besteht das Prädikat aus einem Teil.
- Das Subjekt steht immer in der Einzahl, sonst passt «Wer oder was …?» nicht zum Verb.
- Keine Sätze, in denen Subjekt und Objekt unklar sind («Die Katze jagt die Maus»).
- Gross und klein zählt beim Eintippen nicht. Bei ein oder zwei falschen Buchstaben kommt ein Tipp zur Schreibweise.

## Wo es steht
Sätze und Aufgaben: `src/api/satzglieder6.ts`. Tipps pro Farbe (`farbTipps`), Tippfehler und «■» in `feldTipps`: `src/api/spracheSpiel.ts`. Bauplan mit Satzgliedern: `Bauplan.vue` und `GliederBild.vue`. Test mit eigenen Listen: `src/api/satzglieder6.test.ts`.
