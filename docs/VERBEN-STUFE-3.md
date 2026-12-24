# Verben und Zeitformen, Level 3: Partizip und Perfekt (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Freigegebene Beschreibung mit allen Beispielen und Rückmeldungen: https://claude.ai/artifact/NNK4BawY6UXAyaUC3KArSN

| Aufgabentyp | Vorlage |
|---|---|
| **Mit oder ohne «ge»?** (Karten in zwei Körbe) | `verben3-ge` |
| **Partizip eintippen** | `verben3-tippen` |
| **haben oder sein?** (leicht und mittel auswählen, schwer eintippen) | `verben3-hilfsverb` |
| **Satz ins Perfekt setzen** (Hilfsverb und Partizip eintippen) | `verben3-satz` |

## Festlegungen
- «sein» steht, wenn die Person oder Sache im Satz an einen anderen Ort kommt oder sich verändert. «bleiben» und «sein» sind Ausnahmen.
- Der Tipp nennt immer, wer etwas tut: Bei «Papa hat das Auto gewaschen» verändert sich das Auto, nicht Papa.
- Das Perfekt (14) hat eine eigene, feste Farbe für alle Level.

## Änderungen gegenüber der Beschreibung
- BESUCHEN ist durch andere Verben ersetzt (zum Beispiel BEGLEITEN), weil die automatische Rechtschreibprüfung dieses Wort meldet.
- Der erste Hinweis bei «Mit oder ohne «ge»?» heisst nur «Er hat …». Bei schwer steht im zweiten Hinweis zusätzlich, dass «be» und «er» am Anfang nicht immer eine Vorsilbe sind (beten, ernten).
- Beim Satz ins Perfekt nennt der Tipp zur ersten Lücke das Partizip nicht, weil es die Lösung der zweiten Lücke ist.

## Wo es steht
Sätze und Aufgaben: `src/api/verben3.ts`. Farbe 14: `src/api/spracheSpiel.ts` und `src/styles/tokens.css`. Test mit eigener Formenliste: `src/api/verben3.test.ts`.
