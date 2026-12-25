# Haupt- und Nebensätze, Level 3: Komma und Nebensatz vorne (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Grundlage ist der freigegebene Plan (`docs/STUFENPLAN-NEBENSAETZE.md`). Die Lehrperson schaut das fertige Level an.

| Aufgabentyp | Vorlage |
|---|---|
| **Komma setzen** (leicht Nebensatz hinten, mittel vorne, schwer zwei Kommas) | `nebensatz3-komma` |
| **Welches Komma stimmt?** (leicht auswählen, mittel Mias Komma richtig setzen, schwer drei Sätze, einer braucht kein Komma) | `nebensatz3-welches` |
| **Wie geht es nach dem Komma weiter?** (leicht auswählen, mittel zwei Verben einsetzen, schwer Mias Hauptsatz verbessern) | `nebensatz3-weiter` |
| **Nebensatz nach vorne stellen** (leicht Karten legen, mittel den Hauptsatz schreiben, schwer den ganzen Satz schreiben) | `nebensatz3-vorne` |

## Festlegungen
- Neue Konjunktionen: sobald, falls, bevor, nachdem. «während» und «seit» fehlen, weil sie auch Präpositionen sind.
- Beim ganzen Satz (schwer) zählt auch das Komma, der Punkt und die Grossschreibung zählen nicht.
- Der Satz ohne Komma beginnt immer mit einem langen Satzglied («Nach dem Essen spielen wir im Garten.»), weil Kinder dort gern ein Komma setzen.
- Mia macht zwei echte Fehler: «Als ich heimkam, ich hatte Hunger.» und «…, wir zu Fuss gehen mussten.»

## Wo es steht
Sätze und Aufgaben: `src/api/nebensaetze3.ts`. Kommas antippen: Spiel `sStriche` mit `komma` (`src/api/spracheSpiel.ts`). Bewegte Bilder: Das Komma erscheint an der Grenze (`komma` in `TeilsatzBild.vue`), der Nebensatz gleitet nach vorne (`nebensatz` in `GliederBild.vue`). Test mit eigenen Listen: `src/api/nebensaetze3.test.ts`.
