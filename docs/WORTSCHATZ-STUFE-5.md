# Wortschatz und Wortbildung, Level 5: Wörter ordnen und treffend wählen (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Freigegebene Beschreibung mit allen Beispielen und Rückmeldungen: https://claude.ai/artifact/Qc5KGhSsNxux8tefbtea1H

| Aufgabentyp | Vorlage |
|---|---|
| **Oberbegriffe** (leicht auswählen, mittel eintippen, schwer in zwei Körbe legen) | `wortschatz5-ober` |
| **Nach Stärke ordnen** (Karten auf eine Treppe, 3, 4 oder 5 Wörter) | `wortschatz5-ordnen` |
| **Das treffende Verb** (leicht auswählen, mittel eintippen, schwer drei Lücken mit vier Karten) | `wortschatz5-verb` |
| **Was ist genau gemeint?** (auswählen, mittel mehrere antippen) | `wortschatz5-genau` |

## Festlegungen
- Beim Eintippen zählt jedes Wort, das wirklich passt. Ein zu weiter Oberbegriff (Pflanzen statt Bäume) bekommt einen eigenen Tipp.
- Beim Ordnen gibt es nur Reihen mit eindeutiger Reihenfolge. Stufe 1 ist unten. Eine umgekehrte Reihe bekommt einen eigenen Tipp.
- Bei den drei Lücken passt jedes Verb nur in einen Satz, eine Karte bleibt übrig.
- Die Wörter in den Körben stehen in Grossbuchstaben. Keine Bilder in den Aufgaben.

## Wo es steht
Wörter und Aufgaben: `src/api/wortschatz5.ts`. Bewegte Bilder: `OrdnenBild.vue` (Dach, Treppe, Häkchen) und `BedeutungBild.vue`. Treppe und Tipp pro Lücke: `treppe` und `feldTipps` bei `sPlan` in `spracheSpiel.ts`. Test mit eigenen Listen: `src/api/wortschatz5.test.ts`.
