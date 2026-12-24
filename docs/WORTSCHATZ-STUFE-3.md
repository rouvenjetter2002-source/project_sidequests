# Wortschatz und Wortbildung, Level 3: Wortfamilien (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Freigegebene Beschreibung mit allen Beispielen und Rückmeldungen: https://claude.ai/artifact/WKjMxPe9RfpSNcimtY9WyX

| Aufgabentyp | Vorlage |
|---|---|
| **Wer gehört nicht dazu?** (auswählen) | `wortschatz3-fremd` |
| **Den Stamm finden** (anmalen, schwer: Verwandte antippen) | `wortschatz3-stamm` |
| **Das passende Wort** (leicht auswählen, sonst eintippen) | `wortschatz3-passend` |
| **Ein Wort bauen** (leicht Karten legen, sonst eintippen) | `wortschatz3-bauen` |

## Festlegungen
- Eine Wortfamilie sind alle Wörter mit demselben Stamm. Der Stamm darf einen Umlaut bekommen (backen, Bäcker) oder den Vokal wechseln (fliegen, Flug).
- Nicht im Vorrat: Wörter, bei denen man die Verwandtschaft nicht mehr spürt.
- Jedes Wort, das wirklich passt, zählt (Klebstoff, Kleber, Klebestift).
- Keine Bilder in den Aufgaben. In den Erklärungen rücken die verwandten Wörter unter ihren Stamm.

## Wo es steht
Wörter und Aufgaben: `src/api/wortschatz3.ts`. Bewegte Wortfamilie: `FamilieBild.vue`. Tipps beim Anmalen: `familienTipp` in `spracheSpiel.ts`. Test mit eigenen Listen: `src/api/wortschatz3.test.ts`.
