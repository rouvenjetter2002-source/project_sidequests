# Nomen und die 4 Fälle, Level 1: Artikel, Einzahl und Mehrzahl (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Freigegebene Beschreibung mit allen Beispielen und Rückmeldungen: https://claude.ai/artifact/M5YFeJg3noLy1T4iAeM3uB

| Aufgabentyp | leicht | mittel | schwer |
|---|---|---|---|
| **Nach Artikel sortieren** | 5 Alltagswörter | 6 Wörter, drei Endungen (-ung, -chen, -ling …) | 6 Wörter, bei denen man sich leicht irrt (Reichtum, Kenntnis) |
| **Zusammengesetzte Nomen** | 2 Artikel: Haustür, Türschloss | 3 Artikel: Schulhaus, Hausschuh, Schuhsohle | Ein Schlüssel für die Haustür: □ (der Haustürschlüssel) |
| **Mehrzahl eintippen** | nur eine Endung (Tische) | Umlaut, gleich bleibend, zurück zur Einzahl | Fremdwörter (Museen) |
| **Einzahl, Mehrzahl oder beides?** | 5 Karten, 1 «beides» | 6 Karten | 3 Sätze: Der Lehrer wartet. / Ich frage die Lehrer. |

## Festlegungen
- Einzelne Wörter auf Karten in GROSSBUCHSTABEN. Beim Eintippen eines Nomens zählt die Grossschreibung.
- Alle richtigen Formen zählen (Kakteen und Kaktusse, Konten, Kontos und Konti).
- Nicht im Vorrat: Nomen mit zwei Artikeln (Joghurt, See, Leiter, Band, Tor, Radio, Foto) und Formen, die ein anderer Fall sein könnten (BÄREN, KINDERN).

## Änderungen gegenüber der Beschreibung
- «mein» oder «meine» zeigt nur das «die». Für «der» und «das» kommt eine zweite Probe dazu: ein grosser Tisch, ein grosses Buch.
- «Einzahl oder Mehrzahl» im Satz: Eingesetzt wird nicht «Frau», sondern ein Nomen mit dem gleichen Geschlecht (Mann, Tisch, Kind, Buch). So bleibt der Artikel im Satz gleich.

## Wo es steht
Wörter und Aufgaben: `src/api/faelle.ts`. Neue Spielart `sLuecken` (mehrere Lücken): `src/api/spracheSpiel.ts`, `SpracheSpiel.vue`. Bild «Wort aus zwei Teilen»: `WortteileBild.vue`. Test: `src/api/faelle.test.ts`.
