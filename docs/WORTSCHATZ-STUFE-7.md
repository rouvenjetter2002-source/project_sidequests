# Wortschatz und Wortbildung, Level 7: Unbekannte Wörter und Fremdwörter (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Freigegebene Beschreibung mit allen Beispielen und Rückmeldungen: https://claude.ai/artifact/9qQM2ACWcJwsno6Hp2q9Tc

| Aufgabentyp | Vorlage |
|---|---|
| **Aus den Bausteinen erklären** (leicht auswählen, mittel eintippen, schwer im Satz) | `wortschatz7-bausteine` |
| **Aus dem Satz erklären** (auswählen, schwer zuerst die Stelle antippen, die hilft) | `wortschatz7-satz` |
| **Fremdwort und deutsches Wort** (leicht auswählen, mittel eintippen, schwer zuordnen) | `wortschatz7-fremdwort` |
| **Fremdwort einsetzen** (Wörter, die ähnlich klingen; schwer zwei Lücken und vier Karten) | `wortschatz7-einsetzen` |

## Festlegungen
- Die Kinder lesen «Fremdwort», keine anderen Fachwörter.
- Nur Fremdwörter, denen Kinder wirklich begegnen. Fremdwörter tippen sie nie selbst ein.
- Beim Eintippen zählt jedes deutsche Wort, das wirklich passt.
- Die Stelle, die hilft, steht einmal vor und einmal nach dem unbekannten Wort. Keine Bilder in den Aufgaben.

## Wo es steht
Wörter und Aufgaben: `src/api/wortschatz7.ts`. Spiel «Stelle antippen»: `sStelle` in `spracheSpiel.ts` und `SpracheSpiel.vue`. Bewegtes Bild (zugedecktes Wort): `decke` in `ZweiBild.vue`. Test mit eigenen Listen: `src/api/wortschatz7.test.ts`.
