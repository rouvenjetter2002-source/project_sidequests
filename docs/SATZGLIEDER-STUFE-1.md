# Satzglieder, Level 1: Satzglieder finden und Sätze umstellen (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Freigegebene Beschreibung mit Beispielen und Rückmeldungen: https://claude.ai/artifact/MVW4rGMRJ87Pn1vcYKnATr

| Aufgabentyp | Vorlage |
|---|---|
| **Was bleibt zusammen?** (leicht auswählen, sonst Striche zwischen die Wörter setzen) | `satzglieder1-zusammen` |
| **Wie viele Satzglieder?** (Zahl eintippen, schwer mit zweiteiligem Verb) | `satzglieder1-anzahl` |
| **Satz umstellen** (leicht Karten, mittel zwei Wörter, schwer den Rest des Satzes eintippen) | `satzglieder1-umstellen` |
| **Richtig umgestellt?** (leicht Satz wählen, mittel «Wer beisst?», schwer Ja-Nein-Frage eintippen) | `satzglieder1-richtig` |

## Festlegungen
- Die Kinder lesen nur «Satzglied» und «Verb». Beim Zählen zählt das Verb nicht mit, das steht in der Frage.
- Jede richtige Reihenfolge mit allen Wörtern zählt («ich, du, wir» stehen gleich hinter dem Verb). Gross und klein und Satzzeichen zählen nicht.
- Lange Satzglieder nur dort, wo ihre Teile sicher nicht allein wandern können (kein «der Mann mit dem Hut»).
- Keine Bilder in den Aufgaben.

## Wo es steht
Sätze und Aufgaben: `src/api/satzglieder.ts`, Schreibweise der Sätze: `src/api/satzgliederSatz.ts`. Spiel «Striche setzen»: `sStriche`, umgestellter Satz: Feld `umstellen` bei `sFall`, beide in `spracheSpiel.ts` und `SpracheSpiel.vue`. Bewegtes Bild (Satzteile gleiten vor das Verb): `glieder` in `GliederBild.vue`. Test mit eigenen Listen: `src/api/satzglieder.test.ts`.
