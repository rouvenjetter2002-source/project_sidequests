# Haupt- und Nebensätze, Level 4: Hauptsätze verbinden (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Grundlage ist der freigegebene Plan (`docs/STUFENPLAN-NEBENSAETZE.md`). Die Lehrperson schaut das fertige Level an.

| Aufgabentyp | Vorlage |
|---|---|
| **Welches Wort passt?** (leicht auswählen, mittel und/aber/oder/denn/sondern schreiben, schwer denn und weil oder aber und obwohl unterscheiden) | `nebensatz4-wort` |
| **Hauptsatz oder Nebensatz danach?** (leicht den Satz aus zwei Hauptsätzen finden, mittel Wörter zuordnen, schwer mit «denn» statt «weil» schreiben und umgekehrt) | `nebensatz4-danach` |
| **Kommas zwischen Hauptsätzen** (leicht vor aber/denn/sondern, mittel ohne verbindendes Wort, schwer drei Hauptsätze) | `nebensatz4-komma` |
| **Mit deshalb, trotzdem und dann verbinden** (leicht auswählen, mittel das Wort schreiben, schwer den zweiten Hauptsatz schreiben) | `nebensatz4-deshalb` |

## Festlegungen
- Vor «und» und «oder» zwischen Hauptsätzen darf ein Komma stehen, es muss nicht. Beides zählt als richtig (`frei` bei `sStriche`).
- Passen zwei Wörter, zählen beide (doch, jedoch, da, obschon, darum, deswegen, dennoch, danach).
- «oder» steht immer mit «entweder», damit nur dieses Wort passt.
- «deshalb», «trotzdem» und «dann» heissen nie Konjunktion: Sie zählen als erste Stelle, danach kommt die Personalform.

## Wo es steht
Sätze und Aufgaben: `src/api/nebensaetze4.ts`. Umbauen in einen Hauptsatz: `haupt` in `Umstellung` (`src/api/spracheSpiel.ts`). Test mit eigenen Listen: `src/api/nebensaetze4.test.ts`.
