# Kommasetzung, Level 6: Einschübe und Zusätze (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).

| Aufgabentyp | Vorlage |
|---|---|
| **Den Einschub finden** (leicht antippen, mittel den Satz ohne Einschub wählen, schwer die passende Stelle für einen Einschub finden) | `komma6-finden` |
| **Den Einschub abtrennen** (leicht am Schluss, mittel in der Mitte mit zwei Kommas, schwer zwei Einschübe in einem Satz) | `komma6-trennen` |
| **Zusätze abtrennen** (leicht am Schluss, mittel in der Mitte, schwer zwei Sätze, einer davon braucht kein Komma) | `komma6-zusatz` |
| **Sätze mit einem Zusatz schreiben** (leicht den richtigen Satz wählen, mittel einen Zusatz anhängen, schwer aus zwei Sätzen einen machen) | `komma6-schreiben` |

## Festlegungen
- «Einschub»: ein Nomen mit Begleitern, das genauer erklärt, wer oder was gemeint ist. «Zusatz»: beginnt mit «vor allem», «besonders», «zum Beispiel», «nämlich» oder «und zwar».
- Zuerst steht immer der Name, dann die Erklärung («Frau Keller, unsere Lehrerin,»). Umgekehrt («unsere Lehrerin Frau Keller») sind die Kommas teils freigestellt, darum kommt das nicht vor.
- «Tim hat vor allem Hunger.»: kein Komma, denn der Teil lässt sich nicht weglassen. Nur im schweren Teil von `komma6-zusatz`.
- Beim Schreiben ist die Stelle des Zusatzes immer angegeben, damit es nur eine Lösung gibt.
- Keine Bilder in den Aufgaben.

## Wo es steht
Sätze und Aufgaben: `src/api/kommas6.ts` (Schreibweise: `<Nomen>, [Einschub oder Zusatz]`, `{…}` gehört ohne Komma zum Satz). Test mit eigenen Lösungen: `src/api/kommas6.test.ts`. Erklärungsbild: `ohne` in `ReihenStand` lässt den Einschub wegfliegen oder dazukommen.
