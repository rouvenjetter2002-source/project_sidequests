# Nomen und die 4 Fälle, Level 3: Dativ (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Freigegebene Beschreibung mit allen Beispielen und Rückmeldungen: https://claude.ai/artifact/QH5VPH7pLa5frWpqZGW8pd

| Aufgabentyp | leicht | mittel | schwer |
|---|---|---|---|
| **Dativ antippen** | Die Frage steht da | Nur der Fall steht da, der Satz hat auch einen Akkusativ | Dativ oder Akkusativ steht vorne |
| **Akkusativ oder Dativ?** | ein Satzteil, vier Fälle zur Wahl | zwei Sätze, drei Karten in zwei Körbe | zwei Sätze, vier Karten in zwei Körbe |
| **Form im Dativ eintippen** | der, die, das | ein, mein, dein, dieser | Mehrzahl oder Adjektiv |
| **Lücken füllen** | eine Lücke, vier Formen | zwei Lücken, vier Karten zum Ziehen | zwei Lücken zum Tippen |

## Festlegungen
- Farbe: Dativ violett (`--fall-dativ` in `tokens.css`). Der Name steht immer dabei.
- Beim Eintippen verlangt ein Viertel der Sätze den Akkusativ. So muss das Kind die Frage wirklich stellen.
- Kein Satz kommt zweimal vor, auch nicht aus Level 2. Nicht im Vorrat: Präpositionen und männliche Nomen mit besonderer Endung (dem Löwen).
- Kein weiblicher Dativ direkt nach einem anderen Nomen («Die Rechnung schickt die Firma der Kundin»). Das könnte auch der Genitiv sein.
- Zwei Lücken mit Karten: Beide Reihenfolgen gelten (dem Gast das Zimmer, das Zimmer dem Gast).

## Wo es steht
Sätze und Aufgaben: `src/api/faelle3.ts`. Karten in Lücken ziehen: Spielart `sPlan` mit `satz` (`src/api/spracheSpiel.ts`, `SpracheSpiel.vue`). Test: `src/api/faelle3.test.ts`.
