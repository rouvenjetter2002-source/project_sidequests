# Wortschatz und Wortbildung, Level 4: Gleiche Bedeutung und Gegenteil (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Freigegebene Beschreibung mit allen Beispielen und Rückmeldungen: https://claude.ai/artifact/NhdgdTgB3sMWQqgWsRzVzr

| Aufgabentyp | Vorlage |
|---|---|
| **Gleiche Bedeutung** (auswählen, schwer: zwei Paare bilden) | `wortschatz4-gleich` |
| **Wort ersetzen** (leicht auswählen, mittel eintippen, schwer mehrere antippen) | `wortschatz4-ersetzen` |
| **Gegenteil finden** (leicht auswählen, sonst eintippen, schwer zwei Gegenteile) | `wortschatz4-gegenteil` |
| **Gegenteil bauen** (eintippen, schwer: «un» oder «miss») | `wortschatz4-bauen` |

## Festlegungen
- Zwei Wörter bedeuten fast das Gleiche, wenn beide in denselben Satz passen und er gleich bleibt.
- Jedes Wort, das wirklich passt, zählt (rau, uneben). Beim Ersetzen ist der erste Buchstabe vorgegeben.
- Beim Bilden der Paare ist es egal, welches Paar in welchem Korb liegt.
- Nicht im Vorrat: Wörter, bei denen «un» und «miss» beide gehen (Mut, Geschick, Verständnis).
- Keine Bilder in den Aufgaben. In den Erklärungen gleitet das neue Wort in den Satz oder ans andere Ende einer Linie.

## Wo es steht
Wörter und Aufgaben: `src/api/wortschatz4.ts`. Bewegtes Bild: `BedeutungBild.vue`. Paare prüfen: `pruefePaare` in `spracheSpiel.ts`. Test mit eigenen Listen: `src/api/wortschatz4.test.ts`.
