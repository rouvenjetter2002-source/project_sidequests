# Kommasetzung, Level 5: Gruppen mit «zu» (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).

| Aufgabentyp | Vorlage |
|---|---|
| **Komma bei «um», «ohne» und «statt»** (leicht am Schluss, mittel am Anfang, schwer in der Mitte mit zwei Kommas) | `komma5-um` |
| **Sätze mit «um … zu» bauen** (leicht Karten legen, mittel zwei Sätze mit «um» verbinden, schwer selbst zwischen «um», «ohne» und «statt» wählen) | `komma5-bauen` |
| **Andere Gruppen mit «zu»** (leicht nach «es» und nach Verben, mittel nach Nomen wie «Idee», schwer am Anfang, in der Mitte und selbst schreiben) | `komma5-gruppe` |
| **Komma oder nicht?** (leicht auswählen, mittel Körbe «mit» und «ohne Komma», schwer drei Sätze, nur die nötigen Kommas) | `komma5-oder` |

## Festlegungen
- Seit Juli 2024 ist das Komma bei erweiterten Gruppen mit «zu» Pflicht. Die Regel ist in Zusammenfassungen (Duden-Handreichung, Wikipedia) nachgeschlagen. Der amtliche Text (§ 73 und § 75) wurde noch nicht selbst gelesen.
- Kein Komma: nach «scheinen», «brauchen» und «pflegen», bei «haben … zu» (müssen) und «sein … zu» (können).
- «versuchen», «wagen», «beabsichtigen», «beginnen» und ähnliche Verben kommen nicht vor, weil die Quellen dort nicht einig sind. Darum fehlt das Beispiel «Mia versucht den Ball zu fangen» aus dem Plan.
- Ein blosses «zu» ohne Erweiterung kommt mit Komma nicht vor.
- «anstatt» zählt beim Schreiben gleich wie «statt».
- Keine Bilder in den Aufgaben.

## Wo es steht
Sätze und Aufgaben: `src/api/kommas5.ts` (Schreibweise: `[Gruppe mit «zu»]`, `<Verb>` und `{zu + Verb}` ohne Komma). Test mit eigenen Lösungen: `src/api/kommas5.test.ts`.
