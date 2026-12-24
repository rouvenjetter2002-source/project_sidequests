# Wortschatz und Wortbildung, Level 2: Vorsilben und Nachsilben (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Freigegebene Beschreibung mit allen Beispielen und Rückmeldungen: https://claude.ai/artifact/EqeVUFjw4eGH8ip9xyQ2Yh

| Aufgabentyp | Vorlage |
|---|---|
| **Bausteine anmalen** (schwer: jeden Buchstaben, auch mit Drüberwischen) | `wortschatz2-bausteine` |
| **Vorsilbe oder nicht?** (auswählen, schwer in Körbe legen) | `wortschatz2-probe` |
| **Vorsilbe einsetzen** (leicht auswählen, sonst eintippen) | `wortschatz2-vorsilbe` |
| **Nachsilbe anhängen** (leicht auswählen, sonst eintippen) | `wortschatz2-nachsilbe` |

## Festlegungen
- Die Bausteine heissen immer Vorsilbe, Stamm und Nachsilbe. «-en» am Verb ist die «Endung» und wird nicht angemalt.
- Vorsilben in diesem Level: be, ent, er, miss, un, ver, zer.
- Probe: Decke den Anfang zu. Bleibt ein richtiges Wort übrig, dann ist er eine Vorsilbe.
- Nicht im Vorrat: Wörter, bei denen die Probe täuscht (beginnen), trennbare Vorsilben (aufstehen) und in den Körben Wörter mit «unter-» (Unterricht).
- Jedes Wort, das wirklich passt, zählt (farbig, farbenfroh). Bei «Nachsilbe anhängen» zählt gross und klein, weil sich die Wortart ändert.
- Keine Bilder in den Aufgaben. In den Erklärungen bewegen sich die Bausteine.

## Wo es steht
Wörter und Aufgaben: `src/api/wortschatz2.ts`. Bewegte Bausteine: `BausteinBild.vue`. Tipps beim Anmalen: `bausteinTipp` in `spracheSpiel.ts`. Test mit eigenen Listen: `src/api/wortschatz2.test.ts`.
