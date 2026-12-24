# Nomen und die 4 Fälle, Level 4: Genitiv und alle vier Fälle (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Freigegebene Beschreibung mit allen Beispielen und Rückmeldungen: https://claude.ai/artifact/3sj7ctNTcBMJwAc46sabkc

| Aufgabentyp | leicht | mittel | schwer |
|---|---|---|---|
| **Genitiv antippen** | Die Frage steht da | Nur der Fall steht da | Der Satz hat auch einen Dativ oder Akkusativ |
| **Ohne «von» sagen** | vier Formen zur Wahl | männlich und sächlich eintippen | Mehrzahl oder Adjektiv eintippen |
| **Falltabelle ergänzen** | vier Karten in vier Zeilen | zwei Lücken zum Tippen | drei Lücken zum Tippen |
| **Welcher Fall?** | kurzer Satz, klares Begleitwort | längerer Satz | Die Form allein reicht nicht |

## Festlegungen
- Farbe: Genitiv gelb (`--fall-genitiv` in `tokens.css`). Der Name steht immer dabei.
- Sind zwei Formen üblich (des Kindes, des Kinds), zählen beide.
- Gleiche Karten in der Falltabelle sind austauschbar.
- Kein Satz kommt zweimal vor, auch nicht aus Level 2 und 3. Nicht im Vorrat: Namen im Genitiv, Präpositionen und Verben mit Genitiv, männliche Nomen mit besonderer Endung (des Löwen).

## Wo es steht
Sätze und Aufgaben: `src/api/faelle4.ts`. Falltabelle: Spielarten `sPlan` und `sFall` mit `tabelle` (`src/api/spracheSpiel.ts`, `SpracheSpiel.vue`). Test: `src/api/faelle4.test.ts`.
