# Nomen und die 4 Fälle, Level 2: Nominativ und Akkusativ (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Freigegebene Beschreibung mit allen Beispielen und Rückmeldungen: https://claude.ai/artifact/BYLRR48ZS6WdB5JS4niEfy

| Aufgabentyp | leicht | mittel | schwer |
|---|---|---|---|
| **Satzteil antippen** | Die Frage steht da | Nur der Fall steht da | Beide Fälle anmalen, oft steht der Akkusativ vorne |
| **Welche Frage passt?** | kurzer Satz | längerer Satz | Akkusativ vorne oder Verb in zwei Teilen |
| **Ersatzprobe machen** | Form wählen | Form eintippen | Form eintippen und den Fall wählen |
| **Form eintippen** | der, die, das | ein, mein, dein, dieser | zwei Lücken, eine mit Adjektiv |

## Festlegungen
- Farben: Nominativ rosa, Akkusativ türkis (`--fall-…` in `tokens.css`). Der Name steht immer dabei.
- Gross- und Kleinschreibung zählt beim Nomen, aber nicht am Satzanfang.
- Kein Satz kommt zweimal vor. Nicht im Vorrat: Sätze mit zwei möglichen Lösungen, «sein» und «werden», Zeitangaben im Akkusativ, Nomen mit besonderer Endung (den Löwen).
- In den bestimmten Sätzen stehen nach Präpositionen nur Dativformen. Sonst gäbe es zwei Akkusative.

## Änderung gegenüber der Beschreibung
- «Welche Frage passt?» und die leichte Ersatzprobe: Der Satzteil ist nicht farbig markiert, sondern steht in der Frage («Welche Frage passt zu «einen Baum»?»). So ist die Frage auch im Quiz und auf dem Ausdruck vollständig.

## Wo es steht
Sätze und Aufgaben: `src/api/faelle2.ts`. Neue Spielart `sFall` (Form in den Satz schreiben, auf Wunsch mit Fall): `src/api/spracheSpiel.ts`, `SpracheSpiel.vue`. Test: `src/api/faelle2.test.ts`.
