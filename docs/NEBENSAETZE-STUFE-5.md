# Haupt- und Nebensätze, Level 5: Relativsätze (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Grundlage ist der freigegebene Plan (`docs/STUFENPLAN-NEBENSAETZE.md`). Die Lehrperson schaut das fertige Level an.

| Aufgabentyp | Vorlage |
|---|---|
| **Relativsatz finden** (leicht am Schluss, mittel in der Mitte, schwer das Nomen finden, zu dem er gehört) | `nebensatz5-finden` |
| **Welches Relativpronomen passt?** (leicht auswählen, mittel Nominativ und Akkusativ schreiben, schwer vor allem Dativ schreiben) | `nebensatz5-pronomen` |
| **Aus zwei Sätzen einen machen** (leicht auswählen, mittel den Relativsatz am Schluss schreiben, schwer in der Mitte) | `nebensatz5-verbinden` |
| **Kommas beim Relativsatz** (leicht ein Komma, mittel zwei, schwer drei) | `nebensatz5-komma` |

## Festlegungen
- «welcher», «welche», «welches» usw. zählen beim Schreiben auch als richtig.
- In jeder Lücke passt nur ein Relativpronomen. Darum steht im Relativsatz nie ein Wort, das zugleich Nominativ und Akkusativ sein könnte (nicht «Der Schüler, □ die Lehrerin fragt»).
- Kein doppeltes Wort («das Pferd, das das Rennen»): richtig, aber für Kinder verwirrend.
- «wo» als Relativpronomen gilt als Dialekt und bekommt einen eigenen Tipp.

## Wo es steht
Sätze und Aufgaben: `src/api/nebensaetze5.ts`. Relativsatz schreiben: `relativ` und `hinten` in `Umstellung` (`src/api/spracheSpiel.ts`). Bild mit Nomen und Relativpronomen: `relativ` und `bezug` (`TeilsatzBild.vue`). Test mit eigenen Listen: `src/api/nebensaetze5.test.ts`.
