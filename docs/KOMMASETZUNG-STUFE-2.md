# Kommasetzung, Level 2: Wortgruppen, Adjektive und Gegensätze (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).

| Aufgabentyp | Vorlage |
|---|---|
| **Wortgruppen trennen** (leicht ein Komma, mittel zwei, schwer zwei Aufzählungen in einem Satz) | `komma2-gruppen` |
| **Die Und-Probe** (leicht auswählen, mittel Körbe «mit» und «ohne Komma», schwer drei Sätze) | `komma2-probe` |
| **Komma vor «aber» und «sondern»** (schwer mit einer Aufzählung davor) | `komma2-gegensatz` |
| **Mit oder ohne Komma?** (leicht auswählen, mittel «und», «aber» oder «sondern» eintippen, schwer zwei Sätze verbinden) | `komma2-welche` |

## Festlegungen
- Und-Probe: Passt «und» zwischen zwei Adjektive, steht ein Komma. Es kommen nur klare Fälle vor. Ohne Komma sind es Zahlen, Reihenfolge («letzte») und feste Verbindungen («elektrische Gitarre», «italienische Nudeln»).
- «aber» und «sondern» verbinden hier nur Wörter und Wortgruppen. Ganze Hauptsätze übt «Haupt- und Nebensätze», Level 4.
- Beim Verbinden ist die Reihenfolge der zwei Teile frei, ausser bei «nicht …, sondern …».
- Keine Bilder in den Aufgaben.

## Wo es steht
Sätze und Aufgaben: `src/api/kommas2.ts`, Schreibweise der Sätze und gemeinsame Karten: `src/api/kommaSatz.ts`. Prüfung beim Verbinden: `paarTipp` in `src/api/spracheSpiel.ts`. Test mit eigenen Lösungen: `src/api/kommas2.test.ts`.
