# Kommasetzung, Level 3: Anrede, Ausruf und Antwort (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).

| Aufgabentyp | Vorlage |
|---|---|
| **Eine Anrede abtrennen** (leicht am Anfang, mittel am Schluss, schwer mitten im Satz und Sätze mit Anrede aufschreiben) | `komma3-anrede` |
| **Das Komma ändert den Sinn** («Tim malt heute, Oma.» oder «Tim malt heute Oma.»: leicht auswählen, mittel Körbe, schwer zwei Kommas in drei Sätzen) | `komma3-sinn` |
| **Ausruf und Antwort abtrennen** (leicht Ja, Nein, Doch, Danke, mittel Ausrufe, schwer mit einer Anrede dazu) | `komma3-ausruf` |
| **Nachrichten prüfen** (leicht die richtige Nachricht wählen, mittel eine Nachricht mit Kommas schreiben, schwer ein Chat mit vier fehlenden Kommas) | `komma3-nachricht` |

## Festlegungen
- Nur klare Fälle: keine Sätze, in denen das Komma freiwillig ist («bitte», «Ach», «Oh»), und keine Briefanrede.
- Beim Aufschreiben zählen die Wörter, ihre Reihenfolge und die Kommas. Gross- und Kleinschreibung und das Zeichen am Schluss zählen nicht.
- Keine Bilder in den Aufgaben.

## Wo es steht
Sätze und Aufgaben: `src/api/kommas3.ts` (Schreibweise: `[Anrede]`, `{Antwort}`, `<Ausruf>`). Prüfung beim Aufschreiben: `abschriftTipp` in `src/api/spracheSpiel.ts`. Bild der Erklärung: `AufzaehlungBild.vue` (Namen pro Rahmen). Test mit eigenen Lösungen: `src/api/kommas3.test.ts`.
