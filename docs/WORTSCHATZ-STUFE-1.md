# Wortschatz und Wortbildung, Level 1: Zusammengesetzte Nomen (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Freigegebene Beschreibung mit allen Beispielen und Rückmeldungen: https://claude.ai/artifact/1rMeCc3b39VFC8VLsFu5Ws

| Aufgabentyp | Vorlage |
|---|---|
| **Was ist es?** (auswählen) | `wortschatz1-was` |
| **Wort zerlegen** (eintippen) | `wortschatz1-zerlegen` |
| **Wörter verbinden** (leicht auswählen, sonst eintippen) | `wortschatz1-verbinden` |
| **Der, die oder das?** (leicht in Körbe legen, sonst eintippen) | `wortschatz1-begleiter` |

## Festlegungen
- Keine Fachwörter «Grundwort» und «Bestimmungswort», sondern «das letzte Wort» und «das vordere Wort».
- Nicht im Vorrat: Wörter mit zwei möglichen Begleitern (Joghurt), Wörter, die es mit und ohne Verbindungsbuchstaben gibt, wenn das Kind sie bildet (Tagebuch, Tagbuch), und Teile, die heute nichts mehr sagen (Himbeere).
- Eine falsche Antwort darf kein anderes richtiges Wort sein (Ei und Becher: Eisbecher).
- Gross- und Kleinschreibung zählt hier nicht als Fehler.
- Keine Bilder in den Aufgaben. In den Erklärungen bewegen sich die Wortteile.

## Wo es steht
Wörter und Aufgaben: `src/api/wortschatz.ts`. Bewegte Wortkarten: `WortBauBild.vue`, `WortteileBild.vue`. Test mit eigener Wortliste: `src/api/wortschatz.test.ts`.
