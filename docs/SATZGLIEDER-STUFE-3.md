# Satzglieder, Level 3: Akkusativobjekt und Dativobjekt (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Freigegebene Beschreibung mit Beispielen und Rückmeldungen: https://claude.ai/artifact/HtqHzg6C5jzmjet34figos

| Aufgabentyp | Vorlage |
|---|---|
| **Das Objekt finden** | `satzglieder3-objekt` |
| **Subjekt oder Objekt?** | `satzglieder3-welches` |
| **Was braucht das Verb?** (leicht und mittel auswählen, schwer drei Verben in Körbe legen) | `satzglieder3-braucht` |
| **Das Objekt ersetzen** (leicht auswählen, sonst Pronomen eintippen, schwer beide Objekte) | `satzglieder3-ersetzen` |

## Festlegungen
- Die Fragen heissen immer «Wer oder was?», «Wen oder was?» und «Wem?».
- Die Farben sind im ganzen Thema gleich (`--glied-akkusativobjekt`, `--glied-dativobjekt`). Der Name steht immer dabei.
- Keine Bilder in den Aufgaben.

## Wo es steht
Sätze und Aufgaben: `src/api/satzglieder3.ts`. Schreibweise der Sätze: `src/api/satzgliederSatz.ts`. Farben 22 und 23 in `WORTFARBEN` (`spracheSpiel.ts`). Fragewort und Antwort im Satzbild: `GliederBild.vue`. Test mit eigenen Listen: `src/api/satzglieder3.test.ts`.
