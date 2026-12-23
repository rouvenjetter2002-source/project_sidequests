# Nomen und die 4 Fälle, Level 5: Fälle im ganzen Satz (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Freigegebene Beschreibung mit allen Beispielen und Rückmeldungen: https://claude.ai/artifact/MZ3RV7SeZCyzjZq6ciJH7g

| Aufgabentyp | leicht | mittel | schwer |
|---|---|---|---|
| **Satz anmalen** | 2 Satzteile | 3 Satzteile | alle vier Fälle |
| **Fehlerjagd** | 1 Fehler bei 2 Satzteilen | 1 Fehler bei 3 Satzteilen | 2 Fehler bei 4 Satzteilen |
| **Verben sortieren** | 4 Verben mit Satzanfang, zwei Körbe | 5 Verben, zwei Körbe | 6 Verben, drei Körbe |
| **Satz fertig bauen** | vier Formen zur Wahl | eine Lücke zum Tippen | zwei Lücken zum Tippen |

## Festlegungen
- Beim Anmalen stehen immer alle vier Farben zur Wahl, auch wenn der Satz nur zwei Fälle hat.
- Sätze sind eindeutig: Steht der Akkusativ vorne, zeigt ein Begleitwort klar, welcher Satzteil welcher Fall ist.
- Beim Sortieren: Verben, die je nach Bedeutung einen anderen Fall verlangen (schmecken, reichen, verraten), sind nicht im Vorrat. Verben mit häufigem Zusatz-Dativ (kaufen, kochen) auch nicht.
- Kein Satz kommt zweimal vor, auch nicht aus Level 2 bis 4.

## Wo es steht
Sätze und Aufgaben: `src/api/faelle5.ts`. Spielarten: `sSatz` mit `mia` und `teile`, `sKoerbe` mit `tipps`, `sFall` mit `verbfrage` (`src/api/spracheSpiel.ts`). Test: `src/api/faelle5.test.ts`.
