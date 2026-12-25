# Satzglieder, Level 4: Adverbiale (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Freigegebene Beschreibung mit Beispielen und Rückmeldungen: https://claude.ai/artifact/RdsQoHzRoAnKqS79SKqgXF

| Aufgabentyp | Vorlage |
|---|---|
| **Welche Frage passt?** (schwer: vier Karten in die Körbe Zeit, Ort, Art und Grund) | `satzglieder4-frage` |
| **Adverbiale antippen** (schwer: alle, ohne zu sagen, wie viele es sind) | `satzglieder4-finden` |
| **Adverbiale einsetzen** (leicht auswählen, mittel zwei Karten, schwer Nomen im Genitiv eintippen) | `satzglieder4-einsetzen` |
| **Objekt oder Adverbiale?** (mittel und schwer mit Zeitangaben im Akkusativ) | `satzglieder4-objekt` |

## Festlegungen
- Alle Adverbiale haben dieselbe Farbe (`--glied-adverbiale`). Darunter steht «Adverbiale» oder kurz Zeit, Ort, Art, Grund.
- «Wo?» und «Wohin?» gehören zum Ort, «Wann?» und «Wie lange?» zur Zeit. «Woher?» kommt nicht vor.
- Keine Präpositionalobjekte (Level 5), kein «nicht», «auch» oder «vielleicht».
- Gross und klein zählt beim Eintippen nicht. Beide Genitivformen gelten («Sturms», «Sturmes»).
- Keine Bilder in den Aufgaben.

## Wo es steht
Sätze und Aufgaben: `src/api/satzglieder4.ts`. Zeichen «@» für Adverbiale: `src/api/satzgliederSatz.ts`. Farbe 24 in `WORTFARBEN` (`spracheSpiel.ts`). Test mit eigenen Listen: `src/api/satzglieder4.test.ts`.
