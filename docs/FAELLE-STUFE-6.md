# Nomen und die 4 Fälle, Level 6: Fälle nach Präpositionen (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Freigegebene Beschreibung mit allen Beispielen und Rückmeldungen: https://claude.ai/artifact/LgokNXBShdpzxQ5bmXztfY

| Aufgabentyp | leicht | mittel | schwer |
|---|---|---|---|
| **Präpositionen sortieren** | 4 Karten mit Satzanfang, zwei Körbe | 5 Karten, zwei Körbe | 3 umrandete Satzteile im Satz anmalen |
| **Form nach der Präposition** | der, die, das | mein, ein, dieser und Mehrzahl | zwei Lücken |
| **Wo oder wohin?** | vier Formen zur Wahl | eine Lücke zum Tippen | zwei Lücken: einmal wo, einmal wohin |
| **Welcher Satz passt zum Bild?** | vier Sätze zur Wahl | Form eintippen | Form mit Adjektiv eintippen und Fall wählen |

## Festlegungen
- Bilder: Ein Pfeil zum Ort heisst «Wohin?» (Akkusativ), ein Pfeil hin und her am Ort heisst «Wo?» (Dativ).
- In der Erklärung bewegt sich die Figur. Auch «Deine Aufgabe» und «Neue Aufgabe» zeigen das Bild.
- Verschmolzene Formen (im, zum, beim) werden nie verlangt. Vor einer Lücke steht nie eine Präposition, die man dort verschmelzen würde.
- «wegen» und «trotz» kommen nicht vor.
- Kein Satz kommt zweimal vor, auch nicht aus Level 2 bis 5.

## Wo es steht
Sätze und Aufgaben: `src/api/faelle6.ts`. Bilder: `src/api/ortBild.ts`. Spielarten: `sKoerbe`, `sSatz`, `sFall` mit `eigen` (`src/api/spracheSpiel.ts`). Test: `src/api/faelle6.test.ts`.
