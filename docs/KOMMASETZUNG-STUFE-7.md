# Kommasetzung, Level 7: Alle Kommas (gebaut, letztes Level)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).

| Aufgabentyp | Vorlage |
|---|---|
| **Warum steht hier ein Komma?** (leicht die Regel wählen, mittel Sätze in drei Körbe legen, schwer zwei Regeln im gleichen Satz) | `komma7-warum` |
| **Welcher Satz passt zur Regel?** (leicht Satz wählen, mittel den Teil antippen, schwer selbst einen Satz schreiben) | `komma7-regel` |
| **Zu viel oder zu wenig?** (leicht den richtigen Satz wählen, mittel Mias falsches Komma wegnehmen, schwer eines wegnehmen und eines setzen) | `komma7-zuviel` |
| **Texte prüfen** (leicht zwei bis drei Sätze, mittel drei bis vier Sätze mit Zahl der Kommas, schwer ohne Zahl, ein Satz braucht keines) | `komma7-text` |

## Festlegungen
- Sechs Regeln: Aufzählung, Gegensatz («aber», «sondern»), Anrede, Nebensatz, Gruppe mit «zu», Einschub. Ausruf, Antwort und Vergleich kommen hier nicht vor.
- Stossen zwei Teile an ein Komma, das zu beiden gehört, wird nie nach dem Grund für dieses Komma gefragt.
- Kein «und» zwischen zwei Hauptsätzen (dort ist das Komma freigestellt).
- Keine Bilder in den Aufgaben.

## Wo es steht
Sätze: `src/api/kommas7Satz.ts` (Schreibweise steht oben in der Datei). Aufgaben: `src/api/kommas7.ts`. Test mit eigenen Lösungen: `src/api/kommas7.test.ts`.
