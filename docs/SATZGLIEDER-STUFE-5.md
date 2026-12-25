# Satzglieder, Level 5: Präpositionalobjekt (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Freigegebene Beschreibung mit Beispielen und Rückmeldungen: https://claude.ai/artifact/9Ww3FiGQRp968brpx8krqZ

| Aufgabentyp | Vorlage |
|---|---|
| **Verb und Präposition** (leicht auswählen, mittel eintippen, schwer mit Artikel) | `satzglieder5-praeposition` |
| **Das Präpositionalobjekt antippen** (schwer: mit einem Adverbiale im Satz) | `satzglieder5-finden` |
| **Präpositionalobjekt oder Adverbiale?** (mittel: gleiches Verb, gleiche Präposition; schwer: beide im selben Satz) | `satzglieder5-welches` |
| **Richtig fragen** (Sache «Worauf?», Person «Auf wen?»; schwer eintippen) | `satzglieder5-fragen` |

## Festlegungen
- Das Präpositionalobjekt hat eine eigene Farbe (`--glied-praepositionalobjekt`).
- «sich» gehört zum Prädikat («freut sich»).
- Passen zwei Präpositionen, zählen beide. Bei schwer zählt jedes Begleitwort im richtigen Fall (dem, einem, meinem).
- Bei «Richtig fragen» keine Tiere (Wovor? oder Vor wem?). Unklare Fälle wie «mit dem Velo fahren» und Wörter wie «darauf» kommen nicht vor.
- Gross und klein zählt beim Eintippen nicht. Keine Bilder in den Aufgaben.

## Wo es steht
Sätze und Aufgaben: `src/api/satzglieder5.ts`. Zeichen «!» für das Präpositionalobjekt: `src/api/satzgliederSatz.ts`. Farbe 25 in `WORTFARBEN` (`spracheSpiel.ts`). Test mit eigenen Listen: `src/api/satzglieder5.test.ts`.
