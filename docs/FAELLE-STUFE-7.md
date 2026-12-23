# Nomen und die 4 Fälle, Level 7: Knifflige Fälle (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Freigegebene Beschreibung mit allen Beispielen und Rückmeldungen: https://claude.ai/artifact/1xo7J8jBtLbBJEf136TXNF

| Aufgabentyp | leicht | mittel | schwer |
|---|---|---|---|
| **Gleiche Form, anderer Fall** | Nominativ und Akkusativ | Dativ und Genitiv | Einzahl und Mehrzahl |
| **Wer tut was?** | vier Antworten zur Wahl | Satzteil antippen | langer Satz mit Nebensatz, zwei Lücken |
| **Endungen ergänzen** | eine Endung | zwei Endungen, mit Adjektiv | drei Endungen, auch im Genitiv |
| **Fehler verbessern** | ein falscher Satzteil | Nomen mit besonderer Endung (den Löwen) | drei Felder, zwei davon falsch |

## Festlegungen
- «Wer tut was?»: Der erste Satzteil steht nie im Nominativ, und das Begleitwort zeigt den Fall eindeutig.
- Endungen: Das Kind schreibt nur die fehlenden Buchstaben. Sind «-s» und «-es» möglich, zählen beide.
- Fehler verbessern: Der Fehler steht schon im Feld. Der Tipp passt zu dem, was das Kind geändert hat.
- Kein Satz kommt zweimal vor, auch nicht aus Level 2 bis 6.

## Wo es steht
Sätze und Aufgaben: `src/api/faelle7.ts`. Spielarten: `sSatz` mit `nur`, `sFall` mit `endung`, `vorgabe` und `ohneGrund` (`src/api/spracheSpiel.ts`). Bild «Satzteile tauschen»: `tausch` in `SatzErkBild.vue`. Test: `src/api/faelle7.test.ts`.
