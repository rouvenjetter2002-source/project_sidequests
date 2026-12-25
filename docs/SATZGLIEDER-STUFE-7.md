# Satzglieder, Level 7: Attribute und bessere Sätze (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Freigegebene Beschreibung mit Beispielen und Rückmeldungen: https://claude.ai/artifact/LuzC9xjwCmJE1H6PTnJ4ze

| Aufgabentyp | Vorlage |
|---|---|
| **Attribut oder Satzglied?** (mittel in Körbe legen, schwer Sätze mit zwei Bedeutungen) | `satzglieder7-attribut` |
| **Attribute antippen** (mittel hinter dem Nomen, schwer mehrere) | `satzglieder7-antippen` |
| **Satzanfänge abwechseln** (mittel ein Satz, schwer zwei Sätze eintippen) | `satzglieder7-anfang` |
| **Ausbauen und kürzen** (leicht ausbauen, mittel kürzen, schwer Fehlendes finden) | `satzglieder7-kuerzen` |

## Festlegungen
- Ein Begleiter allein (der, ein, mein) ist kein Attribut. Das steht bei jeder Aufgabe zum Antippen.
- Das Attribut hat eine eigene helle Farbe. Ein Bogen zeigt, zu welchem Nomen es gehört.
- Bei Sätzen mit zwei Bedeutungen steht der umgestellte Satz dabei, sonst wäre die Lösung nicht eindeutig.
- Beim Kürzen nur Verben, die ihr Objekt wirklich brauchen («reparierte», nicht «putzte»).
- Beim Umstellen zählen Gross und Klein und der Punkt am Schluss nicht. Wer den ganzen Satz schreibt, darf das.

## Wo es steht
Sätze und Aufgaben: `src/api/satzglieder7.ts`. Zwei Sätze umstellen (`zweite`) und Tipps: `src/api/spracheSpiel.ts`. Bogen: `GliederBild.vue`. Test mit eigenen Listen: `src/api/satzglieder7.test.ts`.
