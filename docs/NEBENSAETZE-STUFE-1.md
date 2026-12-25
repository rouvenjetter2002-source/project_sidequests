# Haupt- und Nebensätze, Level 1: Hauptsatz und Nebensatz (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Freigegebene Beschreibung mit Beispielen und Rückmeldungen: https://claude.ai/artifact/Ta8hmSXtUNXpjfQayevM7m

| Aufgabentyp | Vorlage |
|---|---|
| **Personalformen antippen** (mittel ohne Anzahl, schwer mit Partizip und Infinitiv) | `nebensatz1-formen` |
| **Wie viele Teilsätze?** (Zahl eintippen, 1 bis 3, schwer mit Aufzählungen) | `nebensatz1-anzahl` |
| **Hauptsatz oder Nebensatz?** (leicht auswählen, mittel Körbe, schwer den Nebensatz antippen) | `nebensatz1-welcher` |
| **Wo steht die Personalform?** (leicht auswählen, mittel Körbe, schwer antippen) | `nebensatz1-stelle` |

## Festlegungen
- Die Kinder lesen Teilsatz, Personalform, Hauptsatz und Nebensatz. «Konjunktion» kommt erst ab Level 2.
- Allein stehende Teilsätze sind klein geschrieben und ohne Punkt.
- Nur Nebensätze mit weil, wenn, dass, obwohl, als und bis. Keine Relativsätze.
- Allein stehende Teilsätze sind so lang, dass die zweite Stelle nie auch der Schluss ist.
- Steht der Nebensatz vorne, zählt er als erste Stelle des ganzen Satzes. Das sagt die Erklärung.
- Keine Bilder in den Aufgaben.

## Wo es steht
Sätze und Aufgaben: `src/api/nebensaetze.ts`, Schreibweise der Sätze und gemeinsame Karten: `src/api/nebensatzSatz.ts`. Bewegtes Bild (Teilsätze gleiten in eigene Zeilen): `teilsaetze` in `TeilsatzBild.vue`, die Personalform wandert: `glieder` in `GliederBild.vue`. Test mit eigenen Listen: `src/api/nebensaetze.test.ts`.
