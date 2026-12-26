# Kommasetzung, Level 1: Aufzählungen (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).

| Aufgabentyp | Vorlage |
|---|---|
| **Kommas setzen** (leicht ein Komma, schwer zwei Aufzählungen in einem Satz) | `komma1-setzen` |
| **Wie viele Kommas fehlen?** (Zahl eintippen, auch 0) | `komma1-anzahl` |
| **Komma vor «und»?** (leicht auswählen, mittel Mias falsches Komma wegnehmen, schwer drei Sätze) | `komma1-und` |
| **Eine Aufzählung schreiben** (leicht Karten legen, mittel aus Wörtern, schwer aus kurzen Sätzen) | `komma1-schreiben` |

## Festlegungen
- Aufgezählt werden nur einzelne Wörter oder sehr kurze Teile. Wortgruppen und Adjektive kommen in Level 2.
- Die Kinder lesen «Aufzählung» und «Bindewort».
- Beim Schreiben ist die Reihenfolge der Teile frei.
- Keine Bilder in den Aufgaben.

## Wo es steht
Sätze und Aufgaben: `src/api/kommas.ts`, Schreibweise der Sätze und gemeinsame Karten: `src/api/kommaSatz.ts`. Bewegtes Bild: `AufzaehlungBild.vue`. Test mit eigenen Lösungen: `src/api/kommas.test.ts`.
