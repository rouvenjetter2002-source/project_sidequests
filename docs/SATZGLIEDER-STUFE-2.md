# Satzglieder, Level 2: Prädikat und Subjekt (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Freigegebene Beschreibung mit Beispielen und Rückmeldungen: https://claude.ai/artifact/E23r33V3943UcoXDapMvAn

| Aufgabentyp | Vorlage |
|---|---|
| **Das ganze Prädikat finden** (Wörter antippen, ab mittel zwei Teile) | `satzglieder2-praedikat` |
| **Das Prädikat an zwei Orten** (leicht Karten, mittel eintippen im Präsens, schwer im Perfekt) | `satzglieder2-orte` |
| **Das Subjekt finden** (leicht auswählen, sonst antippen, schwer mit Objekt am Anfang) | `satzglieder2-subjekt` |
| **Subjekt und Verb passen zusammen** (leicht auswählen, sonst Verb eintippen) | `satzglieder2-passt` |

## Festlegungen
- Die Kinder lesen jetzt «Prädikat» und «Subjekt». «Verb» steht dort, wo es um die Form geht.
- Prädikat blau wie das Verb, Subjekt rosa wie der Nominativ (`--glied-praedikat`, `--glied-subjekt`). Der Name steht immer dabei.
- Gross und klein zählt beim Eintippen nicht. Kein «es regnet», keine Befehle, kein «Tim ist mein Freund».
- Keine Bilder in den Aufgaben.

## Wo es steht
Sätze und Aufgaben: `src/api/satzglieder2.ts`. Farben 20 und 21 in `WORTFARBEN` (`spracheSpiel.ts`). Linie zwischen den Prädikatsteilen und Farbe des Subjekts: `GliederBild.vue`. Test mit eigenen Listen: `src/api/satzglieder2.test.ts`.
