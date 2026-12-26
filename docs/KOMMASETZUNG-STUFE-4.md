# Kommasetzung, Level 4: Nebensätze, «als» und «wie» (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).

| Aufgabentyp | Vorlage |
|---|---|
| **Einen Nebensatz abtrennen** (leicht am Schluss, mittel am Anfang, schwer in der Mitte mit zwei Kommas) | `komma4-nebensatz` |
| **Nebensätze mit W-Wort** (leicht am Schluss, mittel am Anfang, schwer aus einer Frage einen Nebensatz schreiben) | `komma4-wwort` |
| **Vergleich oder Nebensatz?** (leicht auswählen, mittel Körbe «mit» und «ohne Komma», schwer drei Sätze, nur die nötigen Kommas) | `komma4-vergleich` |
| **Vergleiche umbauen** (leicht den Satz mit Komma finden, mittel den Vergleich durch einen Nebensatz ersetzen und schreiben, schwer Mias Kommas verbessern) | `komma4-umbau` |

## Festlegungen
- Die Verb-Probe: Steht nach «als» oder «wie» ein Verb, ist es ein Nebensatz mit Komma. Ohne Verb ist es ein Vergleich ohne Komma.
- Beim Aufschreiben zählen die Wörter, ihre Reihenfolge und das Komma. Gross- und Kleinschreibung und das Zeichen am Schluss zählen nicht.
- Die Sätze sind andere als in «Haupt- und Nebensätze».
- Keine Bilder in den Aufgaben.

## Wo es steht
Sätze und Aufgaben: `src/api/kommas4.ts` (Schreibweise: `[Nebensatz]`, `{Vergleich}`, gelesen mit `liesStellen` aus `kommas3.ts`). Mias Kommas: `pruefeMiaKomma` in `src/api/spracheSpiel.ts`. Test mit eigenen Lösungen: `src/api/kommas4.test.ts`.
