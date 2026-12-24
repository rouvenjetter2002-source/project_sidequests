# Verben und Zeitformen, Level 6: Alle fünf Zeitformen (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Freigegebene Beschreibung mit allen Beispielen und Rückmeldungen: https://claude.ai/artifact/EswaFYeUQJXt5mw4aEauas

| Aufgabentyp | Vorlage |
|---|---|
| **Welche Zeitform?** (auswählen) | `verben6-welche` |
| **Fehlerjagd** (falsche Zeitform finden, schwer: zwei Verben neu anmalen) | `verben6-jagd` |
| **Zeitform wechseln** (Lücken eintippen) | `verben6-wechseln` |
| **Verbtabelle ergänzen** (Lücken eintippen) | `verben6-tabelle` |

## Festlegungen
- «haben», «sein» und «werden» allein sind Präsens oder Präteritum, auch mit «morgen».
- Verben, bei denen «er hat …» und «er ist …» beide möglich sind, kommen nicht vor.
- In der Verbtabelle stehen beide Wörter in einem Feld («habe genommen»). Das Fürwort steht schon davor.

## Änderungen gegenüber der Beschreibung
- «Welche Zeitform?», Hinweis 2 fragt nach Partizip und Infinitiv statt nach «ein oder zwei Teile», weil auch «Er steht auf» zwei Teile hat.
- «Fehlerjagd», leicht und mittel: Die Zeitform steht hinter einem Doppelpunkt (Er rennt: Präsens).

## Wo es steht
Sätze und Aufgaben: `src/api/verben6.ts`. Test mit eigener Formenliste: `src/api/verben6.test.ts`.
