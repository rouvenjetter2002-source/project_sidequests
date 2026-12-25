# Wortschatz und Wortbildung, Level 6: Zwei Bedeutungen und Redewendungen (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Freigegebene Beschreibung mit allen Beispielen und Rückmeldungen: https://claude.ai/artifact/ByyALLGXBze2fB7guriv88

| Aufgabentyp | Vorlage |
|---|---|
| **Was ist hier gemeint?** (auswählen, schwer mit Verben) | `wortschatz6-gemeint` |
| **Ein Wort für zwei Sätze** (leicht auswählen, mittel und schwer eintippen) | `wortschatz6-beide` |
| **Was bedeutet das?** (Redewendung verstehen, auswählen) | `wortschatz6-bedeutet` |
| **Redewendung ergänzen** (leicht Wort auswählen, mittel eintippen, schwer passende Redewendung wählen) | `wortschatz6-ergaenzen` |

## Festlegungen
- Die Kinder lesen «Redewendung» und «Bedeutung», keine anderen Fachwörter.
- Beim Eintippen zählt jedes Wort, das wirklich passt. Passt ein Wort nur in einen der zwei Sätze, sagt der Tipp, in welchen.
- Das Wort für zwei Sätze tippt man einmal. Es erscheint im zweiten Satz von selbst.
- Nur Redewendungen, die man in der Schweiz braucht und die für Kinder passen. Keine Bilder in den Aufgaben.

## Wo es steht
Wörter und Aufgaben: `src/api/wortschatz6.ts`. Bewegte Bilder: `ZweiBild.vue` (zwei Wege, zwei Sätze, Karte zum Umdrehen). Das Wort im zweiten Satz: Zeichen `■` bei `sFall` in `spracheSpiel.ts`. Test mit eigenen Listen: `src/api/wortschatz6.test.ts`.
